import { Card } from '@/components/ui/card';
import { SummonerProfile, ChampionStats, RoleStats, PerformanceData } from '@/types/match';
import { Trophy, TrendingUp } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { getRankedCrestImage, getChampionImage, getProfileIconImage } from '@/shared/constants';

interface SummonerSidebarProps {
  profile: SummonerProfile;
  championStats: ChampionStats[];
  roleStats: RoleStats[];
  performanceData: PerformanceData[];
}

export function SummonerSidebar({
  profile,
  championStats,
  roleStats,
  performanceData,
}: SummonerSidebarProps) {
  const totalGames = profile.wins + profile.losses;
  const winRate = Math.round((profile.wins / totalGames) * 100);
  const lpChange30d = 274; // Mock data
  const lpChange7d = 204; // Mock data

  return (
    <div className="w-80 space-y-4 p-4 bg-background overflow-y-auto">
      {/* Ranked Solo */}
      <Card className="p-4 bg-surface border-border">
        <div className="flex items-center gap-2 mb-3">
          <Trophy className="h-4 w-4 text-text-secondary" />
          <h3 className="text-sm font-semibold text-text-primary">Ranked Solo</h3>
        </div>

        <div className="text-center mb-4">
          <div className="mb-2">
            <img
              src={getRankedCrestImage(profile.tier)}
              alt={profile.tier}
              className="w-20 h-20 mx-auto"
              onError={(e) => {
                e.currentTarget.src = getRankedCrestImage('UNRANKED');
              }}
            />
          </div>
          <h2 className="text-xl font-bold text-text-primary">
            {profile.tier} {profile.rank} - {profile.leaguePoints} LP
          </h2>
          <p className="text-sm text-text-secondary">
            {profile.wins}W - {profile.losses}L ({winRate}%)
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-text-secondary">LADDER RANK</span>
            <span className="text-text-primary font-semibold">842,757th (47.22%)</span>
          </div>

          <div className="flex gap-2 text-xs">
            <div className="flex items-center gap-1 text-success">
              <TrendingUp className="h-3 w-3" />
              <span>Last 30d</span>
              <span className="font-semibold">▲ {lpChange30d} LP</span>
            </div>
            <div className="flex items-center gap-1 text-success">
              <TrendingUp className="h-3 w-3" />
              <span>Last 7d</span>
              <span className="font-semibold">▲ {lpChange7d} LP</span>
            </div>
          </div>
        </div>

        {/* Performance Graph */}
        <div className="mt-4 h-24 border-t border-b border-border/50 py-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={performanceData}>
              <XAxis dataKey="date" hide />
              <YAxis hide domain={[0, 100]} />
              <Line
                type="monotone"
                dataKey="lp"
                stroke="#6366f1"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-2 text-center">
          <p className="text-xs text-text-secondary">
            <span className="text-warning font-semibold">PEAK</span>{' '}
            <span className="text-text-primary font-semibold">GOLD IV - 5 LP</span>
          </p>
        </div>
      </Card>

      {/* Champion Performance */}
      <Card className="p-4 bg-surface border-border">
        <h3 className="text-sm font-semibold text-text-primary mb-3">Champion Performance</h3>

        <div className="space-y-3">
          {championStats.map((champ) => (
            <div key={champ.championId} className="flex items-center gap-3">
              <div className="relative">
                <img
                  src={getChampionImage(champ.championName)}
                  alt={champ.championName}
                  className="w-12 h-12 rounded"
                />
                <div className="absolute -bottom-1 -right-1 bg-background border border-border rounded px-1 text-xs font-semibold">
                  {champ.games}
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-text-primary truncate">
                    {champ.kda.toFixed(1)}
                  </span>
                  <span className="text-xs text-text-secondary">
                    {champ.avgKills.toFixed(1)} / {champ.avgDeaths.toFixed(1)} / {champ.avgAssists.toFixed(1)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-text-secondary">{champ.games} games</span>
                  <span
                    className={`text-xs font-semibold ${
                      champ.winRate >= 50 ? 'text-success' : 'text-error'
                    }`}
                  >
                    {champ.winRate}%
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <button className="w-full mt-3 py-2 text-xs text-text-secondary hover:text-text-primary bg-background hover:bg-background/80 rounded border border-border">
          ALL
        </button>
      </Card>

      {/* Role Performance */}
      <Card className="p-4 bg-surface border-border">
        <h3 className="text-sm font-semibold text-text-primary mb-3">Role Performance</h3>

        <div className="space-y-2">
          {roleStats.map((role) => (
            <div key={role.role} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 flex items-center justify-center">
                  <span className="text-text-primary font-semibold text-xs">{role.role[0]}</span>
                </div>
                <span className="text-sm text-text-secondary">{role.role}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-text-secondary">{role.games} games</span>
                <span className="text-sm font-semibold text-text-primary w-12 text-right">
                  {role.winRate}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Total Pings */}
      <Card className="p-4 bg-surface border-border">
        <h3 className="text-sm font-semibold text-text-primary mb-3">Total Pings</h3>

        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-primary mb-1">425</div>
            <div className="text-xs text-text-secondary">(10.3)</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-success mb-1">262</div>
            <div className="text-xs text-text-secondary">(10.1)</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-warning mb-1">181</div>
            <div className="text-xs text-text-secondary">(7.0)</div>
          </div>
        </div>
      </Card>

      {/* Played With */}
      <Card className="p-4 bg-surface border-border">
        <h3 className="text-sm font-semibold text-text-primary mb-3">Played With</h3>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Avatar className="h-6 w-6">
                <AvatarImage src={getProfileIconImage(29)} />
              </Avatar>
              <span className="text-sm text-text-primary">Luvdish</span>
              <span className="text-xs text-text-muted">#NA1</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-text-secondary">15 games</span>
              <span className="text-sm font-semibold text-warning">60%</span>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

function Avatar({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={`rounded-full overflow-hidden ${className}`}>{children}</div>;
}

function AvatarImage({ src }: { src: string }) {
  return <img src={src} alt="" className="w-full h-full object-cover" />;
}
