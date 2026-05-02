"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { companyProfile } from "@/lib/companyProfile";

const SF_RFP_URL =
  "https://media.governmentnavigator.com/media/bid/1746467502_5_5_2025-2025-D-056.pdf";

export default function DemoSafetyHotkey() {
  const router = useRouter();

  useEffect(() => {
    const onKeyDown = async (event: KeyboardEvent) => {
      if (!(event.ctrlKey && event.key.toLowerCase() === "d")) return;
      event.preventDefault();

      const shieldProfile = {
        companyName: "ShieldAI",
        industry: "Cybersecurity",
        productDescription:
          "AI-native cybersecurity platform for regulated organizations with fast deployment and measurable detection improvements.",
        teamSize: "6-20",
        annualRevenue: "<$1M",
        existingClients:
          "Three mid-market clients in healthcare, ecommerce, and logistics.",
        strengths: companyProfile.strengths,
        weaknesses: companyProfile.weaknesses,
        certifications: ["SOC2", "None yet"],
      };

      localStorage.setItem("companyProfile", JSON.stringify(shieldProfile));
      localStorage.setItem("demoType", "govt");
      localStorage.setItem(
        "rfpMeta",
        JSON.stringify({
          title: "San Francisco — Cybersecurity Services",
          issuedBy: "San Francisco",
          contractValue: "$2M+",
          deadline: "2025-05-05",
        })
      );

      try {
        const res = await fetch("/api/parse-rfp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pdfUrl: SF_RFP_URL }),
        });
        const parsed = await res.json();
        if (res.ok && parsed.fullText) {
          localStorage.setItem("rfpText", parsed.fullText);
        } else {
          throw new Error("parse fallback");
        }
      } catch {
        // Always works fallback for stage reliability.
        localStorage.setItem(
          "rfpText",
          "CITY AND COUNTY OF SAN FRANCISCO CYBERSECURITY SERVICES RFP. Scope includes assessments, penetration testing, remediation guidance, and managed support under strict compliance and procurement timelines."
        );
      }

      router.push("/analyze");
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [router]);

  return null;
}
