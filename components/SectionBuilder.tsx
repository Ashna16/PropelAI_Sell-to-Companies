"use client";

import { CheckCircle2, Circle, Clock, ChevronRight } from "lucide-react";

export interface Section {
  id: string;
  title: string;
  content: string;
  wordLimit?: number;
  status: "pending" | "generating" | "complete";
}

interface SectionBuilderProps {
  sections: Section[];
  activeSection: string;
  onSelectSection: (id: string) => void;
  generatedSections: Set<string>;
}

const SECTION_ICONS: Record<string, string> = {
  "executive-summary": "01",
  "technical-approach": "02",
  "management-plan": "03",
  "past-performance": "04",
  pricing: "05",
  certifications: "06",
};

export default function SectionBuilder({
  sections,
  activeSection,
  onSelectSection,
  generatedSections,
}: SectionBuilderProps) {
  const completedCount = generatedSections.size;
  const totalCount = sections.length;
  const progressPct = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <div className="space-y-4">
      {/* Progress header */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#555555]">
            Response Sections
          </span>
          <span className="font-mono text-[10px] text-[#555555]">
            {completedCount}/{totalCount}
          </span>
        </div>
        <div className="h-[2px] bg-[#1A1A1A] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#C9A84C] rounded-full transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Section list */}
      <div className="space-y-0.5">
        {sections.map((section) => {
          const isActive = section.id === activeSection;
          const isComplete = generatedSections.has(section.id);
          const isGenerating = section.status === "generating";
          const num = SECTION_ICONS[section.id] || "—";

          return (
            <button
              key={section.id}
              onClick={() => onSelectSection(section.id)}
              className={`
                w-full flex items-center gap-3 px-3 py-2.5 rounded text-left transition-all duration-150 group
                ${isActive
                  ? "bg-[#C9A84C]/8 border border-[#C9A84C]/20"
                  : "border border-transparent hover:bg-[#0E0E0E] hover:border-[#1E1E1E]"
                }
              `}
            >
              {/* Status indicator */}
              <div className="flex-shrink-0">
                {isGenerating ? (
                  <div className="w-3.5 h-3.5 rounded-full border border-[#C9A84C]/60 flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#C9A84C] animate-pulse" />
                  </div>
                ) : isComplete ? (
                  <CheckCircle2 size={14} className="text-[#C9A84C]" />
                ) : (
                  <Circle
                    size={14}
                    className={isActive ? "text-[#C9A84C]/60" : "text-[#333333]"}
                  />
                )}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className={`font-mono text-[9px] ${
                      isActive ? "text-[#C9A84C]/60" : "text-[#333333]"
                    }`}
                  >
                    {num}
                  </span>
                  <span
                    className={`font-mono text-[11px] truncate ${
                      isActive
                        ? "text-[#E2E2E2]"
                        : isComplete
                        ? "text-[#888888]"
                        : "text-[#555555] group-hover:text-[#777777]"
                    } transition-colors`}
                  >
                    {section.title}
                  </span>
                </div>
                {section.wordLimit && (
                  <div className="flex items-center gap-1 mt-0.5">
                    <Clock size={8} className="text-[#333333]" />
                    <span className="font-mono text-[9px] text-[#333333]">
                      {section.wordLimit.toLocaleString()} word limit
                    </span>
                  </div>
                )}
              </div>

              {/* Arrow */}
              <ChevronRight
                size={12}
                className={`flex-shrink-0 transition-all duration-150 ${
                  isActive ? "text-[#C9A84C]/60 translate-x-0.5" : "text-[#2A2A2A] group-hover:text-[#444444]"
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Generate all hint */}
      {completedCount < totalCount && (
        <div className="pt-2 border-t border-[#1A1A1A]">
          <p className="font-mono text-[9px] text-[#333333] leading-relaxed">
            Select a section above and click{" "}
            <span className="text-[#555555]">Generate Response</span> to draft AI-powered RFP content.
          </p>
        </div>
      )}

      {completedCount === totalCount && totalCount > 0 && (
        <div className="pt-2 border-t border-[#1A1A1A]">
          <p className="font-mono text-[9px] text-[#C9A84C]/60 leading-relaxed">
            All sections complete. Review and export your response.
          </p>
        </div>
      )}
    </div>
  );
}
