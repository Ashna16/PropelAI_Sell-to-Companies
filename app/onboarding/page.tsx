"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { companyProfile, rebootProfile } from "@/lib/companyProfile";

const INDUSTRIES = [
  "Cybersecurity",
  "Supply Chain",
  "Fintech",
  "Healthcare IT",
  "Defense Tech",
  "AI/ML",
  "Other",
] as const;

const TEAM_SIZES = ["1-5", "6-20", "21-50", "50+"] as const;
const REVENUE_BANDS = ["Pre-revenue", "<$1M", "$1M-$5M", "$5M+"] as const;
const CERTIFICATIONS = [
  "SOC2",
  "ISO27001",
  "FedRAMP",
  "HIPAA",
  "PCI-DSS",
  "CMMC",
  "None yet",
] as const;

export default function OnboardingPage() {
  const router = useRouter();
  const [industry, setIndustry] = useState<(typeof INDUSTRIES)[number]>("Cybersecurity");
  const [otherIndustry, setOtherIndustry] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [productDescription, setProductDescription] = useState("");
  const [teamSize, setTeamSize] = useState<(typeof TEAM_SIZES)[number]>("6-20");
  const [annualRevenue, setAnnualRevenue] = useState<(typeof REVENUE_BANDS)[number]>("Pre-revenue");
  const [existingClients, setExistingClients] = useState("");
  const [strengths, setStrengths] = useState(["", "", ""]);
  const [weaknesses, setWeaknesses] = useState(["", "", ""]);
  const [certifications, setCertifications] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [profileLoaded, setProfileLoaded] = useState("");

  const toggleCert = (cert: string) => {
    setCertifications((prev) =>
      prev.includes(cert) ? prev.filter((c) => c !== cert) : [...prev, cert]
    );
  };

  const loadShieldProfile = () => {
    setCompanyName(companyProfile.name);
    setIndustry("Cybersecurity");
    setOtherIndustry("");
    setProductDescription(companyProfile.description);
    setTeamSize("6-20");
    setAnnualRevenue("$1M-$5M");
    setExistingClients(companyProfile.clients.join("\n"));
    setStrengths([
      companyProfile.strengths[0] || "",
      companyProfile.strengths[1] || "",
      companyProfile.strengths[2] || "",
    ]);
    setWeaknesses([
      companyProfile.weaknesses[0] || "",
      companyProfile.weaknesses[1] || "",
      companyProfile.weaknesses[2] || "",
    ]);
    setCertifications(["SOC2", "ISO27001"]);
    setProfileLoaded("Profile loaded ✓ ShieldAI");
    setError("");
  };

  const loadRebootProfile = () => {
    setCompanyName(rebootProfile.name);
    setIndustry("Other");
    setOtherIndustry(rebootProfile.industry);
    setProductDescription(rebootProfile.product);
    setTeamSize("6-20");
    setAnnualRevenue("Pre-revenue");
    setExistingClients(rebootProfile.clients.join("\n"));
    setStrengths([
      rebootProfile.strengths[0] || "",
      rebootProfile.strengths[1] || "",
      rebootProfile.strengths[2] || "",
    ]);
    setWeaknesses([
      rebootProfile.weaknesses[0] || "",
      rebootProfile.weaknesses[1] || "",
      rebootProfile.weaknesses[2] || "",
    ]);
    setCertifications(["None yet"]);
    setProfileLoaded("Profile loaded ✓ Reboot");
    setError("");
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (!companyName.trim()) {
      setError("Company name is required.");
      return;
    }
    if (!productDescription.trim()) {
      setError("Please describe what your product does.");
      return;
    }

    const cleanedStrengths = strengths.map((s) => s.trim()).filter(Boolean);
    const cleanedWeaknesses = weaknesses.map((s) => s.trim()).filter(Boolean);
    if (cleanedStrengths.length < 3 || cleanedWeaknesses.length < 3) {
      setError("Please provide all 3 strengths and all 3 weaknesses.");
      return;
    }

    const profile = {
      companyName: companyName.trim(),
      industry: industry === "Other" ? otherIndustry.trim() || "Other" : industry,
      productDescription: productDescription.trim(),
      teamSize,
      annualRevenue,
      existingClients: existingClients.trim(),
      strengths: cleanedStrengths,
      weaknesses: cleanedWeaknesses,
      certifications,
    };

    localStorage.setItem("companyProfile", JSON.stringify(profile));
    router.push("/upload");
  };

  return (
    <div className="min-h-screen bg-[#080808] text-[#E2E2E2] px-6 py-8">
      <div className="max-w-4xl mx-auto">
        <Link
          href="/"
          className="font-playfair text-lg text-[#C9A84C] hover:text-[#ddb863] transition-colors inline-block mb-1"
        >
          PropelAI
        </Link>
        <h1 className="font-playfair text-4xl text-[#E8DFC8]">Company Intake</h1>
        <p className="font-mono text-xs text-[#666] mt-2">
          Bloomberg-terminal style profile setup. This drives score logic and Claude reframing.
        </p>

        <div className="mt-6 border border-[#2a2a2a] bg-[#0f0f0f] rounded p-4">
          <p className="font-mono text-[11px] text-[#777] uppercase tracking-widest mb-3">
            Quick Demo Profiles
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={loadShieldProfile}
              className="h-9 px-3 rounded border border-[#C9A84C]/40 text-[#C9A84C] bg-[#C9A84C]/10 font-mono text-xs"
            >
              Use ShieldAI Profile
            </button>
            <button
              type="button"
              onClick={loadRebootProfile}
              className="rounded border border-[#3B82F6]/40 text-[#9cc1ff] bg-[#3B82F6]/10 font-mono text-xs px-3 py-2 text-left"
            >
              <span className="block">💬 Reboot</span>
              <span className="block text-[10px] text-[#a9c9ff] mt-0.5">
                AI chat platform — Govt services RFP
              </span>
              <span className="block text-[10px] text-[#7aa9ff] mt-0.5">$1.2M · reboot.dev</span>
            </button>
          </div>
          {profileLoaded ? (
            <p className="font-mono text-xs text-[#74d174] mt-3">{profileLoaded}</p>
          ) : null}
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Company Name">
              <input
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className={inputClass}
                placeholder="ShieldAI"
              />
            </Field>

            <Field label="Industry">
              <select
                value={industry}
                onChange={(e) => setIndustry(e.target.value as (typeof INDUSTRIES)[number])}
                className={inputClass}
              >
                {INDUSTRIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          {industry === "Other" && (
            <Field label="Other Industry">
              <input
                value={otherIndustry}
                onChange={(e) => setOtherIndustry(e.target.value)}
                className={inputClass}
                placeholder="Type your industry"
              />
            </Field>
          )}

          <Field label="What your product does (3-4 sentences)">
            <textarea
              value={productDescription}
              onChange={(e) => setProductDescription(e.target.value)}
              className={`${inputClass} min-h-[110px]`}
              placeholder="Describe your product in practical terms..."
            />
          </Field>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Team Size">
              <select
                value={teamSize}
                onChange={(e) => setTeamSize(e.target.value as (typeof TEAM_SIZES)[number])}
                className={inputClass}
              >
                {TEAM_SIZES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Annual Revenue">
              <select
                value={annualRevenue}
                onChange={(e) =>
                  setAnnualRevenue(e.target.value as (typeof REVENUE_BANDS)[number])
                }
                className={inputClass}
              >
                {REVENUE_BANDS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <Field label="Existing Clients">
            <textarea
              value={existingClients}
              onChange={(e) => setExistingClients(e.target.value)}
              className={`${inputClass} min-h-[90px]`}
              placeholder="Who are your current customers?"
            />
          </Field>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Field label="Top 3 Strengths">
              <div className="space-y-2">
                {strengths.map((item, idx) => (
                  <input
                    key={idx}
                    value={item}
                    onChange={(e) =>
                      setStrengths((prev) => prev.map((p, i) => (i === idx ? e.target.value : p)))
                    }
                    className={inputClass}
                    placeholder={`Strength ${idx + 1}`}
                  />
                ))}
              </div>
            </Field>

            <Field label="Top 3 Weaknesses (be honest)">
              <div className="space-y-2">
                {weaknesses.map((item, idx) => (
                  <input
                    key={idx}
                    value={item}
                    onChange={(e) =>
                      setWeaknesses((prev) =>
                        prev.map((p, i) => (i === idx ? e.target.value : p))
                      )
                    }
                    className={inputClass}
                    placeholder={`Weakness ${idx + 1}`}
                  />
                ))}
              </div>
            </Field>
          </div>

          <Field label="Certifications You Have">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {CERTIFICATIONS.map((cert) => (
                <label
                  key={cert}
                  className="border border-[#2A2A2A] bg-[#0f0f0f] rounded px-2 py-2 font-mono text-xs text-[#aaa] flex items-center gap-2"
                >
                  <input
                    type="checkbox"
                    checked={certifications.includes(cert)}
                    onChange={() => toggleCert(cert)}
                  />
                  {cert}
                </label>
              ))}
            </div>
          </Field>

          {error ? <p className="font-mono text-xs text-red-400">{error}</p> : null}

          <button
            type="submit"
            className="h-11 px-5 rounded bg-[#C9A84C] text-[#080808] font-mono text-xs font-semibold"
          >
            Continue to RFP Upload →
          </button>
        </form>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <p className="font-mono text-[11px] text-[#777] uppercase tracking-widest mb-2">{label}</p>
      {children}
    </label>
  );
}

const inputClass =
  "w-full border border-[#2A2A2A] bg-[#0f0f0f] rounded px-3 py-2 font-mono text-sm text-[#ddd] outline-none focus:border-[#C9A84C]/60";
