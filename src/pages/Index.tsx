import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/landing/HeroSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { ExtensionDemoSection } from "@/components/landing/ExtensionDemoSection";
import { LockedDashboardPreview } from "@/components/landing/LockedDashboardPreview";
import { FeaturesSection } from "@/components/landing/FeaturesSection";
import { TrustSection } from "@/components/landing/TrustSection";
import { CTASection } from "@/components/landing/CTASection";

const Index = () => {
  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <HeroSection />
      <HowItWorksSection />
      <ExtensionDemoSection />
      <LockedDashboardPreview />
      <FeaturesSection />
      <TrustSection />
      <CTASection />
      <Footer />
    </main>
  );
};

export default Index;
