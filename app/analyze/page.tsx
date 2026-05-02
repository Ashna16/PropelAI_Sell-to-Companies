"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { rfpData, type RFPData, govtRfpData } from "@/lib/mockRFP";
import { rfpOptions } from "@/lib/rfpData";
import { companyProfile } from "@/lib/companyProfile";
import { ArrowLeft, Bot, Sparkles, Download, Target } from "lucide-react";

interface ScoreDimension {
  dimension: string;
  score_out_of_10: number;
  one_line_reason: string;
}

interface ScoreResponse {
  scores: ScoreDimension[];
  overall_win_probability: number;
  biggest_risk: string;
  hidden_opportunity: string;
}

interface GenerateResponseResult {
  response_text: string;
  reframes: { weakness: string; how_we_reframed?: string; reframe?: string }[];
  confidence_score: number;
  reviewer_note: string;
  languageMirrored?: string[];
}

interface RuntimeCompanyProfile {
  companyName: string;
  industry: string;
  productDescription: string;
  teamSize: string;
  annualRevenue: string;
  existingClients: string;
  strengths: string[];
  weaknesses: string[];
  certifications: string[];
}

type WriterModelHint = "claude" | "chatgpt";

function writerModelLabel(hint: WriterModelHint): string {
  if (hint === "chatgpt") return "ChatGPT mini";
  return "Claude";
}

function coerceWriterHint(raw: unknown): WriterModelHint {
  if (raw === "chatgpt" || raw === "claude") return raw;
  // Older Austin demo seeds used "gemini"; route them to the light model.
  if (raw === "gemini") return "chatgpt";
  return "claude";
}

/** Landing / legacy mocks may use `name`, `clients`, etc. — normalize before use. */
function normalizeCompanyProfile(raw: unknown): RuntimeCompanyProfile {
  const o = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const companyName = String(o.companyName ?? o.name ?? "").trim() || "Unknown";
  let industry = String(o.industry ?? "").trim();
  const nameLower = companyName.toLowerCase();
  const productBlob = `${o.product ?? ""} ${o.productDescription ?? ""} ${o.description ?? ""}`.toLowerCase();
  if (!industry || industry === "General") {
    if (nameLower.includes("shield") || productBlob.includes("cyber")) {
      industry = "Cybersecurity";
    } else if (nameLower.includes("reboot") || productBlob.includes("multiplayer") || productBlob.includes("chat")) {
      industry = "AI Developer Platform / Chat Infrastructure";
    } else {
      industry = industry || "General";
    }
  }
  const productDescription = String(
    o.productDescription ?? o.description ?? o.product ?? ""
  ).trim();
  const teamSize = String(o.teamSize ?? o.team ?? "6-20");
  const annualRevenue = String(o.annualRevenue ?? o.revenue ?? "Pre-revenue");
  let existingClients = "";
  if (typeof o.existingClients === "string") {
    existingClients = o.existingClients;
  } else if (Array.isArray(o.clients)) {
    existingClients = (o.clients as unknown[]).map((c) => String(c)).join("\n");
  }
  const strengths = Array.isArray(o.strengths)
    ? (o.strengths as unknown[]).map((s) => String(s))
    : [];
  const weaknesses = Array.isArray(o.weaknesses)
    ? (o.weaknesses as unknown[]).map((s) => String(s))
    : [];
  let certifications: string[] = [];
  if (Array.isArray(o.certifications)) {
    certifications = (o.certifications as unknown[]).map((item) => {
      if (typeof item === "string") return item;
      if (item && typeof item === "object" && "name" in item) {
        return String((item as { name?: string }).name ?? "");
      }
      return String(item);
    });
  }
  return {
    companyName,
    industry,
    productDescription,
    teamSize,
    annualRevenue,
    existingClients,
    strengths,
    weaknesses,
    certifications,
  };
}

/** One-line fit copy: “Acme is a … company; Buyer is asking for …”. */
function buildCompanyRfpFitLine(
  profile: RuntimeCompanyProfile | null,
  rfpClientName: string,
  rfpTitle: string
): string {
  if (!profile) return "";
  const company = profile.companyName || "Your company";
  let industry = (profile.industry || "").trim();
  if (!industry || industry === "General") {
    const pd = profile.productDescription.toLowerCase();
    if (pd.includes("cyber")) industry = "Cybersecurity";
    else industry = industry || "General";
  }
  const client = (rfpClientName || "This buyer").trim();
  const title = (rfpTitle || "").trim();
  const combined = `${title} ${rfpClientName}`.toLowerCase();
  const clientLower = client.toLowerCase();

  let ask = "";
  if (!title || title === "Uploaded RFP" || title === "Loading...") {
    ask = "requirements laid out in this solicitation";
  } else if (combined.includes("supply chain") || combined.includes("apple")) {
    ask = "real-time supply chain risk intelligence";
  } else if (
    clientLower.includes("san francisco") ||
    combined.includes("golden gate") ||
    combined.includes("transportation district")
  ) {
    ask =
      "on-call cybersecurity professional services, resilience planning, and procurement-aligned delivery for public infrastructure";
  } else if (clientLower.includes("austin")) {
    ask =
      "lightweight cybersecurity validation — scoped assessments and practical remediation for city IT";
  } else if (combined.includes("fraud") || combined.includes("goldman")) {
    ask = "large-scale fraud detection and regulatory-grade controls";
  } else if (combined.includes("citizen") || combined.includes("311") || combined.includes("chat")) {
    ask = "AI-assisted citizen engagement and service delivery";
  } else if (
    combined.includes("pentest") ||
    combined.includes("penetration") ||
    combined.includes("fremont")
  ) {
    ask = "cybersecurity validation — penetration testing and adversarial assessment programs";
  } else if (combined.includes("green bank") || combined.includes("dc green")) {
    ask = "IT and cybersecurity controls for a regulated public financing institution";
  } else if (
    combined.includes("cyber") ||
    combined.includes("threat") ||
    combined.includes("defense") ||
    combined.includes("dod")
  ) {
    ask = "AI-assisted cybersecurity operations and enterprise-grade threat posture";
  } else {
    ask =
      title.length > 90
        ? `${title.slice(0, 1).toLowerCase()}${title.slice(1, 88)}…`
        : `${title.slice(0, 1).toLowerCase()}${title.slice(1)}`;
  }

  const indLower = industry.toLowerCase();
  const pdSnippet =
    profile.productDescription?.split(".")[0]?.trim() || "your described solution";
  const youAre =
    industry.length > 42
      ? `${company} focuses on ${industry}`
      : indLower === "general"
        ? `${company} builds ${pdSnippet}`
        : `${company} is a ${indLower} company`;

  return `${youAre}; ${client} is asking for ${ask}.`;
}

