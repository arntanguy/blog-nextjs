"use client";
/* eslint-disable @next/next/no-img-element -- Markdown images need their natural dimensions. */

import Markdown from 'markdown-to-jsx'
import Link from 'next/link'
import Carousel from '@/app/components/Carousel'
import Video from '@/app/components/video'
import { LoadingImage } from '@/app/components/LoadingImage'
import { Post } from '@/app/blog/lib/definitions';
import React from 'react';
import Strava from '@/app/components/Strava'
import FullWidth from '@/app/components/FullWidth';
import clsx from 'clsx';
import ImageLightbox from '@/app/components/ImageLightbox';
import { useState } from 'react';

export function MarkdownImage({ src, caption, credits, fullWidth = false } : { src: string, caption: string, credits?: string, fullWidth?: boolean }) {
  const [open, setOpen] = useState(false);
  return <>
          <FullWidth fullWidth={fullWidth} padding={false} >
          <figure className={ clsx("not-prose my-6 overflow-hidden rounded-xl bg-white shadow-lg dark:bg-gray-800", fullWidth ? "w-full" : "mx-auto max-w-4xl") }>
            <button
              type="button"
              className="group relative block w-full cursor-zoom-in text-left focus:outline-none focus:ring-2 focus:ring-primary dark:focus:ring-primaryDark"
              onClick={() => setOpen(true)}
              aria-label={`Open ${caption || "image"} fullscreen`}
            >
              <LoadingImage
                src={src}
                alt={caption}
                className="block h-auto w-full object-contain group-hover:scale-[1.02]"
                wrapperClassName="w-full"
              />
            </button>
            { (caption || credits) &&
              <figcaption className="border-t border-gray-200/80 px-4 py-3 dark:border-gray-700/80">
              { caption && <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{ caption }</p> }
              { credits && <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">Credits: {credits}</p> }
              </figcaption>
            }
          </figure>
          </FullWidth>
          {open && (
            <ImageLightbox
              items={[{ src, alt: caption, title: caption, description: credits ? `Credits: ${credits}` : undefined }]}
              index={0}
              onClose={() => setOpen(false)}
              onPrevious={() => {}}
              onNext={() => {}}
            />
          )}
        </>;
} 

export function MarkdownImg( { title, alt, src } : { title: string, alt: string, src: string } )
{
  return <MarkdownImage src={src} caption={title} fullWidth={false} />
}

export function ReplacePwithDiv( { children } : { children: React.ReactNode } )
{
  return <div>{children}</div>
}

/*
 * Converts from markdown to JSX with curtom react components support
 *
 * NOTE: in order for custom components to render as expected,
 * they should be wrapped in <div className="not-prose"></div>
 */

export function MarkdownToReact({ post } : { post: Post }) {
  const markdown = post.content;

  // Carousel image data is stored in the markdown frontmatter
  // Create a new component that forwards this data to the Carousel component
  const CarouselWithData = ({ name, fullWidth = true } : { name: string, fullWidth?: boolean } ) => 
{
    if(post.carousels && post.carousels[name])
  {
      const carousel = post.carousels[name];
      // Wrap in not-prose to prevent the prose style from messing up the carousel layout
      return <div className="not-prose"><Carousel carousel={carousel} fullWidth={fullWidth} mediaClassName="bg-transparent" /></div>;
    }
    else
  {
      throw Error("Carousel " + name + " not found in post " + post.slug);
    }
  };

  return <Markdown
    options={{
      forceBlock: true,
      forceInline: false,
      // These components should be wrapped in className="not-pose" when appropriate
      overrides: {
        Link: {
          component: Link
        },
        Video: {
          component: Video
        },
        Carousel: {
          component: CarouselWithData
        },
        Image: {
          component: MarkdownImage
        },
        Strava: {
          component: Strava
        },
        img: {
          component: MarkdownImg
        },
        // FIXME: content gets warped in <p> tag, which is not allowed
        // since we cannot have <div> in <p> tags
        // For now replace every <p> tag with <div>
        // Ultimately this should be solved upstream, maybe my warping custom components in div automatically
        p: {
          component: ReplacePwithDiv
        }
      },
    }}>{markdown}</Markdown>;
}
