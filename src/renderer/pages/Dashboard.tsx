import { useState } from 'react';
import { Header } from '@/components/Header';
import { SummonerSidebar } from '@/components/SummonerSidebar';
import { MatchHistory } from '@/components/MatchHistory';
import { AICommandCentre } from '@/components/AICommandCentre';
import { CommandCenter } from '@/components/CommandCenter';
import { SummonerSearch } from '@/components/SummonerSearch';
import { FullPageSkeleton } from '@/components/LoadingStates';
import { useRiotAPI } from '@/hooks/useRiotAPI';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  mockChampionStats,
  mockRoleStats,
  mockPerformanceData,
} from '@/lib/mockData';

export function Dashboard() {
  const [isAIOpen, setIsAIOpen] = useState(false);
  const [isPremium] = useState(false);
  const [currentSummoner, setCurrentSummoner] = useState<any>(null);
  const [matches, setMatches] = useState<any[]>([]);
  const { getMatchHistory, loading } = useRiotAPI();

  const handleSummonerFound = async (summoner: any) => {
    setCurrentSummoner(summoner);

    // Fetch match history (10 most recent games)
    const matchData = await getMatchHistory('na1', summoner.puuid, 10);
    if (matchData) {
      setMatches(matchData);
    }
  };

  const handleRefresh = async () => {
    if (currentSummoner) {
      const matchData = await getMatchHistory('na1', currentSummoner.puuid, 10);
      if (matchData) {
        setMatches(matchData);
      }
    }
  };

  const handleAICommandCentre = () => {
    setIsAIOpen(true);
  };

  // Show search screen if no summoner loaded
  if (!currentSummoner) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <SummonerSearch onSummonerFound={handleSummonerFound} />
      </div>
    );
  }

  // Show loading skeleton while fetching data
  if (loading) {
    return <FullPageSkeleton />;
  }

  // Build profile object for Header and Sidebar
  const profile = {
    summonerName: currentSummoner.gameName,
    tagLine: currentSummoner.tagLine,
    summonerLevel: currentSummoner.summonerLevel,
    profileIconId: currentSummoner.profileIconId,
    puuid: currentSummoner.puuid,
    tier: currentSummoner.rankedStats?.tier || 'UNRANKED',
    rank: currentSummoner.rankedStats?.rank || '',
    leaguePoints: currentSummoner.rankedStats?.leaguePoints || 0,
    wins: currentSummoner.rankedStats?.wins || 0,
    losses: currentSummoner.rankedStats?.losses || 0,
  };

  return (
    <div className="h-screen flex flex-col bg-background text-text-primary">
      {/* Header */}
      <Header
        profile={profile}
        onRefresh={handleRefresh}
        onAICommandCentre={handleAICommandCentre}
      />

      {/* Main Content Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar */}
        <SummonerSidebar
          profile={profile}
          championStats={mockChampionStats}
          roleStats={mockRoleStats}
          performanceData={mockPerformanceData}
        />

        {/* Main Panel with Tabs */}
        <div className="flex-1 overflow-auto">
          <Tabs defaultValue="matches" className="w-full h-full">
            <div className="border-b border-gray-800 bg-[#0a0e27] px-6 sticky top-0 z-10">
              <TabsList className="bg-transparent border-0">
                <TabsTrigger value="matches" className="data-[state=active]:bg-indigo-500/20">
                  Match History
                </TabsTrigger>
                <TabsTrigger value="command" className="data-[state=active]:bg-indigo-500/20">
                  Command Center
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="matches" className="m-0 h-full">
              <MatchHistory matches={matches.slice(0, 10)} userPuuid={currentSummoner.puuid} />
            </TabsContent>

            <TabsContent value="command" className="p-6">
              <CommandCenter />
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* AI Command Centre Modal */}
      <AICommandCentre
        isOpen={isAIOpen}
        onClose={() => setIsAIOpen(false)}
        isPremium={isPremium}
      />
    </div>
  );
}
