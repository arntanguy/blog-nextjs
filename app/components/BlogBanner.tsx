import Link from "next/link";
import { LoadingNextImage } from "@/app/components/LoadingImage";

type Props = {
  image: string;
  imageAlt: string;
  children: React.ReactNode;
  imageHref?: string;
  align?: "center" | "bottom";
};

export default function BlogBanner({
  image,
  imageAlt,
  children,
  imageHref,
  align = "bottom",
}: Props) {
  const imageElement = (
    <LoadingNextImage
      src={image}
      alt={imageAlt}
      fill
      priority
      className="object-cover transition-transform duration-700 ease-out"
      sizes="100vw"
      wrapperClassName="absolute inset-0"
    />
  );

  return (
    <header className="relative isolate min-h-[26rem] overflow-hidden sm:min-h-[32rem] lg:min-h-[40rem]">
      {imageHref ? (
        <Link href={imageHref} className="absolute inset-0" aria-label="Return to the blog">
          {imageElement}
        </Link>
      ) : (
        imageElement
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_20%,rgba(0,0,0,0.28)_100%)]" />
      <div
        className={`relative flex min-h-[26rem] items-end px-4 py-8 sm:min-h-[32rem] sm:px-8 sm:py-12 lg:min-h-[40rem] lg:px-12 lg:py-16 ${
          align === "center" ? "items-center justify-center text-center" : "justify-start"
        }`}
      >
        <div className="w-full max-w-6xl">
          <div className="max-w-4xl rounded-2xl border border-white/20 bg-black/25 p-5 text-white shadow-2xl backdrop-blur-md sm:p-8 lg:p-10">
            {children}
          </div>
        </div>
      </div>
    </header>
  );
}
