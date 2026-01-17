import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { 
  Globe, 
  Loader2, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle,
  Copy,
  ArrowRight,
  Sparkles,
  Shield,
  Cookie,
  Users,
  MapPin,
  CreditCard,
  Activity,
  Save,
  Info,
  FileDown,
  ShieldAlert,
  AlertOctagon,
  Lock,
  Phone,
  Clock
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { generateScanPDF } from "@/lib/utils/pdfExport";
import { useAuth } from "@/contexts/AuthContext";
import { scanWebsite, saveScanResult, ScanResult } from "@/lib/api/scanner";
import { ScanProgress } from "@/components/analyze/ScanProgress";
import { ScoreBreakdownCard } from "@/components/analyze/ScoreBreakdown";
import { RemediationAssistant } from "@/components/report/RemediationAssistant";

const dataTypeIcons: Record<string, React.ElementType> = {
  personal: Users,
  cookies: Cookie,
  thirdParty: Globe,
  location: MapPin,
  financial: CreditCard,
  behavioral: Activity,
};

export default function AnalyzePage() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Read URL from query parameters (when coming from extension)
  useEffect(() => {
    const urlParam = searchParams.get('url');
    if (urlParam) {
      setWebsiteUrl(urlParam);
    }
  }, [searchParams]);

  const handleAnalyze = async () => {
    if (!websiteUrl.trim()) {
      toast({
        title: "No URL provided",
        description: "Please enter a website URL to analyze.",
        variant: "destructive",
      });
      return;
    }

    try {
      new URL(websiteUrl.startsWith('http') ? websiteUrl : `https://${websiteUrl}`);
    } catch {
      toast({
        title: "Invalid URL",
        description: "Please enter a valid website URL.",
        variant: "destructive",
      });
      return;
    }
    
    setIsAnalyzing(true);
    setScanResult(null);

    try {
      const response = await scanWebsite(websiteUrl);
      
      if (response.success && response.data) {
        setScanResult(response.data);
        toast({
          title: "Analysis Complete",
          description: "Your compliance report is ready.",
        });
      } else {
        toast({
          title: "Analysis Failed",
          description: response.error || "Failed to analyze the website. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Analysis error:', error);
      toast({
        title: "Analysis Failed",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSave = async () => {
    if (!scanResult) return;
    
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to save your scan results.",
        variant: "destructive",
      });
      navigate("/login");
      return;
    }

    setIsSaving(true);
    const { id, error } = await saveScanResult(scanResult);
    setIsSaving(false);

    if (error) {
      toast({
        title: "Save Failed",
        description: error,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Saved Successfully",
        description: "Scan saved to your dashboard.",
      });
      navigate(`/report/${id}`);
    }
  };

  const handleCopySummary = () => {
    if (!scanResult) return;
    
    const summary = `Privacy Compliance Report for ${scanResult.url}
Score: ${scanResult.score}/100 (${scanResult.status})

${scanResult.summary}

Issues Found:
${scanResult.issues.map(i => `- [${i.type.toUpperCase()}] ${i.text}`).join('\n')}`;

    navigator.clipboard.writeText(summary);
    toast({
      title: "Copied!",
      description: "Summary copied to clipboard.",
    });
  };

  const getScoreColor = (score: number) => {
    if (score >= 70) return "text-risk-safe";
    if (score >= 40) return "text-risk-moderate";
    return "text-risk-severe";
  };

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'safe':
        return { label: 'Low Risk', color: 'text-risk-safe', bg: 'bg-risk-safe/10' };
      case 'moderate':
        return { label: 'Moderate Risk', color: 'text-risk-moderate', bg: 'bg-risk-moderate/10' };
      case 'severe':
        return { label: 'High Risk', color: 'text-risk-severe', bg: 'bg-risk-severe/10' };
      default:
        return { label: 'Unknown', color: 'text-muted-foreground', bg: 'bg-muted' };
    }
  };

  const criticalIssues = scanResult?.issues.filter(i => i.type === 'critical') || [];
  const warningIssues = scanResult?.issues.filter(i => i.type === 'warning') || [];
  const infoIssues = scanResult?.issues.filter(i => i.type === 'info') || [];

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      
      <section className="pt-24 pb-16 animate-fade-in">
        <div className="container mx-auto px-4">
          {/* Breadcrumbs */}
          <Breadcrumbs 
            items={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "Analyze Website" }
            ]} 
          />

          {/* Header */}
          <div className="text-center mb-12">
            <Badge className="mb-4 bg-primary/10 text-primary border-primary/20 hover:bg-primary/20">
              <Sparkles className="h-3 w-3 mr-1" />
              AI-Powered Live Analysis
            </Badge>
            <h1 className="font-display text-3xl md:text-4xl font-bold mb-4">
              Analyze Any <span className="gradient-text">Website</span>
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Enter any website URL and our AI will scan it in real-time for privacy compliance issues and generate a detailed report.
            </p>
          </div>

          {isAnalyzing ? (
            <ScanProgress isScanning={isAnalyzing} url={websiteUrl} />
          ) : !scanResult ? (
            <div className="max-w-3xl mx-auto animate-slide-up">
              <Card className="border-border/50 shadow-card hover:shadow-lg transition-all duration-300 hover:scale-[1.01]">
                <CardContent className="p-6">
                  {/* URL Input Area */}
                  <div className="text-center mb-6">
                    <div className="inline-flex p-4 rounded-xl bg-primary/10 mb-4 hover:bg-primary/20 hover:scale-110 transition-all duration-300">
                      <Globe className="h-8 w-8 text-primary" />
                    </div>
                    <h3 className="font-display font-semibold mb-2">Enter Website URL</h3>
                    <p className="text-sm text-muted-foreground mb-6">
                      We'll scan the website and analyze its privacy practices in real-time
                    </p>
                    
                    <div className="relative">
                      <Input
                        type="url"
                        placeholder="https://example.com"
                        className="h-14 pl-12 pr-4 text-lg transition-all duration-300 focus:scale-[1.02] focus:shadow-lg"
                        value={websiteUrl}
                        onChange={(e) => setWebsiteUrl(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && !isAnalyzing && handleAnalyze()}
                        disabled={isAnalyzing}
                      />
                      <Globe className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground transition-colors duration-300" />
                    </div>
                  </div>

                  {/* Analyze Button */}
                  <Button 
                    variant="hero" 
                    size="lg" 
                    className="w-full"
                    onClick={handleAnalyze}
                    disabled={isAnalyzing}
                  >
                    Run Live Compliance Scan
                    <ArrowRight className="h-5 w-5" />
                  </Button>
                </CardContent>
              </Card>
            </div>
          ) : (
            <div className="max-w-4xl mx-auto">
              {/* Score Card */}
              <Card className="border-border/50 shadow-card mb-8 animate-scale-in hover:shadow-lg transition-all duration-300">
                <CardContent className="p-8">
                  <div className="flex flex-col md:flex-row items-center gap-8">
                    {/* Score Circle */}
                    <div className="relative animate-scale-in">
                      <svg className="w-40 h-40 transform -rotate-90">
                        <circle
                          className="text-muted transition-all duration-500"
                          strokeWidth="12"
                          stroke="currentColor"
                          fill="transparent"
                          r="64"
                          cx="80"
                          cy="80"
                        />
                        <circle
                          className={`${getScoreColor(scanResult.score)} transition-all duration-1000 ease-out`}
                          strokeWidth="12"
                          strokeDasharray={402}
                          strokeDashoffset={402 * (1 - scanResult.score / 100)}
                          strokeLinecap="round"
                          stroke="currentColor"
                          fill="transparent"
                          r="64"
                          cx="80"
                          cy="80"
                          style={{
                            strokeDashoffset: 402 * (1 - scanResult.score / 100),
                            transition: 'stroke-dashoffset 1s ease-out'
                          }}
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className={`text-4xl font-bold font-display ${getScoreColor(scanResult.score)} animate-scale-in`}>
                          {scanResult.score}
                        </span>
                        <span className="text-sm text-muted-foreground">Privacy Score</span>
                      </div>
                    </div>

                    {/* Summary */}
                    <div className="flex-1 text-center md:text-left">
                      <div className="flex items-center gap-2 justify-center md:justify-start mb-2">
                        <h2 className="font-display text-2xl font-bold">
                          {getStatusInfo(scanResult.status).label}
                        </h2>
                        <Badge className={`${getStatusInfo(scanResult.status).bg} ${getStatusInfo(scanResult.status).color} border-0`}>
                          {scanResult.status.toUpperCase()}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">
                        <strong>{scanResult.title}</strong>
                      </p>
                      <p className="text-muted-foreground mb-4">
                        {scanResult.summary}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {infoIssues.length > 0 && (
                          <Badge className="bg-risk-safe/10 text-risk-safe border-risk-safe/20">
                            {infoIssues.length} Passed
                          </Badge>
                        )}
                        {warningIssues.length > 0 && (
                          <Badge className="bg-risk-moderate/10 text-risk-moderate border-risk-moderate/20">
                            {warningIssues.length} Warnings
                          </Badge>
                        )}
                        {criticalIssues.length > 0 && (
                          <Badge className="bg-risk-severe/10 text-risk-severe border-risk-severe/20">
                            {criticalIssues.length} Critical
                          </Badge>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col gap-2">
                      <Button variant="gradient" onClick={handleSave} disabled={isSaving}>
                        {isSaving ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Save className="h-4 w-4" />
                        )}
                        Save Report
                      </Button>
                      <Button variant="outline" onClick={() => {
                        try {
                          generateScanPDF(scanResult);
                          toast({
                            title: "PDF Downloaded",
                            description: "Your report has been exported as a PDF.",
                          });
                        } catch (error) {
                          console.error('PDF export error:', error);
                          toast({
                            title: "PDF Export Failed",
                            description: error instanceof Error ? error.message : "Failed to export PDF. Please try again.",
                            variant: "destructive",
                          });
                        }
                      }}>
                        <FileDown className="h-4 w-4" />
                        Export PDF
                      </Button>
                      <Button variant="outline" onClick={handleCopySummary}>
                        <Copy className="h-4 w-4" />
                        Copy Summary
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Fraud Alert Section */}
              {scanResult.fraudRisk && scanResult.fraudRisk.isPotentialScam && (
                <Card className="border-risk-severe bg-risk-severe/10 mb-8">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="p-3 rounded-full bg-risk-severe/20">
                        <AlertOctagon className="h-8 w-8 text-risk-severe" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-display text-xl font-bold text-risk-severe">
                            ⚠️ Potential Scam Detected
                          </h3>
                          <Badge className="bg-risk-severe text-white border-0">
                            {scanResult.fraudRisk.level.toUpperCase()} RISK
                          </Badge>
                        </div>
                        {scanResult.fraudRisk.scamType && (
                          <p className="text-risk-severe font-medium mb-2">
                            Type: {scanResult.fraudRisk.scamType}
                          </p>
                        )}
                        <p className="text-muted-foreground mb-4">
                          Our AI analysis has detected multiple indicators suggesting this may be a fraudulent website. 
                          Exercise extreme caution and avoid sharing personal or financial information.
                        </p>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <ShieldAlert className="h-4 w-4" />
                          <span>Confidence: {scanResult.fraudRisk.confidence}%</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Fraud Indicators */}
              {scanResult.fraudRisk && scanResult.fraudRisk.indicators && scanResult.fraudRisk.indicators.length > 0 && (
                <div className="mb-8">
                  <h3 className="font-display text-xl font-semibold mb-4 flex items-center gap-2">
                    <ShieldAlert className="h-5 w-5 text-risk-severe" />
                    Fraud Risk Indicators
                  </h3>
                  <div className="grid gap-3">
                    {scanResult.fraudRisk.indicators.map((indicator, i) => {
                      const severityColors = {
                        low: 'border-risk-safe/30 bg-risk-safe/5',
                        medium: 'border-risk-moderate/30 bg-risk-moderate/5',
                        high: 'border-risk-severe/30 bg-risk-severe/5',
                        critical: 'border-risk-severe bg-risk-severe/10'
                      };
                      const severityTextColors = {
                        low: 'text-risk-safe',
                        medium: 'text-risk-moderate',
                        high: 'text-risk-severe',
                        critical: 'text-risk-severe'
                      };
                      const categoryLabels: Record<string, string> = {
                        domain: '🌐 Domain',
                        content: '📝 Content',
                        technical: '⚙️ Technical',
                        social_engineering: '🎭 Social Engineering',
                        payment: '💳 Payment',
                        trust: '🛡️ Trust'
                      };
                      return (
                        <Card key={i} className={`${severityColors[indicator.severity]}`}>
                          <CardContent className="p-4 flex items-start gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <Badge variant="outline" className="text-xs">
                                  {categoryLabels[indicator.category] || indicator.category}
                                </Badge>
                                <Badge className={`${severityTextColors[indicator.severity]} bg-transparent border-current text-xs`}>
                                  {indicator.severity.toUpperCase()}
                                </Badge>
                              </div>
                              <p className="font-medium">{indicator.indicator}</p>
                              {indicator.details && (
                                <p className="text-sm text-muted-foreground mt-1">{indicator.details}</p>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Score Breakdown Section */}
              {scanResult.scoreBreakdown && (
                <div className="mb-8">
                  <ScoreBreakdownCard breakdown={scanResult.scoreBreakdown} />
                </div>
              )}

              {/* Security & Compliance Indicators */}
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-8">
                <Card className={`border-border/50 ${scanResult.hasSecureConnection !== false ? 'bg-risk-safe/5' : 'bg-risk-severe/5'} hover:scale-105 hover:shadow-md transition-all duration-300 animate-scale-in`} style={{ animationDelay: "0.1s" }}>
                  <CardContent className="p-4 text-center">
                    <Lock className={`h-6 w-6 mx-auto mb-2 ${scanResult.hasSecureConnection !== false ? 'text-risk-safe' : 'text-risk-severe'} transition-transform duration-300 hover:scale-110`} />
                    <p className="text-sm font-medium">HTTPS</p>
                    <p className={`text-xs ${scanResult.hasSecureConnection !== false ? 'text-risk-safe' : 'text-risk-severe'}`}>
                      {scanResult.hasSecureConnection !== false ? 'Secure' : 'Not Secure'}
                    </p>
                  </CardContent>
                </Card>
                <Card className={`border-border/50 ${scanResult.hasContactInfo ? 'bg-risk-safe/5' : 'bg-risk-moderate/5'} hover:scale-105 hover:shadow-md transition-all duration-300 animate-scale-in`} style={{ animationDelay: "0.2s" }}>
                  <CardContent className="p-4 text-center">
                    <Phone className={`h-6 w-6 mx-auto mb-2 ${scanResult.hasContactInfo ? 'text-risk-safe' : 'text-risk-moderate'} transition-transform duration-300 hover:scale-110`} />
                    <p className="text-sm font-medium">Contact Info</p>
                    <p className={`text-xs ${scanResult.hasContactInfo ? 'text-risk-safe' : 'text-risk-moderate'}`}>
                      {scanResult.hasContactInfo ? 'Found' : 'Missing'}
                    </p>
                  </CardContent>
                </Card>
                <Card className={`border-border/50 ${scanResult.hasPrivacyPolicy ? 'bg-risk-safe/5' : 'bg-risk-severe/5'} hover:scale-105 hover:shadow-md transition-all duration-300 animate-scale-in`} style={{ animationDelay: "0.3s" }}>
                  <CardContent className="p-4 text-center">
                    <Shield className={`h-6 w-6 mx-auto mb-2 ${scanResult.hasPrivacyPolicy ? 'text-risk-safe' : 'text-risk-severe'} transition-transform duration-300 hover:scale-110`} />
                    <p className="text-sm font-medium">Privacy Policy</p>
                    <p className={`text-xs ${scanResult.hasPrivacyPolicy ? 'text-risk-safe' : 'text-risk-severe'}`}>
                      {scanResult.hasPrivacyPolicy ? 'Found' : 'Not Found'}
                    </p>
                  </CardContent>
                </Card>
                <Card className={`border-border/50 ${scanResult.hasCookieConsent ? 'bg-risk-safe/5' : 'bg-risk-moderate/5'} hover:scale-105 hover:shadow-md transition-all duration-300 animate-scale-in`} style={{ animationDelay: "0.4s" }}>
                  <CardContent className="p-4 text-center">
                    <Cookie className={`h-6 w-6 mx-auto mb-2 ${scanResult.hasCookieConsent ? 'text-risk-safe' : 'text-risk-moderate'} transition-transform duration-300 hover:scale-110`} />
                    <p className="text-sm font-medium">Cookie Consent</p>
                    <p className={`text-xs ${scanResult.hasCookieConsent ? 'text-risk-safe' : 'text-risk-moderate'}`}>
                      {scanResult.hasCookieConsent ? 'Present' : 'Missing'}
                    </p>
                  </CardContent>
                </Card>
                <Card className={`border-border/50 ${scanResult.gdprCompliant ? 'bg-risk-safe/5' : 'bg-risk-moderate/5'} hover:scale-105 hover:shadow-md transition-all duration-300 animate-scale-in`} style={{ animationDelay: "0.5s" }}>
                  <CardContent className="p-4 text-center">
                    <CheckCircle2 className={`h-6 w-6 mx-auto mb-2 ${scanResult.gdprCompliant ? 'text-risk-safe' : 'text-risk-moderate'} transition-transform duration-300 hover:scale-110`} />
                    <p className="text-sm font-medium">GDPR</p>
                    <p className={`text-xs ${scanResult.gdprCompliant ? 'text-risk-safe' : 'text-risk-moderate'}`}>
                      {scanResult.gdprCompliant ? 'Compliant' : 'Issues'}
                    </p>
                  </CardContent>
                </Card>
                <Card className={`border-border/50 ${scanResult.ccpaCompliant ? 'bg-risk-safe/5' : 'bg-risk-moderate/5'} hover:scale-105 hover:shadow-md transition-all duration-300 animate-scale-in`} style={{ animationDelay: "0.6s" }}>
                  <CardContent className="p-4 text-center">
                    <CheckCircle2 className={`h-6 w-6 mx-auto mb-2 ${scanResult.ccpaCompliant ? 'text-risk-safe' : 'text-risk-moderate'} transition-transform duration-300 hover:scale-110`} />
                    <p className="text-sm font-medium">CCPA</p>
                    <p className={`text-xs ${scanResult.ccpaCompliant ? 'text-risk-safe' : 'text-risk-moderate'}`}>
                      {scanResult.ccpaCompliant ? 'Compliant' : 'Issues'}
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Data Types Detected */}
              {scanResult.dataTypes.length > 0 && (
                <div className="mb-8">
                  <h3 className="font-display text-xl font-semibold mb-4">Data Collection Detected</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {scanResult.dataTypes.map((dt, i) => {
                      const Icon = dataTypeIcons[dt.type] || Activity;
                      return (
                        <Card key={i} className={`border-border/50 ${dt.detected ? 'bg-risk-moderate/5 border-risk-moderate/30' : 'bg-muted/30'}`}>
                          <CardContent className="p-3 flex items-center gap-3">
                            <Icon className={`h-5 w-5 ${dt.detected ? 'text-risk-moderate' : 'text-muted-foreground'}`} />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">{dt.label}</p>
                              {dt.details && (
                                <p className="text-xs text-muted-foreground truncate">{dt.details}</p>
                              )}
                            </div>
                            {dt.detected ? (
                              <AlertTriangle className="h-4 w-4 text-risk-moderate flex-shrink-0" />
                            ) : (
                              <CheckCircle2 className="h-4 w-4 text-risk-safe flex-shrink-0" />
                            )}
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Detailed Findings */}
              <div className="space-y-4">
                <h3 className="font-display text-xl font-semibold">Detailed Findings</h3>
                
                {/* Info/Passed Items */}
                {infoIssues.map((issue, i) => (
                  <Card key={`info-${i}`} className="border-risk-safe/30 bg-risk-safe/5 hover:scale-[1.01] hover:shadow-md transition-all duration-300 animate-slide-up" style={{ animationDelay: `${i * 0.1}s` }}>
                    <CardContent className="p-4 flex items-start gap-4">
                      <Info className="h-5 w-5 text-risk-safe mt-0.5 flex-shrink-0 transition-transform duration-300 hover:scale-110" />
                      <div className="flex-1">
                        <p className="font-medium">{issue.text}</p>
                        {issue.recommendation && (
                          <p className="text-sm text-muted-foreground mt-1">{issue.recommendation}</p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {/* Warnings */}
                {warningIssues.map((issue, i) => (
                  <Card key={`warning-${i}`} className="border-risk-moderate/30 bg-risk-moderate/5 hover:scale-[1.01] hover:shadow-md transition-all duration-300 animate-slide-up" style={{ animationDelay: `${i * 0.1}s` }}>
                    <CardContent className="p-4 flex items-start gap-4">
                      <AlertTriangle className="h-5 w-5 text-risk-moderate mt-0.5 flex-shrink-0 transition-transform duration-300 hover:scale-110" />
                      <div className="flex-1">
                        <p className="font-medium">{issue.text}</p>
                        {issue.recommendation && (
                          <div className="mt-2 p-3 rounded-lg bg-background border border-border">
                            <p className="text-sm"><strong>Recommendation:</strong> {issue.recommendation}</p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {/* Critical */}
                {criticalIssues.map((issue, i) => (
                  <Card key={`critical-${i}`} className="border-risk-severe/30 bg-risk-severe/5 hover:scale-[1.01] hover:shadow-md transition-all duration-300 animate-slide-up" style={{ animationDelay: `${i * 0.1}s` }}>
                    <CardContent className="p-4 flex items-start gap-4">
                      <XCircle className="h-5 w-5 text-risk-severe mt-0.5 flex-shrink-0 transition-transform duration-300 hover:scale-110" />
                      <div className="flex-1">
                        <p className="font-medium">{issue.text}</p>
                        {issue.recommendation && (
                          <div className="mt-2 p-3 rounded-lg bg-background border border-border">
                            <p className="text-sm"><strong>Fix:</strong> {issue.recommendation}</p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {scanResult.issues.length === 0 && (
                  <Card className="border-risk-safe/30 bg-risk-safe/5">
                    <CardContent className="p-6 text-center">
                      <CheckCircle2 className="h-12 w-12 text-risk-safe mx-auto mb-3" />
                      <p className="font-medium">No Issues Found</p>
                      <p className="text-sm text-muted-foreground">This website appears to have good privacy practices.</p>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* New Analysis */}
              <div className="mt-8 text-center">
                <Button 
                  variant="outline" 
                  size="lg"
                  onClick={() => {
                    setScanResult(null);
                    setWebsiteUrl("");
                  }}
                >
                  Analyze Another Website
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>

      <Footer />
      
      {/* AI Remediation Assistant - shows when scan is complete */}
      {scanResult && <RemediationAssistant scan={scanResult} />}
    </main>
  );
}
