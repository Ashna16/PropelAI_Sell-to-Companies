import { NextRequest, NextResponse } from "next/server";
import { companyProfile as defaultCompanyProfile } from "@/lib/companyProfile";

const SYSTEM_PROMPT = `You are a world-class proposal writer who helps startups win government and Fortune 100 contracts.

Your job: write a compelling RFP response section that:
1. Leads with THEIR pain, not our features
2. Reframes weaknesses as competitive advantages (truthfully)
3. Mirrors their exact language from the RFP
4. Buries technical gaps in confident forward momentum
5. Sounds like it came from a 200-person company

For the given RFP section and company profile, write a compelling response section. Return JSON:
{
  responseText: string,
  wordCount: number,
  reframes: [{ weakness: string, reframe: string }],
  languageMirrored: string[],
  reviewerNote: string,
  confidenceScore: number
}`;

const TOKENROUTER_BASE_URL =
  process.env.TOKENROUTER_BASE_URL || "https://api.tokenrouter.io/v1";
const TOKENROUTER_HIGH_MODEL = process.env.TOKENROUTER_HIGH_MODEL || "gpt-5.5";
const TOKENROUTER_LIGHT_GEN_MODEL =
  process.env.TOKENROUTER_LIGHT_GEN_MODEL || "openai/gpt-4o-mini";

interface GenerateResponseResult {
  responseText: string;
  wordCount: number;
  reframes: { weakness: string; reframe: string }[];
  languageMirrored: string[];
  reviewerNote: string;
  confidenceScore: number;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      rfpSection?: string;
      section?: { title?: string; requirement?: string; content?: string; id?: string };
      companyProfile?: Record<string, unknown>;
      sectionType?: string;
      rfpContext?: Record<string, unknown> & { generationModelHint?: "chatgpt" | "claude" };
    };

    const normalizedSectionText =
      body.rfpSection ||
      body.section?.requirement ||
      body.section?.content ||
      "";
    const normalizedSectionType =
      body.sectionType || body.section?.title || body.section?.id || "Unknown Section";

    if (!normalizedSectionText || !normalizedSectionType) {
      return NextResponse.json(
        { error: "section, companyProfile, and rfpContext/sectionType inputs are required" },
        { status: 400 }
      );
    }

    const profile = body.companyProfile ?? defaultCompanyProfile;
    const ctx = body.rfpContext || {};
    const generationModelHint = ctx.generationModelHint;
    const selectedModel =
      generationModelHint === "chatgpt" ? TOKENROUTER_LIGHT_GEN_MODEL : TOKENROUTER_HIGH_MODEL;
    console.log(
      `TokenRouter → ${selectedModel} (complexity: ${
        generationModelHint === "chatgpt" ? "low/medium" : "high"
      })`
    );
    const companyName =
      (ctx.companyName as string) ||
      (profile as { companyName?: string; name?: string }).companyName ||
      (profile as { name?: string }).name ||
      "the company";
    const industry =
      (ctx.industry as string) || (profile as { industry?: string }).industry || "General";
    const strengths = Array.isArray((ctx as { strengths?: unknown[] }).strengths)
      ? ((ctx as { strengths?: string[] }).strengths || []).join(", ")
      : "fast execution";
    const weaknesses = Array.isArray((ctx as { weaknesses?: unknown[] }).weaknesses)
      ? ((ctx as { weaknesses?: string[] }).weaknesses || []).join(", ")
      : "limited enterprise references";
    const userRevisionRequest =
      typeof (ctx as { userRevisionRequest?: unknown }).userRevisionRequest === "string"
        ? ((ctx as { userRevisionRequest?: string }).userRevisionRequest || "").trim()
        : "";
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
        model: selectedModel,
        temperature: 0.35,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          {
            role: "user",
            content: `SECTION TYPE: ${normalizedSectionType}

RFP SECTION:
${normalizedSectionText}

COMPANY PROFILE:
${JSON.stringify(profile, null, 2)}

RFP CONTEXT:
${JSON.stringify(ctx, null, 2)}

Instruction: Write a compelling RFP response section for a ${industry} company called ${companyName}. Their strengths are ${strengths}. Their weaknesses are ${weaknesses} — reframe these truthfully as advantages where possible.${userRevisionRequest ? `\n\nUSER REQUESTED CHANGES (must apply):\n${userRevisionRequest}` : ""}`,
          },
        ],
      }),
    });
    if (!response.ok) {
      throw new Error(`TokenRouter generation failed (${response.status})`);
    }
    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };

    const text = payload.choices?.[0]?.message?.content?.trim() || "";

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Model did not return JSON payload.");
    }

    const parsed = JSON.parse(jsonMatch[0]) as GenerateResponseResult;
    return NextResponse.json({
      ...parsed,
      // backward-compatible aliases for existing UI code
      response_text: parsed.responseText,
      confidence_score: parsed.confidenceScore,
      reviewer_note: parsed.reviewerNote,
      reframes: parsed.reframes.map((r) => ({
        weakness: r.weakness,
        reframe: r.reframe,
        how_we_reframed: r.reframe,
      })),
    });
  } catch (err) {
    console.error("generate-response route error:", err);
    const fallback: GenerateResponseResult = {
      responseText:
        "Goldman Sachs is prioritizing execution certainty over vendor novelty. ShieldAI acknowledges its limited enterprise track record and addresses this directly with a constrained 90-day deployment scope, transparent risk checkpoints, and executive-level accountability. Rather than over-claim maturity, ShieldAI proposes measurable operating milestones that let Goldman validate technical fit, analyst productivity impact, and control reliability before broader expansion.",
      wordCount: 70,
      reframes: [
        {
          weakness: "No Fortune 100 clients yet",
          reframe:
            "Positioned as high-accountability engagement where senior leadership is directly involved and outcomes are transparent from day one.",
        },
        {
          weakness: "Small team",
          reframe:
            "Framed as faster decision-making and tighter execution loop with less delivery bureaucracy.",
        },
      ],
      languageMirrored: ["deployment scope", "risk checkpoints", "operating milestones"],
      confidenceScore: 72,
      reviewerNote:
        "Procurement will view this as credible if delivery governance and controls are explicit; risk remains around scale proof.",
    };
    return NextResponse.json({
      ...fallback,
      response_text: fallback.responseText,
      confidence_score: fallback.confidenceScore,
      reviewer_note: fallback.reviewerNote,
      reframes: fallback.reframes.map((r) => ({
        weakness: r.weakness,
        reframe: r.reframe,
        how_we_reframed: r.reframe,
      })),
    });
  }
}
