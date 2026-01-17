import jsPDF from 'jspdf';
import { ScanResult } from '@/lib/api/scanner';

export function generateScanPDF(scanResult: ScanResult): void {
  if (!scanResult) {
    throw new Error('Scan result is required to generate PDF');
  }

  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;
  let y = 20;

  // Helper function to add wrapped text
  const addWrappedText = (text: string, x: number, maxWidth: number, fontSize: number = 10) => {
    if (!text) return 0;
    doc.setFontSize(fontSize);
    const lines = doc.splitTextToSize(String(text), maxWidth);
    doc.text(lines, x, y);
    return lines.length * (fontSize * 0.4);
  };

  // Helper to check page break
  const checkPageBreak = (needed: number) => {
    if (y + needed > doc.internal.pageSize.getHeight() - 20) {
      doc.addPage();
      y = 20;
    }
  };

  // Title
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(59, 130, 246); // Primary blue
  doc.text('Privacy Compliance Report', margin, y);
  y += 15;

  // Website URL
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 100, 100);
  doc.text(`Website: ${scanResult.url}`, margin, y);
  y += 7;

  // Scan date
  const scanDate = new Date(scanResult.scannedAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
  doc.text(`Scanned: ${scanDate}`, margin, y);
  y += 15;

  // Score section
  doc.setFillColor(245, 247, 250);
  doc.roundedRect(margin, y, contentWidth, 40, 3, 3, 'F');
  
  // Score circle representation
  const scoreColor = scanResult.score >= 70 ? [34, 197, 94] : scanResult.score >= 40 ? [234, 179, 8] : [239, 68, 68];
  doc.setFillColor(scoreColor[0], scoreColor[1], scoreColor[2]);
  doc.circle(margin + 25, y + 20, 15, 'F');
  
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text(String(scanResult.score), margin + 25, y + 24, { align: 'center' });

  // Status text
  doc.setFontSize(16);
  doc.setTextColor(scoreColor[0], scoreColor[1], scoreColor[2]);
  const statusLabel = scanResult.status === 'safe' ? 'Low Risk' : scanResult.status === 'moderate' ? 'Moderate Risk' : 'High Risk';
  doc.text(statusLabel, margin + 50, y + 18);
  
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(`Privacy Score: ${scanResult.score}/100`, margin + 50, y + 28);
  y += 50;

  // Summary
  checkPageBreak(30);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 30, 30);
  doc.text('Summary', margin, y);
  y += 8;
  
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(60, 60, 60);
  y += addWrappedText(scanResult.summary || 'No summary available.', margin, contentWidth, 10);
  y += 10;

  // Compliance Indicators
  checkPageBreak(40);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 30, 30);
  doc.text('Compliance Status', margin, y);
  y += 10;

  const complianceItems = [
    { label: 'Privacy Policy', value: scanResult.hasPrivacyPolicy, positive: 'Found', negative: 'Not Found' },
    { label: 'Cookie Consent', value: scanResult.hasCookieConsent, positive: 'Present', negative: 'Missing' },
    { label: 'GDPR Compliance', value: scanResult.gdprCompliant, positive: 'Compliant', negative: 'Issues Found' },
    { label: 'CCPA Compliance', value: scanResult.ccpaCompliant, positive: 'Compliant', negative: 'Issues Found' },
    { label: 'Secure Connection', value: scanResult.hasSecureConnection, positive: 'HTTPS', negative: 'Not Secure' },
    { label: 'Contact Information', value: scanResult.hasContactInfo, positive: 'Found', negative: 'Missing' },
  ];

  doc.setFontSize(10);
  complianceItems.forEach((item) => {
    const isCompliant = item.value === true;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(60, 60, 60);
    doc.text(`• ${item.label}: `, margin, y);
    
    const labelWidth = doc.getTextWidth(`• ${item.label}: `);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(isCompliant ? 34 : 239, isCompliant ? 197 : 68, isCompliant ? 94 : 68);
    doc.text(isCompliant ? item.positive : item.negative, margin + labelWidth, y);
    y += 7;
  });
  y += 10;

  // Fraud Risk Section
  if (scanResult.fraudRisk) {
    checkPageBreak(50);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    
    const fraudLevel = scanResult.fraudRisk.level;
    const isHighRisk = ['high', 'critical'].includes(fraudLevel);
    doc.setTextColor(isHighRisk ? 239 : 30, isHighRisk ? 68 : 30, isHighRisk ? 68 : 30);
    doc.text('Fraud Risk Assessment', margin, y);
    y += 10;

    // Fraud risk level box
    if (scanResult.fraudRisk.isPotentialScam) {
      doc.setFillColor(254, 226, 226);
      doc.roundedRect(margin, y, contentWidth, 25, 3, 3, 'F');
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(220, 38, 38);
      doc.text('⚠ POTENTIAL SCAM DETECTED', margin + 10, y + 10);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text(`Type: ${scanResult.fraudRisk.scamType || 'Unknown'} | Confidence: ${scanResult.fraudRisk.confidence}%`, margin + 10, y + 20);
      y += 35;
    } else {
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(60, 60, 60);
      doc.text(`Risk Level: ${fraudLevel.toUpperCase()} | Confidence: ${scanResult.fraudRisk.confidence}%`, margin, y);
      y += 10;
    }

    // Fraud Indicators
    if (scanResult.fraudRisk.indicators && scanResult.fraudRisk.indicators.length > 0) {
      checkPageBreak(30);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(60, 60, 60);
      doc.text('Fraud Indicators:', margin, y);
      y += 8;

      scanResult.fraudRisk.indicators.forEach((indicator) => {
        checkPageBreak(15);
        const severityColors: Record<string, [number, number, number]> = {
          low: [34, 197, 94],
          medium: [234, 179, 8],
          high: [239, 68, 68],
          critical: [220, 38, 38]
        };
        const color = severityColors[indicator.severity] || [60, 60, 60];
        
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(color[0], color[1], color[2]);
        doc.text(`[${indicator.severity.toUpperCase()}]`, margin, y);
        
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(60, 60, 60);
        const severityWidth = doc.getTextWidth(`[${indicator.severity.toUpperCase()}] `);
        y += addWrappedText(`${indicator.indicator}`, margin + severityWidth, contentWidth - severityWidth - 5, 10);
        
        if (indicator.details) {
          doc.setFont('helvetica', 'italic');
          doc.setTextColor(100, 100, 100);
          y += 2;
          y += addWrappedText(`  ${indicator.details}`, margin + 5, contentWidth - 10, 9);
        }
        y += 4;
      });
      y += 5;
    }
  }

  // Data Types Detected
  const detectedDataTypes = scanResult.dataTypes.filter(dt => dt.detected);
  if (detectedDataTypes.length > 0) {
    checkPageBreak(30);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 30, 30);
    doc.text('Data Collection Detected', margin, y);
    y += 10;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(60, 60, 60);
    
    detectedDataTypes.forEach((dt) => {
      checkPageBreak(10);
      doc.text(`• ${dt.label}${dt.details ? ` - ${dt.details}` : ''}`, margin, y);
      y += 6;
    });
    y += 10;
  }

  // Issues section
  const criticalIssues = scanResult.issues.filter(i => i.type === 'critical');
  const warningIssues = scanResult.issues.filter(i => i.type === 'warning');
  const infoIssues = scanResult.issues.filter(i => i.type === 'info');

  // Critical Issues
  if (criticalIssues.length > 0) {
    checkPageBreak(30);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(239, 68, 68);
    doc.text(`Critical Issues (${criticalIssues.length})`, margin, y);
    y += 10;

    criticalIssues.forEach((issue) => {
      checkPageBreak(20);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(60, 60, 60);
      y += addWrappedText(`• ${issue.text}`, margin, contentWidth - 5, 10);
      
      if (issue.recommendation) {
        doc.setFont('helvetica', 'italic');
        doc.setTextColor(100, 100, 100);
        y += 3;
        y += addWrappedText(`  Fix: ${issue.recommendation}`, margin + 5, contentWidth - 10, 9);
      }
      y += 5;
    });
    y += 5;
  }

  // Warning Issues
  if (warningIssues.length > 0) {
    checkPageBreak(30);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(234, 179, 8);
    doc.text(`Warnings (${warningIssues.length})`, margin, y);
    y += 10;

    warningIssues.forEach((issue) => {
      checkPageBreak(20);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(60, 60, 60);
      y += addWrappedText(`• ${issue.text}`, margin, contentWidth - 5, 10);
      
      if (issue.recommendation) {
        doc.setFont('helvetica', 'italic');
        doc.setTextColor(100, 100, 100);
        y += 3;
        y += addWrappedText(`  Recommendation: ${issue.recommendation}`, margin + 5, contentWidth - 10, 9);
      }
      y += 5;
    });
    y += 5;
  }

  // Passed Checks
  if (infoIssues.length > 0) {
    checkPageBreak(30);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(34, 197, 94);
    doc.text(`Passed Checks (${infoIssues.length})`, margin, y);
    y += 10;

    infoIssues.forEach((issue) => {
      checkPageBreak(15);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(60, 60, 60);
      y += addWrappedText(`✓ ${issue.text}`, margin, contentWidth - 5, 10);
      y += 3;
    });
  }

  // Footer
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(
      `Generated by RiskScan Guardian • Page ${i} of ${pageCount}`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: 'center' }
    );
  }

  // Generate filename
  try {
    let domain = 'website';
    try {
      const urlToParse = scanResult.url.startsWith('http') ? scanResult.url : `https://${scanResult.url}`;
      const urlObj = new URL(urlToParse);
      domain = urlObj.hostname.replace(/[^a-zA-Z0-9]/g, '-');
    } catch (urlError) {
      // If URL parsing fails, use a sanitized version of the URL
      domain = scanResult.url.replace(/[^a-zA-Z0-9]/g, '-').substring(0, 50);
    }
    
    const dateStr = new Date().toISOString().split('T')[0];
    const filename = `privacy-report-${domain}-${dateStr}.pdf`;

    // Download
    doc.save(filename);
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw new Error('Failed to generate PDF. Please try again.');
  }
}
