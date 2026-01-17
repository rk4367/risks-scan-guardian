import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  TrendingDown, 
  TrendingUp, 
  Minus,
  ChevronDown,
  ChevronUp,
  Info
} from "lucide-react";
import { ScoreBreakdown as ScoreBreakdownType, SCORING_WEIGHTS } from "@/lib/utils/scoreCalculator";
import { useState } from "react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface ScoreBreakdownProps {
  breakdown: ScoreBreakdownType;
}

export function ScoreBreakdownCard({ breakdown }: ScoreBreakdownProps) {
  const [showAllDeductions, setShowAllDeductions] = useState(false);
  const [showAllBonuses, setShowAllBonuses] = useState(false);
  const [showWeights, setShowWeights] = useState(false);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-risk-severe/10 text-risk-severe border-risk-severe/30';
      case 'high': return 'bg-orange-500/10 text-orange-500 border-orange-500/30';
      case 'medium': return 'bg-risk-moderate/10 text-risk-moderate border-risk-moderate/30';
      case 'low': return 'bg-blue-500/10 text-blue-500 border-blue-500/30';
      case 'bonus': return 'bg-risk-safe/10 text-risk-safe border-risk-safe/30';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const displayedDeductions = showAllDeductions 
    ? breakdown.deductions 
    : breakdown.deductions.slice(0, 5);
  
  const displayedBonuses = showAllBonuses 
    ? breakdown.bonuses 
    : breakdown.bonuses.slice(0, 3);

  return (
    <Card className="border-border/50 shadow-card">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="font-display text-xl flex items-center gap-2">
            📊 Score Breakdown
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <Info className="h-4 w-4 text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent className="max-w-xs">
                  <p>This score is calculated using a transparent weighted algorithm. Each issue has a defined point impact.</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </CardTitle>
          <Badge variant="outline" className="font-mono">
            Base: 100 pts
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Visual Score Calculation */}
        <div className="bg-muted/30 rounded-lg p-4">
          <div className="flex items-center justify-between text-sm mb-3">
            <span className="text-muted-foreground">Score Calculation</span>
            <span className="font-mono font-bold text-lg">
              {breakdown.finalScore}/100
            </span>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-muted-foreground" />
                Base Score
              </span>
              <span className="font-mono">100</span>
            </div>
            
            {breakdown.totalDeductions > 0 && (
              <div className="flex items-center justify-between text-sm text-risk-severe">
                <span className="flex items-center gap-2">
                  <TrendingDown className="h-3 w-3" />
                  Deductions ({breakdown.deductions.length} issues)
                </span>
                <span className="font-mono">-{breakdown.totalDeductions}</span>
              </div>
            )}
            
            {breakdown.totalBonuses > 0 && (
              <div className="flex items-center justify-between text-sm text-risk-safe">
                <span className="flex items-center gap-2">
                  <TrendingUp className="h-3 w-3" />
                  Bonuses ({breakdown.bonuses.length} factors)
                </span>
                <span className="font-mono">+{breakdown.totalBonuses}</span>
              </div>
            )}
            
            <div className="border-t border-border pt-2 mt-2">
              <div className="flex items-center justify-between font-medium">
                <span>Final Score</span>
                <span className="font-mono text-lg">{breakdown.finalScore}</span>
              </div>
            </div>
          </div>
          
          <Progress 
            value={breakdown.finalScore} 
            className="mt-3 h-2"
          />
        </div>

        {/* Deductions Section */}
        {breakdown.deductions.length > 0 && (
          <div>
            <h4 className="font-semibold text-sm mb-3 flex items-center gap-2 text-risk-severe">
              <TrendingDown className="h-4 w-4" />
              Point Deductions
            </h4>
            <div className="space-y-2">
              {displayedDeductions.map((deduction, i) => (
                <div 
                  key={i} 
                  className="flex items-center justify-between py-2 px-3 rounded-lg bg-muted/30 border border-border/50"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <Badge 
                      variant="outline" 
                      className={`${getSeverityColor(deduction.severity)} text-xs shrink-0`}
                    >
                      {deduction.severity}
                    </Badge>
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{deduction.reason}</p>
                      <p className="text-xs text-muted-foreground">{deduction.category}</p>
                    </div>
                  </div>
                  <span className="font-mono text-sm text-risk-severe font-medium shrink-0 ml-2">
                    {deduction.points}
                  </span>
                </div>
              ))}
              
              {breakdown.deductions.length > 5 && (
                <button
                  onClick={() => setShowAllDeductions(!showAllDeductions)}
                  className="w-full text-sm text-primary hover:underline flex items-center justify-center gap-1 py-2"
                >
                  {showAllDeductions ? (
                    <>Show Less <ChevronUp className="h-3 w-3" /></>
                  ) : (
                    <>Show All {breakdown.deductions.length} Deductions <ChevronDown className="h-3 w-3" /></>
                  )}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Bonuses Section */}
        {breakdown.bonuses.length > 0 && (
          <div>
            <h4 className="font-semibold text-sm mb-3 flex items-center gap-2 text-risk-safe">
              <TrendingUp className="h-4 w-4" />
              Bonus Points
            </h4>
            <div className="space-y-2">
              {displayedBonuses.map((bonus, i) => (
                <div 
                  key={i} 
                  className="flex items-center justify-between py-2 px-3 rounded-lg bg-risk-safe/5 border border-risk-safe/20"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-2 h-2 rounded-full bg-risk-safe shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{bonus.reason}</p>
                      <p className="text-xs text-muted-foreground">{bonus.category}</p>
                    </div>
                  </div>
                  <span className="font-mono text-sm text-risk-safe font-medium shrink-0 ml-2">
                    +{bonus.points}
                  </span>
                </div>
              ))}
              
              {breakdown.bonuses.length > 3 && (
                <button
                  onClick={() => setShowAllBonuses(!showAllBonuses)}
                  className="w-full text-sm text-primary hover:underline flex items-center justify-center gap-1 py-2"
                >
                  {showAllBonuses ? (
                    <>Show Less <ChevronUp className="h-3 w-3" /></>
                  ) : (
                    <>Show All {breakdown.bonuses.length} Bonuses <ChevronDown className="h-3 w-3" /></>
                  )}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Scoring Weights Reference */}
        <Collapsible open={showWeights} onOpenChange={setShowWeights}>
          <CollapsibleTrigger className="w-full">
            <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
              <span className="text-sm font-medium flex items-center gap-2">
                <Info className="h-4 w-4" />
                View Scoring Methodology
              </span>
              {showWeights ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </div>
          </CollapsibleTrigger>
          <CollapsibleContent className="pt-3">
            <div className="grid gap-4 text-xs">
              <div>
                <h5 className="font-semibold mb-2 text-risk-severe">Critical Issues (-15 to -30 pts)</h5>
                <ul className="space-y-1 text-muted-foreground">
                  <li>• No privacy policy: -25</li>
                  <li>• Scam/fraud detected: -30</li>
                  <li>• No HTTPS: -20</li>
                  <li>• Phishing indicators: -30</li>
                </ul>
              </div>
              <div>
                <h5 className="font-semibold mb-2 text-orange-500">High Severity (-10 to -15 pts)</h5>
                <ul className="space-y-1 text-muted-foreground">
                  <li>• No cookie consent: -15</li>
                  <li>• GDPR non-compliance: -12</li>
                  <li>• Excessive data collection: -12</li>
                </ul>
              </div>
              <div>
                <h5 className="font-semibold mb-2 text-risk-moderate">Medium Severity (-5 to -10 pts)</h5>
                <ul className="space-y-1 text-muted-foreground">
                  <li>• Weak privacy policy: -8</li>
                  <li>• Behavioral tracking: -5</li>
                  <li>• Location tracking: -6</li>
                </ul>
              </div>
              <div>
                <h5 className="font-semibold mb-2 text-risk-safe">Bonuses (+3 to +5 pts)</h5>
                <ul className="space-y-1 text-muted-foreground">
                  <li>• Comprehensive privacy policy: +5</li>
                  <li>• GDPR compliant: +5</li>
                  <li>• Clear cookie consent: +4</li>
                  <li>• Easy opt-out: +4</li>
                </ul>
              </div>
            </div>
          </CollapsibleContent>
        </Collapsible>
      </CardContent>
    </Card>
  );
}
