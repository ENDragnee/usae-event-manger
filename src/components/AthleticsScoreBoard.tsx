"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, Timer, User } from "lucide-react"

// Mock Skeleton for better UX
const TableSkeleton = () => (
  <div className="space-y-2 animate-pulse">
    <div className="h-8 bg-slate-200 rounded w-full" />
    <div className="h-8 bg-slate-100 rounded w-full" />
    <div className="h-8 bg-slate-100 rounded w-full" />
  </div>
);

type Match = {
  _id: string
  enrichedResults: {
    playerName: string
    score: string
    isWinner: boolean
    Status: string
  }[]
  metadata: {
    type: string
    date: string
    startTime: string
    endTime: string
    distance: string
    gender: string
  }
}

const AthleticsScoreBoard: React.FC = () => {
  const [matches, setMatches] = useState<Match[]>([])
  const [selectedDistance, setSelectedDistance] = useState<string>("100m")
  const [selectedGender, setSelectedGender] = useState<string>("Male")
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchAthleticsData = async () => {
      try {
        setIsLoading(true)
        const response = await fetch("/api/athletic")
        if (!response.ok) throw new Error("Failed to fetch data")
        const data: Match[] = await response.json()
        setMatches(data)

        // Auto-select first available options if not set
        if (data.length > 0) {
          const distances = [...new Set(data.map((m) => m.metadata.distance))]
          if (!selectedDistance && distances.length > 0) setSelectedDistance(distances[0])
        }
      } catch (error) {
        console.error("Error:", error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchAthleticsData()
  }, []) // Remove dependencies to prevent infinite loops if logic changes

  const filteredMatches = matches.filter((match) => {
    const matchesDistance = !selectedDistance || match.metadata.distance === selectedDistance
    const matchesGender = !selectedGender || match.metadata.gender === selectedGender
    return matchesDistance && matchesGender
  })

  const timeToSeconds = (time: string) => {
    const [hours, minutes, seconds] = time.split(":").map(Number)
    return hours * 3600 + minutes * 60 + seconds
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card className="bg-slate-50 dark:bg-slate-900 border-none shadow-sm">
        <CardContent className="p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 w-full sm:w-auto">
            <Select onValueChange={setSelectedDistance} value={selectedDistance}>
              <SelectTrigger className="w-[180px] bg-white dark:bg-slate-800">
                <SelectValue placeholder="Distance" />
              </SelectTrigger>
              <SelectContent>
                {["100m", "200m", "400m", "4x100m", "4x400m", "800m", "1500m", "3000m"].map((d) => (
                  <SelectItem key={d} value={d}>{d}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select onValueChange={setSelectedGender} value={selectedGender}>
              <SelectTrigger className="w-[180px] bg-white dark:bg-slate-800">
                <SelectValue placeholder="Gender" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Male">Male</SelectItem>
                <SelectItem value="Female">Female</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">
            {filteredMatches.length} Event(s) Found
          </span>
        </CardContent>
      </Card>

      {isLoading ? (
        <Card><CardContent className="p-6"><TableSkeleton /></CardContent></Card>
      ) : filteredMatches.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-dashed border-slate-300">
          <p className="text-slate-500">No events found for this category.</p>
        </div>
      ) : (
        filteredMatches.map((match) => (
          <Card key={match._id} className="overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50 border-b pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CardTitle className="text-lg font-bold text-slate-800 dark:text-slate-100">
                    {match.metadata.distance} Finals
                  </CardTitle>
                  <Badge variant="outline" className="ml-2">{match.metadata.gender}</Badge>
                </div>
                <div className="flex items-center text-sm text-slate-500 gap-4">
                  <div className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {new Date(match.metadata.date).toLocaleDateString()}</div>
                  <div className="flex items-center gap-1"><Timer className="w-4 h-4" /> {match.metadata.startTime}</div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-transparent hover:bg-transparent">
                    <TableHead className="w-[80px] text-center">Rank</TableHead>
                    <TableHead>Athlete</TableHead>
                    <TableHead>Time/Score</TableHead>
                    <TableHead className="text-right pr-6">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {match.enrichedResults
                    .sort((a, b) => timeToSeconds(a.score) - timeToSeconds(b.score))
                    .map((result, idx) => (
                      <TableRow key={`${match._id}-${result.playerName}`} className={idx === 0 ? "bg-yellow-50/50 dark:bg-yellow-900/10" : ""}>
                        <TableCell className="text-center font-medium">
                          <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs ${idx === 0 ? "bg-yellow-100 text-yellow-700 font-bold" :
                              idx === 1 ? "bg-slate-100 text-slate-700" :
                                idx === 2 ? "bg-orange-100 text-orange-700" : "text-slate-500"
                            }`}>
                            {idx + 1}
                          </span>
                        </TableCell>
                        <TableCell className="font-medium flex items-center gap-2">
                          <User className="w-4 h-4 text-slate-400" /> {result.playerName}
                        </TableCell>
                        <TableCell className="font-mono text-slate-600">{result.score}</TableCell>
                        <TableCell className="text-right pr-6">
                          {result.Status === "Eliminated" ? (
                            <Badge variant="destructive" className="bg-red-100 text-red-600 hover:bg-red-100 border-red-200">Eliminated</Badge>
                          ) : (
                            <Badge className="bg-green-100 text-green-600 hover:bg-green-100 border-green-200">Qualified</Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  )
}

export default AthleticsScoreBoard
