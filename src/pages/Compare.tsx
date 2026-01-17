import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Globe, 
  Loader2, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle,
  Plus,
  Trash2,
  ArrowRight,
  Sparkles,
  Shield,
  Cookie,
  BarChart3,
  TrendingUp,
  TrendingDown,
  Minus,
  Scale
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { scanWebsite, ScanResult } from "@/lib/api/scanner";

interface ComparisonSite {
  url: string;
  isLoading: boolean;
  result: ScanResult | null;
  error: string | null;
}

export default function ComparePage() {
  const [sites, setSites] = useState<ComparisonSite[]>([
    { url: "", isLoading: false, result: null, error: null },
    { url: "", isLoading: false, result: null, error: null }
  ]);
  const [isComparing, setIsComparing] = useState(false);
  const { toast } = useToast();

  const addSite = () => {
    if (sites.length >= 4) {
      toast({
        title: "Maximum reached",
        description: "You can compare up to 4 websites at once.",
        variant: "destructive",
      });
      return;
    }
    setSites([...sites, { url: "", isLoading: false, result: null, error: null }]);
  };

  const removeSite = (index: number) => {
    if (sites.length <= 2) {
      toast({
        title: "Minimum required",
        description: "You need at least 2 websites to compare.",
        variant: "destructive",
      });
      return;
    }
    setSites(sites.filter((_, i) => i !== index));
  };

  const updateUrl = (index: number, url: string) => {
    const newSites = [...sites];
    newSites[index].url = url;
    setSites(newSites);
  };

  const handleCompare = async () => {
    const validUrls = sites.filter(s => s.url.trim());
    if (validUrls.length < 2) {
      toast({
        title: "Not enough URLs",
        description: "Please enter at least 2 website URLs to compare.",
        variant: "destructive",
      });
      return;
    }

    setIsComparing(true);
    
    // Set all sites to loading
    setSites(sites.map(s => ({
      ...s,
      isLoading: s.url.trim() ? true : false,
      result: null,
      error: null
    })));

    // Scan all sites in parallel
    const promises = sites.map(async (site, index) => {
      if (!site.url.trim()) return { index, result: null, error: null };
      
      try {
        const response = await scanWebsite(site.url);
        if (response.success && response.data) {
          return { index, result: response.data, error: null };
        } else {
          return { index, result: null, error: response.error || "Failed to scan" };
        }
      } catch (err) {
        return { index, result: null, error: "Scan failed" };
      }
    });

    const results = await Promise.all(promises);
    
    // Update sites with results
    setSites(prevSites => {
      const newSites = [...prevSites];
      results.forEach(({ index, result, error }) => {
        newSites[index] = {
          ...newSites[index],
          isLoading: false,
          result,
          error
        };
      });
      return newSites;
    });

    setIsComparing(false);
    
    const successCount = results.filter(r => r.result).length;
    if (successCount >= 2) {
      toast({
        title: "Comparison Complete",
        description: `Successfully scanned ${successCount} websites.`,
      });
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 70) return "text-risk-safe";
    if (score >= 40) return "text-risk-moderate";
    return "text-risk-severe";
  };

  const getScoreBg = (score: number) => {
    if (score >= 70) return "bg-risk-safe";
    if (score >= 40) return "bg-risk-moderate";
    return "bg-risk-severe";
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'safe':
        return <Badge className="bg-risk-safe/10 text-risk-safe border-risk-safe/30">Low Risk</Badge>;
      case 'moderate':
        return <Badge className="bg-risk-moderate/10 text-risk-moderate border-risk-moderate/30">Moderate Risk</Badge>;
      case 'severe':
        return <Badge className="bg-risk-severe/10 text-risk-severe border-risk-severe/30">High Risk</Badge>;
      default:
        return null;
    }
  };

  const completedScans = sites.filter(s => s.result);
  const bestScore = completedScans.length > 0 
    ? Math.max(...completedScans.map(s => s.result!.score)) 
    : 0;
  const worstScore = completedScans.length > 0 
    ? Math.min(...completedScans.map(s => s.result!.score)) 
    : 0;

  const getComparisonIndicator = (score: number) => {
    if (completedScans.length < 2) return null;
    if (score === bestScore) {
      return (
        <div className="flex items-center gap-1 text-risk-safe text-xs">
          <TrendingUp className="h-3 w-3" />
          Best
        </div>
      );
    }
    if (score === worstScore) {
      return (
        <div className="flex items-center gap-1 text-risk-severe text-xs">
          <TrendingDown className="h-3 w-3" />
          Worst
        </div>
      );
    }
    return null;
  };

  const resetComparison = () => {
    setSites([
      { url: "", isLoading: false, result: null, error: null },
      { url: "", isLoading: false, result: null, error: null }
    ]);
  };

  const hasResults = completedScans.length >= 2;

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      
      <section className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-12">
            <Badge className="mb-4 bg-primary/10 text-primary border-primary/20 hover:bg-primary/20">
              <Scale className="h-3 w-3 mr-1" />
              Side-by-Side Comparison
            </Badge>
            <h1 className="font-display text-3xl md:text-4xl font-bold mb-4">
              Compare <span className="gradient-text">Privacy Scores</span>
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Enter multiple website URLs and compare their privacy compliance scores side by side to make informed decisions.
            </p>
          </div>

          {/* URL Inputs */}
          {!hasResults && (
            <div className="max-w-3xl mx-auto mb-8">
              <Card className="border-border/50 shadow-card">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Globe className="h-5 w-5 text-primary" />
                    Enter Websites to Compare
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {sites.map((site, index) => (
                    <div key={index} className="flex gap-2">
                      <div className="relative flex-1">
                        <Input
                          type="url"
                          placeholder={`Website ${index + 1} URL (e.g., example.com)`}
                          className="h-12 pl-10"
                          value={site.url}
                          onChange={(e) => updateUrl(index, e.target.value)}
                          disabled={isComparing}
                        />
                        <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        {site.isLoading && (
                          <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-primary" />
                        )}
                      </div>
                      {sites.length > 2 && (
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => removeSite(index)}
                          disabled={isComparing}
                          className="h-12 w-12 shrink-0"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={addSite}
                      disabled={sites.length >= 4 || isComparing}
                      className="flex-1"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Another Website
                    </Button>
                  </div>

                  <Button 
                    variant="hero" 
                    size="lg" 
                    className="w-full"
                    onClick={handleCompare}
                    disabled={isComparing || sites.filter(s => s.url.trim()).length < 2}
                  >
                    {isComparing ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Scanning Websites...
                      </>
                    ) : (
                      <>
                        <BarChart3 className="h-5 w-5" />
                        Compare Privacy Scores
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Comparison Results */}
          {hasResults && (
            <div className="space-y-8">
              {/* Summary Card */}
              <Card className="border-border/50 shadow-card">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-display text-xl font-semibold flex items-center gap-2">
                      <BarChart3 className="h-5 w-5 text-primary" />
                      Comparison Summary
                    </h3>
                    <Button variant="outline" onClick={resetComparison}>
                      Compare Different Sites
                    </Button>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 rounded-lg bg-muted/30">
                      <p className="text-2xl font-bold text-primary">{completedScans.length}</p>
                      <p className="text-sm text-muted-foreground">Sites Compared</p>
                    </div>
                    <div className="text-center p-4 rounded-lg bg-risk-safe/10">
                      <p className="text-2xl font-bold text-risk-safe">{bestScore}</p>
                      <p className="text-sm text-muted-foreground">Best Score</p>
                    </div>
                    <div className="text-center p-4 rounded-lg bg-risk-severe/10">
                      <p className="text-2xl font-bold text-risk-severe">{worstScore}</p>
                      <p className="text-sm text-muted-foreground">Worst Score</p>
                    </div>
                    <div className="text-center p-4 rounded-lg bg-muted/30">
                      <p className="text-2xl font-bold">{bestScore - worstScore}</p>
                      <p className="text-sm text-muted-foreground">Score Difference</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Side by Side Cards */}
              <div className={`grid gap-6 ${completedScans.length === 2 ? 'md:grid-cols-2' : completedScans.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2 lg:grid-cols-4'}`}>
                {sites.map((site, index) => {
                  if (!site.result) return null;
                  const result = site.result;
                  
                  return (
                    <Card key={index} className={`border-border/50 shadow-card ${result.score === bestScore ? 'ring-2 ring-risk-safe' : ''}`}>
                      <CardHeader className="pb-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium truncate">{result.title}</p>
                            <p className="text-xs text-muted-foreground truncate">{result.url}</p>
                          </div>
                          {getComparisonIndicator(result.score)}
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {/* Score */}
                        <div className="text-center">
                          <div className="relative inline-flex">
                            <svg className="w-24 h-24 transform -rotate-90">
                              <circle
                                className="text-muted"
                                strokeWidth="8"
                                stroke="currentColor"
                                fill="transparent"
                                r="40"
                                cx="48"
                                cy="48"
                              />
                              <circle
                                className={getScoreColor(result.score)}
                                strokeWidth="8"
                                strokeDasharray={251}
                                strokeDashoffset={251 * (1 - result.score / 100)}
                                strokeLinecap="round"
                                stroke="currentColor"
                                fill="transparent"
                                r="40"
                                cx="48"
                                cy="48"
                              />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                              <span className={`text-2xl font-bold font-display ${getScoreColor(result.score)}`}>
                                {result.score}
                              </span>
                            </div>
                          </div>
                          <div className="mt-2">
                            {getStatusBadge(result.status)}
                          </div>
                        </div>

                        {/* Quick Stats */}
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Critical Issues</span>
                            <span className={`font-medium ${result.issues.filter(i => i.type === 'critical').length > 0 ? 'text-risk-severe' : 'text-risk-safe'}`}>
                              {result.issues.filter(i => i.type === 'critical').length}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Warnings</span>
                            <span className={`font-medium ${result.issues.filter(i => i.type === 'warning').length > 0 ? 'text-risk-moderate' : 'text-risk-safe'}`}>
                              {result.issues.filter(i => i.type === 'warning').length}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Data Types</span>
                            <span className="font-medium">
                              {result.dataTypes.filter(d => d.detected).length}
                            </span>
                          </div>
                        </div>

                        {/* Compliance Indicators */}
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className={`flex items-center gap-1 p-2 rounded ${result.hasPrivacyPolicy ? 'bg-risk-safe/10 text-risk-safe' : 'bg-risk-severe/10 text-risk-severe'}`}>
                            {result.hasPrivacyPolicy ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                            Privacy
                          </div>
                          <div className={`flex items-center gap-1 p-2 rounded ${result.hasCookieConsent ? 'bg-risk-safe/10 text-risk-safe' : 'bg-risk-moderate/10 text-risk-moderate'}`}>
                            {result.hasCookieConsent ? <CheckCircle2 className="h-3 w-3" /> : <AlertTriangle className="h-3 w-3" />}
                            Cookies
                          </div>
                          <div className={`flex items-center gap-1 p-2 rounded ${result.gdprCompliant ? 'bg-risk-safe/10 text-risk-safe' : 'bg-risk-moderate/10 text-risk-moderate'}`}>
                            {result.gdprCompliant ? <CheckCircle2 className="h-3 w-3" /> : <AlertTriangle className="h-3 w-3" />}
                            GDPR
                          </div>
                          <div className={`flex items-center gap-1 p-2 rounded ${result.ccpaCompliant ? 'bg-risk-safe/10 text-risk-safe' : 'bg-risk-moderate/10 text-risk-moderate'}`}>
                            {result.ccpaCompliant ? <CheckCircle2 className="h-3 w-3" /> : <AlertTriangle className="h-3 w-3" />}
                            CCPA
                          </div>
                        </div>

                        {/* Fraud Alert */}
                        {result.fraudRisk?.isPotentialScam && (
                          <div className="p-2 rounded bg-risk-severe/10 border border-risk-severe/30">
                            <p className="text-xs font-medium text-risk-severe flex items-center gap-1">
                              <AlertTriangle className="h-3 w-3" />
                              Potential Scam Detected
                            </p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              {/* Detailed Comparison Table */}
              <Card className="border-border/50 shadow-card overflow-hidden">
                <CardHeader>
                  <CardTitle className="text-lg">Detailed Comparison</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-muted/50">
                        <tr>
                          <th className="text-left p-4 font-medium">Metric</th>
                          {completedScans.map((site, i) => (
                            <th key={i} className="text-center p-4 font-medium min-w-[120px]">
                              <span className="truncate block max-w-[150px]" title={site.result?.title}>
                                {site.result?.title?.slice(0, 20) || `Site ${i + 1}`}
                              </span>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        <tr>
                          <td className="p-4 font-medium">Privacy Score</td>
                          {completedScans.map((site, i) => (
                            <td key={i} className="p-4 text-center">
                              <span className={`text-lg font-bold ${getScoreColor(site.result!.score)}`}>
                                {site.result!.score}
                              </span>
                            </td>
                          ))}
                        </tr>
                        <tr className="bg-muted/20">
                          <td className="p-4 font-medium">Risk Level</td>
                          {completedScans.map((site, i) => (
                            <td key={i} className="p-4 text-center">
                              {getStatusBadge(site.result!.status)}
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <td className="p-4 font-medium">Privacy Policy</td>
                          {completedScans.map((site, i) => (
                            <td key={i} className="p-4 text-center">
                              {site.result!.hasPrivacyPolicy ? (
                                <CheckCircle2 className="h-5 w-5 text-risk-safe mx-auto" />
                              ) : (
                                <XCircle className="h-5 w-5 text-risk-severe mx-auto" />
                              )}
                            </td>
                          ))}
                        </tr>
                        <tr className="bg-muted/20">
                          <td className="p-4 font-medium">Cookie Consent</td>
                          {completedScans.map((site, i) => (
                            <td key={i} className="p-4 text-center">
                              {site.result!.hasCookieConsent ? (
                                <CheckCircle2 className="h-5 w-5 text-risk-safe mx-auto" />
                              ) : (
                                <AlertTriangle className="h-5 w-5 text-risk-moderate mx-auto" />
                              )}
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <td className="p-4 font-medium">GDPR Compliant</td>
                          {completedScans.map((site, i) => (
                            <td key={i} className="p-4 text-center">
                              {site.result!.gdprCompliant ? (
                                <CheckCircle2 className="h-5 w-5 text-risk-safe mx-auto" />
                              ) : (
                                <AlertTriangle className="h-5 w-5 text-risk-moderate mx-auto" />
                              )}
                            </td>
                          ))}
                        </tr>
                        <tr className="bg-muted/20">
                          <td className="p-4 font-medium">CCPA Compliant</td>
                          {completedScans.map((site, i) => (
                            <td key={i} className="p-4 text-center">
                              {site.result!.ccpaCompliant ? (
                                <CheckCircle2 className="h-5 w-5 text-risk-safe mx-auto" />
                              ) : (
                                <AlertTriangle className="h-5 w-5 text-risk-moderate mx-auto" />
                              )}
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <td className="p-4 font-medium">Critical Issues</td>
                          {completedScans.map((site, i) => (
                            <td key={i} className="p-4 text-center">
                              <span className={site.result!.issues.filter(x => x.type === 'critical').length > 0 ? 'text-risk-severe font-bold' : ''}>
                                {site.result!.issues.filter(x => x.type === 'critical').length}
                              </span>
                            </td>
                          ))}
                        </tr>
                        <tr className="bg-muted/20">
                          <td className="p-4 font-medium">Warnings</td>
                          {completedScans.map((site, i) => (
                            <td key={i} className="p-4 text-center">
                              <span className={site.result!.issues.filter(x => x.type === 'warning').length > 0 ? 'text-risk-moderate font-bold' : ''}>
                                {site.result!.issues.filter(x => x.type === 'warning').length}
                              </span>
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <td className="p-4 font-medium">Data Types Collected</td>
                          {completedScans.map((site, i) => (
                            <td key={i} className="p-4 text-center">
                              {site.result!.dataTypes.filter(d => d.detected).length}
                            </td>
                          ))}
                        </tr>
                        <tr className="bg-muted/20">
                          <td className="p-4 font-medium">Fraud Risk</td>
                          {completedScans.map((site, i) => (
                            <td key={i} className="p-4 text-center">
                              {site.result!.fraudRisk?.isPotentialScam ? (
                                <Badge className="bg-risk-severe/10 text-risk-severe border-risk-severe/30">
                                  ⚠️ Detected
                                </Badge>
                              ) : (
                                <Badge className="bg-risk-safe/10 text-risk-safe border-risk-safe/30">
                                  ✓ None
                                </Badge>
                              )}
                            </td>
                          ))}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Errors Display */}
          {sites.some(s => s.error) && (
            <div className="max-w-3xl mx-auto mt-4 space-y-2">
              {sites.map((site, index) => 
                site.error ? (
                  <div key={index} className="p-3 rounded-lg bg-risk-severe/10 border border-risk-severe/30 text-sm">
                    <span className="font-medium text-risk-severe">Error scanning {site.url}:</span>{' '}
                    <span className="text-muted-foreground">{site.error}</span>
                  </div>
                ) : null
              )}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </main>
  );
}
