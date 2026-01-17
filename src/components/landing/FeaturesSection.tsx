import { 
  Brain, 
  Gauge, 
  Wrench, 
  FileText, 
  Globe, 
  Search, 
  Chrome,
  Shield
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const features = [
  {
    icon: Globe,
    title: "Real-Time Website Scanning",
    description: "Instantly analyze any website's privacy practices, cookie usage, and data handling policies.",
    gradient: "from-primary to-primary-glow",
    badge: "Core",
  },
  {
    icon: Brain,
    title: "AI-Powered Legal Analysis",
    description: "Advanced NLP models detect legal gaps, missing clauses, and compliance violations automatically.",
    gradient: "from-secondary to-secondary-glow",
    badge: "AI",
  },
  {
    icon: Gauge,
    title: "Risk Scoring System",
    description: "Get a comprehensive 0-100 risk score based on severity and number of detected violations.",
    gradient: "from-risk-moderate to-risk-safe",
  },
  {
    icon: Search,
    title: "Explainable Compliance Evidence",
    description: "Every finding comes with clear evidence, source references, and explanations you can trust.",
    gradient: "from-primary to-secondary",
  },
  {
    icon: Wrench,
    title: "Auto-Fix Suggestions",
    description: "Receive actionable recommendations with ready-to-use templates for fixing compliance issues.",
    gradient: "from-risk-safe to-primary",
  },
  {
    icon: FileText,
    title: "Audit-Ready PDF Reports",
    description: "Generate detailed PDF reports for internal audits, legal teams, and compliance documentation.",
    gradient: "from-secondary to-primary",
  },
  {
    icon: Chrome,
    title: "Chrome Extension",
    description: "Analyze any website instantly with our browser extension. One-click compliance checking.",
    gradient: "from-primary-glow to-secondary-glow",
    badge: "Extension",
  },
  {
    icon: Shield,
    title: "Enterprise-Grade Security",
    description: "SOC 2 aligned, GDPR ready, with end-to-end encryption and EU data residency options.",
    gradient: "from-risk-safe to-secondary",
    badge: "Enterprise",
  },
];

export function FeaturesSection() {
  return (
    <section className="py-24 relative animate-fade-in">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-16">
          <Badge variant="outline" className="mb-4 border-primary/30 text-primary">
            Features
          </Badge>
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
            Everything You Need for{" "}
            <span className="gradient-text">Complete Compliance</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Powerful tools to ensure your website meets global privacy regulations and data protection standards.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <Card
              key={feature.title}
              className="group relative overflow-hidden border-border/50 bg-card/50 backdrop-blur-sm hover:shadow-card-lg transition-all duration-500 hover:-translate-y-2 hover:scale-[1.02] animate-slide-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Gradient Border Effect */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                <div className={`absolute inset-0 bg-gradient-to-r ${feature.gradient} opacity-10 rounded-lg`} />
              </div>
              
              {/* Shimmer effect on hover */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
                <div className="absolute inset-0 animate-shimmer bg-gradient-to-r from-transparent via-white/10 to-transparent" />
              </div>
              
              <CardContent className="relative p-6">
                {/* Badge */}
                {feature.badge && (
                  <Badge 
                    variant="secondary" 
                    className="absolute top-4 right-4 text-xs group-hover:scale-110 transition-transform duration-300"
                  >
                    {feature.badge}
                  </Badge>
                )}
                
                {/* Icon */}
                <div className={`inline-flex p-3 rounded-xl bg-gradient-to-r ${feature.gradient} mb-4 shadow-lg group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}>
                  <feature.icon className="h-6 w-6 text-primary-foreground" />
                </div>
                
                {/* Content */}
                <h3 className="font-display font-semibold text-lg mb-2 group-hover:text-primary transition-colors duration-300">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed group-hover:text-foreground/80 transition-colors duration-300">
                  {feature.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
