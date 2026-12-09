import { Post } from "@/app/blog/lib/definitions";
import { LoadingNextImage } from "@/app/components/LoadingImage";
import { teko, prozaLibre } from '@/app/ui/fonts';
import BlogBanner from "@/app/components/BlogBanner";

export default function PostHero({post} : { post: Post })
{
  const dateFmt = new Date(post.date).toLocaleDateString(); 

  return (
    <BlogBanner image={post.coverImage} imageAlt={post.title} imageHref="/blog">
      <p className={`${prozaLibre.className} text-xs font-semibold uppercase tracking-[0.3em] text-orange-300 sm:text-sm`}>
        Field notes
      </p>
      <h1 className={`${teko.className} mt-2 text-4xl font-bold uppercase leading-none tracking-wide text-white sm:text-5xl lg:text-7xl`}>
        {post.title}
      </h1>
      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
        <div className="flex items-center gap-3">
          <div className="relative h-10 w-10 overflow-hidden rounded-full border-2 border-white/70">
            <LoadingNextImage
              className="object-cover"
              src={post.author.picture}
              alt={post.author.name}
              fill
              sizes="40px"
              wrapperClassName="h-full w-full"
            />
          </div>
          <h2 className={`${prozaLibre.className} text-sm font-semibold uppercase tracking-wide text-white sm:text-base`}>
            {post.author.name}
          </h2>
        </div>
        <span className="hidden h-5 w-px bg-white/40 sm:block" />
        <time className={`${prozaLibre.className} text-sm uppercase tracking-wide text-white/80 sm:text-base`} dateTime={post.date}>
          {dateFmt}
        </time>
      </div>
    </BlogBanner>
  );
}

