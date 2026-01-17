/**
 * Transparent Weighted Scoring Algorithm
 * 
 * Base Score: 100 points
 * Each issue type has a defined point deduction
 * Score breakdown is fully transparent and explainable
 */

export interface ScoreDeduction {
  category: string;
  reason: string;
  points: number;
  severity: 'critical' | 'high' | 'medium' | 'low' | 'bonus';
}

export interface ScoreBreakdown {
  baseScore: number;
  finalScore: number;
  deductions: ScoreDeduction[];
  bonuses: ScoreDeduction[];
  totalDeductions: number;
  totalBonuses: number;
}

// Point deduction weights for each issue type
export const SCORING_WEIGHTS = {
  // Critical Issues (-15 to -25 points each)
  critical: {
    noPrivacyPolicy: { points: -25, reason: 'No privacy policy detected' },
    potentialScam: { points: -30, reason: 'Potential scam/fraud indicators detected' },
    noHttps: { points: -20, reason: 'No secure HTTPS connection' },
    phishingIndicators: { points: -30, reason: 'Phishing indicators detected' },
    maliciousScripts: { points: -25, reason: 'Suspicious scripts detected' },
    dataBreachRisk: { points: -20, reason: 'High data breach risk' },
    noContactInfo: { points: -15, reason: 'No contact information found' },
    fakeReviews: { points: -20, reason: 'Fake reviews/testimonials detected' },
  },

  // High Severity Issues (-10 to -15 points each)
  high: {
    noCookieConsent: { points: -15, reason: 'No cookie consent mechanism' },
    excessiveDataCollection: { points: -12, reason: 'Excessive data collection practices' },
    thirdPartyTrackers: { points: -10, reason: 'Multiple third-party trackers detected' },
    nonCompliantGdpr: { points: -12, reason: 'GDPR non-compliance' },
    nonCompliantCcpa: { points: -10, reason: 'CCPA non-compliance' },
    suspiciousDomain: { points: -15, reason: 'Suspicious domain characteristics' },
    urgencyTactics: { points: -12, reason: 'High-pressure urgency tactics' },
    missingTerms: { points: -10, reason: 'No terms of service' },
  },

  // Medium Severity Issues (-5 to -10 points each)
  medium: {
    weakPrivacyPolicy: { points: -8, reason: 'Incomplete or vague privacy policy' },
    unclearDataUsage: { points: -7, reason: 'Unclear data usage explanations' },
    limitedOptOut: { points: -6, reason: 'Limited opt-out options' },
    behavioralTracking: { points: -5, reason: 'Behavioral tracking detected' },
    financialDataCollection: { points: -8, reason: 'Financial data collection without clear purpose' },
    locationTracking: { points: -6, reason: 'Location tracking detected' },
    grammaticalErrors: { points: -5, reason: 'Poor grammar/spelling (trust indicator)' },
    genericContent: { points: -5, reason: 'Generic or templated content' },
  },

  // Low Severity Issues (-2 to -5 points each)
  low: {
    minorPrivacyGaps: { points: -3, reason: 'Minor privacy policy gaps' },
    analyticsTracking: { points: -2, reason: 'Basic analytics tracking' },
    socialMediaIntegration: { points: -2, reason: 'Social media tracking pixels' },
    newsletterForms: { points: -2, reason: 'Newsletter signup without clear consent' },
    cookiesWithoutDetails: { points: -3, reason: 'Cookies used without detailed explanation' },
  },

  // Bonuses (+2 to +10 points each)
  bonus: {
    comprehensivePrivacyPolicy: { points: 5, reason: 'Comprehensive privacy policy' },
    clearCookieConsent: { points: 4, reason: 'Clear cookie consent with preferences' },
    gdprCompliant: { points: 5, reason: 'GDPR compliant practices' },
    ccpaCompliant: { points: 4, reason: 'CCPA compliant practices' },
    httpsSecure: { points: 3, reason: 'Secure HTTPS connection' },
    transparentDataPractices: { points: 5, reason: 'Transparent data handling' },
    easyOptOut: { points: 4, reason: 'Easy opt-out mechanisms' },
    contactInfoProvided: { points: 3, reason: 'Clear contact information' },
    establishedDomain: { points: 3, reason: 'Established domain reputation' },
    dataDeletionOption: { points: 4, reason: 'Data deletion/export options' },
  },
};

