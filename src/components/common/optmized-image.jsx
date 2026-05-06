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
  ...rest
}) => {
  if (!src) return null;
    const WIDTHS = [320, 480, 640, 754, 960, 1280];
  const QUALITY = 60;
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
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "low"}
      decoding="async"
      onError={onError}
      {...rest}
    />
  );
};

export default OptimizedImage;
