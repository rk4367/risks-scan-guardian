import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { 
  Globe, 
  Search, 
  Brain, 
  FileText, 
  CheckCircle2,
  Loader2
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ScanStage {
  id: string;
  label: string;
  description: string;
  icon: React.ElementType;
  duration: number; // in ms
}

const scanStages: ScanStage[] = [
  {
    id: "connecting",
    label: "Connecting",
    description: "Establishing connection to website...",
    icon: Globe,
    duration: 2000,
  },
  {
    id: "scraping",
    label: "Scraping Content",
    description: "Extracting website content and links...",
    icon: Search,
    duration: 4000,
  },
  {
    id: "analyzing",
    label: "AI Analysis",
    description: "Analyzing privacy practices with AI...",
    icon: Brain,
    duration: 6000,
  },
  {
    id: "generating",
    label: "Generating Report",
    description: "Compiling compliance report...",
    icon: FileText,
    duration: 2000,
  },
];

interface ScanProgressProps {
  isScanning: boolean;
  url: string;
}

export function ScanProgress({ isScanning, url }: ScanProgressProps) {
  const [currentStageIndex, setCurrentStageIndex] = useState(0);
  const [stageProgress, setStageProgress] = useState(0);
  const [completedStages, setCompletedStages] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!isScanning) {
      setCurrentStageIndex(0);
      setStageProgress(0);
      setCompletedStages(new Set());
      return;
    }

    const totalDuration = scanStages.reduce((sum, s) => sum + s.duration, 0);
    let elapsed = 0;

    const interval = setInterval(() => {
      elapsed += 100;

      let accumulatedTime = 0;
      for (let i = 0; i < scanStages.length; i++) {
        if (elapsed <= accumulatedTime + scanStages[i].duration) {
          setCurrentStageIndex(i);
          const stageElapsed = elapsed - accumulatedTime;
          setStageProgress((stageElapsed / scanStages[i].duration) * 100);
          break;
        }
        accumulatedTime += scanStages[i].duration;
        setCompletedStages(prev => new Set([...prev, scanStages[i].id]));
      }

      if (elapsed >= totalDuration) {
        setCurrentStageIndex(scanStages.length - 1);
        setStageProgress(100);
      }
    }, 100);

    return () => clearInterval(interval);
  }, [isScanning]);

  const overallProgress = Math.min(
    ((completedStages.size / scanStages.length) * 100) + 
    (stageProgress / scanStages.length),
    99 // Never show 100% until actually complete
  );

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      {/* Main Progress Card */}
      <Card className="border-border/50 shadow-card overflow-hidden hover:shadow-lg transition-all duration-300">
        <CardContent className="p-6">
          {/* URL being scanned */}
          <div className="flex items-center gap-3 mb-6 p-3 rounded-lg bg-muted/50 hover:bg-muted/70 transition-colors duration-300">
            <div className="p-2 rounded-lg bg-primary/10 hover:bg-primary/20 transition-colors duration-300">
              <Globe className="h-5 w-5 text-primary animate-pulse" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-muted-foreground">Scanning</p>
              <p className="font-medium truncate">{url}</p>
            </div>
            <Loader2 className="h-5 w-5 text-primary animate-spin" />
          </div>

          {/* Overall Progress */}
          <div className="mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium">Overall Progress</span>
              <span className="text-sm text-muted-foreground transition-all duration-300">{Math.round(overallProgress)}%</span>
            </div>
            <Progress value={overallProgress} className="h-2 transition-all duration-500" />
          </div>

          {/* Stage Indicators */}
          <div className="space-y-3">
            {scanStages.map((stage, index) => {
              const isCompleted = completedStages.has(stage.id);
              const isCurrent = index === currentStageIndex && !isCompleted;
              const isPending = index > currentStageIndex;
              const Icon = stage.icon;

              return (
                <div
                  key={stage.id}
                  className={cn(
                    "flex items-center gap-4 p-3 rounded-lg transition-all duration-500",
                    isCurrent && "bg-primary/5 border border-primary/20 scale-[1.02] shadow-sm",
                    isCompleted && "bg-risk-safe/5",
                    isPending && "opacity-50"
                  )}
                >
                  {/* Icon */}
                  <div
                    className={cn(
                      "p-2 rounded-lg transition-all duration-300",
                      isCurrent && "bg-primary/10 scale-110",
                      isCompleted && "bg-risk-safe/10",
                      isPending && "bg-muted"
                    )}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="h-5 w-5 text-risk-safe animate-scale-in" />
                    ) : isCurrent ? (
                      <Icon className="h-5 w-5 text-primary animate-pulse" />
                    ) : (
                      <Icon className="h-5 w-5 text-muted-foreground" />
                    )}
                  </div>

                  {/* Text */}
                  <div className="flex-1">
                    <p className={cn(
                      "font-medium text-sm",
                      isCurrent && "text-primary",
                      isCompleted && "text-risk-safe"
                    )}>
                      {stage.label}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {isCurrent ? stage.description : isCompleted ? "Completed" : "Pending"}
                    </p>
                  </div>

                  {/* Stage Progress */}
                  {isCurrent && (
                    <div className="w-16">
                      <Progress value={stageProgress} className="h-1" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Skeleton Preview */}
      <Card className="border-border/50 shadow-card">
        <CardContent className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Skeleton className="h-4 w-4 rounded" />
            <Skeleton className="h-4 w-32" />
          </div>
          
          {/* Score skeleton */}
          <div className="flex flex-col md:flex-row items-center gap-6 mb-6">
            <Skeleton className="h-32 w-32 rounded-full" />
            <div className="flex-1 space-y-3">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-full max-w-md" />
              <Skeleton className="h-4 w-full max-w-sm" />
              <div className="flex gap-2">
                <Skeleton className="h-6 w-20 rounded-full" />
                <Skeleton className="h-6 w-24 rounded-full" />
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
            </div>
          </div>

          {/* Findings skeleton */}
          <div className="space-y-3">
            <Skeleton className="h-5 w-36 mb-4" />
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-muted/30">
                <Skeleton className="h-5 w-5 rounded" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3 w-full max-w-xs" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}