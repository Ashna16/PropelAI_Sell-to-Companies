"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useDropzone } from "react-dropzone";
import { FileText, Loader2, Upload } from "lucide-react";

type DemoGenHint = "chatgpt" | "claude";

type DemoCard = {
  title: string;
  url: string;
  tag: string;
  value: string;
  badge?: string;
  description?: string;
  generationModelHint?: DemoGenHint;
};

const DEMO_CARDS: DemoCard[] = [
  {
    title: "DC Green Bank — IT & Cybersecurity",
    url: "https://dcgreenbank.com/wp-content/uploads/2024/05/May-2024-IT-and-CyberSecuritiy-RFP.pdf",
    tag: "GOVERNMENT",
    value: "$500K",
  },
  {
    title: "City of Fremont — Cybersecurity Testing",
    url: "https://media.governmentnavigator.com/media/bid/1715620543_RFP_24-033_Cybersecurity_Penetration_Testing.pdf",
    tag: "GOVERNMENT",
    value: "$250K",
  },
  {
    title: "San Francisco — Cybersecurity Services",
    url: "https://media.governmentnavigator.com/media/bid/1746467502_5_5_2025-2025-D-056.pdf",
    tag: "GOVERNMENT",
    value: "$2M+",
  },
  {
    title: "Austin — Light Cyber Assessment (Fast · ChatGPT mini)",
    url: "https://media.governmentnavigator.com/media/bid/1715620543_RFP_24-033_Cybersecurity_Penetration_Testing.pdf",
    tag: "GOVERNMENT | FAST",
    value: "$120K",
    badge: "CHATGPT MINI ROUTE",
    description:
      "Same compact cyber PDF as Fremont — framed for ShieldAI. TokenRouter sends generation to ChatGPT mini (GPT-4o mini) for a fast, low-cost pass.",
    generationModelHint: "chatgpt",
  },
  {
    title: "North Central Texas — AI Solutions for Government Services",
    url: "https://txshare.org/getattachment/ad7414ef-a4a5-4c8b-997d-e12df8aa59fc/11-CogAbility-s-Proposal-to-NCTCOG-January-24-2025-FINAL.pdf",
    tag: "GOVERNMENT — TEXAS",
    value: "$1.2M",
    badge: "REAL RFP — Perfect for Reboot",
    description:
      "Regional government seeking AI chatbot and citizen engagement platform across multiple departments — courts, libraries, permits, citizen services.",
  },
  {
    title: "Columbia Association — Communications Platform",
    url: "https://columbiaassociation.org/wp-content/uploads/25-24-Unified-Communications-Solution.pdf",
    tag: "NONPROFIT",
    value: "$500K",
    description:
      "Nonprofit seeking VoIP, messaging, video conferencing, and Azure SSO integration.",
  },
];

