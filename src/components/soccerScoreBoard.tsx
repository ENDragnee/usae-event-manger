import { useEffect, useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trophy, Users, LayoutList, GitMerge, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// --- Types ---
type Team = {
  Group: string;
  id: string;
  name: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gd: number;
  GoalAgainst: number;
  GoalFor: number;
  points: number;
};

type MatchPlayer = { name: string; id?: string };
type MatchResult = { isWinner: boolean; score: number };
type MatchData = {
  id: string;
  players: MatchPlayer[];
  result: MatchResult[];
  status: "Scheduled" | "Completed" | "Live";
};

// --- League Component ---
const GroupTable = ({ allTeams, loading }: { allTeams: Team[], loading: boolean }) => {
  const [selectedGroup, setSelectedGroup] = useState("A");
  const [displayedTeams, setDisplayedTeams] = useState<Team[]>([]);

  useEffect(() => {
    const filteredTeams = allTeams.filter(team =>
      team.Group?.toUpperCase().trim() === selectedGroup.toUpperCase().trim()
    );
    const sortedTeams = filteredTeams.sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      return b.gd - a.gd;
    });
    setDisplayedTeams(sortedTeams);
  }, [allTeams, selectedGroup]);

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto pb-2">
        <div className="flex space-x-2">
          {Array.from({ length: 8 }, (_, i) => String.fromCharCode(65 + i)).map((group) => (
            <button
              key={group}
              onClick={() => setSelectedGroup(group)}
              className={cn(
                "px-4 py-2 rounded-lg text-sm font-semibold transition-all",
                selectedGroup === group
                  ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
              )}
            >
              Group {group}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead className="w-[40%] font-bold text-slate-700">Team</TableHead>
              <TableHead className="text-center font-bold text-slate-700">P</TableHead>
              <TableHead className="text-center font-bold text-slate-700 hidden sm:table-cell">W</TableHead>
              <TableHead className="text-center font-bold text-slate-700 hidden sm:table-cell">D</TableHead>
              <TableHead className="text-center font-bold text-slate-700 hidden sm:table-cell">L</TableHead>
              <TableHead className="text-center font-bold text-slate-700">GD</TableHead>
              <TableHead className="text-center font-bold text-slate-900 bg-slate-100/50">Pts</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={7} className="h-24 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto text-blue-500" /></TableCell></TableRow>
            ) : displayedTeams.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="text-center py-8 text-slate-500">No teams found in Group {selectedGroup}</TableCell></TableRow>
            ) : (
              displayedTeams.map((team, idx) => (
                <TableRow key={team.id} className={cn(idx < 2 ? "bg-green-50/30" : "")}>
                  <TableCell className="font-medium flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-slate-200 text-xs flex items-center justify-center text-slate-500">{idx + 1}</span>
                    {team.name}
                  </TableCell>
                  <TableCell className="text-center text-slate-600">{team.played}</TableCell>
                  <TableCell className="text-center text-slate-600 hidden sm:table-cell">{team.won}</TableCell>
                  <TableCell className="text-center text-slate-600 hidden sm:table-cell">{team.drawn}</TableCell>
                  <TableCell className="text-center text-slate-600 hidden sm:table-cell">{team.lost}</TableCell>
                  <TableCell className="text-center font-mono text-slate-600">{team.gd > 0 ? `+${team.gd}` : team.gd}</TableCell>
                  <TableCell className="text-center font-bold text-lg text-blue-700 bg-slate-50/50">{team.points}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center gap-4 text-xs text-slate-500 px-2">
        <div className="flex items-center gap-2"><div className="w-3 h-3 bg-green-50 rounded-sm border border-green-100"></div> Promotion Zone</div>
        <div>P: Played, W: Won, D: Drawn, L: Lost, GD: Goal Difference, Pts: Points</div>
      </div>
    </div>
  );
};

// --- Tournament Bracket Components ---

const MatchCard = ({ match, roundIndex }: { match: MatchData, roundIndex: number }) => (
  <div className="relative flex flex-col justify-center w-48 sm:w-56 mb-6 z-10">
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-sm hover:shadow-md transition-shadow overflow-hidden">
      {/* Team 1 */}
      <div className={cn(
        "flex justify-between items-center px-3 py-2 border-b border-slate-100 dark:border-slate-700",
        match.status === "Completed" && match.result[0]?.isWinner ? "bg-blue-50/50 dark:bg-blue-900/20" : ""
      )}>
        <span className={cn(
          "text-sm font-medium truncate",
          match.status === "Completed" && match.result[0]?.isWinner ? "text-slate-900 font-bold" : "text-slate-500"
        )}>
          {match.players[0]?.name || 'TBD'}
        </span>
        <span className="font-mono font-bold text-sm">
          {match.result[0]?.score ?? '-'}
        </span>
      </div>
      {/* Team 2 */}
      <div className={cn(
        "flex justify-between items-center px-3 py-2",
        match.status === "Completed" && match.result[1]?.isWinner ? "bg-blue-50/50 dark:bg-blue-900/20" : ""
      )}>
        <span className={cn(
          "text-sm font-medium truncate",
          match.status === "Completed" && match.result[1]?.isWinner ? "text-slate-900 font-bold" : "text-slate-500"
        )}>
          {match.players[1]?.name || 'TBD'}
        </span>
        <span className="font-mono font-bold text-sm">
          {match.result[1]?.score ?? '-'}
        </span>
      </div>
    </div>

    {/* Connector Lines Logic */}
    {/* Line to the right (output) - Not for Final */}
    {roundIndex < 3 && (
      <div className="absolute top-1/2 -right-6 w-6 h-[2px] bg-slate-300 dark:bg-slate-600 hidden md:block" />
    )}
  </div>
);

const TournamentBracket = () => {
  const [matches, setMatches] = useState({
    round16: [], quarterFinals: [], semiFinals: [], final: []
  });
  const [loading, setLoading] = useState(true);

  // Mock data loader for visual demonstration if API fails
  useEffect(() => {
    const fetchMatches = async () => {
      try {
        // Replace with your actual API calls
        // For visual test, we allow empty or fail gracefully
        const [round16, quarterFinals, semiFinals, final] = await Promise.all([
          fetch('/api/tournament/1').then(res => res.json()).catch(() => Array(8).fill({ id: 'm', players: [{ name: 'Team A' }, { name: 'Team B' }], result: [{ score: 0 }, { score: 0 }], status: 'Scheduled' })),
          fetch('/api/tournament/2').then(res => res.json()).catch(() => Array(4).fill({ id: 'q', players: [{ name: 'TBD' }, { name: 'TBD' }], result: [], status: 'Scheduled' })),
          fetch('/api/tournament/3').then(res => res.json()).catch(() => Array(2).fill({ id: 's', players: [{ name: 'TBD' }, { name: 'TBD' }], result: [], status: 'Scheduled' })),
          fetch('/api/tournament/4').then(res => res.json()).catch(() => Array(1).fill({ id: 'f', players: [{ name: 'TBD' }, { name: 'TBD' }], result: [], status: 'Scheduled' })),
        ]);

        setMatches({ round16, quarterFinals, semiFinals, final });
      } catch (error) {
        console.error('Error', error);
      } finally {
        setLoading(false);
      }
    };
    fetchMatches();
  }, []);

  if (loading) return <div className="h-64 flex items-center justify-center"><Loader2 className="animate-spin w-8 h-8 text-blue-600" /></div>;

  const rounds = [
    { name: "Round of 16", data: matches.round16 },
    { name: "Quarter Finals", data: matches.quarterFinals },
    { name: "Semi Finals", data: matches.semiFinals },
    { name: "Grand Final", data: matches.final },
  ];

  return (
    <div className="w-full overflow-x-auto p-4 bg-slate-50/50 rounded-xl border border-slate-200">
      <div className="min-w-[800px] flex justify-between">
        {rounds.map((round, rIndex) => (
          <div key={rIndex} className="flex flex-col flex-1">
            <h3 className="text-center font-bold text-slate-400 uppercase text-xs tracking-wider mb-6">{round.name}</h3>
            <div className="flex flex-col justify-around h-full relative">
              {round.data.map((match: any, mIndex: number) => (
                <div key={mIndex} className="relative flex items-center px-2">
                  <MatchCard match={match} roundIndex={rIndex} />

                  {/* The Fork Connector Logic (CSS Lines) */}
                  {rIndex < 3 && mIndex % 2 === 0 && (
                    <div className="absolute top-1/2 -right-0 w-6 border-t-2 border-r-2 border-slate-300 dark:border-slate-600 rounded-tr-xl hidden md:block"
                      style={{ height: 'calc(50% + 24px)', transform: 'translateY(50%)' }} />
                  )}
                  {rIndex < 3 && mIndex % 2 !== 0 && (
                    <div className="absolute bottom-1/2 -right-0 w-6 border-b-2 border-r-2 border-slate-300 dark:border-slate-600 rounded-br-xl hidden md:block"
                      style={{ height: 'calc(50% + 24px)', transform: 'translateY(-50%)' }} />
                  )}

                  {/* Connector into the next round's input */}
                  {rIndex > 0 && (
                    <div className="absolute top-1/2 -left-4 w-4 h-[2px] bg-slate-300 dark:bg-slate-600 hidden md:block" />
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- Main Wrapper ---

const SoccerScoreBoard = () => {
  const [allTeams, setAllTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState<"league" | "tournament">("league");

  useEffect(() => {
    const fetchInitialData = async () => {
      setLoading(true);
      try {
        const response = await fetch("/api/groups");
        if (response.ok) {
          const data = await response.json();
          // Simplified mapping for brevity
          const formatted = data.map((t: any) => ({
            ...t, id: t.UniID || Math.random().toString(),
            name: t.Name, played: Number(t.played), won: Number(t.won),
            drawn: Number(t.drawn), lost: Number(t.lost), gd: Number(t.gd),
            points: Number(t.points), GoalFor: Number(t.goalsFor), GoalAgainst: Number(t.goalsAgainst)
          }));
          setAllTeams(formatted);
        }
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetchInitialData();
  }, []);

  return (
    <Card className="border-none shadow-none bg-transparent">
      <CardContent className="p-0">
        <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
          <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button
              onClick={() => setViewMode("league")}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all",
                viewMode === "league" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
              )}
            >
              <LayoutList className="w-4 h-4" /> League Table
            </button>
            <button
              onClick={() => setViewMode("tournament")}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all",
                viewMode === "tournament" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
              )}
            >
              <GitMerge className="w-4 h-4 rotate-90" /> Tournament
            </button>
          </div>

          {viewMode === "tournament" && (
            <Badge variant="outline" className="border-blue-200 bg-blue-50 text-blue-700 gap-1">
              <Trophy className="w-3 h-3" /> Knockout Stage
            </Badge>
          )}
        </div>

        <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
          {viewMode === "league" ? (
            <GroupTable allTeams={allTeams} loading={loading} />
          ) : (
            <TournamentBracket />
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default SoccerScoreBoard;
