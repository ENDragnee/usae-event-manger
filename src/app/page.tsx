"use client"
import ScoreBoard from "@/components/scoreBoard"
import HeroSection from "@/components/HeroSection"
import { Roboto } from "next/font/google"

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
  variable: "--font-roboto",
})

export default function Home() {
  return (
    <main className={`${roboto.variable} min-h-screen bg-gray-50 dark:bg-slate-950 font-sans`}>
      {/* Navbar placeholder if you have one, otherwise just top spacing */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        <HeroSection />
        <section id="scores" className="scroll-mt-20">
          <div className="flex items-center gap-4 mb-6">
            <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">
              Live Scores & Standings
            </h2>
            <div className="h-1 flex-1 bg-slate-200 dark:bg-slate-800 rounded-full" />
          </div>
          <ScoreBoard />
        </section>
      </div>
    </main>
  )
}
