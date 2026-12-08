import { Post } from "@/app/blog/lib/definitions";
import { teko, prozaLibre } from '@/app/ui/fonts';
import BlogBanner from "@/app/components/BlogBanner";

export default function TagHero({tag, posts} : { tag: string, posts: Post[] })
{
  // select a random post to display its image as hero image
  const post = posts[Math.floor(Math.random() * posts.length)];

  return (
    <BlogBanner
      image={post?.coverImage || "/header.jpg"}
      imageAlt={post?.title || `Posts tagged ${tag}`}
      imageHref="/blog"
    >
      <p className={`${prozaLibre.className} text-xs font-semibold uppercase tracking-[0.3em] text-orange-300 sm:text-sm`}>
        Collection
      </p>
      <h1 className={`${teko.className} mt-2 text-5xl font-bold uppercase leading-none tracking-wide text-white sm:text-6xl lg:text-8xl`}>
        {tag}
      </h1>
      <p className={`${prozaLibre.className} mt-5 text-sm uppercase tracking-wider text-white/80 sm:text-base`}>
        {posts.length} post{posts.length > 1 ? "s" : ""} tagged
      </p>
    </BlogBanner>
  );
}

