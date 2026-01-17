import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Shield, ArrowRight, Chrome, Sparkles, Zap } from "lucide-react";
import { ExtensionModal } from "./ExtensionModal";

export function HeroSection() {
  const [extensionModalOpen, setExtensionModalOpen] = useState(false);
  
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse-glow animate-float" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/20 rounded-full blur-3xl animate-pulse-glow animate-float" style={{ animationDelay: "1s", animationDuration: "8s" }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl animate-pulse" style={{ animationDuration: "4s" }} />
      
      {/* Grid Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--border)/0.3)_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border)/0.3)_1px,transparent_1px)] bg-[size:4rem_4rem]" />
      
      <div className="container relative mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto text-center">
          {/* AI-Powered Badge with Animation */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-8 animate-fade-in group hover:bg-primary/20 transition-colors cursor-default">
            <div className="relative">
              <Zap className="h-4 w-4 text-primary animate-pulse" />
              <div className="absolute inset-0 bg-primary/50 blur-md rounded-full animate-ping" />
            </div>
            <span className="text-sm font-medium text-primary">AI-Powered • Real-Time Analysis</span>
            <Sparkles className="h-4 w-4 text-secondary animate-pulse" style={{ animationDelay: "0.5s" }} />
          </div>
          
          {/* Main Heading */}
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold mb-6 animate-slide-up">
            <span className="text-foreground">AI Compliance Checker for </span>
            <span 
              className="inline-block bg-clip-text text-transparent bg-[length:200%_auto] animate-shimmer"
              style={{
                backgroundImage: 'linear-gradient(to right, hsl(261, 100%, 75%), hsl(240, 100%, 75%), hsl(220, 100%, 75%))',
                WebkitBackgroundClip: 'text',
                // WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}
            >
              Websites & Apps
            </span>
          </h1>
          
          {/* Subtitle */}
          <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: "0.1s" }}>
            Detect privacy risks, legal gaps, and compliance violations in real time using AI. 
            Get instant risk scores and actionable remediation steps.
          </p>
          
          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16 animate-slide-up" style={{ animationDelay: "0.2s" }}>
            <Link to="/analyze">
              <Button variant="hero" size="xl" className="group relative overflow-hidden">
                <span className="relative z-10 flex items-center gap-2">
                  Run Live Website Scan
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-primary to-secondary opacity-0 group-hover:opacity-100 transition-opacity" />
              </Button>
            </Link>
            <Button 
              variant="hero-outline" 
              size="xl" 
              className="group"
              onClick={() => setExtensionModalOpen(true)}
            >
              <Chrome className="h-5 w-5" />
              Try Chrome Extension
            </Button>
          </div>
          
          {/* Trust Badges */}
          <div className="flex flex-wrap items-center justify-center gap-6 md:gap-8 animate-fade-in" style={{ animationDelay: "0.3s" }}>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-card/50 border border-border/50 hover:border-risk-safe/50 hover:bg-card/80 hover:scale-105 transition-all duration-300 cursor-default">
              <Shield className="h-5 w-5 text-risk-safe transition-transform duration-300 hover:scale-110" />
              <span className="text-sm font-medium">GDPR Ready</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-card/50 border border-border/50 hover:border-primary/50 hover:bg-card/80 hover:scale-105 transition-all duration-300 cursor-default">
              <Shield className="h-5 w-5 text-primary transition-transform duration-300 hover:scale-110" />
              <span className="text-sm font-medium">SOC 2 Aligned</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-card/50 border border-border/50 hover:border-secondary/50 hover:bg-card/80 hover:scale-105 transition-all duration-300 cursor-default">
              <Shield className="h-5 w-5 text-secondary transition-transform duration-300 hover:scale-110" />
              <span className="text-sm font-medium">Enterprise Grade Security</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
        <div className="w-6 h-10 rounded-full border-2 border-muted-foreground/30 flex items-start justify-center p-2 hover:border-primary/50 transition-colors duration-300">
          <div className="w-1 h-2 bg-muted-foreground/50 rounded-full animate-pulse" />
        </div>
      </div>

      {/* Extension Modal */}
      <ExtensionModal open={extensionModalOpen} onOpenChange={setExtensionModalOpen} />
    </section>
  );
}
