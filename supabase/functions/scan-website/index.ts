/// <reference path="../deno.d.ts" />
// @ts-ignore - Deno types
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const SCORING_WEIGHTS = {
  critical: {
    noPrivacyPolicy: { points: -25, reason: 'No privacy policy detected' },
    potentialScam: { points: -30, reason: 'Potential scam/fraud indicators detected' },
    noHttps: { points: -20, reason: 'No secure HTTPS connection' },
    phishingIndicators: { points: -30, reason: 'Phishing indicators detected' },
    noContactInfo: { points: -15, reason: 'No contact information found' },
  },
  high: {
    noCookieConsent: { points: -15, reason: 'No cookie consent mechanism' },
    excessiveDataCollection: { points: -12, reason: 'Excessive data collection practices' },
    thirdPartyTrackers: { points: -10, reason: 'Multiple third-party trackers detected' },
    nonCompliantGdpr: { points: -12, reason: 'GDPR non-compliance' },
    nonCompliantCcpa: { points: -10, reason: 'CCPA non-compliance' },
    suspiciousDomain: { points: -15, reason: 'Suspicious domain characteristics' },
  },
  medium: {
    weakPrivacyPolicy: { points: -8, reason: 'Incomplete or vague privacy policy' },
    behavioralTracking: { points: -5, reason: 'Behavioral tracking detected' },
    locationTracking: { points: -6, reason: 'Location tracking detected' },
  },
  low: {
    minorPrivacyGaps: { points: -3, reason: 'Minor privacy policy gaps' },
    analyticsTracking: { points: -2, reason: 'Basic analytics tracking' },
  },
  bonus: {
    comprehensivePrivacyPolicy: { points: 5, reason: 'Comprehensive privacy policy' },
    clearCookieConsent: { points: 4, reason: 'Clear cookie consent with preferences' },
    gdprCompliant: { points: 5, reason: 'GDPR compliant practices' },
    ccpaCompliant: { points: 4, reason: 'CCPA compliant practices' },
    httpsSecure: { points: 3, reason: 'Secure HTTPS connection' },
    contactInfoProvided: { points: 3, reason: 'Clear contact information' },
    establishedDomain: { points: 3, reason: 'Established domain reputation' },
  },
};

interface ScoreDeduction {
  category: string;
  reason: string;
  points: number;
  severity: 'critical' | 'high' | 'medium' | 'low' | 'bonus';
}

