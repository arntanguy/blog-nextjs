"use client";
/* eslint-disable @next/next/no-img-element, jsx-a11y/alt-text -- Native images accept arbitrary source dimensions and alt is forwarded through props. */

import Image, { ImageProps } from "next/image";
import { ImgHTMLAttributes, useState } from "react";
import clsx from "clsx";
import { shimmer } from "@/app/ui/animations";

type LoadingStateProps = {
  wrapperClassName?: string;
};

function LoadingIndicator({ visible }: { visible: boolean }) {
  if (!visible) return null;

  return (
    <span
      aria-hidden="true"
      className={clsx(shimmer, "pointer-events-none absolute inset-0 bg-gray-300 dark:bg-gray-700")}
    />
  );
}

export function LoadingNextImage({
  className,
  wrapperClassName,
  onLoad,
  onError,
  ...props
}: ImageProps & LoadingStateProps) {
  const [loaded, setLoaded] = useState(false);

  return (
    <span className={clsx("relative block", wrapperClassName)}>
      <LoadingIndicator visible={!loaded} />
      <Image
        {...props}
        className={clsx(
          "transition-opacity duration-300",
          !loaded && "opacity-0",
          className,
        )}
        onLoad={(event) => {
          setLoaded(true);
          onLoad?.(event);
        }}
        onError={(event) => {
          setLoaded(true);
          onError?.(event);
        }}
      />
    </span>
  );
}

export function LoadingImage({
  className,
  wrapperClassName,
  onLoad,
  onError,
  ...props
}: ImgHTMLAttributes<HTMLImageElement> & LoadingStateProps) {
  const [loaded, setLoaded] = useState(false);

  return (
    <span className={clsx("relative block", wrapperClassName)}>
      <LoadingIndicator visible={!loaded} />
      <img
        {...props}
        className={clsx(
          "transition-opacity duration-300",
          !loaded && "opacity-0",
          className,
        )}
        onLoad={(event) => {
          setLoaded(true);
          onLoad?.(event);
        }}
        onError={(event) => {
          setLoaded(true);
          onError?.(event);
        }}
      />
    </span>
  );
}
