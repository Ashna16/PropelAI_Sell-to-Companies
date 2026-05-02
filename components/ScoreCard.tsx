"use client";

import { useEffect, useState } from "react";
import type { RFPScore } from "@/app/api/score-rfp/route";
import { TrendingUp, AlertTriangle, CheckCircle, Target, Shield, Users, DollarSign, Loader2 } from "lucide-react";

interface ScoreCardProps {
  rfpText: string;
  isLoading?: boolean;
  preloadedScore?: RFPScore | null;
}

const SCORE_LABELS: Record<string, { label: string; icon: React.ReactNode }> = {
  technicalAlignment: { label: "Technical Alignment", icon: <Shield size={11} /> },
  complianceCoverage: { label: "Compliance Coverage", icon: <CheckCircle size={11} /> },
  pastPerformanceMatch: { label: "Past Performance", icon: <Users size={11} /> },
  priceCompetitiveness: { label: "Price Position", icon: <DollarSign size={11} /> },
};

function ScoreBar({ value, max = 10 }: { value: number; max?: number }) {
  const [width, setWidth] = useState(0);
  const pct = (value / max) * 100;

  useEffect(() => {
    const t = setTimeout(() => setWidth(pct), 50);
    return () => clearTimeout(t);
  }, [pct]);

  const color =
    pct >= 80 ? "#C9A84C" : pct >= 60 ? "#3B82F6" : pct >= 40 ? "#888888" : "#555555";

  return (
    <div className="h-[3px] w-full bg-[#1A1A1A] rounded-full overflow-hidden">
      <div
        className="h-full rounded-full transition-all duration-700 ease-out"
        style={{ width: `${width}%`, backgroundColor: color }}
      />
    </div>
  );
}

function WinRing({ value }: { value: number }) {
  const [displayed, setDisplayed] = useState(0);

  useEffect(() => {
    const step = value / 40;
    let current = 0;
    const interval = setInterval(() => {
      current = Math.min(current + step, value);
      setDisplayed(Math.round(current));
      if (current >= value) clearInterval(interval);
    }, 25);
    return () => clearInterval(interval);
  }, [value]);

  const circumference = 2 * Math.PI * 38;
  const dashOffset = circumference - (value / 100) * circumference;
  const color = value >= 70 ? "#C9A84C" : value >= 50 ? "#3B82F6" : "#555555";

  return (
    <div className="relative flex items-center justify-center w-[100px] h-[100px]">
      <svg width="100" height="100" className="-rotate-90">
        <circle cx="50" cy="50" r="38" fill="none" stroke="#1A1A1A" strokeWidth="5" />
        <circle
          cx="50"
          cy="50"
          r="38"
          fill="none"
          stroke={color}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: "stroke-dashoffset 1s ease-out, stroke 0.3s" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="font-mono text-2xl font-semibold leading-none"
          style={{ color }}
        >
          {displayed}
        </span>
        <span className="font-mono text-[9px] text-[#555555] mt-0.5 uppercase tracking-widest">
          Win %
        </span>
      </div>
    </div>
  );
}

export default function ScoreCard({ rfpText, isLoading: externalLoading, preloadedScore }: ScoreCardProps) {
  const [score, setScore] = useState<RFPScore | null>(preloadedScore || null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (preloadedScore) {
      setScore(preloadedScore);
      return;
    }
    if (!rfpText || score) return;

    const fetchScore = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/score-rfp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ rfpText }),
        });
        const data = await res.json();
        setScore(data);
      } catch {
        // Score will remain null
      } finally {
        setLoading(false);
      }
    };

    fetchScore();
  }, [rfpText, score, preloadedScore]);

  const isLoading = loading || externalLoading;

  if (isLoading) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-3 p-8">
        <Loader2 size={20} className="text-[#C9A84C] animate-spin" />
        <p className="font-mono text-xs text-[#555555]">Analyzing fit...</p>
      </div>
    );
  }

  if (!score) return null;

  const recColor =
    score.recommendation === "PURSUE"
      ? "text-[#C9A84C] border-[#C9A84C]/30 bg-[#C9A84C]/5"
      : score.recommendation === "PURSUE_WITH_CAUTION"
      ? "text-[#3B82F6] border-[#3B82F6]/30 bg-[#3B82F6]/5"
      : "text-[#666666] border-[#333333] bg-[#111111]";

  const recLabel =
    score.recommendation === "PURSUE"
      ? "PURSUE"
      : score.recommendation === "PURSUE_WITH_CAUTION"
      ? "CAUTION"
      : "PASS";

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-widest text-[#555555]">
          Fit Analysis
        </span>
        <span className={`font-mono text-[10px] px-2 py-0.5 rounded border font-semibold tracking-widest ${recColor}`}>
          {recLabel}
        </span>
      </div>

      {/* Win Probability Ring + Overall */}
      <div className="flex items-center gap-5">
        <WinRing value={score.winProbability} />
        <div className="flex-1 space-y-1.5">
          <div>
            <div className="flex justify-between items-baseline mb-1">
              <span className="font-mono text-[10px] text-[#555555] uppercase tracking-wider">
                Overall Fit
              </span>
              <span className="font-mono text-xs text-[#C9A84C]">{score.overallFit}/100</span>
            </div>
            <ScoreBar value={score.overallFit} max={100} />
          </div>
        </div>
      </div>

      {/* Breakdown Scores */}
      <div className="space-y-3">
        {Object.entries(SCORE_LABELS).map(([key, { label, icon }]) => {
          const val = score[key as keyof RFPScore] as number;
          return (
            <div key={key}>
              <div className="flex justify-between items-center mb-1">
                <div className="flex items-center gap-1.5 text-[#666666]">
                  {icon}
                  <span className="font-mono text-[10px]">{label}</span>
                </div>
                <span className="font-mono text-[10px] text-[#888888]">{val}/10</span>
              </div>
              <ScoreBar value={val} max={10} />
            </div>
          );
        })}
      </div>

      {/* Divider */}
      <div className="h-px bg-[#1A1A1A]" />

      {/* Green Flags */}
      {score.greenFlags.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-1.5">
            <TrendingUp size={11} className="text-[#C9A84C]" />
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#555555]">
              Strengths
            </span>
          </div>
          <div className="space-y-1.5">
            {score.greenFlags.slice(0, 3).map((flag, i) => (
              <div key={i} className="flex items-start gap-2">
                <div className="w-1 h-1 rounded-full bg-[#C9A84C]/60 mt-1.5 flex-shrink-0" />
                <p className="font-mono text-[10px] text-[#666666] leading-relaxed">{flag}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Red Flags */}
      {score.redFlags.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-1.5">
            <AlertTriangle size={11} className="text-[#888888]" />
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#555555]">
              Watch Points
            </span>
          </div>
          <div className="space-y-1.5">
            {score.redFlags.slice(0, 3).map((flag, i) => (
              <div key={i} className="flex items-start gap-2">
                <div className="w-1 h-1 rounded-full bg-[#444444] mt-1.5 flex-shrink-0" />
                <p className="font-mono text-[10px] text-[#555555] leading-relaxed">{flag}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reasoning */}
      {score.reasoning && (
        <>
          <div className="h-px bg-[#1A1A1A]" />
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5">
              <Target size={11} className="text-[#555555]" />
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#555555]">
                Assessment
              </span>
            </div>
            <p className="font-mono text-[10px] text-[#555555] leading-relaxed">
              {score.reasoning}
            </p>
          </div>
        </>
      )}
    </div>
  );
}
