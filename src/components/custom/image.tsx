"use client";

import { cn, getPublicUrl } from "@/lib/utils";
import NextImage, { ImageProps } from "next/image";
import React, { useCallback, useEffect, useState } from "react";

const DEFAULT_FALLBACK = "/images/placeholder/placeholder-image.webp";

export interface CustomImageProps extends Omit<ImageProps, "src"> {
  src?: ImageProps["src"] | null;
  fallbackSrc?: string;
  showLoadingEffect?: boolean;
}

const CustomImage = ({
  src,
  fallbackSrc = DEFAULT_FALLBACK,
  showLoadingEffect = true,
  alt = "Image",
  className,
  onLoad,
  onError,
  ...props
}: CustomImageProps) => {
  const resolveSrc = useCallback(
    (source?: ImageProps["src"] | null): ImageProps["src"] => {
      if (!source) return fallbackSrc || DEFAULT_FALLBACK;

      if (typeof source === "object") {
        return source;
      }

      if (typeof source === "string") {
        if (source.trim() === "") return fallbackSrc || DEFAULT_FALLBACK;

        if (
          source.startsWith("http://") ||
          source.startsWith("https://") ||
          source.startsWith("/")
        ) {
          return source;
        }

        return getPublicUrl(source);
      }

      return fallbackSrc || DEFAULT_FALLBACK;
    },
    [fallbackSrc],
  );

  const [imgSrc, setImgSrc] = useState<ImageProps["src"]>(() =>
    resolveSrc(src),
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [hasError, setHasError] = useState<boolean>(false);

  useEffect(() => {
    setImgSrc(resolveSrc(src));
    setHasError(false);
    setIsLoading(true);
  }, [src, fallbackSrc, resolveSrc]);

  return (
    <div
      className={cn("relative overflow-hidden", props.fill && "h-full w-full")}
    >
      <NextImage
        {...props}
        src={imgSrc}
        alt={alt}
        className={cn(
          "transition-all duration-300",
          showLoadingEffect && isLoading
            ? "scale-105 blur-sm grayscale"
            : "blur-0 scale-100 grayscale-0",
          className,
        )}
        loading={props.loading ?? "lazy"}
        onLoad={(e) => {
          setIsLoading(false);
          onLoad?.(e);
        }}
        onError={(e) => {
          setIsLoading(false);
          setHasError(true);
          if (imgSrc !== fallbackSrc) {
            setImgSrc(fallbackSrc);
          }
          onError?.(e);
        }}
      />
      {showLoadingEffect && isLoading && (
        <div className="bg-muted/60 absolute inset-0 -z-10 animate-pulse"></div>
      )}
    </div>
  );
};

export { CustomImage };
export default CustomImage;
