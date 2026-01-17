import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

const plans = [
  {
    name: "Free",
    description: "For individuals exploring compliance",
    price: "$0",
    period: "forever",
    features: [
      "5 manual scans per month",
      "Basic compliance report",
      "Risk score analysis",
      "Email support",
    ],
    cta: "Get Started",
    variant: "outline" as const,
    popular: false,
  },
  {
    name: "Pro",
    description: "For teams and growing businesses",
    price: "$29",
    period: "per month",
    features: [
      "Unlimited scans",
      "Detailed compliance reports",
      "PDF export",
      "Auto-fix suggestions",
      "Priority email support",
      "Chrome extension",
      "Dashboard analytics",
    ],
    cta: "Start Free Trial",
    variant: "gradient" as const,
    popular: true,
  },
  {
    name: "Enterprise",
    description: "For large organizations",
    price: "Custom",
    period: "contact us",
    features: [
      "Everything in Pro",
      "API access",
      "Custom integrations",
      "Dedicated account manager",
      "SLA guarantees",
      "SSO & advanced security",
      "Custom compliance rules",
      "White-label reports",
    ],
    cta: "Contact Sales",
    variant: "outline" as const,
    popular: false,
  },
];

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      
      <section className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-secondary/10 text-secondary border-secondary/20 hover:bg-secondary/20">
              <Sparkles className="h-3 w-3 mr-1" />
              Simple Pricing
            </Badge>
            <h1 className="font-display text-3xl md:text-4xl font-bold mb-4">
              Choose Your <span className="gradient-text">Plan</span>
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Start free and upgrade as you grow. All plans include our core compliance analysis features.
            </p>
          </div>

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {plans.map((plan) => (
              <Card 
                key={plan.name}
                className={`relative border-border/50 ${
                  plan.popular 
                    ? "border-primary shadow-glow scale-105 z-10" 
                    : "hover:border-border"
                } transition-all duration-300`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="bg-primary text-primary-foreground shadow-md">
                      Most Popular
                    </Badge>
                  </div>
                )}
                <CardHeader className="text-center pb-2">
                  <CardTitle className="font-display text-xl">{plan.name}</CardTitle>
                  <p className="text-sm text-muted-foreground">{plan.description}</p>
                </CardHeader>
                <CardContent className="text-center">
                  <div className="mb-6">
                    <span className="text-4xl font-bold font-display">{plan.price}</span>
                    {plan.period !== "forever" && plan.period !== "contact us" && (
                      <span className="text-muted-foreground">/{plan.period.replace("per ", "")}</span>
                    )}
                    <p className="text-sm text-muted-foreground mt-1">
                      {plan.period === "forever" ? "Free forever" : 
                       plan.period === "contact us" ? "Contact us for pricing" : 
                       "Billed monthly"}
                    </p>
                  </div>
                  
                  <ul className="space-y-3 text-left mb-8">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <Check className="h-5 w-5 text-risk-safe flex-shrink-0 mt-0.5" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Link to="/signup">
                    <Button variant={plan.variant} className="w-full">
                      {plan.cta}
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* FAQ Teaser */}
          <div className="mt-16 text-center">
            <p className="text-muted-foreground">
              Have questions?{" "}
              <Link to="/docs" className="text-primary hover:underline">
                Check our documentation
              </Link>{" "}
              or{" "}
              <a href="mailto:support@aicompliancechecker.com" className="text-primary hover:underline">
                contact support
              </a>
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