export default function UploadPage() {
  const router = useRouter();
  const [processing, setProcessing] = useState(false);
  const [status, setStatus] = useState("");
  const [pasteText, setPasteText] = useState("");
  const [resultMeta, setResultMeta] = useState<{
    pages: number;
    words: number;
    parsedPages?: number;
    fastModeApplied?: boolean;
  } | null>(null);
  const [error, setError] = useState("");

  const wordCount = useMemo(
    () => pasteText.trim().split(/\s+/).filter(Boolean).length,
    [pasteText]
  );

  const processRfpPayload = async (
    payload: FormData | Record<string, unknown>,
    metaTitle: string,
    options?: { generationModelHint?: "chatgpt" | "claude" }
  ) => {
    setError("");
    setResultMeta(null);
    setProcessing(true);
    setStatus("RunPod processing your RFP...");
    // Prevent stale analyzer state while a new RFP is being ingested.
    localStorage.removeItem("rfpText");
    localStorage.removeItem("rfpMeta");
    localStorage.removeItem("demoType");
    try {
      const isForm = payload instanceof FormData;
      const res = await fetch("/api/parse-rfp", {
        method: "POST",
        body: isForm ? payload : JSON.stringify(payload),
        headers: isForm ? undefined : { "Content-Type": "application/json" },
      });
      const parsed = await res.json();
      if (!res.ok) throw new Error(parsed.error || "RFP parse failed");

      const fullText = parsed.fullText || parsed.text || "";
      const pages = parsed.pageCount || parsed.pages || 1;
      const words = fullText.trim().split(/\s+/).filter(Boolean).length;
      localStorage.setItem("rfpText", fullText);
      localStorage.setItem(
        "rfpMeta",
        JSON.stringify({
          title: metaTitle,
          issuedBy: metaTitle.split("—")[0]?.trim() || "Uploaded RFP",
          contractValue: "TBD",
          pages,
          generationModelHint: options?.generationModelHint || "claude",
        })
      );
      setResultMeta({
        pages,
        words,
        parsedPages: parsed.parsedPages,
        fastModeApplied: parsed.fastModeApplied,
      });
      setStatus("RunPod complete. Redirecting to analyze...");
      setTimeout(() => router.push("/analyze"), 600);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to process RFP");
      setStatus("");
    } finally {
      setProcessing(false);
    }
  };

  const onDrop = async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file || processing) return;
    if (file.type !== "application/pdf") {
      setError("Only .pdf files are supported.");
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      setError("PDF must be 50MB or smaller.");
      return;
    }
    const form = new FormData();
    form.append("file", file);
    form.append("parseMode", "fast");
    await processRfpPayload(form, file.name);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"] },
    maxFiles: 1,
    disabled: processing,
  });

  const handlePasteSubmit = async () => {
    if (!pasteText.trim()) {
      setError("Paste RFP text first.");
      return;
    }
    await processRfpPayload({ rawText: pasteText }, "Pasted RFP Text");
  };

  const handleDemoCard = async (card: DemoCard) => {
    await processRfpPayload({ pdfUrl: card.url }, card.title, {
      generationModelHint: card.generationModelHint || "claude",
    });
  };

  return (
    <div className="min-h-screen bg-[#080808] text-[#E2E2E2] px-6 py-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <Link
              href="/"
              className="font-playfair text-lg text-[#C9A84C] hover:text-[#ddb863] transition-colors block mb-1"
            >
              PropelAI
            </Link>
            <h1 className="font-playfair text-4xl text-[#E8DFC8]">RFP Intake</h1>
          </div>
          <button
            onClick={() => router.push("/onboarding")}
            className="font-mono text-xs text-[#aaa] border border-[#2a2a2a] rounded px-3 py-2"
          >
            ← Edit Profile
          </button>
        </div>
        <p className="font-mono text-xs text-[#666] mt-2">
          Upload a PDF, paste text directly, or use a real government demo RFP.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
          <div
            {...getRootProps()}
            className={`border rounded p-6 cursor-pointer ${
              isDragActive ? "border-[#C9A84C] bg-[#C9A84C]/10" : "border-[#252525] bg-[#0f0f0f]"
            }`}
          >
            <input {...getInputProps()} />
            <div className="flex items-start justify-between">
              <div>
                <p className="font-playfair text-2xl">Upload PDF</p>
                <p className="font-mono text-xs text-[#777] mt-1">.pdf only · max 50MB</p>
              </div>
              <Upload className="text-[#C9A84C]" size={18} />
            </div>
            <div className="mt-6 border border-dashed border-[#333] rounded p-6 text-center">
              <p className="font-mono text-xs text-[#888]">
                {isDragActive ? "Drop PDF now" : "Drag and drop your RFP here"}
              </p>
            </div>
          </div>

          <div className="border border-[#252525] bg-[#0f0f0f] rounded p-6">
            <p className="font-playfair text-2xl">Or paste your RFP text directly</p>
            <textarea
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              className="w-full mt-4 min-h-[170px] border border-[#2a2a2a] bg-[#0a0a0a] rounded p-3 font-mono text-xs text-[#d8d8d8] outline-none focus:border-[#C9A84C]/60"
              placeholder="Paste RFP text here..."
            />
            <div className="flex items-center justify-between mt-2">
              <p className="font-mono text-[11px] text-[#666]">{wordCount} words</p>
              <button
                onClick={handlePasteSubmit}
                disabled={processing}
                className="h-9 px-3 rounded bg-[#C9A84C] text-[#080808] font-mono text-xs font-semibold disabled:opacity-60"
              >
                Process Pasted RFP
              </button>
            </div>
          </div>
        </div>

        {processing && (
          <div className="mt-5 border border-[#2a2a2a] bg-[#0d0d0d] rounded p-3">
            <p className="font-mono text-xs text-[#C9A84C] inline-flex items-center gap-2">
              <Loader2 size={12} className="animate-spin" />
              {status || "RunPod processing your RFP..."}
            </p>
            <div className="h-1.5 bg-[#1c1c1c] rounded mt-2 overflow-hidden">
              <div className="h-full bg-[#C9A84C] animate-pulse w-2/3" />
            </div>
          </div>
        )}

        {resultMeta && (
          <p className="font-mono text-xs text-[#8ec38e] mt-4">
            Parsed successfully: {resultMeta.pages} pages · {resultMeta.words.toLocaleString()} words
            {resultMeta.fastModeApplied ? (
              <span className="text-[#C9A84C]">
                {" "}
                (fast mode: parsed first {resultMeta.parsedPages} pages for speed)
              </span>
            ) : null}
          </p>
        )}

        {error ? <p className="font-mono text-xs text-red-400 mt-4">{error}</p> : null}

        <div className="mt-10">
          <p className="font-playfair text-2xl mb-4">Use Demo RFP</p>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {DEMO_CARDS.map((card) => (
              <button
                key={card.title}
                onClick={() => handleDemoCard(card)}
                disabled={processing}
                className="text-left border border-[#2a2a2a] bg-[#0f0f0f] rounded p-4 hover:border-[#C9A84C]/50 transition-colors disabled:opacity-60"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] text-[#7aa9ff]">{card.tag}</span>
                  <FileText size={13} className="text-[#C9A84C]" />
                </div>
                <p className="font-mono text-sm text-[#ddd] mt-2 leading-snug">{card.title}</p>
                <p className="font-mono text-[11px] text-[#777] mt-2">Est. value: {card.value}</p>
                {card.badge ? (
                  <p className="font-mono text-[10px] text-[#C9A84C] mt-1">{card.badge}</p>
                ) : null}
                {card.description ? (
                  <p className="font-mono text-[10px] text-[#8a8a8a] mt-1 leading-relaxed">
                    {card.description}
                  </p>
                ) : null}
                <p className="font-mono text-[10px] text-[#5f5f5f] mt-1 break-all">
                  Source: {card.url}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
