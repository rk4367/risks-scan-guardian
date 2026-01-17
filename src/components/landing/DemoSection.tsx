import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Shield, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Download,
  ExternalLink,
  Gauge
} from "lucide-react";

export function DemoSection() {
  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background Effect */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent" />
      
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
            See It In <span className="gradient-text">Action</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Preview how our compliance checker analyzes and reports on your website.
          </p>
        </div>

        {/* Demo Screenshots */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {/* Extension Popup Demo */}
          <Card className="p-1 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-2xl animate-float">
            <div className="bg-card rounded-xl p-4 shadow-card-lg">
              {/* Extension Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg gradient-bg">
                    <Shield className="h-4 w-4 text-primary-foreground" />
                  </div>
                  <span className="font-display font-semibold text-sm">AI Compliance Checker</span>
                </div>
                <Badge variant="secondary" className="text-xs">Extension</Badge>
              </div>
              
              {/* Risk Score */}
              <div className="text-center py-6 mb-4">
                <div className="relative inline-flex items-center justify-center">
                  <svg className="w-32 h-32 transform -rotate-90">
                    <circle
                      className="text-muted"
                      strokeWidth="8"
                      stroke="currentColor"
                      fill="transparent"
                      r="56"
                      cx="64"
                      cy="64"
                    />
                    <circle
                      className="text-risk-moderate"
                      strokeWidth="8"
                      strokeDasharray={351.86}
                      strokeDashoffset={351.86 * 0.28}
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="transparent"
                      r="56"
                      cx="64"
                      cy="64"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center">
                    <span className="text-3xl font-bold font-display">72</span>
                    <span className="text-xs text-muted-foreground">Risk Score</span>
                  </div>
                </div>
              </div>
              
              {/* Status Items */}
              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 p-2 rounded-lg bg-risk-safe/10">
                  <CheckCircle2 className="h-4 w-4 text-risk-safe" />
                  <span className="text-sm">Consent mechanisms</span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded-lg bg-risk-safe/10">
                  <CheckCircle2 className="h-4 w-4 text-risk-safe" />
                  <span className="text-sm">Data types detected</span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded-lg bg-risk-moderate/10">
                  <AlertTriangle className="h-4 w-4 text-risk-moderate" />
                  <span className="text-sm">Missing legal sections</span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded-lg bg-risk-moderate/10">
                  <AlertTriangle className="h-4 w-4 text-risk-moderate" />
                  <span className="text-sm">Third-party sharing</span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded-lg bg-risk-severe/10">
                  <XCircle className="h-4 w-4 text-risk-severe" />
                  <span className="text-sm">Major violations</span>
                </div>
              </div>
              
              {/* Buttons */}
              <div className="flex gap-2">
                <Button variant="gradient" size="sm" className="flex-1">
                  <ExternalLink className="h-3 w-3" />
                  Full Report
                </Button>
                <Button variant="outline" size="sm" className="flex-1">
                  <Download className="h-3 w-3" />
                  PDF
                </Button>
              </div>
              
              {/* Disclaimer */}
              <p className="text-[10px] text-muted-foreground text-center mt-3">
                Automated analysis. Not legal advice.
              </p>
            </div>
          </Card>

          {/* Dashboard Preview */}
          <Card className="p-1 bg-gradient-to-br from-secondary/20 to-primary/20 rounded-2xl animate-float" style={{ animationDelay: "1s" }}>
            <div className="bg-card rounded-xl p-4 shadow-card-lg">
              {/* Dashboard Header */}
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-semibold text-sm">Dashboard Overview</h3>
                <Badge variant="secondary" className="text-xs">Web App</Badge>
              </div>
              
              {/* Stats Cards */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground mb-1">Total Scans</p>
                  <p className="text-xl font-bold font-display">248</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground mb-1">Avg Score</p>
                  <p className="text-xl font-bold font-display text-risk-safe">78.5</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground mb-1">Highest Risk</p>
                  <p className="text-xl font-bold font-display text-risk-severe">92</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground mb-1">Issues Fixed</p>
                  <p className="text-xl font-bold font-display text-primary">156</p>
                </div>
              </div>
              
              {/* Recent Scans */}
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground mb-2">Recent Scans</p>
                {[
                  { site: "example.com", score: 85, status: "safe" },
                  { site: "myapp.io", score: 62, status: "moderate" },
                  { site: "startup.dev", score: 45, status: "severe" },
                ].map((scan, i) => (
                  <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                    <span className="text-sm font-medium">{scan.site}</span>
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-bold ${
                        scan.status === "safe" ? "text-risk-safe" :
                        scan.status === "moderate" ? "text-risk-moderate" : "text-risk-severe"
                      }`}>{scan.score}</span>
                      <Gauge className={`h-4 w-4 ${
                        scan.status === "safe" ? "text-risk-safe" :
                        scan.status === "moderate" ? "text-risk-moderate" : "text-risk-severe"
                      }`} />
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