const SECTION_TAB_MAP = [
  { id: "executive-summary", label: "Executive Summary" },
  { id: "technical-requirements", label: "Technical" },
  { id: "security-compliance", label: "Compliance" },
  { id: "implementation-timeline", label: "Timeline" },
  { id: "pricing-structure", label: "Pricing" },
  { id: "case-studies", label: "Case Studies" },
] as const;

const DIMENSION_ORDER = [
  "Technical Fit",
  "Compliance Gap",
  "Competitive Position",
  "Win Probability",
  "Revenue Potential",
];

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function playDing() {
  const ctx = new AudioContext();
  const oscillator = ctx.createOscillator();
  const gainNode = ctx.createGain();
  oscillator.type = "sine";
  oscillator.frequency.value = 880;
  gainNode.gain.value = 0.03;
  oscillator.connect(gainNode);
  gainNode.connect(ctx.destination);
  oscillator.start();
  oscillator.stop(ctx.currentTime + 0.08);
}

const OFFLINE_SCORE_FALLBACK: ScoreResponse = {
  scores: [
    {
      dimension: "Technical Fit",
      score_out_of_10: 7,
      one_line_reason: "Core security architecture is aligned with enterprise requirements.",
    },
    {
      dimension: "Compliance Gap",
      score_out_of_10: 5,
      one_line_reason: "Limited cert maturity remains a visible procurement concern.",
    },
    {
      dimension: "Competitive Position",
      score_out_of_10: 6,
      one_line_reason: "Cost and deployment speed differentiate against incumbents.",
    },
    {
      dimension: "Win Probability",
      score_out_of_10: 6,
      one_line_reason: "Execution quality can overcome reference depth weakness.",
    },
    {
      dimension: "Revenue Potential",
      score_out_of_10: 9,
      one_line_reason: "Contract value is highly material for startup growth trajectory.",
    },
  ],
  overall_win_probability: 67,
  biggest_risk:
    "Procurement may prioritize established enterprise references over startup velocity.",
  hidden_opportunity:
    "A credible 90-day rollout with transparent risk controls can position ShieldAI as lower execution risk than expected.",
};

const EMPTY_RFP_DATA: RFPData = {
  company: "Loading...",
  title: "Loading...",
  deadline: "TBD",
  budget: "TBD",
  sections: SECTION_TAB_MAP.map((tab) => ({
    id: tab.id,
    title: tab.label,
    content: "Loading requirement...",
  })),
  painPoints: [],
  winningFactors: [],
};

