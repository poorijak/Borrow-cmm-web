"use client";

import { cn, getPublicUrl } from "@/lib/utils";
import NextImage, { ImageProps } from "next/image";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { boolean } from "zod";

const DEFAULT_FALLBACK = "/images/placeholder/placeholder-image.webp";

export interface CustomImageProps extends Omit<ImageProps, "src"> {
  src?: ImageProps["src"] | Blob | File | null;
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
  const [blobUrl, setBlobUrl] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && src instanceof Blob) {
      const url = URL.createObjectURL(src);
      setBlobUrl(url);
      return () => {
        URL.revokeObjectURL(url);
      };
    }
  }, [src]);

  const resolveSrc = useMemo((): ImageProps["src"] => {
    if (blobUrl) return blobUrl;

    if (!src) return fallbackSrc || DEFAULT_FALLBACK;

    if (typeof src === "object") {
      if (src instanceof Blob) return fallbackSrc || DEFAULT_FALLBACK;
      console.log("src", src);
      return src;
    }

    if (typeof src === "string") {
      if (src.trim() === "") return fallbackSrc || DEFAULT_FALLBACK;
      if (
        src.startsWith("blob:") ||
        src.startsWith("data:") ||
        src.startsWith("http://") ||
        src.startsWith("https://") ||
        src.startsWith("/")
      ) {
        return src;
      }

      return getPublicUrl(src);
    }

    return fallbackSrc || DEFAULT_FALLBACK;
  }, [src, blobUrl, fallbackSrc]);

  const [imgSrc, setImgSrc] = useState<ImageProps["src"]>(resolveSrc);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [hasError, setHasError] = useState<boolean>(false);

  useEffect(() => {
    setImgSrc(resolveSrc);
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
            ? "scale-105 blur-sm"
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
        <div className="bg-muted absolute inset-0 overflow-hidden rounded-md">
          <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-linear-to-r from-transparent via-white/80"></div>
        </div>
      )}
    </div>
  );
};

export { CustomImage };
export default CustomImage;
