import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Book, 
  Code, 
  Chrome, 
  FileText, 
  Shield,
  ArrowRight,
  ExternalLink
} from "lucide-react";
import { Link } from "react-router-dom";

const sections = [
  {
    icon: Chrome,
    title: "Chrome Extension",
    description: "How to install and use the browser extension",
    content: [
      {
        title: "Installation",
        text: "Install the AI Compliance Checker extension from the Chrome Web Store. Click 'Add to Chrome' and confirm the installation.",
      },
      {
        title: "Scanning a Website",
        text: "Navigate to any website you want to analyze. Click the extension icon in your browser toolbar, then click 'Scan This Site'. The analysis will begin automatically.",
      },
      {
        title: "Understanding Results",
        text: "The extension will display a risk score from 0-100, along with categorized findings. Green checkmarks indicate passed checks, yellow triangles are warnings, and red X marks are critical issues.",
      },
    ],
  },
  {
    icon: FileText,
    title: "Web Dashboard",
    description: "Using the web platform for detailed analysis",
    content: [
      {
        title: "Uploading Policies",
        text: "Visit the Analyze page to upload a privacy policy. You can either drag-and-drop a PDF/TXT file or paste the policy text directly.",
      },
      {
        title: "Viewing Reports",
        text: "After analysis, you'll receive a comprehensive report with risk scores, detailed findings, and actionable fix suggestions. Reports can be exported as PDF.",
      },
      {
        title: "Dashboard Analytics",
        text: "The dashboard shows all your previous scans, trends over time, and aggregate compliance metrics across your websites.",
      },
    ],
  },
  {
    icon: Code,
    title: "API Reference",
    description: "Integrate compliance checking into your workflow",
    content: [
      {
        title: "Authentication",
        text: "All API requests require an API key passed in the Authorization header: 'Authorization: Bearer YOUR_API_KEY'",
      },
      {
        title: "Scan Endpoint",
        text: "POST /api/v1/scan - Submit a privacy policy for analysis. Body: { 'content': 'policy text...' } or { 'url': 'https://example.com/privacy' }",
      },
      {
        title: "Results Endpoint",
        text: "GET /api/v1/reports/:id - Retrieve a completed scan report. Returns JSON with risk score, findings, and recommendations.",
      },
    ],
  },
];

export default function DocsPage() {
  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      
      <section className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-12">
            <Badge className="mb-4 bg-primary/10 text-primary border-primary/20 hover:bg-primary/20">
              <Book className="h-3 w-3 mr-1" />
              Documentation
            </Badge>
            <h1 className="font-display text-3xl md:text-4xl font-bold mb-4">
              Getting <span className="gradient-text">Started</span>
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Everything you need to know to use AI Compliance Checker effectively.
            </p>
          </div>

          {/* Documentation Sections */}
          <div className="max-w-4xl mx-auto space-y-8">
            {sections.map((section) => (
              <Card key={section.title} className="border-border/50">
                <CardContent className="p-6 md:p-8">
                  <div className="flex items-start gap-4 mb-6">
                    <div className="p-3 rounded-xl gradient-bg flex-shrink-0">
                      <section.icon className="h-6 w-6 text-primary-foreground" />
                    </div>
                    <div>
                      <h2 className="font-display text-xl font-semibold">{section.title}</h2>
                      <p className="text-muted-foreground">{section.description}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-6 ml-0 md:ml-16">
                    {section.content.map((item, i) => (
                      <div key={i}>
                        <h3 className="font-medium mb-2 flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center font-bold">
                            {i + 1}
                          </span>
                          {item.title}
                        </h3>
                        <p className="text-sm text-muted-foreground ml-8">
                          {item.text}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}

            {/* Legal Disclaimer */}
            <Card className="border-risk-moderate/30 bg-risk-moderate/5">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <Shield className="h-6 w-6 text-risk-moderate flex-shrink-0" />
                  <div>
                    <h3 className="font-display font-semibold mb-2">Legal Disclaimer</h3>
                    <p className="text-sm text-muted-foreground">
                      AI Compliance Checker is an automated tool designed to assist with privacy policy analysis. 
                      It is not a substitute for professional legal advice. The results provided are for informational 
                      purposes only and should not be relied upon as legal guidance. We recommend consulting with 
                      qualified legal professionals for compliance decisions affecting your organization.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* CTA */}
            <div className="text-center pt-8">
              <p className="text-muted-foreground mb-4">
                Ready to start analyzing your compliance?
              </p>
              <Link 
                to="/analyze" 
                className="inline-flex items-center gap-2 text-primary hover:underline font-medium"
              >
                Go to Analyzer
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
