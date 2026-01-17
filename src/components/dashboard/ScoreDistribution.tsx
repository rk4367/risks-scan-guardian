import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { Shield, AlertTriangle, XCircle, CheckCircle2, PieChart as PieChartIcon } from "lucide-react";
import type { SavedScan } from "@/lib/api/scanner";

interface ScoreDistributionProps {
  scans: SavedScan[];
}

export function ScoreDistribution({ scans }: ScoreDistributionProps) {
  const safeCount = scans.filter(s => s.status === 'safe').length;
  const moderateCount = scans.filter(s => s.status === 'moderate').length;
  const severeCount = scans.filter(s => s.status === 'severe').length;
  const total = scans.length;

  const data = [
    { name: 'Safe', value: safeCount, color: 'hsl(var(--risk-safe))' },
    { name: 'Moderate', value: moderateCount, color: 'hsl(var(--risk-moderate))' },
    { name: 'High Risk', value: severeCount, color: 'hsl(var(--risk-severe))' },
  ].filter(d => d.value > 0);

  if (total === 0) {
    return (
      <Card className="border-border/50 h-full">
        <CardHeader className="pb-2">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-secondary/10 flex items-center justify-center">
              <Shield className="h-5 w-5 text-secondary" />
            </div>
            <div>
              <CardTitle className="text-lg font-display">Risk Distribution</CardTitle>
              <p className="text-sm text-muted-foreground">By status</p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-[220px] flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-full bg-muted/50 flex items-center justify-center mb-4">
              <PieChartIcon className="h-8 w-8 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground">Run scans to see risk distribution</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-border/50 h-full">
      <CardHeader className="pb-2">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-secondary/10 flex items-center justify-center">
            <Shield className="h-5 w-5 text-secondary" />
          </div>
          <div>
            <CardTitle className="text-lg font-display">Risk Distribution</CardTitle>
            <p className="text-sm text-muted-foreground">{total} total scans</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-6">
          {/* Pie Chart */}
          <div className="w-[130px] h-[130px] relative flex-shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={60}
                  paddingAngle={3}
                  dataKey="value"
                  strokeWidth={0}
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <p className="text-2xl font-bold font-display">{total}</p>
                <p className="text-xs text-muted-foreground">Total</p>
              </div>
            </div>
          </div>

          {/* Legend */}
          <div className="flex-1 space-y-3">
            <div className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 transition-colors">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-risk-safe/10 flex items-center justify-center">
                  <CheckCircle2 className="h-4 w-4 text-risk-safe" />
                </div>
                <span className="text-sm font-medium">Safe</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-risk-safe">{safeCount}</span>
                <Badge className="bg-risk-safe/10 text-risk-safe border-0 text-xs min-w-[40px] justify-center">
                  {total > 0 ? Math.round((safeCount / total) * 100) : 0}%
                </Badge>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 transition-colors">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-risk-moderate/10 flex items-center justify-center">
                  <AlertTriangle className="h-4 w-4 text-risk-moderate" />
                </div>
                <span className="text-sm font-medium">Moderate</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-risk-moderate">{moderateCount}</span>
                <Badge className="bg-risk-moderate/10 text-risk-moderate border-0 text-xs min-w-[40px] justify-center">
                  {total > 0 ? Math.round((moderateCount / total) * 100) : 0}%
                </Badge>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 transition-colors">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-risk-severe/10 flex items-center justify-center">
                  <XCircle className="h-4 w-4 text-risk-severe" />
                </div>
                <span className="text-sm font-medium">High Risk</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-risk-severe">{severeCount}</span>
                <Badge className="bg-risk-severe/10 text-risk-severe border-0 text-xs min-w-[40px] justify-center">
                  {total > 0 ? Math.round((severeCount / total) * 100) : 0}%
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
