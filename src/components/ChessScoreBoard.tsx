'use client';
import { useEffect, useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { ChevronLeft, ChevronRight, Search, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";

// Simple Skeleton
const TableSkeleton = () => (
  <div className="space-y-2 animate-pulse">
    {Array(5).fill(0).map((_, i) => <div key={i} className="h-10 bg-slate-100 rounded w-full" />)}
  </div>
);

type ChessPlayer = {
  _id: string;
  UniID: string;
  Name: string;
  gender: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  points: number;
  winPercentage: number;
}

const ChessScoreBoard = () => {
  const [players, setPlayers] = useState<ChessPlayer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedGender, setSelectedGender] = useState<string>("Male");
  const [searchTerm, setSearchTerm] = useState("");

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    const fetchChessData = async () => {
      try {
        const response = await fetch('/api/chess');
        if (!response.ok) throw new Error('Failed to fetch data');
        const data = await response.json();
        setPlayers(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setIsLoading(false);
      }
    };
    fetchChessData();
  }, []);

  // Filter Logic
  const filteredPlayers = players.filter(player => {
    const matchesGender = player.gender === selectedGender;
    const matchesSearch = player.Name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesGender && matchesSearch;
  });

  // Pagination Logic
  const totalPages = Math.ceil(filteredPlayers.length / itemsPerPage);
  const paginatedPlayers = filteredPlayers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Reset page when filters change
  useEffect(() => { setCurrentPage(1) }, [selectedGender, searchTerm]);

  if (isLoading) return <Card className="p-6"><TableSkeleton /></Card>;
  if (error) return <div className="text-center text-red-500 p-4 bg-red-50 rounded-lg">Error: {error}</div>;

  return (
    <div className="space-y-4">
      {/* Controls Header */}
      <div className="flex flex-col sm:flex-row justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-xl border shadow-sm">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <Input
            placeholder="Search players..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select onValueChange={setSelectedGender} defaultValue="Male">
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select Gender" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Male">Male</SelectItem>
            <SelectItem value="Female">Female</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card className="overflow-hidden border-slate-200 shadow-sm">
        <Table>
          <TableHeader className="bg-slate-50 dark:bg-slate-950">
            <TableRow>
              <TableHead className="w-[80px] text-center font-bold">Rank</TableHead>
              <TableHead className="font-bold">Player Name</TableHead>
              <TableHead className="text-center">Played</TableHead>
              <TableHead className="text-center hidden sm:table-cell">Won</TableHead>
              <TableHead className="text-center hidden sm:table-cell">Drawn</TableHead>
              <TableHead className="text-center hidden sm:table-cell">Lost</TableHead>
              <TableHead className="text-center font-bold text-blue-600 bg-blue-50/50">Points</TableHead>
              <TableHead className="text-right">Win %</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedPlayers.length === 0 ? (
              <TableRow><TableCell colSpan={8} className="text-center h-24 text-slate-500">No players found</TableCell></TableRow>
            ) : (
              paginatedPlayers.map((player, index) => {
                const rank = (currentPage - 1) * itemsPerPage + index + 1;
                return (
                  <TableRow key={player._id} className="group">
                    <TableCell className="text-center font-medium text-slate-500">
                      {rank <= 3 ? <Trophy className={`w-4 h-4 mx-auto ${rank === 1 ? 'text-yellow-500' : rank === 2 ? 'text-slate-400' : 'text-orange-500'}`} /> : rank}
                    </TableCell>
                    <TableCell className="font-medium text-slate-900 dark:text-slate-100">{player.Name}</TableCell>
                    <TableCell className="text-center text-slate-600">{player.played}</TableCell>
                    <TableCell className="text-center text-slate-600 hidden sm:table-cell">{player.won}</TableCell>
                    <TableCell className="text-center text-slate-600 hidden sm:table-cell">{player.drawn}</TableCell>
                    <TableCell className="text-center text-slate-600 hidden sm:table-cell">{player.lost}</TableCell>
                    <TableCell className="text-center font-bold text-lg text-blue-600 bg-blue-50/30 group-hover:bg-blue-100/30 transition-colors">{player.points}</TableCell>
                    <TableCell className="text-right font-mono text-xs">{player.winPercentage}%</TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Pagination Controls */}
      <div className="flex items-center justify-between px-2">
        <div className="text-sm text-slate-500">
          Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredPlayers.length)} of {filteredPlayers.length}
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="w-4 h-4 mr-2" /> Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages || totalPages === 0}
          >
            Next <ChevronRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ChessScoreBoard;
