import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Clock, TrendingUp, TrendingDown, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import type { SavedScan } from "@/lib/api/scanner";

interface RecentScanCardsProps {
  scans: SavedScan[];
}

export function RecentScanCards({ scans }: RecentScanCardsProps) {
  const recentScans = scans.slice(0, 4);

  const getScoreColor = (score: number) => {
    if (score >= 70) return "text-risk-safe";
    if (score >= 40) return "text-risk-moderate";
    return "text-risk-severe";
  };

  const getScoreBgClass = (score: number) => {
    if (score >= 70) return "from-risk-safe/20 to-risk-safe/5";
    if (score >= 40) return "from-risk-moderate/20 to-risk-moderate/5";
    return "from-risk-severe/20 to-risk-severe/5";
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'safe':
        return <Badge className="bg-risk-safe/10 text-risk-safe border-risk-safe/20 text-xs">Safe</Badge>;
      case 'moderate':
        return <Badge className="bg-risk-moderate/10 text-risk-moderate border-risk-moderate/20 text-xs">Moderate</Badge>;
      case 'severe':
        return <Badge className="bg-risk-severe/10 text-risk-severe border-risk-severe/20 text-xs">High Risk</Badge>;
      default:
        return null;
    }
  };

  const extractDomain = (url: string) => {
    try {
      return new URL(url).hostname;
    } catch {
      return url;
    }
  };

  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  // Calculate score change compared to previous scan of same domain
  const getScoreChange = (scan: SavedScan, index: number) => {
    const domain = extractDomain(scan.url);
    const previousScan = scans.slice(index + 1).find(s => extractDomain(s.url) === domain);
    
    if (!previousScan) return null;
    
    const change = scan.score - previousScan.score;
    return change;
  };

  if (recentScans.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
          <Zap className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h3 className="font-display text-lg font-semibold">Recent Scans</h3>
          <p className="text-sm text-muted-foreground">Quick access to your latest scans</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {recentScans.map((scan, index) => {
          const scoreChange = getScoreChange(scan, index);
          
          return (
            <Link key={scan.id} to={`/report/${scan.id}`}>
              <Card className={`relative overflow-hidden border-border/50 hover:border-primary/50 hover:shadow-lg transition-all duration-300 cursor-pointer group h-full`}>
                {/* Background gradient based on score */}
                <div className={`absolute inset-0 bg-gradient-to-br ${getScoreBgClass(scan.score)} opacity-50`} />
                
                <CardContent className="p-5 relative">
                  {/* Header with score circle and badge */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="relative">
                      <svg className="w-16 h-16 transform -rotate-90">
                        <circle
                          className="text-muted/30"
                          strokeWidth="5"
                          stroke="currentColor"
                          fill="transparent"
                          r="26"
                          cx="32"
                          cy="32"
                        />
                        <circle
                          className={getScoreColor(scan.score)}
                          strokeWidth="5"
                          strokeDasharray={163}
                          strokeDashoffset={163 * (1 - scan.score / 100)}
                          strokeLinecap="round"
                          stroke="currentColor"
                          fill="transparent"
                          r="26"
                          cx="32"
                          cy="32"
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className={`text-xl font-bold font-display ${getScoreColor(scan.score)}`}>
                          {scan.score}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      {getStatusBadge(scan.status)}
                      {scoreChange !== null && scoreChange !== 0 && (
                        <div className={`flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${
                          scoreChange > 0 ? 'bg-risk-safe/10 text-risk-safe' : 'bg-risk-severe/10 text-risk-severe'
                        }`}>
                          {scoreChange > 0 ? (
                            <TrendingUp className="h-3 w-3" />
                          ) : (
                            <TrendingDown className="h-3 w-3" />
                          )}
                          <span>{scoreChange > 0 ? '+' : ''}{scoreChange}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Domain */}
                  <div className="mb-3">
                    <p className="font-semibold text-sm truncate group-hover:text-primary transition-colors">
                      {scan.title || extractDomain(scan.url)}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {extractDomain(scan.url)}
                    </p>
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between text-xs text-muted-foreground pt-3 border-t border-border/50">
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      {formatRelativeTime(scan.created_at)}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-primary" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
