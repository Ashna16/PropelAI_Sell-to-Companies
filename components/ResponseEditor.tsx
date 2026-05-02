"use client";

import { useState, useRef, useEffect } from "react";
import { Copy, RefreshCw, Edit3, Check, Loader2, Sparkles, Download } from "lucide-react";
import type { Section } from "./SectionBuilder";

interface ResponseEditorProps {
  section: Section;
  rfpText: string;
  onResponseGenerated: (sectionId: string, content: string) => void;
  savedContent?: string;
}

export default function ResponseEditor({
  section,
  rfpText,
  onResponseGenerated,
  savedContent,
}: ResponseEditorProps) {
  const [content, setContent] = useState(savedContent || "");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [wordCount, setWordCount] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (savedContent !== undefined) {
      setContent(savedContent);
    }
  }, [savedContent]);

  useEffect(() => {
    const words = content.split(/\s+/).filter(Boolean).length;
    setWordCount(words);
  }, [content]);

  const generate = async () => {
    setIsGenerating(true);
    setContent("");
    setIsEditing(false);

    try {
      const response = await fetch("/api/generate-response", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rfpText,
          sectionId: section.id,
          sectionTitle: section.title,
        }),
      });

      if (!response.ok || !response.body) {
        throw new Error("Generation failed");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        accumulated += chunk;
        setContent(accumulated);

        // Auto-scroll to bottom
        if (outputRef.current) {
          outputRef.current.scrollTop = outputRef.current.scrollHeight;
        }
      }

      onResponseGenerated(section.id, accumulated);
    } catch (err) {
      console.error("Generation error:", err);
      setContent("Error generating response. Please check your API key and try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const copy = async () => {
    if (!content) return;
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const exportSection = () => {
    if (!content) return;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${section.id}-response.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const isEmpty = !content;
  const limitPct = section.wordLimit
    ? Math.min((wordCount / section.wordLimit) * 100, 100)
    : null;
  const isOverLimit = section.wordLimit ? wordCount > section.wordLimit : false;

  return (
    <div className="flex flex-col h-full">
      {/* Section Header */}
      <div className="flex items-center justify-between pb-4 border-b border-[#1E1E1E] flex-shrink-0">
        <div>
          <h2 className="font-playfair text-lg text-[#E2E2E2] leading-tight">
            {section.title}
          </h2>
          <div className="flex items-center gap-3 mt-1">
            <span className="font-mono text-[10px] text-[#444444]">
              {wordCount > 0 ? `${wordCount.toLocaleString()} words` : "No content yet"}
            </span>
            {section.wordLimit && (
              <>
                <span className="text-[#222222]">·</span>
                <span
                  className={`font-mono text-[10px] ${
                    isOverLimit ? "text-red-500" : "text-[#444444]"
                  }`}
                >
                  {section.wordLimit.toLocaleString()} word limit
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {content && (
            <>
              <button
                onClick={() => setIsEditing(!isEditing)}
                className={`flex items-center gap-1.5 px-3 py-1.5 border rounded font-mono text-[11px] transition-all ${
                  isEditing
                    ? "border-[#C9A84C]/40 text-[#C9A84C] bg-[#C9A84C]/5"
                    : "border-[#2A2A2A] text-[#555555] hover:text-[#888888] hover:border-[#333333]"
                }`}
              >
                <Edit3 size={11} />
                {isEditing ? "Done" : "Edit"}
              </button>

              <button
                onClick={copy}
                className="flex items-center gap-1.5 px-3 py-1.5 border border-[#2A2A2A] rounded font-mono text-[11px] text-[#555555] hover:text-[#888888] hover:border-[#333333] transition-all"
              >
                {copied ? (
                  <Check size={11} className="text-[#C9A84C]" />
                ) : (
                  <Copy size={11} />
                )}
                {copied ? "Copied" : "Copy"}
              </button>

              <button
                onClick={exportSection}
                className="flex items-center gap-1.5 px-3 py-1.5 border border-[#2A2A2A] rounded font-mono text-[11px] text-[#555555] hover:text-[#888888] hover:border-[#333333] transition-all"
              >
                <Download size={11} />
                Export
              </button>
            </>
          )}

          <button
            onClick={generate}
            disabled={isGenerating}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded font-mono text-[11px] transition-all duration-200 ${
              isGenerating
                ? "bg-[#C9A84C]/10 border border-[#C9A84C]/20 text-[#C9A84C]/60 cursor-wait"
                : "bg-[#C9A84C] text-[#080808] hover:bg-[#E8C870] active:scale-[0.98]"
            }`}
          >
            {isGenerating ? (
              <>
                <Loader2 size={11} className="animate-spin" />
                Generating...
              </>
            ) : content ? (
              <>
                <RefreshCw size={11} />
                Regenerate
              </>
            ) : (
              <>
                <Sparkles size={11} />
                Generate Response
              </>
            )}
          </button>
        </div>
      </div>

      {/* Word limit bar */}
      {limitPct !== null && content && (
        <div className="pt-2 flex-shrink-0">
          <div className="flex items-center justify-between mb-1">
            <span className="font-mono text-[9px] text-[#333333] uppercase tracking-wider">
              Word Limit
            </span>
            <span
              className={`font-mono text-[9px] ${
                isOverLimit ? "text-red-500" : "text-[#444444]"
              }`}
            >
              {Math.round(limitPct)}%
            </span>
          </div>
          <div className="h-[2px] bg-[#1A1A1A] rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isOverLimit ? "bg-red-500" : "bg-[#3B82F6]"
              }`}
              style={{ width: `${limitPct}%` }}
            />
          </div>
        </div>
      )}

      {/* Content Area */}
      <div className="flex-1 mt-4 overflow-hidden min-h-0">
        {isEmpty && !isGenerating ? (
          <div className="h-full flex flex-col items-center justify-center gap-6 text-center">
            <div className="space-y-2">
              <p className="font-playfair text-xl text-[#222222]">
                {section.title}
              </p>
              <p className="font-mono text-xs text-[#333333] max-w-sm leading-relaxed">
                {section.content.slice(0, 150)}...
              </p>
            </div>
            <button
              onClick={generate}
              className="flex items-center gap-2 px-6 py-2.5 bg-[#C9A84C] text-[#080808] rounded font-mono text-xs font-semibold hover:bg-[#E8C870] transition-colors active:scale-[0.98]"
            >
              <Sparkles size={13} />
              Generate AI Response
            </button>
            <p className="font-mono text-[10px] text-[#2A2A2A]">
              Powered by Claude · Calibrated for enterprise procurement
            </p>
          </div>
        ) : isEditing ? (
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full h-full bg-[#0C0C0C] border border-[#1E1E1E] rounded p-4 font-mono text-sm text-[#CCCCCC] leading-relaxed resize-none focus:outline-none focus:border-[#2A2A2A] placeholder-[#2A2A2A]"
            placeholder="Edit your response..."
          />
        ) : (
          <div
            ref={outputRef}
            className="h-full overflow-y-auto pr-1"
          >
            <div className={`font-mono text-sm text-[#CCCCCC] leading-relaxed whitespace-pre-wrap ${isGenerating ? "typing-cursor" : ""}`}>
              {content.split("\n").map((line, i) => {
                if (line.startsWith("## ")) {
                  return (
                    <h2 key={i} className="font-playfair text-base text-[#E2E2E2] mt-5 mb-2 first:mt-0">
                      {line.replace("## ", "")}
                    </h2>
                  );
                }
                if (line.startsWith("### ")) {
                  return (
                    <h3 key={i} className="font-mono text-xs uppercase tracking-widest text-[#C9A84C] mt-4 mb-1.5">
                      {line.replace("### ", "")}
                    </h3>
                  );
                }
                if (line.startsWith("**") && line.endsWith("**") && line.length > 4) {
                  return (
                    <p key={i} className="text-[#AAAAAA] font-semibold mt-3 mb-1 text-xs">
                      {line.replace(/\*\*/g, "")}
                    </p>
                  );
                }
                if (line.startsWith("- ") || line.startsWith("• ")) {
                  return (
                    <div key={i} className="flex items-start gap-2 my-0.5 ml-2">
                      <span className="text-[#C9A84C]/50 mt-0.5 flex-shrink-0">·</span>
                      <span className="text-[#AAAAAA] text-xs">
                        {line.replace(/^[•\-] /, "").replace(/\*\*(.*?)\*\*/g, "$1")}
                      </span>
                    </div>
                  );
                }
                if (line === "") {
                  return <div key={i} className="h-3" />;
                }
                return (
                  <p key={i} className="text-xs text-[#AAAAAA] leading-relaxed">
                    {line.replace(/\*\*(.*?)\*\*/g, "$1")}
                  </p>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
