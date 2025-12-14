import type React from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Trophy } from "lucide-react"

type GebetaPlayer = {
  id: number
  name: string
  wins: number
  losses: number
  seeds: number
  points: number
}

const gebetaData: GebetaPlayer[] = [
  { id: 1, name: "Player A", wins: 5, losses: 1, seeds: 48, points: 15 },
  { id: 2, name: "Player B", wins: 4, losses: 2, seeds: 42, points: 12 },
  { id: 3, name: "Player C", wins: 3, losses: 3, seeds: 36, points: 9 },
  { id: 4, name: "Player D", wins: 2, losses: 4, seeds: 30, points: 6 },
]

const GebetaScoreBoard: React.FC = () => {
  return (
    <Card className="border-none shadow-md overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-amber-700 to-amber-900 text-white">
        <CardTitle className="flex items-center gap-2">
          <div className="p-2 bg-white/20 rounded-lg"><Trophy className="w-5 h-5 text-amber-100" /></div>
          Gebeta Standings
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead className="w-[100px] text-center">Rank</TableHead>
              <TableHead>Player Name</TableHead>
              <TableHead className="text-center">Wins</TableHead>
              <TableHead className="text-center">Losses</TableHead>
              <TableHead className="text-center">Seeds Captured</TableHead>
              <TableHead className="text-center font-bold">Points</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {gebetaData.map((player, index) => (
              <TableRow key={player.id} className={index === 0 ? "bg-amber-50/50" : ""}>
                <TableCell className="text-center font-medium text-slate-500">#{index + 1}</TableCell>
                <TableCell className="font-medium text-slate-800 dark:text-slate-200">{player.name}</TableCell>
                <TableCell className="text-center text-green-600">{player.wins}</TableCell>
                <TableCell className="text-center text-red-500">{player.losses}</TableCell>
                <TableCell className="text-center text-slate-600">{player.seeds}</TableCell>
                <TableCell className="text-center font-bold text-lg">{player.points}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}

export default GebetaScoreBoard
