"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useDropzone } from "react-dropzone";
import { mockRFPText, mockRFP, govtMockRFPText } from "@/lib/mockRFP";
import { companyProfile } from "@/lib/companyProfile";
import { rfpOptions, toRfpText } from "@/lib/rfpData";
import { Upload, FileText, Loader2, ArrowRight } from "lucide-react";

type DemoStep = {
  id: number;
  title: string;
  detail: string;
  progress: number;
};

const BASE_DEMO_STEPS: DemoStep[] = [
  {
    id: 1,
    title: "RunPod processing 47 pages...",
    detail: "Parallel extraction and section indexing",
    progress: 0,
  },
  {
    id: 2,
    title: "TokenRouter scoring RFP complexity...",
    detail: "Routing low-complexity tasks to fast model",
    progress: 0,
  },
  {
    id: 3,
    title: "Claude analyzing win strategy...",
    detail: "Building section-level strategic narrative",
    progress: 0,
  },
];

/** Real PDF demos tuned for ShieldAI (cyber) — same sources as /upload. */
const SHIELD_CYBER_PDF_DEMOS = [
  {
    id: "shield-pdf-dc",
    shortLabel: "DC Green Bank",
    issuedBy: "DC Green Bank",
    value: "$500K",
    url: "https://dcgreenbank.com/wp-content/uploads/2024/05/May-2024-IT-and-CyberSecuritiy-RFP.pdf",
  },
  {
    id: "shield-pdf-fremont",
    shortLabel: "Fremont Pentest",
    issuedBy: "City of Fremont",
    value: "$250K",
    url: "https://media.governmentnavigator.com/media/bid/1715620543_RFP_24-033_Cybersecurity_Penetration_Testing.pdf",
  },
  {
    id: "shield-pdf-sf",
    shortLabel: "San Francisco",
    issuedBy: "San Francisco",
    value: "$2M+",
    url: "https://media.governmentnavigator.com/media/bid/1746467502_5_5_2025-2025-D-056.pdf",
  },
] as const;

/** Fast/light generation → GPT-4o mini via TokenRouter (`TOKENROUTER_LIGHT_GEN_MODEL`, same as “ChatGPT route”). */
const SHIELD_FAST_PDF_DEMO = {
  id: "shield-fast-austin",
  shortLabel: "Austin Cyber Fast",
  issuedBy: "City of Austin (fast demo)",
  value: "$120K",
  url: "https://media.governmentnavigator.com/media/bid/1715620543_RFP_24-033_Cybersecurity_Penetration_Testing.pdf",
  generationModelHint: "chatgpt" as const,
};

