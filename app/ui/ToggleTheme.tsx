'use client';

import React from 'react'
import { useTheme } from "next-themes";
import { SunIcon as SunIconOutline, MoonIcon as MoonIconOutline} from '@heroicons/react/24/outline';

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme()

  return (
    <div className="ml-1 flex shrink-0 flex-col justify-center sm:ml-3">
      <button
        type="button"
        name="light-switch"
        aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        className="light-switch rounded-lg p-1.5 text-gray-500 transition-colors hover:bg-gray-300 hover:text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:hover:bg-gray-700 dark:hover:text-gray-200"
        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      >
        <SunIconOutline className="hidden h-6 w-6 dark:block" aria-hidden="true" />
        <MoonIconOutline className="h-6 w-6 dark:hidden" aria-hidden="true" />
      </button>
    </div>
  )
}
