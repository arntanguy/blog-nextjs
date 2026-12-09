"use client";
/* eslint-disable @next/next/no-img-element -- Native dimensions preserve the masonry layout. */

import { useMemo, useState } from "react";
import { CarouselImage, CarouselType } from "@/app/blog/lib/definitions";
import ImageLightbox, { LightboxItem } from "@/app/components/ImageLightbox";
import FullWidth from "@/app/components/FullWidth";
import ReactPlayer from "react-player";
import clsx from "clsx";
import { LoadingImage } from "@/app/components/LoadingImage";

type MediaPlayerProps = {
  image: CarouselImage;
  onOpen?: () => void;
  className?: string;
  showTitle?: boolean;
};

export function MediaPlayer({ image, onOpen, className = "", showTitle = true }: MediaPlayerProps) {
  if (image.type === "video") {
    return (
      <div className={`overflow-hidden rounded-xl bg-neutral-200 shadow-lg dark:bg-neutral-800 ${className}`}>
        <div className="relative aspect-video w-full">
          <ReactPlayer
            className="absolute inset-0 [&>div]:!h-full [&>div]:!w-full [&_iframe]:!h-full [&_iframe]:!w-full"
            url={image.url}
            width="100%"
            height="100%"
            controls
          />
        </div>
        {showTitle && (image.title || image.description) && (
          <Caption title={image.title} description={image.description} />
        )}
      </div>
    );
  }

  return (
    <figure
      className={`mb-6 overflow-hidden rounded-xl bg-white shadow-lg dark:bg-gray-800 ${className}`}
    >
      {onOpen ? (
        <button
          type="button"
          className="group relative block w-full cursor-zoom-in text-left focus:outline-none focus:ring-2 focus:ring-primary dark:focus:ring-primaryDark"
          onClick={onOpen}
          aria-label={`Open ${image.title || "image"} fullscreen`}
        >
          <LoadingImage
            src={image.url}
            alt={image.title || image.description || ""}
            className="block h-auto w-full object-contain transition duration-500 group-hover:scale-[1.02]"
            wrapperClassName="w-full"
          />
        </button>
      ) : (
        <LoadingImage
          src={image.url}
          alt={image.title || image.description || ""}
          className="block h-full w-full object-contain"
          wrapperClassName="h-full w-full"
        />
      )}
      {showTitle && (image.title || image.description) && (
        <Caption title={image.title} description={image.description} />
      )}
    </figure>
  );
}

function Caption({ title, description }: Pick<CarouselImage, "title" | "description">) {
  return (
    <figcaption className="border-t border-gray-200/80 px-4 py-3 dark:border-gray-700/80">
      {title && <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{title}</h3>}
      {description && <p className="mt-1 text-sm leading-relaxed text-gray-600 dark:text-gray-300">{description}</p>}
    </figcaption>
  );
}

export default function Carousel({
  carousel,
  fullWidth = true,
  background = true,
  showTitle = true,
  mediaClassName = "",
}: {
  carousel: CarouselType;
  fullWidth?: boolean;
  background?: boolean;
  showTitle?: boolean;
  mediaClassName?: string;
}) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  const images = useMemo(
    () =>
      carousel.images.map((image) => ({
        ...image,
        url: carousel.basePath && !image.url.startsWith("/")
          ? `${carousel.basePath}/${image.url}`
          : image.url,
      })),
    [carousel.basePath, carousel.images],
  );
  const lightboxItems: LightboxItem[] = images
    .filter((image) => image.type !== "video")
    .map((image) => ({
      src: image.url,
      alt: image.title || image.description || "",
      title: image.title,
      description: image.description,
    }));

  return (
    <>
      <FullWidth fullWidth={fullWidth}>
        <div
          className={clsx(
            "relative isolate w-full overflow-hidden py-12 sm:py-16 lg:py-20",
            background && "bg-gradient-to-b from-transparent via-gray-300/60 to-transparent dark:via-gray-700/60",
          )}
        >
          <div className="relative mx-auto max-w-6xl px-3 sm:px-6 lg:px-8">
            {(carousel.title || carousel.description) && (
              <header className="mx-auto mb-8 max-w-3xl text-center">
                {carousel.title && <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{carousel.title}</h2>}
                {carousel.description && <p className="mt-2 text-base text-gray-600 dark:text-gray-300">{carousel.description}</p>}
              </header>
            )}
            <div className="columns-1 gap-6 sm:columns-2 lg:columns-3">
              {images.map((image, index) => {
                const imageIndex = images
                  .slice(0, index)
                  .filter((item) => item.type !== "video").length;
                const visibilityClass = expanded
                  ? ""
                  : index < 4
                    ? ""
                    : index < 6
                      ? "hidden sm:block"
                      : index < 9
                        ? "hidden lg:block"
                        : "hidden";
                return (
                  <div
                    key={`${image.url}-${index}`}
                    className={`break-inside-avoid ${visibilityClass}`}
                    style={{ columnSpan: image.large ? "all" : "none" }}
                  >
                    <MediaPlayer
                      image={image}
                      className={mediaClassName}
                      showTitle={showTitle}
                      onOpen={() => setSelectedIndex(imageIndex)}
                    />
                  </div>
                );
              })}
            </div>
            {(expanded || images.length > 4) && (
              <>
                <div className="mt-8 flex justify-center sm:hidden">
                  <ExpandButton expanded={expanded} onClick={() => setExpanded((current) => !current)} />
                </div>
                {(expanded || images.length > 6) && (
                  <div className="mt-8 hidden justify-center sm:flex lg:hidden">
                    <ExpandButton expanded={expanded} onClick={() => setExpanded((current) => !current)} />
                  </div>
                )}
                {(expanded || images.length > 9) && (
                  <div className="mt-8 hidden justify-center lg:flex">
                    <ExpandButton expanded={expanded} onClick={() => setExpanded((current) => !current)} />
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </FullWidth>
      {selectedIndex !== null && (
        <ImageLightbox
          items={lightboxItems}
          index={selectedIndex}
          onClose={() => setSelectedIndex(null)}
          onPrevious={() =>
            setSelectedIndex((current) => {
              if (current === null) return null;
              const previous = current - 1;
              return previous < 0 ? lightboxItems.length - 1 : previous;
            })
          }
          onNext={() =>
            setSelectedIndex((current) => {
              if (current === null) return null;
              const next = current + 1;
              return next >= lightboxItems.length ? 0 : next;
            })
          }
        />
      )}
    </>
  );
}

function ExpandButton({ expanded, onClick }: { expanded: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={expanded}
      className="rounded-full border border-gray-500/50 bg-white/70 px-5 py-2 text-sm font-semibold text-gray-800 shadow-sm backdrop-blur transition hover:bg-white focus:outline-none focus:ring-2 focus:ring-primary dark:border-gray-400/40 dark:bg-gray-900/50 dark:text-gray-100 dark:hover:bg-gray-900"
    >
      {expanded ? "Show fewer images" : "Show more images"}
    </button>
  );
}
