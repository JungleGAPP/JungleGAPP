import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Match, MatchParticipant } from '@/types/match';
import { getChampionImage, getItemImage } from '@/shared/constants';

interface MatchCardProps {
  match: Match;
  userPuuid: string;
}

export function MatchCard({ match, userPuuid }: MatchCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const userParticipant = match.info.participants.find((p) => p.puuid === userPuuid);
  if (!userParticipant) return null;

  const userTeam = match.info.teams.find((t) => t.teamId === userParticipant.teamId);
  const isWin = userParticipant.win;
  const kda = ((userParticipant.kills + userParticipant.assists) / Math.max(userParticipant.deaths, 1)).toFixed(1);
  const cs = userParticipant.totalMinionsKilled + userParticipant.neutralMinionsKilled;
  const csPerMin = (cs / (match.info.gameDuration / 60)).toFixed(1);

  const timeAgo = getTimeAgo(match.info.gameCreation);

  const blueTeam = match.info.participants.filter((p) => p.teamId === 100);
  const redTeam = match.info.participants.filter((p) => p.teamId === 200);

  return (
    <Card
      className={`overflow-hidden border-l-4 ${
        isWin ? 'border-l-success bg-success/5' : 'border-l-error bg-error/5'
      } hover:bg-surface/50 transition-colors`}
    >
      {/* Collapsed View */}
      <div
        className="flex items-center gap-4 p-4 cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        {/* Match Info */}
        <div className="w-20 text-center">
          <Badge variant={isWin ? 'default' : 'destructive'} className={isWin ? 'bg-success' : 'bg-error'}>
            {isWin ? 'Victory' : 'Defeat'}
          </Badge>
          <p className="text-xs text-text-muted mt-1">{timeAgo}</p>
        </div>

        {/* Champion & Stats */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <img
              src={getChampionImage(userParticipant.championName)}
              alt={userParticipant.championName}
              className="w-16 h-16 rounded-lg"
            />
            <div className="absolute -bottom-1 -right-1 bg-background border border-border rounded px-1.5 py-0.5 text-xs font-bold">
              {userParticipant.champLevel}
            </div>
          </div>

          {/* Summoner Spells */}
          <div className="flex flex-col gap-1">
            <div className="w-6 h-6 bg-background rounded" />
            <div className="w-6 h-6 bg-background rounded" />
          </div>

          {/* Runes */}
          <div className="flex flex-col gap-1">
            <div className="w-6 h-6 bg-background rounded" />
            <div className="w-6 h-6 bg-background rounded" />
          </div>
        </div>

        {/* KDA */}
        <div className="flex-1">
          <div className="text-lg font-bold text-text-primary">
            {userParticipant.kills} / {userParticipant.deaths} / {userParticipant.assists}
          </div>
          <div className="text-sm text-text-secondary">
            {kda} KDA · {cs} CS ({csPerMin}/min)
          </div>
        </div>

        {/* GAPP Score */}
        <div className="text-center">
          <div className="text-3xl font-bold text-primary mb-1">
            {userParticipant.gappScore || 0}
          </div>
          <div className="text-xs text-text-muted">GAPP Score</div>
        </div>

        {/* Items */}
        <div className="grid grid-cols-4 gap-1">
          {[0, 1, 2, 3, 4, 5, 6].map((idx) => {
            const itemId = (userParticipant as any)[`item${idx}`];
            return (
              <div key={idx} className="w-8 h-8 bg-background/50 rounded border border-border">
                {itemId > 0 && (
                  <img
                    src={getItemImage(itemId)}
                    alt=""
                    className="w-full h-full rounded"
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Team Composition Preview */}
        <div className="flex gap-1">
          {match.info.participants
            .filter((p) => p.teamId === userParticipant.teamId)
            .slice(0, 5)
            .map((p) => (
              <img
                key={p.puuid}
                src={getChampionImage(p.championName)}
                alt={p.championName}
                className="w-6 h-6 rounded"
                title={p.summonerName}
              />
            ))}
        </div>

        <div className="flex gap-1">
          <div className="text-xs text-text-muted px-2">vs</div>
          {match.info.participants
            .filter((p) => p.teamId !== userParticipant.teamId)
            .slice(0, 5)
            .map((p) => (
              <img
                key={p.puuid}
                src={getChampionImage(p.championName)}
                alt={p.championName}
                className="w-6 h-6 rounded"
                title={p.summonerName}
              />
            ))}
        </div>

        {/* Expand Icon */}
        <div className="ml-4">
          {isExpanded ? (
            <ChevronUp className="h-5 w-5 text-text-muted" />
          ) : (
            <ChevronDown className="h-5 w-5 text-text-muted" />
          )}
        </div>
      </div>

      {/* Expanded View */}
      {isExpanded && (
        <>
          <Separator />
          <div className="p-4 bg-background/30">
            <div className="flex gap-4">
              {/* Blue Team */}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-3">
                  <Badge variant="outline" className="border-primary text-primary">
                    {isWin && userParticipant.teamId === 100 ? 'Victory' : 'Defeat'} (Blue Side)
                  </Badge>
                  <div className="text-xs text-text-muted">
                    {userTeam?.teamId === 100 && renderObjectives(userTeam.objectives)}
                  </div>
                </div>
                <div className="space-y-1">
                  {blueTeam.map((participant) => (
                    <ParticipantRow
                      key={participant.puuid}
                      participant={participant}
                      isUser={participant.puuid === userPuuid}
                    />
                  ))}
                </div>
              </div>

              {/* Red Team */}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-3">
                  <Badge variant="outline" className="border-error text-error">
                    {isWin && userParticipant.teamId === 200 ? 'Victory' : 'Defeat'} (Red Side)
                  </Badge>
                  <div className="text-xs text-text-muted">
                    {userTeam?.teamId === 200 && renderObjectives(userTeam.objectives)}
                  </div>
                </div>
                <div className="space-y-1">
                  {redTeam.map((participant) => (
                    <ParticipantRow
                      key={participant.puuid}
                      participant={participant}
                      isUser={participant.puuid === userPuuid}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </Card>
  );
}

function ParticipantRow({ participant, isUser }: { participant: MatchParticipant; isUser: boolean }) {
  const kda = ((participant.kills + participant.assists) / Math.max(participant.deaths, 1)).toFixed(1);
  const cs = participant.totalMinionsKilled + participant.neutralMinionsKilled;

  return (
    <div
      className={`flex items-center gap-2 p-2 rounded ${
        isUser ? 'bg-primary/10 border border-primary/30' : 'bg-surface/50'
      }`}
    >
      {/* Champion */}
      <img
        src={getChampionImage(participant.championName)}
        alt={participant.championName}
        className="w-8 h-8 rounded"
      />

      {/* Summoner Name */}
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-text-primary truncate">{participant.summonerName}</div>
      </div>

      {/* KDA */}
      <div className="text-xs text-text-secondary w-24 text-center">
        {participant.kills} / {participant.deaths} / {participant.assists}
      </div>

      {/* KDA Ratio */}
      <div className="text-xs font-semibold text-text-primary w-12 text-center">{kda} KDA</div>

      {/* CS */}
      <div className="text-xs text-text-secondary w-16 text-center">{cs} CS</div>

      {/* Vision */}
      <div className="text-xs text-text-secondary w-12 text-center">{participant.visionScore}</div>

      {/* Items */}
      <div className="flex gap-0.5">
        {[0, 1, 2, 3, 4, 5, 6].map((idx) => {
          const itemId = (participant as any)[`item${idx}`];
          return (
            <div key={idx} className="w-6 h-6 bg-background/50 rounded border border-border/50">
              {itemId > 0 && (
                <img
                  src={getItemImage(itemId)}
                  alt=""
                  className="w-full h-full rounded"
                />
              )}
            </div>
          );
        })}
      </div>

      {/* GAPP Score */}
      <div className="text-sm font-bold text-primary w-12 text-center">
        {participant.gappScore || 0}
      </div>
    </div>
  );
}

function getGameMode(queueId: number): string {
  const modes: Record<number, string> = {
    420: 'Solo/Duo',
    440: 'Flex',
    450: 'ARAM',
    400: 'Normal',
  };
  return modes[queueId] || 'Custom';
}

function getTimeAgo(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  return 'Just now';
}

function renderObjectives(objectives: any) {
  const items = [];
  if (objectives.baron.kills > 0) items.push(`${objectives.baron.kills}🐲`);
  if (objectives.dragon.kills > 0) items.push(`${objectives.dragon.kills}🐉`);
  if (objectives.tower.kills > 0) items.push(`${objectives.tower.kills}🗼`);
  return items.join(' ');
}
