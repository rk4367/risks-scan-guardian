import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { RemediationAssistant } from "@/components/report/RemediationAssistant";
import { Separator } from "@/components/ui/separator";
import { 
  CheckCircle2, 
  AlertTriangle, 
  XCircle,
  Download,
  Copy,
  ArrowLeft,
  Calendar,
  Globe,
  Loader2,
  Cookie,
  Share2,
  MapPin,
  CreditCard,
  Activity,
  User,
  Eye,
  Shield,
  FileText,
  ExternalLink,
  Sparkles,
  TrendingUp,
  Lock,
  FileCheck
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useToast } from "@/hooks/use-toast";
import { getScanById, convertSavedScanToResult, type ScanResult, type Issue, type DataType } from "@/lib/api/scanner";
import { generateScanPDF } from "@/lib/utils/pdfExport";

const dataTypeIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  personal: User,
  cookies: Cookie,
  thirdParty: Share2,
  location: MapPin,
  financial: CreditCard,
  behavioral: Activity,
};

export default function ReportPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [scan, setScan] = useState<ScanResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchScan() {
      if (!id) {
        setError("No scan ID provided");
        setLoading(false);
        return;
      }

      const { data, error: fetchError } = await getScanById(id);
      
      if (fetchError || !data) {
        setError(fetchError || "Scan not found");
        setLoading(false);
        return;
      }

      setScan(convertSavedScanToResult(data));
      setLoading(false);
    }

    fetchScan();
  }, [id]);

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-risk-safe";
    if (score >= 50) return "text-risk-moderate";
    return "text-risk-severe";
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return "from-risk-safe/20 to-risk-safe/5";
    if (score >= 50) return "from-risk-moderate/20 to-risk-moderate/5";
    return "from-risk-severe/20 to-risk-severe/5";
  };

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'safe':
        return { 
          label: 'Low Risk', 
          color: 'text-risk-safe', 
          bg: 'bg-risk-safe/10 border-risk-safe/30',
          icon: CheckCircle2,
          description: 'This website follows good privacy practices'
        };
      case 'moderate':
        return { 
          label: 'Moderate Risk', 
          color: 'text-risk-moderate', 
          bg: 'bg-risk-moderate/10 border-risk-moderate/30',
          icon: AlertTriangle,
          description: 'Some privacy concerns detected'
        };
      case 'severe':
        return { 
          label: 'High Risk', 
          color: 'text-risk-severe', 
          bg: 'bg-risk-severe/10 border-risk-severe/30',
          icon: XCircle,
          description: 'Significant privacy issues found'
        };
      default:
        return { 
          label: 'Unknown', 
          color: 'text-muted-foreground', 
          bg: 'bg-muted',
          icon: Shield,
          description: ''
        };
    }
  };

  const handleCopyJson = () => {
    if (scan) {
      navigator.clipboard.writeText(JSON.stringify(scan, null, 2));
      toast({
        title: "Copied to clipboard",
        description: "Report data has been copied as JSON.",
      });
    }
  };

  const handleDownloadPdf = () => {
    if (!scan) {
      toast({
        title: "No scan data",
        description: "Unable to export PDF. Scan data is not available.",
        variant: "destructive",
      });
      return;
    }
    
    try {
      generateScanPDF(scan);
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
  };

  const criticalIssues = scan?.issues.filter((i: Issue) => i.type === 'critical') || [];
  const warningIssues = scan?.issues.filter((i: Issue) => i.type === 'warning') || [];
  const infoIssues = scan?.issues.filter((i: Issue) => i.type === 'info') || [];
  const detectedDataTypes = scan?.dataTypes.filter((dt: DataType) => dt.detected) || [];
  const totalIssues = criticalIssues.length + warningIssues.length;

  if (loading) {
    return (
      <main className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center animate-fade-in">
            <div className="relative inline-block mb-6">
              <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl animate-pulse" />
              <div className="relative p-6 rounded-full bg-gradient-to-br from-primary/10 to-secondary/10 border border-primary/20">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
              </div>
            </div>
            <h2 className="text-xl font-semibold mb-2">Loading Report</h2>
            <p className="text-muted-foreground">Please wait while we fetch your compliance data...</p>
          </div>
        </div>
        <Footer />
      </main>
    );
  }

  if (error || !scan) {
    return (
      <main className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center animate-fade-in">
            <div className="inline-block p-6 rounded-full bg-risk-severe/10 border border-risk-severe/20 mb-6">
              <XCircle className="h-12 w-12 text-risk-severe" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Report Not Found</h2>
            <p className="text-muted-foreground mb-8 max-w-md">{error || "The requested report could not be found or may have been deleted."}</p>
            <Button variant="gradient" size="lg" onClick={() => navigate('/dashboard')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </div>
        </div>
        <Footer />
      </main>
    );
  }

  const statusInfo = getStatusInfo(scan.status);
  const StatusIcon = statusInfo.icon;

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section with Score */}
      <section className="pt-24 pb-8 relative overflow-hidden">
        {/* Background Glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-radial ${getScoreBg(scan.score)} blur-3xl opacity-50`} />
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          {/* Breadcrumbs */}
          <div className="mb-8">
            <Breadcrumbs 
              items={[
                { label: "Dashboard", href: "/dashboard" },
                { label: "Reports", href: "/dashboard" },
                { label: scan.title || "Report" }
              ]} 
            />
          </div>

          {/* Main Score Card */}
          <Card className="border-border/50 shadow-lg bg-card/80 backdrop-blur-sm overflow-hidden">
            <CardContent className="p-0">
              <div className="grid lg:grid-cols-[280px_1fr] gap-0">
                {/* Score Section */}
                <div className={`p-8 flex flex-col items-center justify-center bg-gradient-to-br ${getScoreBg(scan.score)} border-b lg:border-b-0 lg:border-r border-border/50`}>
                  <div className="relative mb-4">
                    <svg className="w-44 h-44 transform -rotate-90">
                      <circle
                        className="text-background/50"
                        strokeWidth="12"
                        stroke="currentColor"
                        fill="transparent"
                        r="76"
                        cx="88"
                        cy="88"
                      />
                      <circle
                        className={getScoreColor(scan.score)}
                        strokeWidth="12"
                        strokeDasharray={477.5}
                        strokeDashoffset={477.5 * (1 - scan.score / 100)}
                        strokeLinecap="round"
                        stroke="currentColor"
                        fill="transparent"
                        r="76"
                        cx="88"
                        cy="88"
                        style={{ transition: 'stroke-dashoffset 1s ease-out' }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className={`text-5xl font-bold font-display ${getScoreColor(scan.score)}`}>
                        {scan.score}
                      </span>
                      <span className="text-sm text-muted-foreground font-medium">out of 100</span>
                    </div>
                  </div>
                  
                  <Badge className={`${statusInfo.bg} ${statusInfo.color} border text-sm px-4 py-1.5 font-medium`}>
                    <StatusIcon className="h-4 w-4 mr-1.5" />
                    {statusInfo.label}
                  </Badge>
                  
                  <p className="text-xs text-muted-foreground text-center mt-3 max-w-[200px]">
                    {statusInfo.description}
                  </p>
                </div>
                
                {/* Info Section */}
                <div className="p-8">
                  {/* Website Info */}
                  <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline" className="text-xs font-normal">
                          <Sparkles className="h-3 w-3 mr-1" />
                          AI Analysis
                        </Badge>
                      </div>
                      <h1 className="font-display text-2xl md:text-3xl font-bold mb-3">
                        Privacy Compliance Report
                      </h1>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                        <a 
                          href={scan.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 hover:text-primary transition-colors group"
                        >
                          <Globe className="h-4 w-4" />
                          <span className="font-medium text-foreground group-hover:text-primary">{scan.title}</span>
                          <ExternalLink className="h-3 w-3 opacity-50 group-hover:opacity-100" />
                        </a>
                        <span className="flex items-center gap-1.5">
                          <Calendar className="h-4 w-4" />
                          {new Date(scan.scannedAt).toLocaleDateString('en-US', { 
                            year: 'numeric', 
                            month: 'short', 
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                    </div>
                    
                    {/* Actions */}
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={handleCopyJson}>
                        <Copy className="h-4 w-4" />
                        <span className="hidden sm:inline ml-2">Copy JSON</span>
                      </Button>
                      <Button variant="gradient" size="sm" onClick={handleDownloadPdf}>
                        <Download className="h-4 w-4" />
                        <span className="hidden sm:inline ml-2">Export PDF</span>
                      </Button>
                    </div>
                  </div>
                  
                  {/* Summary */}
                  <p className="text-muted-foreground mb-6 leading-relaxed">
                    {scan.summary}
                  </p>
                  
                  {/* Quick Stats */}
                  <div className="flex flex-wrap gap-3">
                    {infoIssues.length > 0 && (
                      <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-risk-safe/10 border border-risk-safe/20">
                        <CheckCircle2 className="h-5 w-5 text-risk-safe" />
                        <div className="flex flex-col">
                          <span className="text-lg font-bold text-risk-safe leading-none">{infoIssues.length}</span>
                          <span className="text-xs text-muted-foreground">Passed</span>
                        </div>
                      </div>
                    )}
                    {warningIssues.length > 0 && (
                      <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-risk-moderate/10 border border-risk-moderate/20">
                        <AlertTriangle className="h-5 w-5 text-risk-moderate" />
                        <div className="flex flex-col">
                          <span className="text-lg font-bold text-risk-moderate leading-none">{warningIssues.length}</span>
                          <span className="text-xs text-muted-foreground">Warnings</span>
                        </div>
                      </div>
                    )}
                    {criticalIssues.length > 0 && (
                      <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-risk-severe/10 border border-risk-severe/20">
                        <XCircle className="h-5 w-5 text-risk-severe" />
                        <div className="flex flex-col">
                          <span className="text-lg font-bold text-risk-severe leading-none">{criticalIssues.length}</span>
                          <span className="text-xs text-muted-foreground">Critical</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Content Section */}
      <section className="pb-16">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Left Column - Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Compliance Indicators */}
              <Card className="border-border/50 shadow-md">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Shield className="h-5 w-5 text-primary" />
                    </div>
                    Compliance Status
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <ComplianceCard
                      title="Privacy Policy"
                      passed={scan.hasPrivacyPolicy}
                      passedText="Detected on website"
                      failedText="Not found on website"
                      icon={FileCheck}
                    />
                    <ComplianceCard
                      title="Cookie Consent"
                      passed={scan.hasCookieConsent}
                      passedText="Consent mechanism found"
                      failedText="Not implemented"
                      icon={Cookie}
                    />
                    <ComplianceCard
                      title="GDPR Compliance"
                      passed={scan.gdprCompliant}
                      passedText="Appears compliant"
                      failedText="Potential issues detected"
                      icon={Lock}
                      isWarning={!scan.gdprCompliant}
                    />
                    <ComplianceCard
                      title="CCPA Compliance"
                      passed={scan.ccpaCompliant}
                      passedText="Appears compliant"
                      failedText="Potential issues detected"
                      icon={Lock}
                      isWarning={!scan.ccpaCompliant}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Issues Sections */}
              {criticalIssues.length > 0 && (
                <IssuesSection
                  title="Critical Issues"
                  issues={criticalIssues}
                  icon={XCircle}
                  color="risk-severe"
                  description="These issues require immediate attention"
                />
              )}

              {warningIssues.length > 0 && (
                <IssuesSection
                  title="Warnings"
                  issues={warningIssues}
                  icon={AlertTriangle}
                  color="risk-moderate"
                  description="These issues should be reviewed and addressed"
                />
              )}

              {infoIssues.length > 0 && (
                <IssuesSection
                  title="Passed Checks"
                  issues={infoIssues}
                  icon={CheckCircle2}
                  color="risk-safe"
                  description="These privacy checks have been verified"
                />
              )}
            </div>

            {/* Right Column - Sidebar */}
            <div className="space-y-6">
              {/* Data Collection Summary */}
              {detectedDataTypes.length > 0 && (
                <Card className="border-border/50 shadow-md sticky top-24">
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <div className="p-2 rounded-lg bg-secondary/10">
                        <Eye className="h-5 w-5 text-secondary" />
                      </div>
                      Data Collection
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">
                      Types of data this website collects
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {detectedDataTypes.map((dataType: DataType, i: number) => {
                      const Icon = dataTypeIcons[dataType.type] || FileText;
                      return (
                        <div 
                          key={i} 
                          className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 border border-border/50 hover:border-primary/30 transition-colors"
                        >
                          <div className="p-2 rounded-md bg-primary/10 flex-shrink-0">
                            <Icon className="h-4 w-4 text-primary" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-sm">{dataType.label}</p>
                            {dataType.details && (
                              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{dataType.details}</p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
              )}

              {/* Quick Actions */}
              <Card className="border-border/50 shadow-md">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <TrendingUp className="h-5 w-5 text-primary" />
                    </div>
                    Next Steps
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    {totalIssues > 0 
                      ? `Address the ${totalIssues} issue${totalIssues > 1 ? 's' : ''} found to improve your privacy score.`
                      : 'Great job! Continue monitoring your website for privacy compliance.'
                    }
                  </p>
                  <Separator />
                  <div className="space-y-2">
                    <Link to="/analyze" className="block">
                      <Button variant="outline" className="w-full justify-start">
                        <Globe className="h-4 w-4 mr-2" />
                        Scan Another Website
                      </Button>
                    </Link>
                    <Link to="/dashboard" className="block">
                      <Button variant="ghost" className="w-full justify-start">
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back to Dashboard
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <Footer />
      
      {/* AI Remediation Assistant */}
      <RemediationAssistant scan={scan} />
    </main>
  );
}

// Compliance Card Component
function ComplianceCard({ 
  title, 
  passed, 
  passedText, 
  failedText, 
  icon: Icon,
  isWarning = false 
}: { 
  title: string;
  passed: boolean;
  passedText: string;
  failedText: string;
  icon: React.ComponentType<{ className?: string }>;
  isWarning?: boolean;
}) {
  const statusColor = passed 
    ? 'border-risk-safe/30 bg-risk-safe/5' 
    : isWarning 
      ? 'border-risk-moderate/30 bg-risk-moderate/5'
      : 'border-risk-severe/30 bg-risk-severe/5';
  
  const iconColor = passed 
    ? 'text-risk-safe' 
    : isWarning 
      ? 'text-risk-moderate'
      : 'text-risk-severe';

  const StatusIcon = passed ? CheckCircle2 : isWarning ? AlertTriangle : XCircle;

  return (
    <div className={`p-4 rounded-xl border ${statusColor} transition-all hover:shadow-sm`}>
      <div className="flex items-center gap-2 mb-2">
        <Icon className={`h-4 w-4 ${iconColor}`} />
        <span className="font-medium text-sm">{title}</span>
      </div>
      <div className="flex items-center gap-2">
        <StatusIcon className={`h-4 w-4 ${iconColor}`} />
        <span className="text-xs text-muted-foreground">
          {passed ? passedText : failedText}
        </span>
      </div>
    </div>
  );
}

// Issues Section Component
function IssuesSection({ 
  title, 
  issues, 
  icon: Icon, 
  color,
  description
}: { 
  title: string;
  issues: Issue[];
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  description: string;
}) {
  return (
    <Card className="border-border/50 shadow-md">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <div className={`p-2 rounded-lg bg-${color}/10`}>
              <Icon className={`h-5 w-5 text-${color}`} />
            </div>
            {title}
            <Badge variant="secondary" className="ml-2 text-xs">
              {issues.length}
            </Badge>
          </CardTitle>
        </div>
        <p className="text-sm text-muted-foreground">{description}</p>
      </CardHeader>
      <CardContent className="pt-0">
        <Accordion type="multiple" className="space-y-2">
          {issues.map((item: Issue, i: number) => (
            <AccordionItem 
              key={i} 
              value={`${color}-${i}`}
              className={`border border-${color}/20 bg-${color}/5 rounded-lg overflow-hidden`}
            >
              <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-muted/50 text-left">
                <div className="flex items-start gap-3">
                  <Icon className={`h-4 w-4 text-${color} mt-0.5 flex-shrink-0`} />
                  <span className="font-medium text-sm">{item.text}</span>
                </div>
              </AccordionTrigger>
              {item.recommendation && (
                <AccordionContent className="px-4 pb-4">
                  <div className="ml-7 p-3 rounded-lg bg-background border border-border text-sm">
                    <p className="text-xs font-medium text-muted-foreground mb-1.5">Recommendation</p>
                    {item.recommendation}
                  </div>
                </AccordionContent>
              )}
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
    </Card>
  );
}