// Fraud indicator severity multipliers
export const FRAUD_SEVERITY_MULTIPLIERS = {
  critical: 1.5,
  high: 1.2,
  medium: 1.0,
  low: 0.7,
};

export function calculateScore(
  issues: Array<{ type: string; category?: string; text: string }>,
  fraudIndicators: Array<{ severity: string; category: string; indicator: string }> = [],
  compliance: {
    hasPrivacyPolicy?: boolean;
    hasCookieConsent?: boolean;
    gdprCompliant?: boolean;
    ccpaCompliant?: boolean;
    hasSecureConnection?: boolean;
    hasContactInfo?: boolean;
    domainAge?: string;
  } = {}
): ScoreBreakdown {
  const baseScore = 100;
  const deductions: ScoreDeduction[] = [];
  const bonuses: ScoreDeduction[] = [];

  // Process compliance bonuses/deductions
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

  // Process issues by type
  const processedIssues = new Set<string>();
  
  issues.forEach(issue => {
    const issueKey = `${issue.type}-${issue.text.toLowerCase().slice(0, 50)}`;
    if (processedIssues.has(issueKey)) return;
    processedIssues.add(issueKey);

    const category = issue.category || 'general';
    
    switch (issue.type) {
      case 'critical':
        deductions.push({
          category: capitalize(category),
          reason: issue.text,
          points: -15,
          severity: 'critical'
        });
        break;
      case 'warning':
        deductions.push({
          category: capitalize(category),
          reason: issue.text,
          points: -8,
          severity: 'medium'
        });
        break;
      case 'info':
        // Info items are neutral or minor
        deductions.push({
          category: capitalize(category),
          reason: issue.text,
          points: -2,
          severity: 'low'
        });
        break;
    }
  });

  // Process fraud indicators with severity multipliers
  fraudIndicators.forEach(indicator => {
    const multiplier = FRAUD_SEVERITY_MULTIPLIERS[indicator.severity as keyof typeof FRAUD_SEVERITY_MULTIPLIERS] || 1.0;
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

  // Calculate totals
  const totalDeductions = deductions.reduce((sum, d) => sum + d.points, 0);
  const totalBonuses = bonuses.reduce((sum, b) => sum + b.points, 0);
  
  // Calculate final score (clamped between 0-100)
  let finalScore = baseScore + totalDeductions + totalBonuses;
  finalScore = Math.max(0, Math.min(100, Math.round(finalScore)));

  return {
    baseScore,
    finalScore,
    deductions: deductions.sort((a, b) => a.points - b.points), // Most severe first
    bonuses: bonuses.sort((a, b) => b.points - a.points), // Highest bonus first
    totalDeductions: Math.abs(totalDeductions),
    totalBonuses
  };
}

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function getScoreStatus(score: number): 'safe' | 'moderate' | 'severe' {
  if (score >= 70) return 'safe';
  if (score >= 40) return 'moderate';
  return 'severe';
}

export function getScoreExplanation(breakdown: ScoreBreakdown): string {
  const { finalScore, totalDeductions, totalBonuses, deductions, bonuses } = breakdown;
  
  if (finalScore >= 80) {
    return `Excellent privacy practices. ${bonuses.length} positive factors detected with ${totalBonuses} bonus points.`;
  } else if (finalScore >= 60) {
    return `Good overall with some areas for improvement. ${deductions.length} issues found (-${totalDeductions} points).`;
  } else if (finalScore >= 40) {
    return `Moderate risk. ${deductions.length} concerns identified requiring ${totalDeductions} point deduction.`;
  } else {
    return `High risk detected. ${deductions.length} serious issues found with ${totalDeductions} points deducted.`;
  }
}
