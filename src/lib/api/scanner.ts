import { supabase } from '@/integrations/supabase/client';
import { ScoreBreakdown, ScoreDeduction } from '@/lib/utils/scoreCalculator';

export interface DataType {
  type: 'personal' | 'cookies' | 'thirdParty' | 'location' | 'financial' | 'behavioral';
  label: string;
  detected: boolean;
  details?: string;
}

export interface Issue {
  type: 'critical' | 'warning' | 'info';
  category?: 'fraud' | 'privacy' | 'security' | 'compliance';
  text: string;
  recommendation?: string;
}

export interface FraudIndicator {
  category: 'domain' | 'content' | 'technical' | 'social_engineering' | 'payment' | 'trust';
  indicator: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  details?: string;
}

export interface FraudRisk {
  level: 'none' | 'low' | 'medium' | 'high' | 'critical';
  isPotentialScam: boolean;
  confidence: number;
  scamType?: string;
  indicators: FraudIndicator[];
}

export interface ScanResult {
  id?: string;
  url: string;
  title: string;
  scannedAt: string;
  score: number;
  status: 'safe' | 'moderate' | 'severe';
  dataTypes: DataType[];
  issues: Issue[];
  summary: string;
  hasPrivacyPolicy?: boolean;
  hasCookieConsent?: boolean;
  gdprCompliant?: boolean;
  ccpaCompliant?: boolean;
  hasSecureConnection?: boolean;
  hasContactInfo?: boolean;
  domainAge?: string;
  fraudRisk?: FraudRisk;
  scoreBreakdown?: ScoreBreakdown;
}

export interface ScanResponse {
  success: boolean;
  error?: string;
  data?: ScanResult;
}

export interface SavedScan {
  id: string;
  url: string;
  title: string | null;
  score: number;
  status: string;
  summary: string | null;
  data_types: unknown;
  issues: unknown;
  has_privacy_policy: boolean | null;
  has_cookie_consent: boolean | null;
  gdpr_compliant: boolean | null;
  ccpa_compliant: boolean | null;
  is_public: boolean;
  created_at: string;
  user_id: string | null;
}

export async function scanWebsite(url: string): Promise<ScanResponse> {
  try {
    const { data, error } = await supabase.functions.invoke('scan-website', {
      body: { url },
    });

    if (error) {
      console.error('Scan function error:', error);
      return { success: false, error: error.message };
    }

    return data as ScanResponse;
  } catch (err) {
    console.error('Scan request error:', err);
    return { 
      success: false, 
      error: err instanceof Error ? err.message : 'Failed to scan website' 
    };
  }
}

export async function saveScanResult(result: ScanResult, isPublic: boolean = false): Promise<{ id: string | null; error: string | null }> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    const scanData: Record<string, unknown> = {
      url: result.url,
      title: result.title,
      score: result.score,
      status: result.status,
      summary: result.summary,
      data_types: JSON.stringify(result.dataTypes),
      issues: JSON.stringify(result.issues),
      has_privacy_policy: result.hasPrivacyPolicy ?? null,
      has_cookie_consent: result.hasCookieConsent ?? null,
      gdpr_compliant: result.gdprCompliant ?? null,
      ccpa_compliant: result.ccpaCompliant ?? null,
      is_public: isPublic,
      user_id: user?.id ?? null,
    };

    const { data, error } = await supabase
      .from('scans')
      .insert(scanData as never)
      .select('id')
      .single();

    if (error) {
      console.error('Error saving scan:', error);
      return { id: null, error: error.message };
    }

    return { id: data.id, error: null };
  } catch (err) {
    console.error('Save scan error:', err);
    return { 
      id: null, 
      error: err instanceof Error ? err.message : 'Failed to save scan' 
    };
  }
}

export async function getScanById(id: string): Promise<{ data: SavedScan | null; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from('scans')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      console.error('Error fetching scan:', error);
      return { data: null, error: error.message };
    }

    if (!data) {
      return { data: null, error: 'Scan not found' };
    }

    return { data: data as SavedScan, error: null };
  } catch (err) {
    console.error('Get scan error:', err);
    return { 
      data: null, 
      error: err instanceof Error ? err.message : 'Failed to fetch scan' 
    };
  }
}

export async function getUserScans(): Promise<{ data: SavedScan[]; error: string | null }> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    
    let query = supabase
      .from('scans')
      .select('*')
      .order('created_at', { ascending: false });
    
    // Filter by user_id if authenticated, or show only public scans if not
    if (user) {
      query = query.eq('user_id', user.id);
    } else {
      query = query.eq('is_public', true);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching scans:', error);
      return { data: [], error: error.message };
    }

    return { data: data as SavedScan[], error: null };
  } catch (err) {
    console.error('Get scans error:', err);
    return { 
      data: [], 
      error: err instanceof Error ? err.message : 'Failed to fetch scans' 
    };
  }
}

export function convertSavedScanToResult(scan: SavedScan): ScanResult {
  const dataTypes = typeof scan.data_types === 'string' 
    ? JSON.parse(scan.data_types) 
    : (scan.data_types as DataType[] || []);
  
  const issues = typeof scan.issues === 'string' 
    ? JSON.parse(scan.issues) 
    : (scan.issues as Issue[] || []);

  return {
    id: scan.id,
    url: scan.url,
    title: scan.title || scan.url,
    scannedAt: scan.created_at,
    score: scan.score,
    status: scan.status as 'safe' | 'moderate' | 'severe',
    dataTypes,
    issues,
    summary: scan.summary || '',
    hasPrivacyPolicy: scan.has_privacy_policy ?? undefined,
    hasCookieConsent: scan.has_cookie_consent ?? undefined,
    gdprCompliant: scan.gdpr_compliant ?? undefined,
    ccpaCompliant: scan.ccpa_compliant ?? undefined,
  };
}
