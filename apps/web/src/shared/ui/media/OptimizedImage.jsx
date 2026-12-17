import { useEffect, useState, useMemo, useRef } from "react";

const DEFAULT_FALLBACK = "/uploads/products/pallets/pallets-1770374237161-67758_medium.webp";

function getNetworkTier() {
  if (typeof navigator === "undefined") return "fast";
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (!conn) return "fast";
  if (conn.saveData || conn.effectiveType === "slow-2g" || conn.effectiveType === "2g") {
    return "constrained";
  }
  if (conn.effectiveType === "3g") {
    return "medium";
  }
  return "fast";
}

function getBaseUploadWebp(url) {
  if (typeof url !== "string" || !url.startsWith("/uploads/") || !url.endsWith(".webp")) {
    return null;
  }
  if (url.endsWith("_thumb.webp")) return url.slice(0, -"_thumb.webp".length);
  if (url.endsWith("_medium.webp")) return url.slice(0, -"_medium.webp".length);
  return url.slice(0, -".webp".length);
}

/**
 * OptimizedImage component with synchronized loading state, network-adaptive
 * WebP sizing (Save-Data / 2G / 3G awareness), shimmer skeleton, and optional
 * instant LCP mode (no opacity hide or skeleton delay).
 */
export default function OptimizedImage({
  src,
  alt,
  className = "",
  style,
  width,
  height,
  sizes = "(max-width: 600px) 100vw, (max-width: 1200px) 50vw, 33vw",
  onError: customOnError,
  onLoad: customOnLoad,
  fallbackSrc,
  loading = "lazy",
  decoding = "async",
  fetchPriority,
  wrapperClassName = "",
  showSkeleton = true,
  instant = false,
  ...props
}) {
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(instant);
  const imgRef = useRef(null);
  const networkTier = useMemo(() => getNetworkTier(), []);

  // Compute a primitive key/URL for src
  const initialUrl = useMemo(() => {
    if (typeof src === "object" && src !== null) {
      return src.local || src.url || null;
    }
    if (typeof src === "string" && src.trim()) {
      return src.trim();
    }
    return null;
  }, [src]);

  // Reset tracking when source URL changes
  useEffect(() => {
    setHasError(false);
    setIsLoaded(instant);
  }, [initialUrl, instant]);

  // Check if image is already cached/complete in browser
  useEffect(() => {
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setIsLoaded(true);
    }
  }, [initialUrl]);

  const activeFallback = fallbackSrc || DEFAULT_FALLBACK;

  const handleLoad = (e) => {
    setIsLoaded(true);
    if (typeof customOnLoad === "function") {
      customOnLoad(e);
    }
  };

  const handleError = (e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.srcset = "";
    if (e.currentTarget.src !== activeFallback) {
      e.currentTarget.src = activeFallback;
    }
    setHasError(true);
    setIsLoaded(true);
    if (typeof customOnError === "function") {
      customOnError(e);
    }
  };

  const rawSrc = hasError || !initialUrl ? activeFallback : initialUrl;

  const { finalSrc, computedSrcSet } = useMemo(() => {
    if (props.srcSet) {
      return { finalSrc: rawSrc, computedSrcSet: props.srcSet };
    }
    if (hasError) {
      return { finalSrc: rawSrc, computedSrcSet: undefined };
    }
    const base = getBaseUploadWebp(rawSrc);
    if (!base) {
      return { finalSrc: rawSrc, computedSrcSet: undefined };
    }

    // Amazon-inspired network adaptation: constrain image weight on 2G/Save-Data/3G
    if (networkTier === "constrained") {
      return {
        finalSrc: `${base}_thumb.webp`,
        computedSrcSet: undefined,
      };
    }
    if (networkTier === "medium") {
      return {
        finalSrc: `${base}_medium.webp`,
        computedSrcSet: `${base}_thumb.webp 400w, ${base}_medium.webp 800w`,
      };
    }

    const isFullUpload = !rawSrc.includes("_thumb.webp") && !rawSrc.includes("_medium.webp");
    if (isFullUpload) {
      return {
        finalSrc: rawSrc,
        computedSrcSet: `${base}_thumb.webp 400w, ${base}_medium.webp 800w, ${base}.webp 1600w`,
      };
    }
    return {
      finalSrc: rawSrc,
      computedSrcSet: `${base}_thumb.webp 400w, ${base}_medium.webp 800w`,
    };
  }, [rawSrc, hasError, networkTier, props.srcSet]);

  const hasExplicitSize = Boolean(width && height);
  const shouldShowSkeleton = showSkeleton && !instant && !isLoaded;

  return (
    <div
      className={`relative overflow-hidden ${
        wrapperClassName || (hasExplicitSize ? "inline-block" : "w-full h-full")
      }`}
      style={hasExplicitSize ? { width: `${width}px`, height: `${height}px` } : undefined}
    >
      {/* Synchronized Shimmer Skeleton Placeholder */}
      {shouldShowSkeleton && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-slate-200/80 dark:bg-white/10 animate-pulse z-0 pointer-events-none"
        />
      )}

      {/* Optimized Image with instant LCP option or smooth fade-in */}
      <img
        ref={imgRef}
        src={finalSrc}
        srcSet={computedSrcSet}
        alt={alt || "Industrial Plastic Product"}
        className={`${className} ${
          instant || isLoaded ? "opacity-100" : "opacity-0"
        } ${instant ? "" : "transition-opacity duration-300 ease-out"} relative z-0`.trim()}
        style={style}
        width={width}
        height={height}
        sizes={sizes}
        loading={loading}
        decoding={instant ? "sync" : decoding}
        fetchPriority={fetchPriority}
        referrerPolicy="no-referrer"
        onLoad={handleLoad}
        onError={handleError}
        {...props}
      />
    </div>
  );
}
