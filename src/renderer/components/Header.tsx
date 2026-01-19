import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Brain, RefreshCw } from 'lucide-react';
import { SummonerProfile } from '@/types/match';
import { getProfileIconImage } from '@/shared/constants';

interface HeaderProps {
  profile: SummonerProfile;
  onRefresh?: () => void;
  onAICommandCentre?: () => void;
}

export function Header({ profile, onRefresh, onAICommandCentre }: HeaderProps) {
  return (
    <div className="border-b border-border bg-surface">
      <div className="flex items-center justify-between px-6 py-4">
        {/* Profile Section */}
        <div className="flex items-center gap-4">
          <Avatar className="h-16 w-16 border-2 border-primary">
            <AvatarImage
              src={getProfileIconImage(profile.profileIconId)}
              alt={profile.summonerName}
            />
            <AvatarFallback>{profile.summonerName[0]}</AvatarFallback>
          </Avatar>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-text-primary">
                {profile.summonerName}
              </h1>
              <span className="text-text-muted">#{profile.tagLine}</span>
              <Badge variant="default" className="bg-primary">
                Level {profile.summonerLevel}
              </Badge>
              <Badge variant="secondary" className="bg-accent/20 text-accent">
                NA
              </Badge>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="mt-1 h-6 text-xs text-text-secondary hover:text-text-primary"
            >
              Update now
            </Button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <Button
            onClick={onRefresh}
            variant="outline"
            size="sm"
            className="gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
          <Button
            onClick={onAICommandCentre}
            variant="default"
            size="sm"
            className="gap-2 bg-accent hover:bg-accent/90"
          >
            <Brain className="h-4 w-4" />
            AI Command Centre
          </Button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <Tabs defaultValue="overview" className="px-6">
        <TabsList className="h-12 bg-transparent border-b-0">
          <TabsTrigger value="overview" className="data-[state=active]:border-b-2 data-[state=active]:border-primary">
            Overview
          </TabsTrigger>
          <TabsTrigger value="champions" className="data-[state=active]:border-b-2 data-[state=active]:border-primary">
            Champions
          </TabsTrigger>
          <TabsTrigger value="analytics" className="data-[state=active]:border-b-2 data-[state=active]:border-primary">
            Analytics
          </TabsTrigger>
          <TabsTrigger value="live" className="data-[state=active]:border-b-2 data-[state=active]:border-primary">
            Live
          </TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  );
}
