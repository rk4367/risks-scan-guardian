import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Chrome,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Download,
  ExternalLink,
  Globe,
  MousePointer,
  Zap,
  Shield,
} from "lucide-react";
import { ExtensionModal } from "./ExtensionModal";

const demoSites = [
  { name: "legit-store.com", icon: "✅", score: 92, status: "safe" },
  { name: "youtube.com", icon: "▶️", score: 65, status: "moderate" },
  { name: "free-prizes.win", icon: "⚠️", score: 15, status: "severe" },
];

const extensionFeatures = [
  { text: "Privacy policy detected", status: "safe" },
  { text: "Cookie consent present", status: "safe" },
  { text: "Suspicious payment requests", status: "severe" },
  { text: "Potential phishing attempt", status: "severe" },
];

export function ExtensionDemoSection() {
  const [activeSite, setActiveSite] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);

  const currentSite = demoSites[activeSite];

  const getScoreColor = (status: string) => {
    if (status === "safe") return "text-risk-safe";
    if (status === "moderate") return "text-risk-moderate";
    return "text-risk-severe";
  };

  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-muted/30 via-background to-muted/30" />
      <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-secondary/10 rounded-full blur-3xl" />

      <div className="container relative mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-16">
          <Badge variant="outline" className="mb-4 border-secondary/30 text-secondary">
            <Chrome className="h-3 w-3 mr-1" />
            Browser Extension
          </Badge>
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
            See the Chrome Extension{" "}
            <span className="gradient-text">in Action</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Instant compliance analysis on any website, right from your browser toolbar.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
          {/* Browser Mockup */}
          <div className="relative">
            {/* Browser Chrome */}
            <Card className="overflow-hidden bg-card border-border shadow-card-lg">
              {/* Browser Header */}
              <div className="bg-muted/50 border-b border-border p-3">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-risk-severe/50" />
                    <div className="w-3 h-3 rounded-full bg-risk-moderate/50" />
                    <div className="w-3 h-3 rounded-full bg-risk-safe/50" />
                  </div>
                  <div className="flex-1 mx-4">
                    <div className="bg-background rounded-lg px-4 py-2 flex items-center gap-2 text-sm">
                      <Globe className="h-4 w-4 text-muted-foreground" />
                      <span className="text-muted-foreground">https://</span>
                      <span className="font-medium">{currentSite.name}</span>
                    </div>
                  </div>
                  {/* Extension Icon - Highlighted */}
                  <div className="relative">
                    <div className="p-2 rounded-lg bg-primary/20 border-2 border-primary animate-pulse-glow">
                      <Shield className="h-4 w-4 text-primary" />
                    </div>
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-risk-moderate rounded-full border-2 border-card" />
                  </div>
                </div>
              </div>

              {/* Website Content Placeholder */}
              <div className="p-8 bg-gradient-to-b from-card to-muted/20 min-h-[200px] relative">
                <div className="space-y-4 opacity-50">
                  <div className="h-8 bg-muted rounded-lg w-3/4" />
                  <div className="h-4 bg-muted rounded w-full" />
                  <div className="h-4 bg-muted rounded w-5/6" />
                  <div className="h-4 bg-muted rounded w-4/6" />
                </div>
                
                {/* Website Icon Overlay */}
                <div className="absolute top-4 right-4 text-4xl">
                  {currentSite.icon}
                </div>
              </div>
            </Card>

            {/* Extension Popup - Floating */}
            <Card className="absolute -bottom-6 -right-6 w-72 bg-card border-border shadow-card-lg z-10 animate-float">
              <div className="p-4">
                {/* Extension Header */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg gradient-bg">
                      <Shield className="h-4 w-4 text-primary-foreground" />
                    </div>
                    <span className="font-display font-semibold text-sm">
                      AI Compliance
                    </span>
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    Live
                  </Badge>
                </div>

                {/* Score Display */}
                <div className="flex items-center justify-center py-4 mb-3">
                  <div className="relative">
                    <svg className="w-20 h-20 transform -rotate-90">
                      <circle
                        className="text-muted"
                        strokeWidth="6"
                        stroke="currentColor"
                        fill="transparent"
                        r="34"
                        cx="40"
                        cy="40"
                      />
                      <circle
                        className={getScoreColor(currentSite.status)}
                        strokeWidth="6"
                        strokeDasharray={213.6}
                        strokeDashoffset={213.6 * (1 - currentSite.score / 100)}
                        strokeLinecap="round"
                        stroke="currentColor"
                        fill="transparent"
                        r="34"
                        cx="40"
                        cy="40"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className={`text-2xl font-bold font-display ${getScoreColor(currentSite.status)}`}>
                        {currentSite.score}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Quick Status */}
                <div className="space-y-1.5 mb-4">
                  {extensionFeatures.map((feature, i) => (
                    <div
                      key={i}
                      className={`flex items-center gap-2 p-2 rounded-lg text-xs ${
                        feature.status === "safe"
                          ? "bg-risk-safe/10"
                          : feature.status === "moderate"
                          ? "bg-risk-moderate/10"
                          : "bg-risk-severe/10"
                      }`}
                    >
                      {feature.status === "safe" ? (
                        <CheckCircle2 className="h-3 w-3 text-risk-safe flex-shrink-0" />
                      ) : feature.status === "moderate" ? (
                        <AlertTriangle className="h-3 w-3 text-risk-moderate flex-shrink-0" />
                      ) : (
                        <XCircle className="h-3 w-3 text-risk-severe flex-shrink-0" />
                      )}
                      <span className="truncate">{feature.text}</span>
                    </div>
                  ))}
                </div>

                {/* Buttons */}
                <div className="flex gap-2">
                  <Button variant="gradient" size="sm" className="flex-1 text-xs">
                    <ExternalLink className="h-3 w-3" />
                    Full Report
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1 text-xs">
                    <Download className="h-3 w-3" />
                    PDF
                  </Button>
                </div>
              </div>
            </Card>

            {/* Site Switcher */}
            <div className="flex justify-center gap-2 mt-12">
              {demoSites.map((site, i) => (
                <button
                  key={i}
                  onClick={() => setActiveSite(i)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    i === activeSite
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted hover:bg-muted/80 text-muted-foreground"
                  }`}
                >
                  {site.icon} {site.name}
                </button>
              ))}
            </div>
          </div>

          {/* How to Use Steps */}
          <div className="space-y-6">
            <h3 className="font-display text-2xl font-bold mb-8">
              How It Works
            </h3>

            <div className="space-y-6">
              {[
                {
                  icon: Globe,
                  step: "1",
                  title: "Open Any Website",
                  desc: "Navigate to any website you want to analyze for privacy compliance.",
                },
                {
                  icon: MousePointer,
                  step: "2",
                  title: "Click the Extension Icon",
                  desc: "Click the AI Compliance Checker icon in your browser toolbar.",
                },
                {
                  icon: Zap,
                  step: "3",
                  title: "Get Instant Results",
                  desc: "View real-time compliance score, detected issues, and download reports.",
                },
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-4 group">
                  <div className="relative">
                    <div className="w-12 h-12 rounded-xl gradient-bg flex items-center justify-center shadow-glow group-hover:scale-110 transition-transform">
                      <item.icon className="h-6 w-6 text-primary-foreground" />
                    </div>
                    <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-secondary flex items-center justify-center text-xs font-bold text-secondary-foreground">
                      {item.step}
                    </div>
                  </div>
                  <div className="flex-1 pt-1">
                    <h4 className="font-display font-semibold text-lg mb-1">
                      {item.title}
                    </h4>
                    <p className="text-muted-foreground text-sm">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* CTA */}
            <Button
              variant="hero"
              size="lg"
              className="mt-8 group"
              onClick={() => setModalOpen(true)}
            >
              <Chrome className="h-5 w-5" />
              Install Chrome Extension
              <ExternalLink className="h-4 w-4 opacity-50 group-hover:opacity-100 transition-opacity" />
            </Button>

            <p className="text-sm text-muted-foreground">
              Works on Chrome, Edge, Brave, and other Chromium browsers
            </p>
          </div>
        </div>
      </div>

      <ExtensionModal open={modalOpen} onOpenChange={setModalOpen} />
    </section>
  );
}
