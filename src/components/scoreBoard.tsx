"use client"
import React from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import SoccerScoreBoard from "@/components/soccerScoreBoard"
import AthleticsScoreBoard from "@/components/AthleticsScoreBoard"
import ChessScoreBoard from "@/components/ChessScoreBoard"
import GebetaScoreBoard from "@/components/GebetaScoreBoard"
import TaekwondoScoreBoard from "@/components/TaekwondoScoreBoard"
// Import other components...

const sports = [
  { id: "Soccer", label: "Soccer", icon: "⚽" },
  { id: "Athletics", label: "Athletics", icon: "🏃" },
  { id: "Chess", label: "Chess", icon: "♟️" },
  { id: "Gebeta", label: "Gebeta", icon: "🎲" },
  { id: "Taekwondo", label: "Taekwondo", icon: "🥋" },
]

const ScoreBoard = () => {
  return (
    <div className="w-full bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-4 sm:p-6">
      <Tabs defaultValue="Soccer" className="space-y-6">
        <div className="w-full overflow-x-auto pb-2 scrollbar-hide">
          <TabsList className="inline-flex h-12 items-center justify-start rounded-lg bg-slate-100 dark:bg-slate-800 p-1 text-slate-500 dark:text-slate-400">
            {sports.map((sport) => (
              <TabsTrigger
                key={sport.id}
                value={sport.id}
                className="inline-flex items-center justify-center whitespace-nowrap rounded-md px-6 py-2.5 text-sm font-medium ring-offset-white transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-white data-[state=active]:text-slate-950 data-[state=active]:shadow-sm dark:ring-offset-slate-950 dark:data-[state=active]:bg-slate-950 dark:data-[state=active]:text-slate-50"
              >
                <span className="mr-2">{sport.icon}</span>
                {sport.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <TabsContent value="Soccer" className="animate-in fade-in-50 zoom-in-95 duration-300">
          <SoccerScoreBoard />
        </TabsContent>
        <TabsContent value="Athletics" className="animate-in fade-in-50 zoom-in-95 duration-300">
          <AthleticsScoreBoard />
        </TabsContent>
        <TabsContent value="Chess" className="animate-in fade-in-50 zoom-in-95 duration-300">
          <ChessScoreBoard />
        </TabsContent>
        <TabsContent value="Gebeta" className="animate-in fade-in-50 zoom-in-95 duration-300">
          <GebetaScoreBoard />
        </TabsContent>
        <TabsContent value="Taekwondo" className="animate-in fade-in-50 zoom-in-95 duration-300">
          <TaekwondoScoreBoard />
        </TabsContent>
        {/* Add other TabsContents here */}
      </Tabs>
    </div>
  )
}

export default ScoreBoard
