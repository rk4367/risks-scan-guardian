import { Globe, Cpu, FileCheck, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const steps = [
  {
    icon: Globe,
    step: "01",
    title: "Enter Website URL or Open Extension",
    description: "Paste any website URL into our scanner or click the extension icon on any page you're visiting.",
  },
  {
    icon: Cpu,
    step: "02",
    title: "AI Scans Policies, Cookies & Scripts",
    description: "Our AI analyzes privacy policies, consent mechanisms, third-party trackers, and data handling practices.",
  },
  {
    icon: FileCheck,
    step: "03",
    title: "Get Risk Score & Actionable Fixes",
    description: "Receive a detailed compliance report with risk scoring, violation details, and ready-to-use remediation steps.",
  },
];

export function HowItWorksSection() {
  return (
    <section className="py-24 relative bg-gradient-to-b from-background to-muted/30 animate-fade-in">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-16">
          <Badge variant="outline" className="mb-4 border-secondary/30 text-secondary">
            <Sparkles className="h-3 w-3 mr-1" />
            Simple Process
          </Badge>
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
            How It <span className="gradient-text">Works</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Get from zero to compliance report in just a few clicks.
          </p>
        </div>

        {/* Steps */}
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Connection Line */}
            <div className="hidden md:block absolute top-20 left-[20%] right-[20%] h-0.5 bg-gradient-to-r from-primary via-secondary to-primary" />
            
            {steps.map((step, index) => (
              <div
                key={step.title}
                className="relative text-center group animate-slide-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                {/* Step Number Circle */}
                <div className="relative mx-auto mb-6">
                  <div className="w-24 h-24 rounded-2xl gradient-bg flex items-center justify-center shadow-glow group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                    <step.icon className="h-10 w-10 text-primary-foreground transition-transform duration-300 group-hover:scale-110" />
                  </div>
                  <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-secondary flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <span className="text-xs font-bold text-secondary-foreground">{step.step}</span>
                  </div>
                  {/* Pulse effect */}
                  <div className="absolute inset-0 rounded-2xl gradient-bg opacity-0 group-hover:opacity-20 group-hover:scale-125 transition-all duration-500 blur-xl" />
                </div>
                
                {/* Content */}
                <h3 className="font-display font-semibold text-xl mb-3 group-hover:text-primary transition-colors duration-300">
                  {step.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed max-w-xs mx-auto group-hover:text-foreground/80 transition-colors duration-300">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
