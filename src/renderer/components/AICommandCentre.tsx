import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import {
  Brain,
  Sparkles,
  Target,
  Eye,
  TrendingUp,
  Zap,
  Lock,
  Crown,
} from 'lucide-react';

interface AICommandCentreProps {
  isOpen: boolean;
  onClose: () => void;
  isPremium?: boolean;
}

export function AICommandCentre({ isOpen, onClose, isPremium = false }: AICommandCentreProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto bg-background border-2 border-accent/50">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-accent/20 rounded-lg">
                <Brain className="h-6 w-6 text-accent" />
              </div>
              <div>
                <DialogTitle className="text-2xl font-bold text-text-primary">
                  AI Command Centre
                </DialogTitle>
                <DialogDescription className="text-text-secondary">
                  Advanced AI-powered analytics and coaching powered by Gemini AI
                </DialogDescription>
              </div>
            </div>
            {!isPremium && (
              <Badge variant="outline" className="border-warning text-warning gap-1">
                <Crown className="h-3 w-3" />
                Premium Feature
              </Badge>
            )}
          </div>
        </DialogHeader>

        <Tabs defaultValue="draft" className="mt-4">
          <TabsList className="grid w-full grid-cols-4 bg-surface">
            <TabsTrigger value="draft" className="gap-2">
              <Target className="h-4 w-4" />
              Draft Analysis
            </TabsTrigger>
            <TabsTrigger value="macro" className="gap-2">
              <Eye className="h-4 w-4" />
              Macro Coaching
            </TabsTrigger>
            <TabsTrigger value="performance" className="gap-2">
              <TrendingUp className="h-4 w-4" />
              Performance AI
            </TabsTrigger>
            <TabsTrigger value="insights" className="gap-2">
              <Sparkles className="h-4 w-4" />
              Smart Insights
            </TabsTrigger>
          </TabsList>

          {/* Draft Analysis Tab */}
          <TabsContent value="draft" className="space-y-4 mt-4">
            <Card className="p-6 bg-surface border-border">
              <div className="flex items-start gap-4 mb-4">
                <div className="p-3 bg-accent/10 rounded-lg">
                  <Target className="h-6 w-6 text-accent" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-text-primary mb-2">
                    AI Draft Analysis
                  </h3>
                  <p className="text-sm text-text-secondary">
                    Get real-time draft recommendations, win condition analysis, and threat assessment
                    powered by Gemini AI. Perfect for champion select.
                  </p>
                </div>
              </div>

              {isPremium ? (
                <div className="space-y-4">
                  {/* Your Team Input */}
                  <div>
                    <label className="text-sm font-medium text-text-primary mb-2 block">
                      Your Team Composition
                    </label>
                    <Input
                      placeholder="e.g., Aatrox, Briar, Orianna, Jinx, Thresh"
                      className="bg-background border-border"
                    />
                  </div>

                  {/* Enemy Team Input */}
                  <div>
                    <label className="text-sm font-medium text-text-primary mb-2 block">
                      Enemy Team Composition
                    </label>
                    <Input
                      placeholder="e.g., Renekton, Vi, Ahri, Caitlyn, Leona"
                      className="bg-background border-border"
                    />
                  </div>

                  {/* Your Role */}
                  <div>
                    <label className="text-sm font-medium text-text-primary mb-2 block">
                      Your Role
                    </label>
                    <div className="flex gap-2">
                      {['Top', 'Jungle', 'Mid', 'ADC', 'Support'].map((role) => (
                        <Button
                          key={role}
                          variant="outline"
                          size="sm"
                          className="flex-1"
                        >
                          {role}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <Button className="w-full bg-accent hover:bg-accent/90 gap-2">
                    <Zap className="h-4 w-4" />
                    Analyze Draft
                  </Button>

                  {/* Example Result */}
                  <Card className="p-4 bg-background/50 border-accent/30">
                    <h4 className="font-semibold text-text-primary mb-2">Analysis Result</h4>
                    <div className="space-y-3 text-sm">
                      <div>
                        <p className="text-text-secondary font-medium mb-1">Win Condition:</p>
                        <p className="text-text-primary">
                          Snowball early game through jungle pressure. Briar excels at early skirmishes.
                          Secure objectives and translate lead to mid-game team fights.
                        </p>
                      </div>
                      <div>
                        <p className="text-text-secondary font-medium mb-1">Key Threats:</p>
                        <ul className="list-disc list-inside text-text-primary space-y-1">
                          <li>Vi's point-and-click CC can shut down your backline</li>
                          <li>Ahri's mobility makes her hard to catch</li>
                          <li>Caitlyn's range advantage in lane phase</li>
                        </ul>
                      </div>
                      <div>
                        <p className="text-text-secondary font-medium mb-1">Macro Game Plan:</p>
                        <ul className="list-disc list-inside text-text-primary space-y-1">
                          <li>Prioritize early dragons to scale team composition</li>
                          <li>Ward enemy jungle to track Vi's pathing</li>
                          <li>Group at 20 minutes for 5v5 team fights (your advantage)</li>
                        </ul>
                      </div>
                    </div>
                  </Card>
                </div>
              ) : (
                <PremiumLockedState />
              )}
            </Card>
          </TabsContent>

          {/* Macro Coaching Tab */}
          <TabsContent value="macro" className="space-y-4 mt-4">
            <Card className="p-6 bg-surface border-border">
              <div className="flex items-start gap-4 mb-4">
                <div className="p-3 bg-accent/10 rounded-lg">
                  <Eye className="h-6 w-6 text-accent" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-text-primary mb-2">
                    Real-Time Macro Coaching
                  </h3>
                  <p className="text-sm text-text-secondary">
                    Take a screenshot during your game and get instant macro advice on objectives,
                    vision control, and strategic decision-making.
                  </p>
                </div>
              </div>

              {isPremium ? (
                <div className="space-y-4">
                  <div className="border-2 border-dashed border-border rounded-lg p-8 text-center bg-background/50">
                    <Eye className="h-12 w-12 text-text-muted mx-auto mb-3" />
                    <p className="text-text-secondary mb-2">
                      Upload a screenshot of your game
                    </p>
                    <p className="text-xs text-text-muted mb-4">
                      Supports JPG, PNG up to 5MB
                    </p>
                    <Button variant="outline">
                      Choose Screenshot
                    </Button>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-text-primary mb-2 block">
                      Game Time (optional)
                    </label>
                    <Input
                      placeholder="e.g., 12:34"
                      className="bg-background border-border"
                    />
                  </div>

                  <Button className="w-full bg-accent hover:bg-accent/90 gap-2" disabled>
                    <Zap className="h-4 w-4" />
                    Analyze Screenshot
                  </Button>
                </div>
              ) : (
                <PremiumLockedState />
              )}
            </Card>
          </TabsContent>

          {/* Performance AI Tab */}
          <TabsContent value="performance" className="space-y-4 mt-4">
            <Card className="p-6 bg-surface border-border">
              <div className="flex items-start gap-4 mb-4">
                <div className="p-3 bg-accent/10 rounded-lg">
                  <TrendingUp className="h-6 w-6 text-accent" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-text-primary mb-2">
                    Performance Analysis AI
                  </h3>
                  <p className="text-sm text-text-secondary">
                    Deep dive into your recent matches with AI-powered insights on improvement areas,
                    pattern recognition, and personalized recommendations.
                  </p>
                </div>
              </div>

              {isPremium ? (
                <div className="space-y-4">
                  <Button className="w-full bg-accent hover:bg-accent/90 gap-2">
                    <Zap className="h-4 w-4" />
                    Analyze Last 20 Games
                  </Button>

                  <Card className="p-4 bg-background/50 border-accent/30">
                    <h4 className="font-semibold text-text-primary mb-3">
                      AI Insights (Coming Soon)
                    </h4>
                    <div className="space-y-2 text-sm text-text-secondary">
                      <p>• Champion pool optimization</p>
                      <p>• Macro mistake pattern detection</p>
                      <p>• Itemization improvement suggestions</p>
                      <p>• Personalized training recommendations</p>
                    </div>
                  </Card>
                </div>
              ) : (
                <PremiumLockedState />
              )}
            </Card>
          </TabsContent>

          {/* Smart Insights Tab */}
          <TabsContent value="insights" className="space-y-4 mt-4">
            <Card className="p-6 bg-surface border-border">
              <div className="flex items-start gap-4 mb-4">
                <div className="p-3 bg-accent/10 rounded-lg">
                  <Sparkles className="h-6 w-6 text-accent" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-text-primary mb-2">
                    Smart Insights
                  </h3>
                  <p className="text-sm text-text-secondary">
                    Automatic detection of your strengths, weaknesses, and trends across all your games.
                  </p>
                </div>
              </div>

              {isPremium ? (
                <div className="space-y-3">
                  <InsightCard
                    type="success"
                    title="Strong Early Game"
                    description="You have 67% first blood participation in your last 15 games"
                  />
                  <InsightCard
                    type="warning"
                    title="Vision Control Needs Work"
                    description="Your average vision score is 15% below your rank average"
                  />
                  <InsightCard
                    type="info"
                    title="Peak Performance Time"
                    description="You perform 22% better in games played between 6PM-9PM"
                  />
                </div>
              ) : (
                <PremiumLockedState />
              )}
            </Card>
          </TabsContent>
        </Tabs>

        {/* Token Usage (for premium users) */}
        {isPremium && (
          <div className="mt-4 p-3 bg-surface/50 rounded-lg border border-border">
            <div className="flex items-center justify-between text-sm">
              <span className="text-text-secondary">AI Tokens Remaining</span>
              <span className="font-semibold text-text-primary">45,230 / 50,000</span>
            </div>
            <div className="mt-2 h-2 bg-background rounded-full overflow-hidden">
              <div className="h-full bg-accent" style={{ width: '90%' }} />
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function PremiumLockedState() {
  return (
    <div className="text-center py-12">
      <div className="inline-flex items-center justify-center w-16 h-16 bg-warning/10 rounded-full mb-4">
        <Lock className="h-8 w-8 text-warning" />
      </div>
      <h4 className="text-lg font-semibold text-text-primary mb-2">
        Premium Feature
      </h4>
      <p className="text-sm text-text-secondary mb-4 max-w-md mx-auto">
        Unlock AI-powered draft analysis, macro coaching, and performance insights with
        GAPP Premium for just $4.99/month.
      </p>
      <Button className="bg-warning hover:bg-warning/90 text-background gap-2">
        <Crown className="h-4 w-4" />
        Upgrade to Premium
      </Button>
    </div>
  );
}

function InsightCard({
  type,
  title,
  description,
}: {
  type: 'success' | 'warning' | 'info';
  title: string;
  description: string;
}) {
  const colors = {
    success: 'border-success/30 bg-success/5',
    warning: 'border-warning/30 bg-warning/5',
    info: 'border-primary/30 bg-primary/5',
  };

  const icons = {
    success: '✓',
    warning: '⚠',
    info: 'ℹ',
  };

  return (
    <Card className={`p-4 ${colors[type]} border`}>
      <div className="flex gap-3">
        <div className="text-xl">{icons[type]}</div>
        <div>
          <h5 className="font-semibold text-text-primary mb-1">{title}</h5>
          <p className="text-sm text-text-secondary">{description}</p>
        </div>
      </div>
    </Card>
  );
}
