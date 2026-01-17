import { useEffect, useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  BarChart3, 
  TrendingUp, 
  AlertTriangle, 
  ExternalLink,
  Gauge,
  LogOut,
  User,
  Search,
  Loader2,
  Trash2,
  Globe,
  Filter,
  CheckCircle2,
  Scale,
  Sparkles,
  Shield,
  Activity
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { getUserScans, type SavedScan } from "@/lib/api/scanner";
import { supabase } from "@/integrations/supabase/client";
import { ScoreTrendChart } from "@/components/dashboard/ScoreTrendChart";
import { RecentScanCards } from "@/components/dashboard/RecentScanCards";
import { ScoreDistribution } from "@/components/dashboard/ScoreDistribution";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function DashboardPage() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [scans, setScans] = useState<SavedScan[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  useEffect(() => {
    async function fetchScans() {
      const { data, error } = await getUserScans();
      if (error) {
        toast({
          title: "Error loading scans",
          description: error,
          variant: "destructive",
        });
      }
      setScans(data);
      setLoading(false);
    }

    fetchScans();
  }, [toast]);

  const handleSignOut = async () => {
    await signOut();
    toast({
      title: "Signed out",
      description: "You have been signed out successfully.",
    });
    navigate("/");
  };

  const handleDeleteScan = async (id: string) => {
    setDeletingId(id);
    const { error } = await supabase.from('scans').delete().eq('id', id);
    
    if (error) {
      toast({
        title: "Error deleting scan",
        description: error.message,
        variant: "destructive",
      });
    } else {
      setScans(scans.filter(s => s.id !== id));
      toast({
        title: "Scan deleted",
        description: "The scan has been removed from your history.",
      });
    }
    setDeletingId(null);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'safe':
        return <Badge className="bg-risk-safe/10 text-risk-safe border-risk-safe/20 hover:bg-risk-safe/20">Low Risk</Badge>;
      case 'moderate':
        return <Badge className="bg-risk-moderate/10 text-risk-moderate border-risk-moderate/20 hover:bg-risk-moderate/20">Medium</Badge>;
      case 'severe':
        return <Badge className="bg-risk-severe/10 text-risk-severe border-risk-severe/20 hover:bg-risk-severe/20">High Risk</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getScoreColor = (status: string) => {
    switch (status) {
      case 'safe': return 'text-risk-safe';
      case 'moderate': return 'text-risk-moderate';
      case 'severe': return 'text-risk-severe';
      default: return 'text-foreground';
    }
  };

  const totalScans = scans.length;
  const averageScore = totalScans > 0 
    ? Math.round(scans.reduce((acc, s) => acc + s.score, 0) / totalScans) 
    : 0;
  const lowestScoreScan = scans.length > 0 
    ? scans.reduce((prev, curr) => curr.score < prev.score ? curr : prev, scans[0])
    : null;
  const highestScoreScan = scans.length > 0
    ? scans.reduce((prev, curr) => curr.score > prev.score ? curr : prev, scans[0])
    : null;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const extractDomain = (url: string) => {
    try {
      return new URL(url).hostname;
    } catch {
      return url;
    }
  };

  const filteredScans = scans.filter(scan => {
    const matchesSearch = searchQuery === "" || 
      scan.url.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (scan.title && scan.title.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesStatus = statusFilter === "all" || scan.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const getAverageScoreStatus = () => {
    if (averageScore >= 70) return 'safe';
    if (averageScore >= 40) return 'moderate';
    return 'severe';
  };

  return (
    <main className="min-h-screen bg-background w-full">
      <Navbar />
      
      {/* Hero Header Section */}
      <section className="relative pt-24 pb-8 overflow-hidden animate-fade-in">
        {/* Background decoration */}
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute top-40 right-1/4 w-64 h-64 bg-secondary/10 rounded-full blur-3xl" />
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            {/* Left side - Welcome */}
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg">
                  <Shield className="h-6 w-6 text-primary-foreground" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Welcome back</p>
                  <h1 className="font-display text-2xl md:text-3xl font-bold">
                    {user?.email?.split('@')[0] || 'User'}
                  </h1>
                </div>
              </div>
              <p className="text-muted-foreground max-w-md">
                Monitor your privacy compliance, track scan history, and identify areas for improvement.
              </p>
            </div>
            
            {/* Right side - Actions */}
            <div className="flex flex-wrap items-center gap-3">
              <Link to="/compare">
                <Button variant="outline" className="gap-2">
                  <Scale className="h-4 w-4" />
                  Compare
                </Button>
              </Link>
              <Link to="/analyze">
                <Button variant="gradient" className="gap-2 shadow-lg hover:shadow-xl transition-shadow">
                  <Sparkles className="h-4 w-4" />
                  New Scan
                </Button>
              </Link>
              <Button variant="ghost" onClick={handleSignOut} className="gap-2 text-muted-foreground">
                <LogOut className="h-4 w-4" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-6 animate-fade-in">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Total Scans */}
            <Card className="relative overflow-hidden border-border/50 hover:border-primary/30 transition-all duration-300 group animate-slide-up hover:scale-[1.02] hover:shadow-lg">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 group-hover:scale-150 transition-all duration-500" />
              <CardContent className="pt-6 relative">
                <div className="flex items-center justify-between mb-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <BarChart3 className="h-5 w-5 text-primary" />
                  </div>
                  <Badge variant="secondary" className="text-xs">Total</Badge>
                </div>
                <p className="text-3xl font-bold font-display">{totalScans}</p>
                <p className="text-sm text-muted-foreground mt-1">Websites analyzed</p>
              </CardContent>
            </Card>

            {/* Average Score */}
            <Card className="relative overflow-hidden border-border/50 hover:border-primary/30 transition-all duration-300 group animate-slide-up hover:scale-[1.02] hover:shadow-lg" style={{ animationDelay: "0.1s" }}>
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 group-hover:scale-150 transition-all duration-500" />
              <CardContent className="pt-6 relative">
                <div className="flex items-center justify-between mb-3">
                  <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                    averageScore >= 70 ? 'bg-risk-safe/10' : 
                    averageScore >= 40 ? 'bg-risk-moderate/10' : 'bg-risk-severe/10'
                  }`}>
                    <Activity className={`h-5 w-5 ${
                      averageScore >= 70 ? 'text-risk-safe' : 
                      averageScore >= 40 ? 'text-risk-moderate' : 'text-risk-severe'
                    }`} />
                  </div>
                  <Badge variant="secondary" className="text-xs">Average</Badge>
                </div>
                <p className={`text-3xl font-bold font-display ${
                  averageScore >= 70 ? 'text-risk-safe' : 
                  averageScore >= 40 ? 'text-risk-moderate' : 'text-risk-severe'
                }`}>
                  {averageScore}
                </p>
                <p className="text-sm text-muted-foreground mt-1">Privacy score</p>
              </CardContent>
            </Card>

            {/* Best Score */}
            <Card className="relative overflow-hidden border-border/50 hover:border-risk-safe/30 transition-all duration-300 group animate-slide-up hover:scale-[1.02] hover:shadow-lg" style={{ animationDelay: "0.2s" }}>
              <div className="absolute top-0 right-0 w-32 h-32 bg-risk-safe/5 rounded-full blur-2xl group-hover:bg-risk-safe/10 group-hover:scale-150 transition-all duration-500" />
              <CardContent className="pt-6 relative">
                <div className="flex items-center justify-between mb-3">
                  <div className="h-10 w-10 rounded-lg bg-risk-safe/10 flex items-center justify-center">
                    <CheckCircle2 className="h-5 w-5 text-risk-safe" />
                  </div>
                  <Badge className="bg-risk-safe/10 text-risk-safe border-risk-safe/20 text-xs">Best</Badge>
                </div>
                {highestScoreScan ? (
                  <>
                    <p className="text-3xl font-bold font-display text-risk-safe">{highestScoreScan.score}</p>
                    <p className="text-sm text-muted-foreground mt-1 truncate">{extractDomain(highestScoreScan.url)}</p>
                  </>
                ) : (
                  <>
                    <p className="text-3xl font-bold font-display text-muted-foreground">—</p>
                    <p className="text-sm text-muted-foreground mt-1">No scans yet</p>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Highest Risk */}
            <Card className="relative overflow-hidden border-border/50 hover:border-risk-severe/30 transition-all duration-300 group animate-slide-up hover:scale-[1.02] hover:shadow-lg" style={{ animationDelay: "0.3s" }}>
              <div className="absolute top-0 right-0 w-32 h-32 bg-risk-severe/5 rounded-full blur-2xl group-hover:bg-risk-severe/10 group-hover:scale-150 transition-all duration-500" />
              <CardContent className="pt-6 relative">
                <div className="flex items-center justify-between mb-3">
                  <div className="h-10 w-10 rounded-lg bg-risk-severe/10 flex items-center justify-center">
                    <AlertTriangle className="h-5 w-5 text-risk-severe" />
                  </div>
                  <Badge className="bg-risk-severe/10 text-risk-severe border-risk-severe/20 text-xs">Risk</Badge>
                </div>
                {lowestScoreScan ? (
                  <>
                    <p className="text-3xl font-bold font-display text-risk-severe">{lowestScoreScan.score}</p>
                    <p className="text-sm text-muted-foreground mt-1 truncate">{extractDomain(lowestScoreScan.url)}</p>
                  </>
                ) : (
                  <>
                    <p className="text-3xl font-bold font-display text-muted-foreground">—</p>
                    <p className="text-sm text-muted-foreground mt-1">No scans yet</p>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Charts Section */}
      <section className="py-6">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <ScoreTrendChart scans={scans} />
            </div>
            <ScoreDistribution scans={scans} />
          </div>
        </div>
      </section>

      {/* Recent Scans Section */}
      {scans.length > 0 && (
        <section className="py-6">
          <div className="container mx-auto px-4">
            <RecentScanCards scans={scans} />
          </div>
        </section>
      )}

      {/* Scan History Section */}
      <section className="py-6 pb-16">
        <div className="container mx-auto px-4">
          <Card className="border-border/50 overflow-hidden">
            <CardHeader className="bg-muted/30 border-b border-border/50">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Globe className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="font-display text-lg">Scan History</CardTitle>
                    <p className="text-sm text-muted-foreground">{filteredScans.length} of {scans.length} scans</p>
                  </div>
                </div>
                
                {scans.length > 0 && (
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search scans..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-9 w-full md:w-[200px] bg-background"
                      />
                    </div>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="w-[140px] bg-background">
                        <Filter className="h-4 w-4 mr-2" />
                        <SelectValue placeholder="Filter" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="safe">Safe</SelectItem>
                        <SelectItem value="moderate">Moderate</SelectItem>
                        <SelectItem value="severe">High Risk</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {loading ? (
                <div className="flex items-center justify-center py-20">
                  <div className="text-center">
                    <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto mb-4" />
                    <p className="text-muted-foreground">Loading your scans...</p>
                  </div>
                </div>
              ) : scans.length === 0 ? (
                <div className="text-center py-20">
                  <div className="w-20 h-20 rounded-full bg-muted/50 flex items-center justify-center mx-auto mb-6">
                    <Search className="h-10 w-10 text-muted-foreground" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">No scans yet</h3>
                  <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
                    Start scanning websites to track their privacy compliance and build your history.
                  </p>
                  <Link to="/analyze">
                    <Button variant="gradient" size="lg" className="gap-2">
                      <Sparkles className="h-4 w-4" />
                      Run Your First Scan
                    </Button>
                  </Link>
                </div>
              ) : filteredScans.length === 0 ? (
                <div className="text-center py-20">
                  <div className="w-20 h-20 rounded-full bg-muted/50 flex items-center justify-center mx-auto mb-6">
                    <Filter className="h-10 w-10 text-muted-foreground" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">No matching scans</h3>
                  <p className="text-muted-foreground mb-6">
                    Try adjusting your search or filter criteria.
                  </p>
                  <Button variant="outline" onClick={() => { setSearchQuery(""); setStatusFilter("all"); }}>
                    Clear Filters
                  </Button>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="font-semibold">Website</TableHead>
                      <TableHead className="font-semibold">Score</TableHead>
                      <TableHead className="font-semibold">Status</TableHead>
                      <TableHead className="font-semibold">Date</TableHead>
                      <TableHead className="text-right font-semibold">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredScans.map((scan, index) => (
                      <TableRow 
                        key={scan.id} 
                        className="group transition-all duration-300 hover:bg-accent/50 animate-slide-up"
                        style={{ animationDelay: `${index * 0.05}s` }}
                      >
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-lg bg-muted flex items-center justify-center text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-all duration-300 group-hover:scale-110">
                              <Globe className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="font-medium group-hover:text-primary transition-colors duration-300">
                                {scan.title || extractDomain(scan.url)}
                              </p>
                              <p className="text-xs text-muted-foreground truncate max-w-[200px] group-hover:text-foreground/70 transition-colors duration-300">
                                {extractDomain(scan.url)}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold ${
                              scan.score >= 70 ? 'bg-risk-safe/10 text-risk-safe' :
                              scan.score >= 40 ? 'bg-risk-moderate/10 text-risk-moderate' :
                              'bg-risk-severe/10 text-risk-severe'
                            }`}>
                              {scan.score}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(scan.status)}
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {formatDate(scan.created_at)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Link to={`/report/${scan.id}`}>
                              <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground hover:text-primary">
                                View
                                <ExternalLink className="h-3.5 w-3.5" />
                              </Button>
                            </Link>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => handleDeleteScan(scan.id)}
                              disabled={deletingId === scan.id}
                              className="text-muted-foreground hover:text-risk-severe hover:bg-risk-severe/10"
                            >
                              {deletingId === scan.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Trash2 className="h-4 w-4" />
                              )}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </section>

      <Footer />
    </main>
  );
}
