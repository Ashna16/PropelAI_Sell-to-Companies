"use client";

const SPONSORS = [
  { name: "Sequoia Capital", type: "investor" },
  { name: "Andreessen Horowitz", type: "investor" },
  { name: "In-Q-Tel", type: "investor" },
  { name: "CrowdStrike", type: "partner" },
  { name: "Microsoft Azure", type: "partner" },
  { name: "AWS", type: "partner" },
  { name: "Splunk", type: "partner" },
  { name: "CyberArk", type: "partner" },
  { name: "FS-ISAC", type: "member" },
];

const FORTUNE100_CLIENTS = [
  "Financial Services",
  "Healthcare",
  "Defense",
  "Critical Infrastructure",
  "Insurance",
];

export default function SponsorBar() {
  return (
    <div className="border-t border-[#141414] bg-[#080808]">
      <div className="max-w-6xl mx-auto px-8 py-5">
        <div className="flex items-center gap-8">
          {/* Trusted by label */}
          <div className="flex-shrink-0">
            <p className="font-mono text-[9px] uppercase tracking-widest text-[#2A2A2A]">
              Backed & Certified
            </p>
          </div>

          <div className="h-4 w-px bg-[#1A1A1A]" />

          {/* Sponsor names */}
          <div className="flex items-center gap-6 overflow-x-auto no-scrollbar flex-1">
            {SPONSORS.map((s) => (
              <div key={s.name} className="flex-shrink-0 flex items-center gap-1.5">
                <div
                  className={`w-1 h-1 rounded-full ${
                    s.type === "investor"
                      ? "bg-[#C9A84C]/40"
                      : s.type === "partner"
                      ? "bg-[#3B82F6]/40"
                      : "bg-[#333333]"
                  }`}
                />
                <span className="font-mono text-[10px] text-[#2E2E2E] whitespace-nowrap hover:text-[#444444] transition-colors">
                  {s.name}
                </span>
              </div>
            ))}
          </div>

          <div className="h-4 w-px bg-[#1A1A1A] flex-shrink-0" />

          {/* Sectors */}
          <div className="flex-shrink-0 hidden lg:flex items-center gap-2">
            <span className="font-mono text-[9px] uppercase tracking-widest text-[#2A2A2A]">
              Sectors
            </span>
            {FORTUNE100_CLIENTS.map((sector) => (
              <span
                key={sector}
                className="font-mono text-[9px] text-[#2A2A2A] border border-[#1A1A1A] px-1.5 py-0.5 rounded"
              >
                {sector}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
