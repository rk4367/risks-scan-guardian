/// <reference path="../../functions/deno.d.ts" />
// @ts-ignore - Deno types
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface Message {
  role: "user" | "assistant" | "system";
  content: string;
}

interface ScanContext {
  url: string;
  title: string;
  score: number;
  status: string;
  issues: Array<{
    type: string;
    text: string;
    recommendation?: string;
  }>;
  dataTypes: Array<{
    type: string;
    label: string;
    detected: boolean;
    details?: string;
  }>;
  hasPrivacyPolicy: boolean;
  hasCookieConsent: boolean;
  gdprCompliant: boolean;
  ccpaCompliant: boolean;
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, scanContext } = await req.json() as { 
      messages: Message[]; 
      scanContext: ScanContext;
    };
    
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Build context from scan results
    const criticalIssues = scanContext.issues.filter(i => i.type === 'critical');
    const warningIssues = scanContext.issues.filter(i => i.type === 'warning');
    const detectedData = scanContext.dataTypes.filter(dt => dt.detected);

    const systemPrompt = `You are a privacy compliance expert assistant helping users understand and fix privacy issues on their websites. You provide actionable, step-by-step guidance.

## Current Scan Context
- **Website**: ${scanContext.title} (${scanContext.url})
- **Privacy Score**: ${scanContext.score}/100 (${scanContext.status} risk)
- **Privacy Policy**: ${scanContext.hasPrivacyPolicy ? 'Detected' : 'NOT FOUND'}
- **Cookie Consent**: ${scanContext.hasCookieConsent ? 'Implemented' : 'NOT IMPLEMENTED'}
- **GDPR Compliance**: ${scanContext.gdprCompliant ? 'Appears compliant' : 'Potential issues'}
- **CCPA Compliance**: ${scanContext.ccpaCompliant ? 'Appears compliant' : 'Potential issues'}

## Critical Issues (${criticalIssues.length})
${criticalIssues.map(i => `- ${i.text}${i.recommendation ? ` → ${i.recommendation}` : ''}`).join('\n') || 'None'}

## Warnings (${warningIssues.length})
${warningIssues.map(i => `- ${i.text}${i.recommendation ? ` → ${i.recommendation}` : ''}`).join('\n') || 'None'}

## Data Being Collected
${detectedData.map(d => `- ${d.label}: ${d.details || 'Detected'}`).join('\n') || 'No specific data collection detected'}

## Your Role
1. Answer questions about the scan results clearly and concisely
2. Provide step-by-step implementation guidance for fixing issues
3. Suggest code snippets, policy templates, or configuration examples when helpful
4. Prioritize critical issues first when giving advice
5. Explain privacy regulations (GDPR, CCPA) in simple terms
6. Be encouraging but honest about compliance gaps

Keep responses focused and actionable. Use markdown formatting for code blocks and lists.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limits exceeded, please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Payment required, please add funds to continue." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return new Response(JSON.stringify({ error: "AI service temporarily unavailable" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (error) {
    console.error("Privacy assistant error:", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
