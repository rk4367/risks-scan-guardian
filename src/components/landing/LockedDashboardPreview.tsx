import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Lock, ArrowRight, Gauge, TrendingUp, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";

export function LockedDashboardPreview() {
  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background to-muted/30" />

      <div className="container relative mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-12">
          <Badge variant="outline" className="mb-4 border-primary/30 text-primary">
            <Lock className="h-3 w-3 mr-1" />
            Dashboard
          </Badge>
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
            Your Compliance <span className="gradient-text">Command Center</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Track all your scans, monitor compliance trends, and manage reports in one place.
          </p>
        </div>

        {/* Blurred Dashboard Preview */}
        <div className="relative max-w-5xl mx-auto">
          {/* Blur Overlay */}
          <div className="absolute inset-0 z-10 backdrop-blur-sm bg-background/50 rounded-2xl flex flex-col items-center justify-center">
            <div className="p-4 rounded-full bg-primary/10 mb-4">
              <Lock className="h-8 w-8 text-primary" />
            </div>
            <h3 className="font-display text-xl font-semibold mb-2">
              Login Required
            </h3>
            <p className="text-muted-foreground text-center max-w-md mb-6 px-4">
              Sign in to access your full compliance dashboard, scan history, and detailed reports.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/login">
                <Button variant="gradient" size="lg" className="group">
                  Login
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
              <Link to="/signup">
                <Button variant="outline" size="lg">
                  Get Started Free
                </Button>
              </Link>
            </div>
          </div>

          {/* Dashboard Cards (Behind Blur) */}
          <Card className="p-6 bg-card/80 border-border/50">
            {/* Dashboard Header */}
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-display font-semibold text-lg">
                Dashboard Overview
              </h3>
              <Badge variant="secondary">Last 30 Days</Badge>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <Card className="p-4 bg-muted/30 border-border/50">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Gauge className="h-4 w-4 text-primary" />
                  </div>
                  <span className="text-sm text-muted-foreground">Total Scans</span>
                </div>
                <p className="text-2xl font-bold font-display">248</p>
                <span className="text-xs text-risk-safe flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" /> +12% this month
                </span>
              </Card>

              <Card className="p-4 bg-muted/30 border-border/50">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 rounded-lg bg-risk-safe/10">
                    <CheckCircle2 className="h-4 w-4 text-risk-safe" />
                  </div>
                  <span className="text-sm text-muted-foreground">Avg Score</span>
                </div>
                <p className="text-2xl font-bold font-display text-risk-safe">78.5</p>
                <span className="text-xs text-risk-safe flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" /> +5.2 improvement
                </span>
              </Card>

              <Card className="p-4 bg-muted/30 border-border/50">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 rounded-lg bg-risk-severe/10">
                    <AlertTriangle className="h-4 w-4 text-risk-severe" />
                  </div>
                  <span className="text-sm text-muted-foreground">Highest Risk</span>
                </div>
                <p className="text-2xl font-bold font-display text-risk-severe">92</p>
                <span className="text-xs text-muted-foreground">startup-x.com</span>
              </Card>

              <Card className="p-4 bg-muted/30 border-border/50">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 rounded-lg bg-secondary/10">
                    <CheckCircle2 className="h-4 w-4 text-secondary" />
                  </div>
                  <span className="text-sm text-muted-foreground">Issues Fixed</span>
                </div>
                <p className="text-2xl font-bold font-display text-secondary">156</p>
                <span className="text-xs text-risk-safe flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" /> 63% resolution rate
                </span>
              </Card>
            </div>

            {/* Recent Scans Table */}
            <div className="rounded-xl border border-border overflow-hidden">
              <div className="bg-muted/30 px-4 py-3 border-b border-border">
                <span className="font-medium text-sm">Recent Scans</span>
              </div>
              <div className="divide-y divide-border">
                {[
                  { site: "acme-corp.com", score: 85, status: "safe", date: "2 hours ago" },
                  { site: "myapp.io", score: 62, status: "moderate", date: "5 hours ago" },
                  { site: "startup-x.com", score: 45, status: "severe", date: "1 day ago" },
                  { site: "example.org", score: 91, status: "safe", date: "2 days ago" },
                ].map((scan, i) => (
                  <div key={i} className="flex items-center justify-between px-4 py-3 hover:bg-muted/20 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${
                        scan.status === "safe"
                          ? "bg-risk-safe"
                          : scan.status === "moderate"
                          ? "bg-risk-moderate"
                          : "bg-risk-severe"
                      }`} />
                      <span className="font-medium">{scan.site}</span>
                    </div>
                    <div className="flex items-center gap-6">
                      <span className={`font-bold ${
                        scan.status === "safe"
                          ? "text-risk-safe"
                          : scan.status === "moderate"
                          ? "text-risk-moderate"
                          : "text-risk-severe"
                      }`}>
                        {scan.score}
                      </span>
                      <span className="text-sm text-muted-foreground w-24 text-right">
                        {scan.date}
                      </span>
                      <Button variant="ghost" size="sm" className="text-primary">
                        View
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
