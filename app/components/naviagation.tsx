'use client';

import ThemeToggle from '@/app/ui/ToggleTheme';
import Link from 'next/link';
import { AcademicCapIcon, Square2StackIcon } from '@heroicons/react/24/outline'; 
import { teko, prozaLibre } from '@/app/ui/fonts';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import clsx from 'clsx';

function formatPathSegment(segment: string) {
  return segment
    .replace(/^\d{4}-\d{2}-\d{2}-?/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getBreadcrumbs(pathname: string, pageTitle?: string) {
  if (pathname === '/') {
    return ['Portfolio'];
  }

  const segments = pathname.split('/').filter(Boolean);
  const breadcrumbs = [segments[0] === 'blog' ? 'Blog' : formatPathSegment(segments[0])];

  if (segments[1] === 'posts') {
    breadcrumbs.push('Posts', pageTitle || formatPathSegment(segments[2] || ''));
  } else if (segments[1] === 'tags') {
    breadcrumbs.push('Tags', formatPathSegment(segments[2] || ''));
  } else if (segments.length > 1) {
    breadcrumbs.push(...segments.slice(1).map(formatPathSegment));
  }

  return breadcrumbs;
}

export default function Navigation() {
  const currentPath = usePathname();
  const [pageTitle, setPageTitle] = useState('');

  useEffect(() => {
    const updatePageTitle = () => {
      const title = document.title.replace(/\s*\|\s*Arnaud Tanguy$/, '').trim();
      setPageTitle(
        currentPath.startsWith('/blog/posts/') && title !== 'Portfolio' ? title : '',
      );
    };

    updatePageTitle();
    const titleElement = document.querySelector('title');
    const observer = titleElement
      ? new MutationObserver(updatePageTitle)
      : undefined;

    observer?.observe(titleElement!, { childList: true });

    return () => observer?.disconnect();
  }, [currentPath]);

  const breadcrumbs = getBreadcrumbs(currentPath, pageTitle);

  // Todo get current page path and highlight it if it matches one of the url
  const links = [
    { label: 'Portfolio', href: '/', icon: AcademicCapIcon },
    { label: 'Blog', href: '/blog', icon: Square2StackIcon },
  ];

  return (
    <nav
      aria-label="Primary navigation"
      className="sticky top-0 z-40 flex min-h-10 items-center justify-between border-b border-gray-300/70 bg-gray-200/95 px-1 shadow-sm backdrop-blur-md dark:border-gray-700/70 dark:bg-gray-800/95 sm:min-h-12 sm:px-2"
    >
      <ul className="flex min-w-0 items-center gap-1">
        {links.map((link) => {
          const IconComponent = link.icon;
          const isCurrentPath =
            link.href === '/'
              ? currentPath === '/'
              : currentPath === link.href || currentPath.startsWith(`${link.href}/`);

          return (
            <li key={link.label}>
              <Link
                href={link.href}
                aria-current={isCurrentPath ? 'page' : undefined}
                aria-label={link.label}
                title={link.label}
                className={clsx(
                  `${prozaLibre.className} flex items-center rounded-lg px-1.5 py-1 text-sm font-semibold tracking-tight transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 sm:px-3 sm:py-2 sm:text-base lg:text-lg lg:tracking-wider`,
                  isCurrentPath
                    ? 'bg-gray-300 text-gray-800 dark:bg-gray-700 dark:text-gray-100'
                    : 'text-gray-600 hover:bg-gray-300 hover:text-gray-800 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-100',
                )}
              >
                <IconComponent className="h-4 w-4 shrink-0 sm:mr-2 sm:h-6 sm:w-6" aria-hidden="true" />
                <span className="sr-only sm:not-sr-only">{link.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <ol
        aria-label="Breadcrumb"
        className="mx-2 flex min-w-0 flex-1 items-center justify-end gap-1 overflow-hidden text-[10px] text-gray-500 dark:text-gray-400 sm:mx-4 sm:justify-center sm:gap-2 sm:text-xs"
      >
        {breadcrumbs.map((breadcrumb, index) => (
          <li key={`${breadcrumb}-${index}`} className="flex min-w-0 items-center gap-1 sm:gap-2">
            {index > 0 && (
              <span aria-hidden="true" className={index > 1 ? 'hidden sm:inline' : undefined}>
                /
              </span>
            )}
            <span
              aria-current={index === breadcrumbs.length - 1 ? 'page' : undefined}
              className={clsx(
                'truncate',
                index === breadcrumbs.length - 1
                  ? 'font-semibold text-gray-700 dark:text-gray-200'
                  : 'hidden sm:inline',
              )}
            >
              {breadcrumb}
            </span>
          </li>
        ))}
      </ol>
      <ThemeToggle />
    </nav>
  );
}
