"use client"

import * as React from "react"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"

export function ThemeToggle() {
  const { setTheme, theme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  // Prevent hydration mismatch
  React.useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    // Render a placeholder button to prevent layout shift during hydration
    return (
      <Button variant="ghost" size="icon" disabled className="rounded-full w-9 h-9 opacity-50">
        <Sun className="h-4 w-4" />
      </Button>
    )
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="relative rounded-full w-9 h-9 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
      title="Toggle Theme"
    >
      {/* Sun Icon (Visible in Light Mode) */}
      <Sun
        className={`h-4 w-4 text-orange-500 transition-all duration-300 absolute
          ${theme === "dark" ? "rotate-90 scale-0" : "rotate-0 scale-100"}
        `}
      />

      {/* Moon Icon (Visible in Dark Mode) */}
      <Moon
        className={`h-4 w-4 text-slate-100 transition-all duration-300 absolute
          ${theme === "dark" ? "rotate-0 scale-100" : "-rotate-90 scale-0"}
        `}
      />

      <span className="sr-only">Toggle theme</span>
    </Button>
  )
}