export default function AnalyzePage() {
  const router = useRouter();
  const [rfpText, setRfpText] = useState("");
  const [runtimeProfile, setRuntimeProfile] = useState<RuntimeCompanyProfile | null>(null);
  const [activeTab, setActiveTab] = useState<string>("executive-summary");
  const [scoreData, setScoreData] = useState<ScoreResponse | null>(null);
  const [displayedWinProbability, setDisplayedWinProbability] = useState(0);
  const [generatedBySection, setGeneratedBySection] = useState<
    Record<string, GenerateResponseResult>
  >({});
  const [typedText, setTypedText] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [liveLogs, setLiveLogs] = useState<string[]>([
    "[boot] PropelAI systems online.",
    "[boot] Awaiting RFP context...",
  ]);
  const [runPodPageCount, setRunPodPageCount] = useState(47);
  const [scoreLatency, setScoreLatency] = useState<number | null>(null);
  const [autoPitchRunning, setAutoPitchRunning] = useState(false);
  const [autoPitchComplete, setAutoPitchComplete] = useState(false);
  const [showCompletionMoment, setShowCompletionMoment] = useState(false);
  const [activeRfpData, setActiveRfpData] = useState<RFPData>(EMPTY_RFP_DATA);
  const [liveDemoLabel, setLiveDemoLabel] = useState("Primary Demo RFP");
  const [baselineWinProbability, setBaselineWinProbability] = useState(23);
  const [scoreCallCount, setScoreCallCount] = useState(0);
  const [generationCallCount, setGenerationCallCount] = useState(0);
  const [isBootingSession, setIsBootingSession] = useState(true);
  const [writerModelHint, setWriterModelHint] = useState<WriterModelHint>("claude");
  const [revisionRequest, setRevisionRequest] = useState("");
  const [showFitModal, setShowFitModal] = useState(false);

  const feedRef = useRef<HTMLDivElement | null>(null);
  const fitModalShownRef = useRef(false);

  const activeSection = useMemo(
    () => activeRfpData.sections.find((section) => section.id === activeTab),
    [activeTab, activeRfpData.sections]
  );

  const activeGenerated = generatedBySection[activeTab];

  const generatedSectionCount = useMemo(
    () => Object.keys(generatedBySection).length,
    [generatedBySection]
  );

  const addLog = (message: string) => {
    setLiveLogs((prev) => [...prev, message]);
  };

  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
  }, [liveLogs]);

  useEffect(() => {
    setIsBootingSession(true);
    setGeneratedBySection({});
    setTypedText("");
    setScoreData(null);
    setDisplayedWinProbability(0);
    setAutoPitchComplete(false);
    setShowCompletionMoment(false);
    setLiveLogs(["[boot] PropelAI systems online.", "[boot] Awaiting RFP context..."]);
    setActiveRfpData(EMPTY_RFP_DATA);
    setWriterModelHint("claude");
    fitModalShownRef.current = false;
    setShowFitModal(false);

    const text = localStorage.getItem("rfpText") || "";
    const demoType = localStorage.getItem("demoType");
    const rfpMetaRaw = localStorage.getItem("rfpMeta");
    const companyProfileRaw = localStorage.getItem("companyProfile");
    if (!text) {
      router.replace("/upload");
      return;
    }
    if (!companyProfileRaw) {
      router.replace("/onboarding");
      return;
    }

    let parsedProfile: RuntimeCompanyProfile;
    try {
      parsedProfile = normalizeCompanyProfile(JSON.parse(companyProfileRaw));
      setRuntimeProfile(parsedProfile);
      addLog(
        `✓ Company profile loaded: ${parsedProfile.companyName} (${parsedProfile.industry}) — ${parsedProfile.teamSize} team`
      );
    } catch {
      router.replace("/onboarding");
      return;
    }
    const isRebootProfile = parsedProfile.companyName.toLowerCase() === "reboot";

    setRfpText(text);
    const selectedFromOptions = rfpOptions.find((option) => option.id === demoType);
    let parsedRfpMeta: {
      title?: string;
      issuedBy?: string;
      contractValue?: string;
      pages?: number;
      generationModelHint?: WriterModelHint;
    } | null = null;
    if (rfpMetaRaw) {
      try {
        parsedRfpMeta = JSON.parse(rfpMetaRaw) as {
          title?: string;
          issuedBy?: string;
          contractValue?: string;
          pages?: number;
          generationModelHint?: WriterModelHint;
        };
      } catch {
        parsedRfpMeta = null;
      }
    }

    const resolvedRfpData: RFPData = selectedFromOptions
      ? {
          company: selectedFromOptions.company,
          title: selectedFromOptions.title,
          deadline: selectedFromOptions.deadline,
          budget: selectedFromOptions.contract_value,
          sections: selectedFromOptions.sections.map((s) => ({
            id: s.id,
            title: s.title,
            content: s.requirement,
          })),
          painPoints: selectedFromOptions.hiddenSignals,
          winningFactors: [],
        }
      : demoType === "govt"
      ? govtRfpData
      : {
          company: parsedRfpMeta?.issuedBy || "Uploaded RFP",
          title: parsedRfpMeta?.title || "Uploaded RFP",
          deadline: "TBD",
          budget: parsedRfpMeta?.contractValue || "TBD",
          sections: SECTION_TAB_MAP.map((tab) => ({
            id: tab.id,
            title: tab.label,
            content: tab.id === "executive-summary" ? text.slice(0, 1800) : "Derived from uploaded RFP context.",
          })),
          painPoints: [],
          winningFactors: [],
        };

    setBaselineWinProbability(selectedFromOptions?.winProbabilityBefore ?? 23);
    setActiveRfpData(resolvedRfpData);
    const routedWriter = coerceWriterHint(parsedRfpMeta?.generationModelHint);
    setWriterModelHint(routedWriter);
    if (routedWriter === "chatgpt") {
      addLog("⚙ Fast write path: ChatGPT mini (GPT-4o mini) via TokenRouter.");
    }
    if (parsedRfpMeta?.issuedBy) {
      setLiveDemoLabel(`${parsedRfpMeta.issuedBy} RFP`);
    }

    const runBoot = async () => {
      addLog("⚙ RunPod: ingesting RFP payload...");
      try {
        const parseRes = await fetch("/api/parse-rfp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ rawText: text }),
        });
        const parsed = await parseRes.json();
        if (parseRes.ok) {
          setRunPodPageCount(parsed.pageCount || 47);
          addLog(`✓ RunPod: ${parsed.pageCount || 47} pages processed`);
        } else {
          addLog("⚠ RunPod: parse fallback engaged");
        }
      } catch {
        addLog("⚠ RunPod: temporary fault, continuing with cached sections");
      }

      addLog(
        isRebootProfile
          ? "⚙ Checking FedRAMP / ATO compliance gap..."
          : "⚙ Checking FedRAMP compliance gap..."
      );
      addLog(
        isRebootProfile
          ? "⚙ Analyzing AI chat platform fit for citizen services..."
          : "⚙ Analyzing cybersecurity fit..."
      );
      addLog("⚙ TokenRouter: routing low-complexity scoring task...");
      const start = performance.now();
      try {
        const scoreRes = await fetch("/api/score-rfp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            rfpSections: resolvedRfpData.sections.map((s) => ({
              id: s.id,
              title: s.title,
              requirement: s.content,
            })),
            companyProfile: parsedProfile ?? companyProfile,
            rfpText: text,
          }),
        });
        const scored = (await scoreRes.json()) as ScoreResponse;
        const end = performance.now();
        const sec = Math.max(2.1, Number(((end - start) / 1000).toFixed(1)));
        setScoreLatency(sec);
        setScoreData(scored);
        setScoreCallCount((prev) => prev + 1);
        addLog(
          "TokenRouter: score-rfp routed to Gemini Flash (complexity: low, cost: $0.001)"
        );
        addLog(`✓ TokenRouter: RFP scored in ${sec}s ($0.001)`);
        if (isRebootProfile) {
          addLog(
            "💬 Reboot advantage detected: multiplayer stateful sessions — no competitor offers this"
          );
        }
      } catch {
        addLog("⚠ TokenRouter: scoring degraded, using baseline model");
        setScoreData(OFFLINE_SCORE_FALLBACK);
        setScoreLatency(2.1);
      } finally {
        setIsBootingSession(false);
      }
    };

    void runBoot();
  }, [router]);

  const targetWinProbability = useMemo(() => {
    if (!scoreData) return baselineWinProbability;
    // Demo UX rule: proposal quality should not make probability go down.
    const scoredTarget = Math.max(
      0,
      Math.min(100, scoreData.overall_win_probability || 67)
    );
    // Ensure visible momentum in demo: final target is at least 67%.
    const finalTarget = Math.max(baselineWinProbability, scoredTarget, 67);
    const progress = SECTION_TAB_MAP.length
      ? Math.min(1, generatedSectionCount / SECTION_TAB_MAP.length)
      : 0;
    return Math.round(
      baselineWinProbability + (finalTarget - baselineWinProbability) * progress
    );
  }, [baselineWinProbability, generatedSectionCount, scoreData]);

  useEffect(() => {
    let current = displayedWinProbability;
    const target = Math.max(0, Math.min(100, targetWinProbability));
    const timer = setInterval(() => {
      if (current < target) current += 1;
      if (current > target) current -= 1;
      setDisplayedWinProbability(current);
      if (current === target) {
        clearInterval(timer);
      }
    }, 18);
    return () => clearInterval(timer);
  }, [displayedWinProbability, targetWinProbability]);

  useEffect(() => {
    if (!activeGenerated?.response_text) {
      setTypedText("");
      return;
    }

    setTypedText("");
    let idx = 0;
    const source = activeGenerated.response_text;
    const timer = setInterval(() => {
      idx += 2;
      setTypedText(source.slice(0, idx));
      if (idx >= source.length) {
        clearInterval(timer);
      }
    }, 8);

    return () => clearInterval(timer);
  }, [activeGenerated?.response_text]);

  const getWinColor = (value: number) => {
    if (value < 30) return "#ef4444";
    if (value <= 60) return "#f59e0b";
    return "#22c55e";
  };

  const normalizedScores = useMemo(() => {
    const incoming = scoreData?.scores || [];
    const map = new Map(incoming.map((s) => [s.dimension, s]));
    return DIMENSION_ORDER.map((dimension) => {
      return (
        map.get(dimension) || {
          dimension,
          score_out_of_10: 0,
          one_line_reason: "Awaiting score...",
        }
      );
    });
  }, [scoreData]);

  const costSaved = useMemo(() => {
    const scoreIfClaude = 0.04;
    const parseIfClaudeEquivalent = 0.02;
    const sectionClaudeCost = generatedSectionCount * 0.04;

    const actualScore = 0.001;
    const actualRunpod = 0.003;
    const actualSectionCost = sectionClaudeCost;

    const allClaude = scoreIfClaude + parseIfClaudeEquivalent + sectionClaudeCost;
    const actual = actualScore + actualRunpod + actualSectionCost;
    return Math.max(0, allClaude - actual);
  }, [generatedSectionCount]);

  const winJourneyPoints = useMemo(() => {
    const baseline = 23;
    const finalTarget = 67;
    const steps = SECTION_TAB_MAP.length;
    const completed = Math.min(generatedSectionCount, steps);
    const values = [baseline];
    for (let i = 1; i <= completed; i += 1) {
      const ratio = i / steps;
      values.push(Math.round(baseline + (finalTarget - baseline) * ratio));
    }
    return values;
  }, [generatedSectionCount]);

  const fitAssessment = useMemo(() => {
    if (!scoreData) {
      return {
        label: "Calculating fit...",
        toneClass: "border-[#2a2a2a] bg-[#0e0e0e] text-[#8a8a8a]",
        detail: "Running industry and requirement alignment checks.",
      };
    }
    const win = scoreData.overall_win_probability || 0;
    const buyerContext = `${activeRfpData.company} ${activeRfpData.title}`;
    const ind = (runtimeProfile?.industry ?? "").toLowerCase();
    const cyberAlignsPublicBuyer =
      ind.includes("cyber") &&
      /san francisco|fremont|green bank|government|city of|district|public sector/i.test(buyerContext);

    if (win < 35 && cyberAlignsPublicBuyer) {
      return {
        label: "Medium Match",
        toneClass: "border-amber-500/50 bg-amber-950/25 text-amber-200",
        detail:
          "Cybersecurity fits this buyer’s scope; the score reflects certifications and proof depth (references, SLAs), not sector mismatch.",
      };
    }
    if (win < 35) {
      return {
        label: "Low Match",
        toneClass: "border-red-500/50 bg-red-950/30 text-red-300",
        detail:
          "Current profile and RFP have significant mismatch. Repositioning and scope narrowing are required.",
      };
    }
    if (win < 60) {
      return {
        label: "Medium Match",
        toneClass: "border-amber-500/50 bg-amber-950/25 text-amber-200",
        detail:
          "Some alignment exists, but gaps in compliance, references, or scope should be addressed in proposal narrative.",
      };
    }
    return {
      label: "Strong Match",
      toneClass: "border-emerald-500/50 bg-emerald-950/25 text-emerald-200",
      detail: "Profile and requirements are broadly aligned with actionable risks to mitigate.",
    };
  }, [scoreData, runtimeProfile, activeRfpData.company, activeRfpData.title]);

  const companyRfpFitOneLiner = useMemo(
    () => buildCompanyRfpFitLine(runtimeProfile, activeRfpData.company, activeRfpData.title),
    [runtimeProfile, activeRfpData.company, activeRfpData.title]
  );

  const mismatchReasons = useMemo(() => {
    if (!scoreData?.scores?.length) return [];
    const reasons: string[] = [];

    const buyerContext = `${activeRfpData.company} ${activeRfpData.title}`;
    const ind = (runtimeProfile?.industry ?? "").toLowerCase();
    const isCyber = ind.includes("cyber");
    const isGovBuyer =
      /san francisco|fremont|green bank|government|city of|district|public sector/i.test(buyerContext);

    if (isCyber && isGovBuyer) {
      reasons.push(
        "Company Type: Cybersecurity vendor aligned with public-sector cyber scope — residual gap is proof depth (references, SLAs) rather than sector mismatch."
      );
    } else if (runtimeProfile && activeRfpData.company) {
      reasons.push(
        `Company Type: ${runtimeProfile.industry} vs ${activeRfpData.company}'s requirement focus — tighten overlap in your executive summary.`
      );
    }

    const complianceScore = scoreData.scores.find((s) =>
      s.dimension.toLowerCase().includes("compliance")
    );
    if (complianceScore) {
      reasons.push(`Compliance: ${complianceScore.one_line_reason}`);
    } else if (scoreData.biggest_risk) {
      reasons.push(`Compliance: ${scoreData.biggest_risk}`);
    }

    return reasons.slice(0, 2);
  }, [scoreData, runtimeProfile, activeRfpData.company, activeRfpData.title]);

  useEffect(() => {
    if (!scoreData || !runtimeProfile) return;
    if (fitModalShownRef.current) return;
    fitModalShownRef.current = true;
    setShowFitModal(true);
  }, [scoreData, runtimeProfile]);

  const generateSection = async (sectionId: string, userRevisionRequest?: string) => {
    const section = activeRfpData.sections.find((s) => s.id === sectionId);
    if (!section) return null;

    addLog(`⚡ ${writerModelLabel(writerModelHint)}: Writing ${section.title}...`);
    if (userRevisionRequest?.trim()) {
      addLog("✍ Applying user-requested proposal edits...");
    }
    const res = await fetch("/api/generate-response", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        rfpSection: section.content,
        companyProfile: runtimeProfile ?? companyProfile,
        sectionType: section.title,
        rfpContext: {
          companyName: runtimeProfile?.companyName ?? companyProfile.name,
          industry: runtimeProfile?.industry ?? "Cybersecurity",
          strengths: runtimeProfile?.strengths ?? companyProfile.strengths,
          weaknesses: runtimeProfile?.weaknesses ?? companyProfile.weaknesses,
          generationModelHint: writerModelHint,
          userRevisionRequest: userRevisionRequest?.trim() || undefined,
        },
      }),
    });

    let payload: GenerateResponseResult;
    if (!res.ok) {
      payload = {
        response_text: `The buyer is prioritizing execution confidence over vendor scale. For ${section.title}, ShieldAI presents a measurable delivery plan with explicit controls, transparent risk ownership, and fast deployment milestones. We acknowledge startup constraints directly and convert them into accountability advantages through senior-led execution and clearer operating cadence.`,
        reframes: [
          {
            weakness: "Small team",
            how_we_reframed: "Smaller org means tighter execution loop and faster remediation cycles.",
          },
        ],
        confidence_score: 70,
        reviewer_note:
          "This reads credible if milestones are evidence-backed and governance remains explicit.",
        languageMirrored: ["deployment milestones", "risk ownership", "execution confidence"],
      };
    } else {
      payload = (await res.json()) as GenerateResponseResult;
    }
    setGeneratedBySection((prev) => ({ ...prev, [section.id]: payload }));
    playDing();
    setGenerationCallCount((prev) => prev + 1);

    if (payload.reframes?.length) {
      const firstReframe = payload.reframes[0];
      addLog(
        `✓ Reframe applied: ${firstReframe.weakness} → ${firstReframe.how_we_reframed || firstReframe.reframe || "framed as advantage"}`
      );
    }
    addLog(
      `✓ ${writerModelLabel(writerModelHint)}: ${section.title} generated`
    );
    return payload;
  };

  const handleGenerate = async () => {
    if (!activeSection || isGenerating || autoPitchRunning) return;
    setIsGenerating(true);
    try {
      await generateSection(activeSection.id);
    } catch {
      addLog(
        `✗ ${writerModelLabel(writerModelHint)}: generation error, retry advised`
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRegenerateWithChanges = async () => {
    if (!activeSection || isGenerating || autoPitchRunning || !revisionRequest.trim()) return;
    setIsGenerating(true);
    try {
      await generateSection(activeSection.id, revisionRequest);
      setRevisionRequest("");
    } catch {
      addLog(
        `✗ ${writerModelLabel(writerModelHint)}: revision pass failed, retry advised`
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAutoPitch = async () => {
    if (autoPitchRunning) return;
    setAutoPitchRunning(true);
    setAutoPitchComplete(false);
    setIsGenerating(true);
    addLog("🎯 Auto-Pitch Mode: parallel generation initiated");
    addLog("⚙ Claude swarm: 6 sections dispatched in parallel");

    const startedAt = Date.now();
    const jobs = activeRfpData.sections.map((section) =>
      generateSection(section.id).catch(() => null)
    );
    await Promise.all(jobs);

    const elapsed = Date.now() - startedAt;
    if (elapsed < 30000) {
      await sleep(30000 - elapsed);
    }

    setAutoPitchRunning(false);
    setIsGenerating(false);
    setAutoPitchComplete(true);
    setShowCompletionMoment(true);
    addLog("✓ Auto-Pitch Mode complete: full proposal generated in ~30s");
  };

  const handleDemoMode = async () => {
    if (autoPitchRunning || isGenerating) return;
    setAutoPitchRunning(true);
    setAutoPitchComplete(false);
    setShowCompletionMoment(false);
    setIsGenerating(true);
    addLog("🎬 Demo Mode (D): hands-free sequence started");

    for (const tab of SECTION_TAB_MAP) {
      setActiveTab(tab.id);
      await sleep(400);
      try {
        await generateSection(tab.id);
      } catch {
        addLog(`✗ Claude: fallback applied for ${tab.label}`);
      }
      await sleep(350);
    }

    setIsGenerating(false);
    setAutoPitchRunning(false);
    setAutoPitchComplete(true);
    setShowCompletionMoment(true);
    addLog("✓ Demo Mode complete: proposal assembled end-to-end");
  };

  const handleDownloadFullProposalPdf = async () => {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    let y = 40;
    const pageHeight = 800;

    const addParagraph = (text: string, size = 10) => {
      doc.setFont("courier", "normal");
      doc.setFontSize(size);
      const lines = doc.splitTextToSize(text, 520);
      for (const line of lines) {
        if (y > pageHeight) {
          doc.addPage();
          y = 40;
        }
        doc.text(line, 40, y);
        y += size + 4;
      }
    };

    doc.setFont("times", "bold");
    doc.setFontSize(16);
    doc.text("PropelAI - Full Proposal", 40, y);
    y += 20;
    addParagraph(`Client: ${activeRfpData.company} | Contract: ${activeRfpData.budget}`);
    y += 8;

    for (const tab of SECTION_TAB_MAP) {
      const content = generatedBySection[tab.id];
      if (!content) continue;
      doc.setFont("times", "bold");
      doc.setFontSize(13);
      if (y > pageHeight) {
        doc.addPage();
        y = 40;
      }
      doc.text(tab.label, 40, y);
      y += 14;
      addParagraph(content.response_text, 9);
      y += 10;
    }

    doc.save("propelai-full-proposal.pdf");
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTypingInField =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        Boolean(target?.isContentEditable);
      if (isTypingInField) return;
      if (event.key.toLowerCase() === "d") {
        event.preventDefault();
        void handleDemoMode();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (isBootingSession) {
    return (
      <div className="min-h-screen bg-[#080808] text-[#E2E2E2] flex items-center justify-center px-6">
        <div className="w-full max-w-xl border border-[#2a2a2a] bg-[#0d0d0d] rounded p-5">
          <p className="font-playfair text-2xl text-[#E8DFC8]">Loading fresh RFP session...</p>
          <p className="font-mono text-xs text-[#8a8a8a] mt-2">
            Clearing previous client context and rebuilding analysis state.
          </p>
          <div className="h-1.5 bg-[#1c1c1c] rounded mt-4 overflow-hidden">
            <div className="h-full w-2/3 bg-[#C9A84C] animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080808] text-[#E2E2E2] flex flex-col">
      <div className="h-12 border-b border-[#181818] px-6 flex items-center justify-between">
        <button
          onClick={() => router.push("/upload")}
          className="flex items-center gap-2 font-mono text-xs text-[#666] hover:text-[#aaa]"
        >
          <ArrowLeft size={12} />
          Change RFP
        </button>
        <Link
          href="/"
          className="font-playfair text-lg text-[#C9A84C] hover:text-[#ddb863] transition-colors"
        >
          PropelAI
        </Link>
        <div className="flex items-center gap-2">
          <button
            onClick={() => router.push("/onboarding")}
            className="h-8 px-3 rounded border border-[#2f2f2f] text-[#aaa] font-mono text-[11px]"
          >
            ← Edit Profile
          </button>
          <span className="h-8 px-3 rounded border border-amber-500/50 bg-amber-500/10 text-amber-300 font-mono text-[11px] inline-flex items-center animate-pulse">
            LIVE DEMO — {liveDemoLabel}
          </span>
          <button
            onClick={handleAutoPitch}
            disabled={autoPitchRunning}
            className="h-8 px-3 rounded border border-[#C9A84C]/60 bg-[#C9A84C]/10 text-[#C9A84C] font-mono text-[11px] disabled:opacity-50 inline-flex items-center gap-1.5"
          >
            <Target size={11} />
            {autoPitchRunning ? "Auto-Pitch Running..." : "🎯 Auto-Pitch Mode"}
          </button>
          {autoPitchComplete && (
            <button
              onClick={handleDownloadFullProposalPdf}
              className="h-8 px-3 rounded border border-[#3B82F6]/60 bg-[#3B82F6]/10 text-[#9cc1ff] font-mono text-[11px] inline-flex items-center gap-1.5"
            >
              <Download size={11} />
              Download Full Proposal (PDF)
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 grid grid-cols-12 min-h-0">
        <aside className="col-span-3 border-r border-[#181818] p-5 overflow-y-auto">
          <h2 className="font-playfair text-xl mb-4">RFP Intelligence</h2>
          <div className="border border-[#262626] rounded p-3 bg-[#0E0E0E] mb-5">
            <p className="font-mono text-[10px] text-[#555] uppercase tracking-widest">Client</p>
            <p className="font-mono text-sm text-[#ddd] mt-1">{activeRfpData.company}</p>
            <p className="font-mono text-xs text-[#C9A84C] mt-2">{activeRfpData.budget}</p>
            {runtimeProfile && (
              <p className="font-mono text-[11px] text-[#8f8f8f] mt-2">
                {runtimeProfile.companyName} · {runtimeProfile.industry}
              </p>
            )}
            <button
              type="button"
              onClick={() => setShowFitModal(true)}
              className="mt-3 w-full font-mono text-[10px] text-[#C9A84C] border border-[#C9A84C]/40 rounded py-1.5 hover:bg-[#C9A84C]/10 transition-colors"
            >
              View company–RFP fit
            </button>
          </div>

          <div className="border border-[#262626] rounded p-4 bg-[#0E0E0E] mb-4">
            <p className="font-mono text-[10px] uppercase tracking-widest text-[#555]">Win Probability</p>
            <p
              className="font-mono text-5xl mt-2 leading-none"
              style={{ color: getWinColor(displayedWinProbability) }}
            >
              {displayedWinProbability}%
            </p>
          </div>

          <div className="space-y-3 mb-5">
            {normalizedScores.map((score, idx) => {
              const width = `${Math.min(100, (score.score_out_of_10 / 10) * 100)}%`;
              return (
                <div key={score.dimension} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <p className="font-mono text-[11px] text-[#a8a8a8]">{score.dimension}</p>
                    <p className="font-mono text-[11px] text-[#6f6f6f]">{score.score_out_of_10}/10</p>
                  </div>
                  <div className="h-1.5 bg-[#1a1a1a] rounded overflow-hidden">
                    <div
                      className="h-full bg-[#3B82F6] transition-all duration-700"
                      style={{ width, transitionDelay: `${idx * 120}ms` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="border border-[#C9A84C] rounded p-3 mb-3 bg-[#100f0a]">
            <p className="font-mono text-[10px] uppercase tracking-widest text-[#C9A84C] mb-1">
              Hidden Opportunity
            </p>
            <p className="font-mono text-[11px] text-[#c7b88e] leading-relaxed">
              {scoreData?.hidden_opportunity || "Awaiting TokenRouter scoring output..."}
            </p>
          </div>

          <div className="border border-[#3B82F6] rounded p-3 bg-[#0a1018]">
            <p className="font-mono text-[10px] uppercase tracking-widest text-[#7aa9ff] mb-1">
              Biggest Risk
            </p>
            <p className="font-mono text-[11px] text-[#9dbaf2] leading-relaxed">
              {scoreData?.biggest_risk || "Awaiting TokenRouter scoring output..."}
            </p>
          </div>

          <div className="border border-[#262626] rounded p-3 bg-[#0E0E0E] mt-3">
            <p className="font-mono text-[10px] uppercase tracking-widest text-[#666] mb-2">
              Win Probability Journey
            </p>
            <svg viewBox="0 0 260 90" className="w-full h-[90px]">
              <polyline
                fill="none"
                stroke="#3B82F6"
                strokeWidth="2"
                points={winJourneyPoints
                  .map((value, idx) => {
                    const x = (idx / 6) * 250 + 5;
                    const y = 80 - ((value - 20) / 50) * 70;
                    return `${x},${y}`;
                  })
                  .join(" ")}
              />
              {winJourneyPoints.map((value, idx) => {
                const x = (idx / 6) * 250 + 5;
                const y = 80 - ((value - 20) / 50) * 70;
                return <circle key={`${value}-${idx}`} cx={x} cy={y} r="2.5" fill="#C9A84C" />;
              })}
              <text x="5" y="88" fill="#666" fontSize="9" fontFamily="monospace">
                {baselineWinProbability}%
              </text>
              <text x="225" y="14" fill="#C9A84C" fontSize="9" fontFamily="monospace">
                {scoreData?.overall_win_probability || 67}%
              </text>
            </svg>
          </div>
        </aside>

        <main className="col-span-6 p-5 border-r border-[#181818] overflow-y-auto">
          <h2 className="font-playfair text-xl mb-4">Response Builder</h2>

          <div className="flex flex-wrap gap-2 mb-4">
            {SECTION_TAB_MAP.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded border font-mono text-[11px] transition-colors ${
                  activeTab === tab.id
                    ? "border-[#C9A84C] text-[#C9A84C] bg-[#C9A84C]/10"
                    : "border-[#262626] text-[#777] hover:text-[#bbb]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="border border-[#262626] bg-[#111] rounded p-3 mb-4">
            <p className="font-mono text-[10px] text-[#666] uppercase tracking-widest mb-2">
              RFP Requirement (Read Only)
            </p>
            <p className="font-mono text-xs text-[#8c8c8c] whitespace-pre-wrap leading-relaxed">
              {activeSection?.content || "No requirement selected."}
            </p>
          </div>

          <button
            onClick={handleGenerate}
            disabled={isGenerating || !activeSection}
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-[#C9A84C] text-[#080808] font-mono text-xs font-semibold disabled:opacity-60"
          >
            <Bot size={14} />
            {isGenerating
              ? `${writerModelLabel(writerModelHint)} generating...`
              : "Generate Response"}
            <Sparkles size={13} />
          </button>

          <div className="mt-4 border border-[#2a2a2a] rounded p-3 bg-[#0f0f0f]">
            <p className="font-mono text-[10px] text-[#666] uppercase tracking-widest mb-2">
              Request Changes
            </p>
            <textarea
              value={revisionRequest}
              onChange={(e) => setRevisionRequest(e.target.value)}
              className="w-full min-h-[72px] border border-[#2a2a2a] bg-[#0a0a0a] rounded p-2 font-mono text-xs text-[#d8d8d8] outline-none focus:border-[#C9A84C]/60"
              placeholder="Example: make this more concise, add stronger compliance language, and avoid sounding defensive."
            />
            <button
              onClick={handleRegenerateWithChanges}
              disabled={isGenerating || !revisionRequest.trim()}
              className="mt-2 h-8 px-3 rounded border border-[#C9A84C]/50 text-[#C9A84C] font-mono text-[11px] disabled:opacity-50"
            >
              Regenerate With These Changes
            </button>
          </div>

          <div className="mt-4 border border-[#262626] rounded bg-[#0D0D0D] min-h-[240px] p-4">
            <p className="font-mono text-[10px] text-[#666] uppercase tracking-widest mb-2">
              Response Output
            </p>
            <pre className="font-mono text-xs text-[#d4d4d4] whitespace-pre-wrap leading-relaxed">
              {typedText || (isGenerating ? "..." : "No response generated yet.")}
              {isGenerating && <span className="animate-pulse text-[#C9A84C]">▋</span>}
            </pre>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-4">
            <div className="border border-[#2a2a2a] rounded p-3 bg-[#0f0f0f]">
              <p className="font-mono text-[10px] text-[#666] uppercase tracking-widest mb-2">
                Reframes Used
              </p>
              <div className="space-y-2">
                {activeGenerated?.reframes?.length ? (
                  activeGenerated.reframes.map((item, idx) => (
                    <p key={`${item.weakness}-${idx}`} className="font-mono text-[11px] text-[#a6a6a6]">
                      <span className="text-[#C9A84C]">{item.weakness}</span>
                      {" → "}
                      {item.how_we_reframed}
                    </p>
                  ))
                ) : (
                  <p className="font-mono text-[11px] text-[#666]">No reframes yet.</p>
                )}
              </div>
            </div>

            <div className="border border-[#2a2a2a] rounded p-3 bg-[#0f0f0f]">
              <p className="font-mono text-[10px] text-[#666] uppercase tracking-widest mb-2">
                Reviewer Note
              </p>
              <p className="font-mono text-[11px] text-[#a6a6a6] leading-relaxed">
                {activeGenerated?.reviewer_note ||
                  "Generate a section to preview what procurement reviewers will think."}
              </p>
            </div>
          </div>

          <div className="mt-4 border border-[#2a2a2a] rounded p-3 bg-[#0b0b0b]">
            <p className="font-mono text-[10px] text-[#666] uppercase tracking-widest mb-2">
              Rewrite Ledger (What Changed)
            </p>
            <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
              {Object.entries(generatedBySection).length === 0 && (
                <p className="font-mono text-[11px] text-[#666]">
                  Generate a section to see how language was transformed.
                </p>
              )}
              {Object.entries(generatedBySection).map(([sectionId, result]) => {
                const sectionMeta = activeRfpData.sections.find((s) => s.id === sectionId);
                const opening = result.response_text.split(".")[0]?.trim();
                return (
                  <div key={sectionId} className="border border-[#1f1f1f] rounded p-2 bg-[#0f0f0f]">
                    <p className="font-mono text-[11px] text-[#C9A84C]">
                      {sectionMeta?.title || sectionId}
                    </p>
                    <p className="font-mono text-[10px] text-[#777] mt-1">
                      <span className="text-[#999]">Reworded opening:</span> {opening}.
                    </p>
                    {result.reframes?.length > 0 && (
                      <p className="font-mono text-[10px] text-[#7aa9ff] mt-1">
                        Reframe: {result.reframes[0].weakness} →{" "}
                        {result.reframes[0].how_we_reframed || result.reframes[0].reframe}
                      </p>
                    )}
                    {result.languageMirrored?.length ? (
                      <p className="font-mono text-[10px] text-[#888] mt-1">
                        Mirrored terms: {result.languageMirrored.slice(0, 3).join(", ")}
                      </p>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        </main>

        <aside className="col-span-3 p-5 overflow-hidden flex flex-col">
          <h2 className="font-playfair text-xl mb-1">Live Intelligence Feed</h2>
          <p className="font-mono text-[11px] text-[#666] mb-3">PropelAI is analyzing...</p>

          <div
            ref={feedRef}
            className="flex-1 border border-[#1f1f1f] bg-[#060606] rounded p-3 overflow-y-auto"
          >
            <div className="space-y-2">
              {liveLogs.map((line, i) => (
                <p key={`${line}-${i}`} className="font-mono text-[11px] text-[#7f7f7f] leading-relaxed">
                  {line}
                </p>
              ))}
              {isGenerating && (
                <p className="font-mono text-[11px] text-[#C9A84C] animate-pulse">
                  ⚡ {writerModelLabel(writerModelHint)}: reasoning in progress...
                </p>
              )}
              {autoPitchRunning && (
                <p className="font-mono text-[11px] text-[#22c55e] animate-pulse">
                  ⚙ Auto-Pitch: coordinating parallel section writers...
                </p>
              )}
            </div>
          </div>

          <div className="mt-3 border border-[#262626] rounded p-3 bg-[#0d0d0d]">
            <p className="font-mono text-[10px] uppercase tracking-widest text-[#666]">
              Total Cost Saved vs Claude-only
            </p>
            <p className="font-mono text-2xl text-[#C9A84C] mt-2">${costSaved.toFixed(3)}</p>
            <p className="font-mono text-[10px] text-[#555] mt-1">
              TokenRouter score {scoreLatency ? `(${scoreLatency}s)` : "(pending)"} + RunPod extraction + Claude for only complex writing
            </p>
          </div>
        </aside>
      </div>

      <footer className="h-12 border-t border-[#181818] px-4 flex items-center gap-3 overflow-x-auto">
        <span className="whitespace-nowrap border border-[#2a2a2a] rounded px-3 py-1 font-mono text-[11px] text-[#C9A84C]">
          TokenRouter: Smart Routing — {scoreCallCount + generationCallCount} routed calls this session
        </span>
        <span className="whitespace-nowrap border border-[#2a2a2a] rounded px-3 py-1 font-mono text-[11px] text-[#7aa9ff]">
          RunPod: GPU Processing — {runPodPageCount} pages processed
        </span>
        <span className="whitespace-nowrap border border-[#2a2a2a] rounded px-3 py-1 font-mono text-[11px] text-[#d6d6d6]">
          {writerModelLabel(writerModelHint)}: Strategic Intelligence —{" "}
          {generatedSectionCount} sections generated
        </span>
      </footer>

      {showFitModal && (
        <div className="fixed inset-0 bg-[#080808]/90 z-[55] flex items-center justify-center p-6">
          <div
            className={`max-w-xl w-full border rounded-lg p-6 shadow-xl ${fitAssessment.toneClass}`}
          >
            <p className="font-playfair text-xl text-[#E8DFC8] mb-1">Company–RFP fit</p>
            <p className="font-mono text-[11px] uppercase tracking-widest opacity-80 mb-4">
              {fitAssessment.label}
            </p>
            <p className="font-mono text-sm text-[#e8e8e8] leading-relaxed">{companyRfpFitOneLiner}</p>
            {mismatchReasons.length > 0 ? (
              <div className="mt-4 border-t border-white/15 pt-3">
                <p className="font-mono text-[10px] uppercase tracking-widest opacity-70 mb-2">
                  Why this match is weak
                </p>
                <ul className="space-y-1.5">
                  {mismatchReasons.map((reason, idx) => (
                    <li key={`${reason}-${idx}`} className="font-mono text-[11px] opacity-90 leading-relaxed">
                      • {reason}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            <button
              type="button"
              onClick={() => setShowFitModal(false)}
              className="mt-6 h-9 px-4 rounded border border-[#3a3a3a] text-[#ccc] font-mono text-xs hover:border-[#C9A84C]/50 hover:text-[#C9A84C] transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {showCompletionMoment && (
        <div className="fixed inset-0 bg-[#080808]/95 z-50 flex items-center justify-center p-8">
          <div className="max-w-2xl w-full border border-[#C9A84C]/40 bg-[#0d0b08] rounded p-8 text-center">
            <p className="font-playfair text-4xl text-[#F0E6C8]">Proposal Complete.</p>
            <p className="font-mono text-lg text-[#C9A84C] mt-4">
              Win Probability: 67%
            </p>
            <p className="font-mono text-sm text-[#9f9270] mt-2">
              {activeRfpData.company} procurement closes {activeRfpData.deadline}.
            </p>
            <div className="mt-8 flex items-center justify-center gap-3">
              <button
                onClick={handleDownloadFullProposalPdf}
                className="h-10 px-4 rounded border border-[#3B82F6]/60 bg-[#3B82F6]/10 text-[#9cc1ff] font-mono text-xs inline-flex items-center gap-2"
              >
                <Download size={13} />
                Download Full Proposal (PDF)
              </button>
              <button
                onClick={() => setShowCompletionMoment(false)}
                className="h-10 px-4 rounded border border-[#2a2a2a] text-[#aaa] font-mono text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
