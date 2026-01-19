import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Activity, Zap, DollarSign, TrendingUp } from 'lucide-react';

interface APIUsageStats {
  riot_count: number;
  gemini_count: number;
  total_cost: number;
}

export function CommandCenter() {
  const [usage, setUsage] = useState<APIUsageStats>({
    riot_count: 0,
    gemini_count: 0,
    total_cost: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUsageStats();
    const interval = setInterval(loadUsageStats, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const loadUsageStats = async () => {
    try {
      // Get stats from last 24 hours
      const since = Date.now() - 24 * 60 * 60 * 1000;
      const result = await window.electronAPI.db.getAPIUsage(since);

      if (result.success && result.data) {
        setUsage(result.data);
      }
    } catch (error) {
      console.error('Failed to load API usage:', error);
    } finally {
      setLoading(false);
    }
  };

  const totalRequests = usage.riot_count + usage.gemini_count;
  const riotPercentage = totalRequests > 0 ? (usage.riot_count / totalRequests) * 100 : 0;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-white mb-1">Command Center</h2>
        <p className="text-sm text-gray-400">API usage and performance metrics (Last 24 hours)</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Requests */}
        <Card className="bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border-indigo-500/20">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-gray-300">Total Requests</CardTitle>
              <Activity className="h-4 w-4 text-indigo-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{totalRequests}</div>
            <p className="text-xs text-gray-400 mt-1">API calls made</p>
          </CardContent>
        </Card>

        {/* Riot API */}
        <Card className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border-blue-500/20">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-gray-300">Riot API</CardTitle>
              <Zap className="h-4 w-4 text-blue-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{usage.riot_count}</div>
            <Progress value={riotPercentage} className="mt-2 h-1" />
            <p className="text-xs text-gray-400 mt-1">{riotPercentage.toFixed(0)}% of total</p>
          </CardContent>
        </Card>

        {/* Gemini AI */}
        <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/20">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-gray-300">Gemini AI</CardTitle>
              <TrendingUp className="h-4 w-4 text-purple-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{usage.gemini_count}</div>
            <Badge variant="outline" className="mt-2 text-xs border-purple-500/50 text-purple-300">
              Pro Only
            </Badge>
          </CardContent>
        </Card>

        {/* Total Cost */}
        <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/20">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-gray-300">Total Cost</CardTitle>
              <DollarSign className="h-4 w-4 text-green-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">
              ${usage.total_cost.toFixed(4)}
            </div>
            <p className="text-xs text-gray-400 mt-1">Last 24 hours</p>
          </CardContent>
        </Card>
      </div>

      {/* Rate Limit Info */}
      <Card className="bg-[#1a1f3a] border-gray-800">
        <CardHeader>
          <CardTitle className="text-lg text-white">Rate Limit Status</CardTitle>
          <CardDescription className="text-gray-400">
            Riot API limits: 20 requests/second, 100 requests/2 minutes
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-400">Current Usage</span>
                <span className="text-white font-medium">{usage.riot_count} / 100</span>
              </div>
              <Progress
                value={(usage.riot_count / 100) * 100}
                className="h-2"
              />
            </div>

            {loading ? (
              <p className="text-sm text-gray-500">Loading stats...</p>
            ) : (
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs border-green-500/50 text-green-400">
                  Healthy
                </Badge>
                <span className="text-xs text-gray-400">
                  All systems operational
                </span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Subscription Info */}
      <Card className="bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border-indigo-500/30">
        <CardHeader>
          <CardTitle className="text-lg text-white">Subscription Status</CardTitle>
          <CardDescription className="text-gray-400">
            Current tier and token information
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <Badge className="bg-indigo-500/20 text-indigo-300 border-indigo-500/50">
                Free Tier
              </Badge>
              <p className="text-sm text-gray-400 mt-2">
                Upgrade to Pro for AI-powered insights
              </p>
            </div>
            <button className="px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-lg hover:from-indigo-600 hover:to-purple-600 transition-all">
              Upgrade Now
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
