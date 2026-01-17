import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChartContainer, ChartTooltip } from "@/components/ui/chart";
import { XAxis, YAxis, Area, AreaChart, ResponsiveContainer } from "recharts";
import { TrendingUp, TrendingDown, Minus, Activity, Sparkles } from "lucide-react";
import type { SavedScan } from "@/lib/api/scanner";

interface ScoreTrendChartProps {
  scans: SavedScan[];
}

export function ScoreTrendChart({ scans }: ScoreTrendChartProps) {
  // Sort scans by date (oldest first) and take last 30
  const sortedScans = [...scans]
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
    .slice(-30);

  // Create chart data
  const chartData = sortedScans.map((scan) => ({
    date: new Date(scan.created_at).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    }),
    score: scan.score,
    url: scan.url,
    fullDate: new Date(scan.created_at).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }),
  }));

  // Calculate trend
  const getTrend = () => {
    if (sortedScans.length < 2) return { direction: 'neutral', change: 0 };
    
    const recentScans = sortedScans.slice(-5);
    const olderScans = sortedScans.slice(-10, -5);
    
    if (olderScans.length === 0) return { direction: 'neutral', change: 0 };
    
    const recentAvg = recentScans.reduce((acc, s) => acc + s.score, 0) / recentScans.length;
    const olderAvg = olderScans.reduce((acc, s) => acc + s.score, 0) / olderScans.length;
    
    const change = Math.round(recentAvg - olderAvg);
    
    return {
      direction: change > 0 ? 'up' : change < 0 ? 'down' : 'neutral',
      change: Math.abs(change)
    };
  };

  const trend = getTrend();

  const chartConfig = {
    score: {
      label: "Privacy Score",
      color: "hsl(var(--primary))",
    },
  };

  if (sortedScans.length === 0) {
    return (
      <Card className="border-border/50 h-full">
        <CardHeader className="pb-2">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Activity className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg font-display">Score Trend</CardTitle>
              <p className="text-sm text-muted-foreground">Track your progress</p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-[220px] flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-full bg-muted/50 flex items-center justify-center mb-4">
              <Sparkles className="h-8 w-8 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground">Run multiple scans to see your score trend over time</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-border/50 h-full">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Activity className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg font-display">Score Trend</CardTitle>
              <p className="text-sm text-muted-foreground">Last {sortedScans.length} scans</p>
            </div>
          </div>
          <Badge 
            variant="outline"
            className={`gap-1 ${
              trend.direction === 'up' ? 'bg-risk-safe/10 text-risk-safe border-risk-safe/20' : 
              trend.direction === 'down' ? 'bg-risk-severe/10 text-risk-severe border-risk-severe/20' : 
              'bg-muted text-muted-foreground'
            }`}
          >
            {trend.direction === 'up' && <TrendingUp className="h-3.5 w-3.5" />}
            {trend.direction === 'down' && <TrendingDown className="h-3.5 w-3.5" />}
            {trend.direction === 'neutral' && <Minus className="h-3.5 w-3.5" />}
            {trend.change > 0 ? (
              <span>{trend.direction === 'up' ? '+' : '-'}{trend.change} pts</span>
            ) : (
              <span>Stable</span>
            )}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[220px] w-full">
          <AreaChart data={chartData} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="scoreGradientTrend" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.4}/>
                <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis 
              dataKey="date" 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
              interval="preserveStartEnd"
              dy={10}
            />
            <YAxis 
              domain={[0, 100]}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
              ticks={[0, 25, 50, 75, 100]}
              dx={-5}
            />
            <ChartTooltip 
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  const score = data.score;
                  return (
                    <div className="bg-popover border border-border rounded-xl shadow-lg p-3 min-w-[140px]">
                      <p className="text-xs text-muted-foreground mb-1">{data.fullDate}</p>
                      <p className={`text-2xl font-bold font-display ${
                        score >= 70 ? 'text-risk-safe' : 
                        score >= 40 ? 'text-risk-moderate' : 'text-risk-severe'
                      }`}>{score}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {new URL(data.url).hostname}
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Area
              type="monotone"
              dataKey="score"
              stroke="hsl(var(--primary))"
              strokeWidth={2.5}
              fill="url(#scoreGradientTrend)"
              dot={{ fill: 'hsl(var(--primary))', strokeWidth: 0, r: 3 }}
              activeDot={{ fill: 'hsl(var(--primary))', strokeWidth: 2, stroke: 'hsl(var(--background))', r: 5 }}
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
