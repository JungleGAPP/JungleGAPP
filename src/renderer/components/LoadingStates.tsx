/**
 * Loading Skeleton Components
 * Professional loading states for all data-fetching scenarios
 */

import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';

/**
 * Sidebar Skeleton - For summoner stats
 */
export function SidebarSkeleton() {
  return (
    <div className="w-80 space-y-4 p-4 bg-background">
      {/* Ranked Card Skeleton */}
      <Card className="p-4 bg-surface border-border">
        <div className="flex items-center gap-2 mb-3">
          <Skeleton className="h-4 w-4" />
          <Skeleton className="h-4 w-24" />
        </div>

        <div className="text-center mb-4">
          <Skeleton className="w-20 h-20 mx-auto rounded-full mb-2" />
          <Skeleton className="h-6 w-32 mx-auto mb-1" />
          <Skeleton className="h-4 w-24 mx-auto" />
        </div>

        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <div className="flex gap-2">
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-4 flex-1" />
          </div>
        </div>

        <Skeleton className="h-24 w-full mt-4" />
      </Card>

      {/* Champion Performance Skeleton */}
      <Card className="p-4 bg-surface border-border">
        <Skeleton className="h-4 w-40 mb-3" />
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="w-12 h-12 rounded" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-3 w-3/4" />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

/**
 * Match Card Skeleton
 */
export function MatchCardSkeleton() {
  return (
    <Card className="overflow-hidden border-l-4 border-l-border bg-surface/50">
      <div className="flex items-center gap-4 p-4">
        <Skeleton className="w-20 h-12" />

        <div className="flex items-center gap-3">
          <Skeleton className="w-16 h-16 rounded-lg" />
          <div className="flex flex-col gap-1">
            <Skeleton className="w-6 h-6 rounded" />
            <Skeleton className="w-6 h-6 rounded" />
          </div>
          <div className="flex flex-col gap-1">
            <Skeleton className="w-6 h-6 rounded" />
            <Skeleton className="w-6 h-6 rounded" />
          </div>
        </div>

        <div className="flex-1 space-y-2">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-40" />
        </div>

        <Skeleton className="w-12 h-12" />

        <div className="grid grid-cols-4 gap-1">
          {[...Array(7)].map((_, i) => (
            <Skeleton key={i} className="w-8 h-8 rounded" />
          ))}
        </div>

        <div className="flex gap-1">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="w-6 h-6 rounded" />
          ))}
        </div>
      </div>
    </Card>
  );
}

/**
 * Match History Skeleton
 */
export function MatchHistorySkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="flex-1 p-6 space-y-4">
      <div className="flex items-center justify-between mb-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-10 w-24" />
      </div>

      <div className="grid grid-cols-3 gap-4 mb-4">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="p-4 bg-surface">
            <Skeleton className="h-8 w-16 mx-auto mb-2" />
            <Skeleton className="h-4 w-24 mx-auto mb-2" />
            <Skeleton className="h-4 w-32 mx-auto" />
          </Card>
        ))}
      </div>

      <div className="space-y-3">
        {[...Array(count)].map((_, i) => (
          <MatchCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

/**
 * Full Page Loading - For initial load
 */
export function FullPageSkeleton() {
  return (
    <div className="h-screen flex flex-col bg-background text-text-primary">
      {/* Header Skeleton */}
      <div className="border-b border-border bg-surface p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <Skeleton className="h-16 w-16 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-10 w-24" />
            <Skeleton className="h-10 w-40" />
          </div>
        </div>

        <div className="flex gap-4">
          {['Overview', 'Champions', 'Analytics', 'Live'].map((tab) => (
            <Skeleton key={tab} className="h-8 w-24" />
          ))}
        </div>
      </div>

      {/* Main Content Skeleton */}
      <div className="flex flex-1 overflow-hidden">
        <SidebarSkeleton />
        <MatchHistorySkeleton />
      </div>
    </div>
  );
}

/**
 * Live Game Skeleton
 */
export function LiveGameSkeleton() {
  return (
    <div className="p-6 space-y-4">
      <Skeleton className="h-8 w-64 mb-6" />

      <div className="grid grid-cols-2 gap-4">
        {[1, 2].map((team) => (
          <Card key={team} className="p-4 bg-surface">
            <Skeleton className="h-6 w-32 mb-4" />
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="w-10 h-10 rounded" />
                  <div className="flex-1 space-y-1">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

/**
 * Search Loading
 */
export function SearchLoadingSkeleton() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
      <div className="flex items-center gap-3">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <p className="text-text-secondary">Searching for summoner...</p>
      </div>
      <Skeleton className="h-4 w-64" />
    </div>
  );
}
