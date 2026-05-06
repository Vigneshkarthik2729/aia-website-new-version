
import React, { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, ArrowUpRight } from "lucide-react";
import axios from "axios";
import { useQuery } from "@tanstack/react-query";
import { BASE_URL } from "@/api/base-url";
import OptimizedImage from "@/components/common/optmized-image";

const getCacheKey = (slug) => `aia-home-hero:${slug}`;

const mapBannerData = (apiData) => {
  if (!apiData?.data || !apiData?.image_url) {
    return { slides: [], announcements: [] };
  }

  const bannerImageUrlObj = apiData.image_url.find(
    (item) => item.image_for === "Banner",
  );
  const baseImageUrl = bannerImageUrlObj?.image_url || "";

  const slides = apiData.data.map((banner, index) => ({
    id: index + 1,
    imageUrl: `${baseImageUrl}${banner.banner_image}`,
    link: banner.banner_link,
    alt: banner.banner_image_alt,
  }));

  const announcements = apiData.data.map((banner, index) => ({
    id: index + 1,
    title: banner.banner_text,
    subtext: banner.banner_sub_text,
    link: banner.banner_link,
  }));

  return { slides, announcements };
};

export default function HomeHero({ slug, bottombar = false }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [carouselSlides, setCarouselSlides] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [hasHydratedData, setHasHydratedData] = useState(false);

  useEffect(() => {
    try {
      const cached = sessionStorage.getItem(getCacheKey(slug));
      if (!cached) {
        setHasHydratedData(true);
        return;
      }
      const parsed = JSON.parse(cached);
      setCarouselSlides(Array.isArray(parsed?.slides) ? parsed.slides : []);
      setAnnouncements(
        Array.isArray(parsed?.announcements) ? parsed.announcements : [],
      );
    } catch {
      // Ignore malformed cache and keep normal API flow.
    } finally {
      setHasHydratedData(true);
    }
  }, [slug]);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: [slug],
    queryFn: async () => {
      const res = await axios.get(`${BASE_URL}/api/getBanner/${slug}`, {
        timeout: 10000,
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
      });
      return res.data;
    },
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
  });

  useEffect(() => {
    const { slides, announcements: announcementsData } = mapBannerData(data);
    if (slides.length === 0) return;

    setCarouselSlides(slides);
    setAnnouncements(announcementsData);
    try {
      sessionStorage.setItem(
        getCacheKey(slug),
        JSON.stringify({ slides, announcements: announcementsData }),
      );
    } catch {
      // Ignore cache writes when storage is unavailable.
    }

    // Preload first two banners early to improve LCP.
    if (slides.length > 0) {
      const link1 = document.createElement("link");
      link1.rel = "preload";
      link1.as = "image";
      link1.href = slides[0].imageUrl;
      link1.fetchPriority = "high";
      document.head.appendChild(link1);

      if (slides.length > 1) {
        const link2 = document.createElement("link");
        link2.rel = "preload";
        link2.as = "image";
        link2.href = slides[1].imageUrl;
        link2.fetchPriority = "high";
        document.head.appendChild(link2);
      }
    }
  }, [data, slug]);

  const nextSlide = useCallback(() => {
    if (carouselSlides.length > 0)
      setCurrentSlide((prev) => (prev + 1) % carouselSlides.length);
  }, [carouselSlides.length]);

  const prevSlide = () => {
    if (carouselSlides.length > 0)
      setCurrentSlide(
        (prev) => (prev - 1 + carouselSlides.length) % carouselSlides.length,
      );
  };

  const goToSlide = (index) => setCurrentSlide(index);

  useEffect(() => {
    if (!isAutoPlaying || carouselSlides.length === 0) return;
    const interval = setInterval(nextSlide, 5000);
    return () => clearInterval(interval);
  }, [isAutoPlaying, carouselSlides.length, nextSlide]);

  if (isLoading && !hasHydratedData) {
    return (

      <section className="relative w-full overflow-hidden">
        <div
          className="relative w-full max-w-full overflow-hidden aspect-video md:aspect-11/5"
        >
          <div className="absolute inset-0 bg-gray-200 shimmer" />
        </div>

        {bottombar && (
          <>

            <div
              className="hidden lg:block"
              style={{ height: 44 }}
              aria-hidden="true"
            />

            {/* The actual skeleton bottombar — matches real bottombar structure */}
            <div className="lg:absolute lg:w-125 lg:bottom-0 lg:left-5 lg:z-20 lg:translate-y-1/2">
              {/* Orange gradient bar */}
              <div className="h-0.75 bg-gray-300 animate-pulse" />

              {/* Card body */}
              <div className="bg-gray-200 shimmer">
                {/* Row 1: accent bar + text lines + CTA button */}
                <div className="px-4 pt-4 pb-3 flex items-start gap-3">
                  <div className="shrink-0 w-0.75 h-14 bg-gray-300 rounded-full" />
                  <div className="flex-1 space-y-2 py-1">
                    <div className="h-4 bg-gray-300 rounded w-3/4" />
                    <div className="h-3 bg-gray-300 rounded w-1/2" />
                  </div>
                  <div className="w-20 h-7 bg-gray-300 rounded shrink-0" />
                </div>

                {/* Row 2: counter + dots + arrows */}
                <div className="px-4 pb-3 flex items-center justify-between border-t border-gray-300/30 pt-2">
                  <div className="w-10 h-2.5 bg-gray-300 rounded" />
                  <div className="flex items-center gap-2">
                    {/* Fixed-width dot containers — matches the real dots fix */}
                    <div className="w-4 h-0.75 bg-gray-300 rounded-full" />
                    <div className="w-4 h-0.75 bg-gray-300 rounded-full" />
                    <div className="w-4 h-0.75 bg-gray-300 rounded-full" />
                  </div>
                  <div className="flex gap-0.5">
                    <div className="w-6 h-6 bg-gray-300 rounded" />
                    <div className="w-6 h-6 bg-gray-300 rounded" />
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </section>
    );
  }

  if (isError) {
    return (
      <section className="relative h-105 bg-red-50 flex items-center justify-center">
        <span className="text-xs text-red-400 font-medium">
          Failed to load banners: {error?.message}
        </span>
      </section>
    );
  }

  if (carouselSlides.length === 0) {
    return (
      <section className="relative h-105 bg-gray-100 flex items-center justify-center">
        <span className="text-xs text-gray-400 font-medium">
          No banners available
        </span>
      </section>
    );
  }

  const current = announcements[currentSlide];

  const nextSlideIndex = (currentSlide + 1) % carouselSlides.length;

  return (
    <section className="relative w-full overflow-hidden">
      <div
        className="relative w-full max-w-full overflow-hidden"
        onMouseEnter={() => setIsAutoPlaying(false)}
        onMouseLeave={() => setIsAutoPlaying(true)}
      >
        <div className="relative w-full max-w-full aspect-video md:aspect-11/5">
          {[currentSlide, nextSlideIndex]
            .filter((index, pos, arr) => arr.indexOf(index) === pos)
            .map((index) => {
              const slide = carouselSlides[index];
              if (!slide) return null;

              return (
                <a
                  key={slide.id}
                  href={slide.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                    index === currentSlide ? "opacity-100 z-10" : "opacity-0 z-0"
                  }`}
                >
                  <OptimizedImage
                    src={slide.imageUrl}
                    alt={slide.alt}
                    fetchpriority={index === 0 ? "high" : "auto"}
                    loading={index === 0 ? "eager" : "lazy"}
                    decoding={index === 0 ? "sync" : "async"}
                    width={754}
                    height={343}
                    sizes="(max-width: 768px) 100vw, 754px"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = "https://via.placeholder.com/1200x400?text=Banner";
                    }}
                  />
                </a>
              );
            })}

          {carouselSlides.length > 1 &&
            [
              {
                dir: "prev",
                Icon: ChevronLeft,
                onClick: prevSlide,
                side: "left-4",
              },
              {
                dir: "next",
                Icon: ChevronRight,
                onClick: nextSlide,
                side: "right-4",
              },
            ].map(({ dir, Icon, onClick, side }) => (
              <button
                key={dir}
                onClick={onClick}
                aria-label={`${dir === "prev" ? "Previous" : "Next"} slide`}
                className={`absolute ${side} top-1/2 -translate-y-1/2 z-20
                w-8 h-8 md:w-10 md:h-10 flex items-center justify-center
                rounded-full bg-black/25 hover:bg-black/55
                text-white backdrop-blur-sm border border-white/10
                transition-all duration-200 hover:scale-105 active:scale-95`}
              >
                <Icon className="w-4 h-4 md:w-5 md:h-5" />
              </button>
            ))}
        </div>
      </div>

      {current != null && bottombar && (
        <div className="w-full max-w-full lg:w-125 lg:absolute lg:bottom-0 lg:left-5 lg:z-20 lg:translate-y-1/2">
          <div className="h-0.75 bg-linear-to-r from-[#F3831C] via-[#F3831C]/70 to-transparent" />

          <div className="bg-black/85 backdrop-blur-md border border-t-0 border-white/10">
            {/* Row 1 — Text + CTA */}
            <div className="px-4 pt-3.5 pb-2.5 flex items-start gap-3">
              <div className="shrink-0 w-0.75 self-stretch bg-linear-to-b from-[#F3831C] to-[#F3831C]/20 rounded-full" />

              <div className="flex-1">
                <p className="text-[13px] font-semibold text-white leading-snug">
                  {current.title}
                </p>
                {current.subtext && (
                  <p className="text-[11.5px] text-white/50 mt-1 leading-snug font-normal">
                    {current.subtext}
                  </p>
                )}
              </div>

              <a
                href={current.link}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 inline-flex items-center gap-1 px-3.5 py-1.5
                  text-[10.5px] font-bold uppercase tracking-widest
                  text-white bg-[#F3831C] hover:bg-[#e07318] active:bg-[#c96510]
                  transition-colors duration-150 whitespace-nowrap self-start"
              >
                Know More.
                <ArrowUpRight className="w-3 h-3" />
              </a>
            </div>

            <div className="px-4 pb-3 flex items-center justify-between border-t border-white/5 pt-2">
              <span className="text-[10px] font-mono text-white/25 tracking-widest uppercase">
                {String(currentSlide + 1).padStart(2, "0")} /{" "}
                {String(announcements.length).padStart(2, "0")}
              </span>

              <div className="flex items-center gap-2">
                {announcements.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => goToSlide(index)}
                    aria-label={`Go to slide ${index + 1}`}
                    className="w-3 h-0.5 flex items-center justify-start overflow-hidden"
                    style={{ background: "rgba(255,255,255,0.2)" }}
                  >
                    <span
                      className="h-full transition-all duration-300"
                      style={{
                        width: index === currentSlide ? "100%" : "0%",
                        background: "#F3831C",
                      }}
                    />
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-0.5">
                <button
                  onClick={prevSlide}
                  aria-label="Previous slide"
                  className="w-6 h-6 flex items-center justify-center
                    text-white/30 hover:text-white/70 transition-colors duration-150 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={nextSlide}
                  aria-label="Next slide"
                  className="w-6 h-6 flex items-center justify-center
                    text-white/30 hover:text-white/70 transition-colors duration-150 cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
