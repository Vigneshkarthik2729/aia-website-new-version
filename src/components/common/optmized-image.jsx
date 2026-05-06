const OptimizedImage = ({
  src,
  alt = "",
  className = "",
  style = {},
  priority = false, 
  width,
  height,
  sizes = "100vw", 
  onError,
  loading,
  fetchpriority,
  fetchPriority,
  decoding,
  ...rest
}) => {
  if (!src) return null;
    const WIDTHS = [320, 640, 960, 1280]; // Reduced variants for better performance
  const QUALITY = priority ? 75 : 40; // Higher quality for priority images, lower for others
  const defaultWidth = width ? Number(width) : 960;
  const resolvedWidths = Array.from(new Set([...WIDTHS, defaultWidth])).sort(
    (a, b) => a - b,
  );

  const buildUrl = (originalSrc, w, q) => {
    try {
      const url = new URL(originalSrc);
      url.searchParams.set("w", w);
      url.searchParams.set("q", q);
      return url.toString();
    } catch {
      return originalSrc;
    }
  };

  const srcSet = resolvedWidths
    .map((w) => `${buildUrl(src, w, QUALITY)} ${w}w`)
    .join(", ");

  const defaultSrc = buildUrl(src, defaultWidth, QUALITY);

  return (
    <img
      src={defaultSrc}
      srcSet={srcSet}
      sizes={sizes}
      alt={alt}
      className={className}
      style={style}
      width={width}
      height={height}
      loading={loading || (priority ? "eager" : "lazy")}
      fetchPriority={fetchpriority || fetchPriority || (priority ? "high" : "low")}
      decoding={decoding || (priority ? "sync" : "async")}
      onError={onError}
      {...rest}
    />
  );
};

export default OptimizedImage;
