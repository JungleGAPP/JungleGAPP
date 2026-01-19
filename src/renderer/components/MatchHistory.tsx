import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Match } from '@/types/match';
import { MatchCard } from './MatchCard';
import { Filter } from 'lucide-react';

interface MatchHistoryProps {
  matches: Match[];
  userPuuid: string;
}

export function MatchHistory({ matches, userPuuid }: MatchHistoryProps) {
  // Calculate stats
  const wins = matches.filter((m) => {
    const participant = m.info.participants.find((p) => p.puuid === userPuuid);
    return participant?.win;
  }).length;

  const losses = matches.length - wins;
  const winRate = Math.round((wins / matches.length) * 100);

  return (
    <div className="flex-1 p-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-semibold text-text-primary">Last 30 games performances</h2>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="border-success text-success">
              {wins}W–{losses}L
            </Badge>
            <Badge variant="secondary" className="bg-success/20 text-success">
              {winRate}% Winrate
            </Badge>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-surface border border-border cursor-pointer hover:bg-surface/80">
            <Filter className="h-4 w-4 text-text-secondary" />
            <span className="text-sm text-text-secondary">Filters</span>
          </div>
        </div>
      </div>

      {/* Performance Summary */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-surface rounded-lg p-4 border border-border">
          <div className="text-center">
            <div className="text-3xl font-bold text-primary mb-1">2.9</div>
            <div className="text-xs text-text-muted mb-2">KDA</div>
            <div className="flex items-center justify-center gap-2 text-xs text-text-secondary">
              <span className="text-success">56%</span>
              <span>14W–11L</span>
            </div>
          </div>
        </div>

        <div className="bg-surface rounded-lg p-4 border border-border">
          <div className="text-center">
            <div className="text-3xl font-bold text-primary mb-1">3.0</div>
            <div className="text-xs text-text-muted mb-2">KDA</div>
            <div className="flex items-center justify-center gap-2 text-xs text-text-secondary">
              <span className="text-error">40%</span>
              <span>2W–3L</span>
            </div>
          </div>
        </div>

        <div className="bg-surface rounded-lg p-4 border border-border">
          <div className="text-center">
            <div className="text-3xl font-bold text-primary mb-1">5.6/10</div>
            <div className="text-xs text-text-muted mb-2">Average rank</div>
            <div className="flex items-center justify-center gap-2">
              <Badge variant="secondary" className="bg-warning/20 text-warning text-xs">
                MVP x2
              </Badge>
              <Badge variant="secondary" className="bg-accent/20 text-accent text-xs">
                ACE x5
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Match List */}
      <ScrollArea className="h-[calc(100vh-400px)]">
        <div className="space-y-3">
          {matches.map((match) => (
            <MatchCard key={match.metadata.matchId} match={match} userPuuid={userPuuid} />
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