const FLOATING_TEXT = [
  "SECTION 4.2 LIABILITY",
  "99.95% UPTIME SLA",
  "RISK REGISTER",
  "SOC2 TYPE II",
  "NDA APPENDIX C",
  "WIN PROBABILITY",
  "LEGAL REVIEW",
  "PROCUREMENT",
  "DATA RESIDENCY",
  "MTTD < 15 MIN",
  "CLAUSE 11.8",
  "TCO ANALYSIS",
];

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default function HomePage() {
  const router = useRouter();
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [demoPdfError, setDemoPdfError] = useState("");
  const [demoLoading, setDemoLoading] = useState(false);
  const [demoSteps, setDemoSteps] = useState<DemoStep[]>(BASE_DEMO_STEPS);
  const [selectedDemo, setSelectedDemo] = useState<string>("goldman-2026");

  const floatingElements = useMemo(
    () =>
      FLOATING_TEXT.map((text, idx) => ({
        text,
        style: {
          left: `${(idx * 8 + 5) % 92}%`,
          top: `${(idx * 13 + 7) % 84}%`,
          animationDelay: `${(idx % 7) * 0.6}s`,
          animationDuration: `${10 + (idx % 5) * 2}s`,
        },
      })),
    []
  );

  const setStepProgress = (id: number, progress: number) => {
    setDemoSteps((prev) =>
      prev.map((step) => (step.id === id ? { ...step, progress } : step))
    );
  };

  // Must use localStorage — /analyze, /upload, and onboarding all read from here.
  // (sessionStorage was ignored, so a prior SF/upload RFP in localStorage always won.)
  const seedSession = (text: string, meta: Record<string, unknown>, fileName: string) => {
    localStorage.setItem("rfpText", text);
    localStorage.setItem("rfpFileName", fileName);
    localStorage.setItem("rfpMeta", JSON.stringify(meta));
    localStorage.setItem("companyProfile", JSON.stringify(companyProfile));
  };

  const startDemoSequence = async () => {
    if (demoLoading) return;
    setDemoPdfError("");
    setDemoLoading(true);
    setDemoSteps(BASE_DEMO_STEPS.map((step) => ({ ...step, progress: 0 })));

    for (let progress = 0; progress <= 100; progress += 10) {
      setStepProgress(1, progress);
      await sleep(60);
    }
    for (let progress = 0; progress <= 100; progress += 10) {
      setStepProgress(2, progress);
      await sleep(60);
    }
    for (let progress = 0; progress <= 100; progress += 10) {
      setStepProgress(3, progress);
      await sleep(60);
    }

    const cyberPdf = SHIELD_CYBER_PDF_DEMOS.find((d) => d.id === selectedDemo);
    if (cyberPdf) {
      try {
        const res = await fetch("/api/parse-rfp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pdfUrl: cyberPdf.url, parseMode: "fast" }),
        });
        const parsed = await res.json();
        if (!res.ok) throw new Error(parsed.error || "Could not load PDF");
        const fullText = parsed.fullText || parsed.text || "";
        seedSession(fullText, {
          title: `${cyberPdf.shortLabel} — Gov Cyber PDF`,
          issuedBy: cyberPdf.issuedBy,
          contractValue: cyberPdf.value,
          pages: parsed.pageCount || parsed.pages,
          generationModelHint: "claude",
        }, `${cyberPdf.id}.pdf`);
        localStorage.removeItem("demoType");
        router.push("/analyze");
      } catch (e) {
        setDemoPdfError(e instanceof Error ? e.message : "PDF demo failed");
      } finally {
        setDemoLoading(false);
      }
      return;
    }

    if (selectedDemo === SHIELD_FAST_PDF_DEMO.id) {
      try {
        const res = await fetch("/api/parse-rfp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pdfUrl: SHIELD_FAST_PDF_DEMO.url, parseMode: "fast" }),
        });
        const parsed = await res.json();
        if (!res.ok) throw new Error(parsed.error || "Could not load PDF");
        const fullText = parsed.fullText || parsed.text || "";
        seedSession(fullText, {
          title: "Austin — Light cyber assessment (fast · ChatGPT mini)",
          issuedBy: SHIELD_FAST_PDF_DEMO.issuedBy,
          contractValue: SHIELD_FAST_PDF_DEMO.value,
          pages: parsed.pageCount || parsed.pages,
          generationModelHint: SHIELD_FAST_PDF_DEMO.generationModelHint,
        }, `${SHIELD_FAST_PDF_DEMO.id}.pdf`);
        localStorage.removeItem("demoType");
        router.push("/analyze");
      } catch (e) {
        setDemoPdfError(e instanceof Error ? e.message : "PDF demo failed");
      } finally {
        setDemoLoading(false);
      }
      return;
    }

    const selected = rfpOptions.find((option) => option.id === selectedDemo);
    if (selected) {
      seedSession(
        toRfpText(selected),
        {
          title: selected.title,
          issuedBy: selected.company,
          contractValue: selected.contract_value,
          rfpNumber: selected.id.toUpperCase(),
          deadline: selected.deadline,
          tag: selected.tag,
        },
        `${selected.id}.pdf`
      );
    } else {
      // Fallback safety
      seedSession(
        mockRFPText || govtMockRFPText,
        {
          title: mockRFP.title,
          issuedBy: mockRFP.issuer,
          contractValue: mockRFP.contractValue,
          rfpNumber: mockRFP.rfpNumber,
          deadline: mockRFP.dueDate,
        },
        "fallback-demo-rfp.pdf"
      );
    }
    localStorage.setItem("demoType", selectedDemo);

    router.push("/analyze");
    setDemoLoading(false);
  };

  const onDrop = async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file || uploading) return;

    setUploadError("");
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);

      const res = await fetch("/api/parse-rfp", {
        method: "POST",
        body: form,
      });
      const parsed = await res.json();
      if (!res.ok) {
        throw new Error(parsed.error || "Unable to parse PDF");
      }

      seedSession(
        parsed.fullText || parsed.text || "",
        {
          title: file.name,
          issuedBy: "Uploaded Document",
          contractValue: "TBD",
        },
        file.name
      );
      localStorage.removeItem("demoType");
      router.push("/analyze");
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"] },
    maxFiles: 1,
    disabled: uploading || demoLoading,
  });

  return (
    <div className="relative min-h-screen bg-[#080808] text-[#E2E2E2] overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        {floatingElements.map((item, idx) => (
          <span
            key={`${item.text}-${idx}`}
            className="absolute text-[10px] font-mono text-[#C9A84C] opacity-[0.06] animate-pulse"
            style={item.style}
          >
            {item.text}
          </span>
        ))}
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-8 py-14">
        <div className="mb-12">
          <Link
            href="/"
            className="font-playfair text-[#C9A84C] text-xl hover:text-[#ddb863] transition-colors"
          >
            PropelAI
          </Link>
        </div>

        <section className="max-w-4xl">
          <h1 className="font-playfair text-5xl leading-tight text-[#EFE7D0]">
            Stop Losing Fortune 100 Deals to Better Writers
          </h1>
          <p className="mt-4 font-mono text-sm text-[#8A8A8A] max-w-3xl leading-relaxed">
            PropelAI reads their RFP. Finds what they actually want. Writes the
            response that wins.
          </p>
        </section>

        <section className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div
            {...getRootProps()}
            className={`border rounded p-7 cursor-pointer transition-colors ${
              isDragActive
                ? "border-[#C9A84C] bg-[#C9A84C]/10"
                : "border-[#242424] bg-[#0D0D0D] hover:border-[#3a3a3a]"
            }`}
          >
            <input {...getInputProps()} />
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-playfair text-2xl text-[#EAEAEA]">Upload RFP (PDF)</p>
                <p className="font-mono text-xs text-[#666] mt-2">
                  Drag and drop a procurement document for instant analysis.
                </p>
              </div>
              <Upload size={18} className="text-[#C9A84C]" />
            </div>
            <div className="mt-8 border border-dashed border-[#2f2f2f] rounded p-6 text-center">
              {uploading ? (
                <p className="font-mono text-xs text-[#C9A84C] inline-flex items-center gap-2">
                  <Loader2 size={13} className="animate-spin" />
                  Parsing PDF with RunPod pipeline...
                </p>
              ) : (
                <p className="font-mono text-xs text-[#777]">
                  {isDragActive ? "Drop PDF to begin" : "Drop file or click to browse"}
                </p>
              )}
            </div>
            {uploadError && (
              <p className="font-mono text-xs text-red-400 mt-3">{uploadError}</p>
            )}
          </div>

          <div className="border border-[#3b3220] bg-[#0D0B08] rounded p-7">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-playfair text-2xl text-[#EAEAEA]">Try Demo</p>
                <p className="font-mono text-xs text-[#8a7f62] mt-2">
                  Load the full cinematic walkthrough for judges.
                </p>
              </div>
              <FileText size={18} className="text-[#C9A84C]" />
            </div>

            {!demoLoading && (
              <div className="mt-5 space-y-4">
                <div>
                  <p className="font-mono text-[10px] text-[#666] uppercase tracking-widest mb-2">
                    Enterprise storyline
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {rfpOptions.map((option) => (
                      <button
                        key={option.id}
                        onClick={() => setSelectedDemo(option.id)}
                        className={`h-10 rounded border font-mono text-[11px] ${
                          selectedDemo === option.id
                            ? "border-[#C9A84C] text-[#C9A84C] bg-[#C9A84C]/10"
                            : "border-[#3a3321] text-[#8a7f62]"
                        }`}
                      >
                        {option.company.split(" ").slice(0, 2).join(" ")} ({option.contract_value})
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="font-mono text-[10px] text-[#666] uppercase tracking-widest mb-2">
                    ShieldAI • Real gov cyber PDFs → Claude
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {SHIELD_CYBER_PDF_DEMOS.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setSelectedDemo(d.id)}
                        className={`h-10 rounded border font-mono text-[11px] px-1 ${
                          selectedDemo === d.id
                            ? "border-[#C9A84C] text-[#C9A84C] bg-[#C9A84C]/10"
                            : "border-[#3a3321] text-[#8a7f62]"
                        }`}
                      >
                        {d.shortLabel} ({d.value})
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="font-mono text-[10px] text-[#666] uppercase tracking-widest mb-2">
                    ShieldAI • Fast route → ChatGPT mini
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedDemo(SHIELD_FAST_PDF_DEMO.id)}
                    className={`w-full h-10 rounded border font-mono text-[11px] ${
                      selectedDemo === SHIELD_FAST_PDF_DEMO.id
                        ? "border-[#3B82F6] text-[#9cc1ff] bg-[#3B82F6]/10"
                        : "border-[#3a3321] text-[#8a7f62]"
                    }`}
                  >
                    {SHIELD_FAST_PDF_DEMO.shortLabel} ({SHIELD_FAST_PDF_DEMO.value})
                  </button>
                </div>
              </div>
            )}

            {demoPdfError ? (
              <p className="font-mono text-xs text-red-400 mt-4">{demoPdfError}</p>
            ) : null}

            {!demoLoading ? (
              <button
                onClick={() => void startDemoSequence()}
                className="mt-8 w-full h-11 rounded bg-[#C9A84C] text-[#080808] font-mono text-xs font-semibold inline-flex items-center justify-center gap-2"
              >
                Try Demo
                <ArrowRight size={13} />
              </button>
            ) : (
              <div className="mt-6 space-y-4">
                {demoSteps.map((step) => (
                  <div key={step.id}>
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-mono text-[11px] text-[#b7a67b]">{step.title}</p>
                      <span className="font-mono text-[10px] text-[#6f6243]">{step.progress}%</span>
                    </div>
                    <div className="h-1.5 rounded bg-[#2a2417] overflow-hidden">
                      <div
                        className="h-full bg-[#C9A84C] transition-all duration-100"
                        style={{ width: `${step.progress}%` }}
                      />
                    </div>
                    <p className="font-mono text-[10px] text-[#6f6243] mt-1">{step.detail}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="mt-12">
          <p className="font-mono text-xs text-[#6f6f6f] mb-3">
            Trusted infrastructure: TokenRouter + RunPod + Claude
          </p>
          <div className="flex flex-wrap gap-3">
            <span className="border border-[#C9A84C]/40 rounded px-3 py-1 font-mono text-[11px] text-[#C9A84C]">
              TokenRouter
            </span>
            <span className="border border-[#C9A84C]/40 rounded px-3 py-1 font-mono text-[11px] text-[#C9A84C]">
              RunPod
            </span>
            <span className="border border-[#C9A84C]/40 rounded px-3 py-1 font-mono text-[11px] text-[#C9A84C]">
              Claude
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}
