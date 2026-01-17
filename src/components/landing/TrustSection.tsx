import { Shield, Lock, Eye, Server, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const trustItems = [
  {
    icon: Shield,
    title: "GDPR Ready",
    description: "Full compliance with EU General Data Protection Regulation requirements",
  },
  {
    icon: CheckCircle2,
    title: "SOC 2 Aligned",
    description: "Security practices aligned with SOC 2 Type II standards",
  },
  {
    icon: Lock,
    title: "End-to-End Encryption",
    description: "Your data is encrypted at rest and in transit using AES-256",
  },
  {
    icon: Eye,
    title: "Privacy First",
    description: "We never store or share your scanned content after analysis",
  },
  {
    icon: Server,
    title: "EU Data Residency",
    description: "Data processed in EU-based secure servers for compliance",
  },
];

const complianceBadges = [
  { label: "GDPR Ready", color: "bg-risk-safe/10 text-risk-safe border-risk-safe/30" },
  { label: "SOC 2 Aligned", color: "bg-primary/10 text-primary border-primary/30" },
  { label: "Enterprise Grade", color: "bg-secondary/10 text-secondary border-secondary/30" },
];

export function TrustSection() {
  return (
    <section className="py-24 bg-gradient-to-b from-muted/30 to-background">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-12">
          <Badge variant="outline" className="mb-4 border-risk-safe/30 text-risk-safe">
            <Shield className="h-3 w-3 mr-1" />
            Security & Trust
          </Badge>
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
            Enterprise-Grade <span className="gradient-text">Security</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Built with privacy, transparency, and security-first principles.
          </p>
        </div>

        {/* Compliance Badges */}
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          {complianceBadges.map((badge) => (
            <div
              key={badge.label}
              className={`flex items-center gap-2 px-6 py-3 rounded-full border ${badge.color} font-medium`}
            >
              <Shield className="h-5 w-5" />
              {badge.label}
            </div>
          ))}
        </div>

        {/* Trust Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 max-w-6xl mx-auto">
          {trustItems.map((item) => (
            <div
              key={item.title}
              className="text-center p-6 rounded-xl bg-card/50 border border-border/50 hover:border-primary/30 transition-all duration-300 group"
            >
              <div className="inline-flex p-3 rounded-xl bg-primary/10 mb-4 group-hover:bg-primary/20 transition-colors">
                <item.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-display font-semibold mb-2">{item.title}</h3>
              <p className="text-sm text-muted-foreground">{item.description}</p>
            </div>
          ))}
        </div>

        {/* Legal Disclaimer */}
        <div className="mt-12 p-6 rounded-xl bg-muted/50 border border-border max-w-3xl mx-auto text-center">
          <p className="text-sm text-muted-foreground">
            <strong className="text-foreground">Disclaimer:</strong> AI Compliance Checker provides automated analysis for informational purposes only. 
            It does not constitute legal advice. Always consult with qualified legal professionals for compliance decisions.
          </p>
        </div>
      </div>
    </section>
  );
}
