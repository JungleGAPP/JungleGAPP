/**
 * Summoner Search Component
 * Allows users to search for summoners by Riot ID
 */

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Search, AlertCircle } from 'lucide-react';
import { useSummonerSearch } from '@/hooks/useRiotAPI';

interface SummonerSearchProps {
  onSummonerFound: (summoner: any) => void;
}

export function SummonerSearch({ onSummonerFound }: SummonerSearchProps) {
  const [gameName, setGameName] = useState('');
  const [tagLine, setTagLine] = useState('');
  const [region, setRegion] = useState('na1');

  const { searchSummoner, loading, error } = useSummonerSearch();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!gameName || !tagLine) {
      return;
    }

    const result = await searchSummoner(region, gameName, tagLine);
    if (result) {
      onSummonerFound(result);
    }
  };

  return (
    <Card className="p-6 bg-surface border-border max-w-2xl mx-auto">
      <div className="mb-4">
        <h2 className="text-2xl font-bold text-text-primary mb-2">Search Summoner</h2>
        <p className="text-text-secondary text-sm">
          Enter a summoner's Riot ID to view their stats
        </p>
      </div>

      <form onSubmit={handleSearch} className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          {/* Game Name */}
          <div className="col-span-2">
            <label className="text-sm font-medium text-text-primary mb-2 block">
              Summoner Name
            </label>
            <Input
              type="text"
              placeholder="e.g., Doublelift"
              value={gameName}
              onChange={(e) => setGameName(e.target.value)}
              className="bg-background border-border"
              disabled={loading}
            />
          </div>

          {/* Tag Line */}
          <div>
            <label className="text-sm font-medium text-text-primary mb-2 block">
              Tag
            </label>
            <Input
              type="text"
              placeholder="NA1"
              value={tagLine}
              onChange={(e) => setTagLine(e.target.value)}
              className="bg-background border-border"
              disabled={loading}
            />
          </div>
        </div>

        {/* Region */}
        <div>
          <label className="text-sm font-medium text-text-primary mb-2 block">
            Region
          </label>
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="w-full px-3 py-2 bg-background border border-border rounded-md text-text-primary"
            disabled={loading}
          >
            <option value="na1">North America</option>
            <option value="euw1">Europe West</option>
            <option value="eun1">Europe Nordic & East</option>
            <option value="kr">Korea</option>
            <option value="br1">Brazil</option>
            <option value="la1">Latin America North</option>
            <option value="la2">Latin America South</option>
            <option value="oc1">Oceania</option>
            <option value="ru">Russia</option>
            <option value="tr1">Turkey</option>
            <option value="jp1">Japan</option>
          </select>
        </div>

        {/* Error Display */}
        {error && (
          <div className="flex items-center gap-2 p-3 bg-error/10 border border-error/30 rounded-md">
            <AlertCircle className="h-5 w-5 text-error" />
            <p className="text-sm text-error">{error}</p>
          </div>
        )}

        {/* Search Button */}
        <Button
          type="submit"
          className="w-full bg-primary hover:bg-primary/90 gap-2"
          disabled={loading || !gameName || !tagLine}
        >
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              Searching...
            </>
          ) : (
            <>
              <Search className="h-4 w-4" />
              Search Summoner
            </>
          )}
        </Button>
      </form>

      {/* Example */}
      <div className="mt-4 pt-4 border-t border-border">
        <p className="text-xs text-text-muted">
          Example: Doublelift #NA1, Faker #KR1, Caps #EUW
        </p>
      </div>
    </Card>
  );
}
