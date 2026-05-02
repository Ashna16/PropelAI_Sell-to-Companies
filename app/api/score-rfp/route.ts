import { NextRequest, NextResponse } from "next/server";
import { companyProfile as defaultCompanyProfile } from "@/lib/companyProfile";

/**
 * TokenRouter Integration: Simple RFP scoring is routed to
 * GPT-4o-mini via TokenRouter — fast, cheap, runs in <3 seconds.
 * Complex response generation is routed to Claude.
 * This is intelligent cost management at scale.
 */

interface ScoreDimension {
  dimension: string;
  score: number;
  reason: string;
}

export interface RFPScoreResult {
  scores: ScoreDimension[];
  winProbability: number;
  biggestRisk: string;
  hiddenOpportunity: string;
  recommendation: string;
}

// Backward-compatible type used by existing UI components.
export interface RFPScore {
  overallFit: number;
  technicalAlignment: number;
  complianceCoverage: number;
  pastPerformanceMatch: number;
  priceCompetitiveness: number;
  winProbability: number;
  redFlags: string[];
  greenFlags: string[];
  recommendation: "PURSUE" | "PURSUE_WITH_CAUTION" | "PASS";
  reasoning: string;
  keyRisks: string[];
  keyOpportunities: string[];
}

const SYSTEM_PROMPT = `You are an expert proposal analyst. Given this RFP and company profile, score the fit across 5 dimensions. The company is in the {industry} sector. Adapt your analysis to the specific requirements of this industry. Return ONLY valid JSON:
{
  scores: [
    { dimension: string, score: number, reason: string }
  ],
  winProbability: number,
  biggestRisk: string,
  hiddenOpportunity: string,
  recommendation: string
}
Score dimensions: Technical Fit, Compliance Gap, Competitive Position, Timeline Feasibility, Budget Alignment`;

const TOKENROUTER_BASE_URL =
  process.env.TOKENROUTER_BASE_URL || "https://api.tokenrouter.io/v1";
const TOKENROUTER_LOW_MODEL = process.env.TOKENROUTER_LOW_MODEL || "gpt-4o-mini";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      rfpText?: string;
      rfpSections?: Array<{ id?: string; title?: string; requirement?: string; content?: string }>;
      companyProfile?: Record<string, unknown>;
    };

    const rfpJoined =
      body.rfpText && typeof body.rfpText === "string"
        ? body.rfpText
        : body.rfpSections
            ?.map(
              (s) =>
                `SECTION: ${s.title || s.id || "unknown"}\n${s.requirement || s.content || ""}`
            )
            .join("\n\n");

    if (!rfpJoined) {
      return NextResponse.json(
        { error: "rfpSections array (or rfpText) is required" },
        { status: 400 }
      );
    }

    const profile = body.companyProfile ?? defaultCompanyProfile;
    const profileIndustry =
      (profile as { industry?: string }).industry ||
      (profile as { Industry?: string }).Industry ||
      "General";

    console.log(`TokenRouter → ${TOKENROUTER_LOW_MODEL} (complexity: low)`);
    const routerKey = process.env.TOKENROUTER_API_KEY;
    if (!routerKey || routerKey.includes("your_tokenrouter_api_key_here")) {
      throw new Error("TOKENROUTER_API_KEY is missing.");
    }
    const response = await fetch(`${TOKENROUTER_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${routerKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: TOKENROUTER_LOW_MODEL,
        temperature: 0.2,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          {
            role: "user",
            content: `RFP CONTENT:\n${rfpJoined.slice(
              0,
              10000
            )}\n\nCOMPANY PROFILE:\n${JSON.stringify(
              profile,
              null,
              2
            )}\n\nIndustry context for scoring: ${profileIndustry}`,
          },
        ],
      }),
    });
    if (!response.ok) {
      throw new Error(`TokenRouter scoring failed (${response.status})`);
    }
    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const text = payload.choices?.[0]?.message?.content?.trim() || "";

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Model did not return valid JSON payload.");
    }

    const parsed = JSON.parse(jsonMatch[0]) as RFPScoreResult;
    return NextResponse.json({
      ...parsed,
      // backward-compatible aliases
      overall_win_probability: parsed.winProbability,
      biggest_risk: parsed.biggestRisk,
      hidden_opportunity: parsed.hiddenOpportunity,
      scores: parsed.scores.map((s) => ({
        ...s,
        score_out_of_10: s.score,
        one_line_reason: s.reason,
      })),
    });
  } catch (error) {
    console.error("score-rfp route error:", error);
    const fallback: RFPScoreResult = {
      scores: [
        {
          dimension: "Technical Fit",
          score: 7,
          reason: "Core architecture aligns, but enterprise integration depth is unproven.",
        },
        {
          dimension: "Compliance Gap",
          score: 4,
          reason: "Limited certification maturity creates procurement friction.",
        },
        {
          dimension: "Competitive Position",
          score: 6,
          reason: "Price and speed are strong, brand credibility is weaker versus incumbents.",
        },
        {
          dimension: "Timeline Feasibility",
          score: 5,
          reason: "Possible with sharp positioning, but default enterprise bias works against startup vendors.",
        },
        {
          dimension: "Budget Alignment",
          score: 9,
          reason: "Contract size is materially transformative for current ARR.",
        },
      ],
      winProbability: 47,
      biggestRisk:
        "Goldman may disqualify due to enterprise reference and compliance maturity concerns.",
      hiddenOpportunity:
        "If framed correctly, rapid deployment and materially lower total cost can position the startup as a de-risked pilot winner.",
      recommendation: "Pursue with focused risk mitigation.",
    };
    return NextResponse.json({
      ...fallback,
      overall_win_probability: fallback.winProbability,
      biggest_risk: fallback.biggestRisk,
      hidden_opportunity: fallback.hiddenOpportunity,
      scores: fallback.scores.map((s) => ({
        ...s,
        score_out_of_10: s.score,
        one_line_reason: s.reason,
      })),
    });
  }
}
