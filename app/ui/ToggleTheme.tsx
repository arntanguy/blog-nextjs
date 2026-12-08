'use client';

import React, { useEffect, useState } from 'react'
import { useTheme } from "next-themes";
import { SunIcon as SunIconOutline, MoonIcon as MoonIconOutline} from '@heroicons/react/24/outline';

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const isDark = mounted && theme === 'dark'

  return (
    <div className="ml-1 flex shrink-0 flex-col justify-center sm:ml-3">
      <button
        type="button"
        name="light-switch"
        aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
        title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
        className="light-switch rounded-lg p-1 text-gray-500 transition-colors hover:bg-gray-300 hover:text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:hover:bg-gray-700 dark:hover:text-gray-200 sm:p-1.5"
        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      >
        <SunIconOutline className="hidden h-5 w-5 dark:block sm:h-6 sm:w-6" aria-hidden="true" />
        <MoonIconOutline className="h-5 w-5 dark:hidden sm:h-6 sm:w-6" aria-hidden="true" />
      </button>
    </div>
  )
}