function calculateScore(
  issues: Array<{ type: string; category?: string; text: string }>,
  fraudIndicators: Array<{ severity: string; category: string; indicator: string }>,
  compliance: {
    hasPrivacyPolicy?: boolean;
    hasCookieConsent?: boolean;
    gdprCompliant?: boolean;
    ccpaCompliant?: boolean;
    hasSecureConnection?: boolean;
    hasContactInfo?: boolean;
    domainAge?: string;
  }
) {
  const baseScore = 100;
  const deductions: ScoreDeduction[] = [];
  const bonuses: ScoreDeduction[] = [];

  if (compliance.hasPrivacyPolicy === true) {
    bonuses.push({ category: 'Privacy', reason: SCORING_WEIGHTS.bonus.comprehensivePrivacyPolicy.reason, points: SCORING_WEIGHTS.bonus.comprehensivePrivacyPolicy.points, severity: 'bonus' });
  } else if (compliance.hasPrivacyPolicy === false) {
    deductions.push({ category: 'Privacy', reason: SCORING_WEIGHTS.critical.noPrivacyPolicy.reason, points: SCORING_WEIGHTS.critical.noPrivacyPolicy.points, severity: 'critical' });
  }

  if (compliance.hasCookieConsent === true) {
    bonuses.push({ category: 'Cookies', reason: SCORING_WEIGHTS.bonus.clearCookieConsent.reason, points: SCORING_WEIGHTS.bonus.clearCookieConsent.points, severity: 'bonus' });
  } else if (compliance.hasCookieConsent === false) {
    deductions.push({ category: 'Cookies', reason: SCORING_WEIGHTS.high.noCookieConsent.reason, points: SCORING_WEIGHTS.high.noCookieConsent.points, severity: 'high' });
  }

  if (compliance.gdprCompliant === true) {
    bonuses.push({ category: 'GDPR', reason: SCORING_WEIGHTS.bonus.gdprCompliant.reason, points: SCORING_WEIGHTS.bonus.gdprCompliant.points, severity: 'bonus' });
  } else if (compliance.gdprCompliant === false) {
    deductions.push({ category: 'GDPR', reason: SCORING_WEIGHTS.high.nonCompliantGdpr.reason, points: SCORING_WEIGHTS.high.nonCompliantGdpr.points, severity: 'high' });
  }

  if (compliance.ccpaCompliant === true) {
    bonuses.push({ category: 'CCPA', reason: SCORING_WEIGHTS.bonus.ccpaCompliant.reason, points: SCORING_WEIGHTS.bonus.ccpaCompliant.points, severity: 'bonus' });
  } else if (compliance.ccpaCompliant === false) {
    deductions.push({ category: 'CCPA', reason: SCORING_WEIGHTS.high.nonCompliantCcpa.reason, points: SCORING_WEIGHTS.high.nonCompliantCcpa.points, severity: 'high' });
  }

  if (compliance.hasSecureConnection === true) {
    bonuses.push({ category: 'Security', reason: SCORING_WEIGHTS.bonus.httpsSecure.reason, points: SCORING_WEIGHTS.bonus.httpsSecure.points, severity: 'bonus' });
  } else if (compliance.hasSecureConnection === false) {
    deductions.push({ category: 'Security', reason: SCORING_WEIGHTS.critical.noHttps.reason, points: SCORING_WEIGHTS.critical.noHttps.points, severity: 'critical' });
  }

  if (compliance.hasContactInfo === true) {
    bonuses.push({ category: 'Trust', reason: SCORING_WEIGHTS.bonus.contactInfoProvided.reason, points: SCORING_WEIGHTS.bonus.contactInfoProvided.points, severity: 'bonus' });
  } else if (compliance.hasContactInfo === false) {
    deductions.push({ category: 'Trust', reason: SCORING_WEIGHTS.critical.noContactInfo.reason, points: SCORING_WEIGHTS.critical.noContactInfo.points, severity: 'critical' });
  }

  if (compliance.domainAge === 'established') {
    bonuses.push({ category: 'Trust', reason: SCORING_WEIGHTS.bonus.establishedDomain.reason, points: SCORING_WEIGHTS.bonus.establishedDomain.points, severity: 'bonus' });
  } else if (compliance.domainAge === 'new') {
    deductions.push({ category: 'Trust', reason: 'Recently registered domain (higher risk)', points: -8, severity: 'medium' });
  }

  const processedIssues = new Set<string>();
  issues.forEach(issue => {
    const issueKey = `${issue.type}-${issue.text.toLowerCase().slice(0, 50)}`;
    if (processedIssues.has(issueKey)) return;
    processedIssues.add(issueKey);

    const category = issue.category || 'general';
    switch (issue.type) {
      case 'critical':
        deductions.push({ category: capitalize(category), reason: issue.text, points: -15, severity: 'critical' });
        break;
      case 'warning':
        deductions.push({ category: capitalize(category), reason: issue.text, points: -8, severity: 'medium' });
        break;
      case 'info':
        deductions.push({ category: capitalize(category), reason: issue.text, points: -2, severity: 'low' });
        break;
    }
  });

  const severityMultipliers = { critical: 1.5, high: 1.2, medium: 1.0, low: 0.7 };
  fraudIndicators.forEach(indicator => {
    const multiplier = severityMultipliers[indicator.severity as keyof typeof severityMultipliers] || 1.0;
    const baseDeduction = indicator.severity === 'critical' ? -20 : 
                          indicator.severity === 'high' ? -12 : 
                          indicator.severity === 'medium' ? -7 : -3;
    
    deductions.push({
      category: `Fraud - ${capitalize(indicator.category.replace('_', ' '))}`,
      reason: indicator.indicator,
      points: Math.round(baseDeduction * multiplier),
      severity: indicator.severity as 'critical' | 'high' | 'medium' | 'low'
    });
  });

  const totalDeductions = deductions.reduce((sum, d) => sum + d.points, 0);
  const totalBonuses = bonuses.reduce((sum, b) => sum + b.points, 0);
  let finalScore = baseScore + totalDeductions + totalBonuses;
  finalScore = Math.max(0, Math.min(100, Math.round(finalScore)));

  return {
    baseScore,
    finalScore,
    deductions: deductions.sort((a, b) => a.points - b.points),
    bonuses: bonuses.sort((a, b) => b.points - a.points),
    totalDeductions: Math.abs(totalDeductions),
    totalBonuses
  };
}

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function getScoreStatus(score: number): 'safe' | 'moderate' | 'severe' {
  if (score >= 70) return 'safe';
  if (score >= 40) return 'moderate';
  return 'severe';
}

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { url } = await req.json();

    if (!url) {
      return new Response(
        JSON.stringify({ success: false, error: 'URL is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const firecrawlApiKey = Deno.env.get('FIRECRAWL_API_KEY');
    const lovableApiKey = Deno.env.get('LOVABLE_API_KEY');

    if (!firecrawlApiKey) {
      console.error('FIRECRAWL_API_KEY not configured');
      return new Response(
        JSON.stringify({ success: false, error: 'Firecrawl connector not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!lovableApiKey) {
      console.error('LOVABLE_API_KEY not configured');
      return new Response(
        JSON.stringify({ success: false, error: 'AI service not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    let formattedUrl = url.trim();
    if (!formattedUrl.startsWith('http://') && !formattedUrl.startsWith('https://')) {
      formattedUrl = `https://${formattedUrl}`;
    }

    // Normalize URL to base domain (origin) to ensure consistent scanning
    // This ensures both extension (which sends full paths) and web app (which may send domains) scan the same page
    try {
      const urlObj = new URL(formattedUrl);
      // Normalize to origin (protocol + hostname) - removes path, query, and fragment
      formattedUrl = `${urlObj.protocol}//${urlObj.hostname}`;
      // Add default port if it's not the standard port for the protocol
      if (urlObj.port && urlObj.port !== (urlObj.protocol === 'https:' ? '443' : '80')) {
        formattedUrl = `${urlObj.protocol}//${urlObj.hostname}:${urlObj.port}`;
      }
    } catch (urlError) {
      // If URL parsing fails, use the formatted URL as-is
      console.warn('Failed to normalize URL, using as-is:', urlError);
    }

    console.log('Scraping URL (normalized):', formattedUrl);

    // Extract domain from the normalized URL
    let domain = '';
    try {
      const urlObj = new URL(formattedUrl);
      domain = urlObj.hostname;
    } catch (e) {
      // Fallback to formattedUrl if parsing fails
      domain = formattedUrl.replace(/^https?:\/\//, '').split('/')[0];
    }

    const scrapeResponse = await fetch('https://api.firecrawl.dev/v1/scrape', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${firecrawlApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        url: formattedUrl,
        formats: ['markdown', 'links', 'html'],
        onlyMainContent: false,
      }),
    });

    const scrapeData = await scrapeResponse.json();

    if (!scrapeResponse.ok) {
      console.error('Firecrawl API error:', scrapeData);
      return new Response(
        JSON.stringify({ success: false, error: scrapeData.error || `Failed to scrape website` }),
        { status: scrapeResponse.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const websiteContent = scrapeData.data?.markdown || scrapeData.markdown || '';
    const websiteHtml = scrapeData.data?.html || scrapeData.html || '';
    const websiteLinks = scrapeData.data?.links || scrapeData.links || [];
    const metadata = scrapeData.data?.metadata || scrapeData.metadata || {};

    console.log('Scraped content length:', websiteContent.length);
    console.log('Found links:', websiteLinks.length);

    const analysisPrompt = `You are an expert in cybersecurity, privacy compliance, and fraud detection. Perform a comprehensive analysis of this website for BOTH privacy compliance AND fraud/scam detection.

Website URL: ${formattedUrl}
Domain: ${domain}
Website Title: ${metadata.title || 'Unknown'}
Description: ${metadata.description || 'None'}

Website Content:
${websiteContent.slice(0, 20000)}

Links found on page:
${websiteLinks.slice(0, 100).join('\n')}

HTML Meta Tags (excerpt):
${websiteHtml.slice(0, 3000)}

=== ANALYSIS REQUIREMENTS ===

**FRAUD & SCAM DETECTION** - Look for these red flags:
1. Domain Analysis:
   - Suspicious domain names (typosquatting, brand impersonation, random strings)
   - Recently registered domains or unusual TLDs
   - Domains mimicking legitimate brands (e.g., paypa1.com, amaz0n.shop)

2. Content Red Flags:
   - Urgency tactics ("Act now!", "Limited time!", "Your account is at risk!")
   - Too-good-to-be-true offers (90%+ discounts, free expensive items)
   - Grammatical errors and poor spelling
   - Fake testimonials or reviews
   - Missing or fake contact information
   - No physical address or phone number
   - Generic stock photos
   - Copied content from legitimate sites

3. Technical Red Flags:
   - Missing SSL/HTTPS
   - Suspicious redirects
   - Hidden iframes or scripts
   - Cryptocurrency-only payment options
   - Request for unusual personal information
   - No terms of service or privacy policy
   - Fake trust badges or security seals
   - Pop-ups asking for personal info immediately

4. Social Engineering Indicators:
   - Phishing attempts (login forms, password requests)
   - Impersonation of banks, government, or tech companies
   - Prize/lottery scams
   - Investment/crypto scams
   - Romance scam indicators
   - Tech support scam indicators

**PRIVACY COMPLIANCE** - Analyze:
1. Privacy policy presence and quality
2. Cookie consent mechanisms
3. Data collection practices
4. Third-party trackers and integrations
5. GDPR/CCPA compliance
6. User consent mechanisms

IMPORTANT: Do NOT provide a score - we calculate that separately using a weighted algorithm. Just provide the raw findings.

Provide a thorough, fact-based analysis. Be specific about what you observe.`;

    const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${lovableApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-3-flash-preview',
        messages: [
          {
            role: 'system',
            content: 'You are a cybersecurity and privacy expert specializing in fraud detection and compliance analysis. Be thorough, specific, and always base your assessments on observable evidence. Do NOT provide scores - just raw findings.'
          },
          { role: 'user', content: analysisPrompt }
        ],
        tools: [
          {
            type: 'function',
            function: {
              name: 'provide_security_analysis',
              description: 'Provide a comprehensive security, privacy, and fraud analysis of a website',
              parameters: {
                type: 'object',
                properties: {
                  fraudRisk: {
                    type: 'object',
                    properties: {
                      level: {
                        type: 'string',
                        enum: ['none', 'low', 'medium', 'high', 'critical'],
                        description: 'Fraud risk level'
                      },
                      isPotentialScam: {
                        type: 'boolean',
                        description: 'Whether this appears to be a scam or fraudulent website'
                      },
                      confidence: {
                        type: 'number',
                        description: 'Confidence in fraud assessment (0-100)'
                      },
                      scamType: {
                        type: 'string',
                        description: 'Type of scam if detected (e.g., phishing, fake store, investment scam, etc.)'
                      },
                      indicators: {
                        type: 'array',
                        items: {
                          type: 'object',
                          properties: {
                            category: {
                              type: 'string',
                              enum: ['domain', 'content', 'technical', 'social_engineering', 'payment', 'trust']
                            },
                            indicator: { type: 'string' },
                            severity: { type: 'string', enum: ['low', 'medium', 'high', 'critical'] },
                            details: { type: 'string' }
                          },
                          required: ['category', 'indicator', 'severity']
                        },
                        description: 'Specific fraud indicators found'
                      }
                    },
                    required: ['level', 'isPotentialScam', 'confidence', 'indicators']
                  },
                  dataTypes: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        type: { type: 'string', enum: ['personal', 'cookies', 'thirdParty', 'location', 'financial', 'behavioral'] },
                        label: { type: 'string' },
                        detected: { type: 'boolean' },
                        details: { type: 'string' }
                      },
                      required: ['type', 'label', 'detected']
                    },
                    description: 'Types of data collection detected'
                  },
                  issues: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        type: { type: 'string', enum: ['critical', 'warning', 'info'] },
                        category: { type: 'string', enum: ['fraud', 'privacy', 'security', 'compliance'] },
                        text: { type: 'string' },
                        recommendation: { type: 'string' }
                      },
                      required: ['type', 'category', 'text']
                    },
                    description: 'All issues found, ordered by severity. Include both fraud and privacy issues.'
                  },
                  summary: {
                    type: 'string',
                    description: 'Brief summary of the overall assessment including both fraud and privacy findings'
                  },
                  hasPrivacyPolicy: { type: 'boolean' },
                  hasCookieConsent: { type: 'boolean' },
                  gdprCompliant: { type: 'boolean' },
                  ccpaCompliant: { type: 'boolean' },
                  hasSecureConnection: { type: 'boolean' },
                  hasContactInfo: { type: 'boolean' },
                  domainAge: {
                    type: 'string',
                    description: 'Estimated domain age category if detectable (new, established, unknown)'
                  }
                },
                required: ['fraudRisk', 'dataTypes', 'issues', 'summary']
              }
            }
          }
        ],
        tool_choice: { type: 'function', function: { name: 'provide_security_analysis' } }
      }),
    });

    if (!aiResponse.ok) {
      if (aiResponse.status === 429) {
        return new Response(
          JSON.stringify({ success: false, error: 'Rate limit exceeded. Please try again later.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      if (aiResponse.status === 402) {
        return new Response(
          JSON.stringify({ success: false, error: 'AI service requires payment. Please add credits.' }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      const aiError = await aiResponse.text();
      console.error('AI analysis error:', aiResponse.status, aiError);
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to analyze website' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const aiData = await aiResponse.json();
    console.log('AI response received');

    const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall || toolCall.function.name !== 'provide_security_analysis') {
      console.error('No valid tool call in AI response');
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to parse analysis results' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    let analysis;
    try {
      analysis = JSON.parse(toolCall.function.arguments);
    } catch (parseError) {
      console.error('Failed to parse AI response:', parseError);
      return new Response(
        JSON.stringify({ success: false, error: 'Failed to parse analysis results' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const scoreBreakdown = calculateScore(
      analysis.issues || [],
      analysis.fraudRisk?.indicators || [],
      {
        hasPrivacyPolicy: analysis.hasPrivacyPolicy,
        hasCookieConsent: analysis.hasCookieConsent,
        gdprCompliant: analysis.gdprCompliant,
        ccpaCompliant: analysis.ccpaCompliant,
        hasSecureConnection: analysis.hasSecureConnection,
        hasContactInfo: analysis.hasContactInfo,
        domainAge: analysis.domainAge,
      }
    );

    const score = scoreBreakdown.finalScore;
    const status = getScoreStatus(score);

    console.log('Analysis complete, calculated score:', score, 'status:', status);

    return new Response(
      JSON.stringify({
        success: true,
        data: {
          url: formattedUrl,
          title: metadata.title || formattedUrl,
          scannedAt: new Date().toISOString(),
          score,
          status,
          scoreBreakdown,
          ...analysis
        }
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Scan error:', error);
    return new Response(
      JSON.stringify({ success: false, error: error instanceof Error ? error.message : 'Failed to scan website' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
