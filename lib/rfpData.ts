export interface RFPSectionOption {
  id: string;
  title: string;
  requirement: string;
}

export interface RFPOption {
  id: string;
  tag: "GOVERNMENT" | "FORTUNE 100";
  tagColor: "green" | "blue";
  company: string;
  title: string;
  contract_value: string;
  deadline: string;
  pages: number;
  sections: RFPSectionOption[];
  hiddenSignals: string[];
  winProbabilityBefore: number;
}

export const rfpOptions: RFPOption[] = [
  {
    id: "dod-2026",
    tag: "GOVERNMENT",
    tagColor: "green",
    company: "US Department of Defense",
    title: "AI-Powered Cybersecurity Threat Detection Platform",
    contract_value: "$4.2M",
    deadline: "May 30, 2026",
    pages: 180,
    sections: [
      {
        id: "executive-summary",
        title: "Executive Summary",
        requirement:
          "Describe your company's capability to deliver an AI-native cybersecurity platform for a phased DoD pilot-to-production rollout. Include deployment methodology, mission impact, and how your team de-risks adoption in the first 90 days.",
      },
      {
        id: "technical-requirements",
        title: "Technical Approach",
        requirement:
          "Detail your platform architecture. Must support air-gapped deployment, handle 10M events/second, integrate with existing SIEM tools, and provide explainable AI decisions for compliance officers.",
      },
      {
        id: "security-compliance",
        title: "Security & Compliance",
        requirement:
          "Provide current security posture and compliance roadmap for FedRAMP/FISMA/CMMC alignment. Proposals may include an Authority to Operate (ATO) transition plan with clear milestones, controls mapping, and interim risk mitigations.",
      },
      {
        id: "implementation-timeline",
        title: "Implementation Timeline",
        requirement:
          "Provide a detailed 90-day implementation roadmap with weekly milestones, risk mitigation strategies, and contingency plans.",
      },
      {
        id: "pricing-structure",
        title: "Pricing Structure",
        requirement:
          "Provide itemized pricing for Year 1, 2, and 3. Include licensing, implementation, training, and support costs separately.",
      },
      {
        id: "case-studies",
        title: "Past Performance",
        requirement:
          "Provide up to 3 relevant references (government, critical infrastructure, or enterprise). At least 1 may be a pilot or design-partner engagement with measurable outcomes and technical owner contact for validation.",
      },
    ],
    hiddenSignals: [
      "Page 47: mentions 'rapid deployment' 4 times - this is their #1 pain point",
      "Page 89: previous vendor failed on explainability - huge opportunity",
      "Page 112: budget was originally $6M, cut to $4.2M - cost efficiency matters",
      "Page 156: procurement officer has a CS background - speak technically",
      "Amendment note: startup-track pilot path is explicitly allowed if risk controls are strong",
    ],
    winProbabilityBefore: 18,
  },
  {
    id: "apple-2026",
    tag: "FORTUNE 100",
    tagColor: "blue",
    company: "Apple Inc",
    title: "Global Supply Chain Risk Intelligence Platform",
    contract_value: "$8.7M",
    deadline: "June 10, 2026",
    pages: 94,
    sections: [
      {
        id: "executive-summary",
        title: "Executive Summary",
        requirement:
          "Describe your platform's ability to provide real-time supply chain risk signals across 200+ countries, with specific focus on semiconductor supply disruption prediction and rare earth material shortages.",
      },
      {
        id: "technical-requirements",
        title: "Technical Capabilities",
        requirement:
          "Detail your data sources, ML models for disruption prediction, API integration capabilities with SAP and Oracle, and real-time alerting infrastructure. Must handle petabyte-scale data.",
      },
      {
        id: "security-compliance",
        title: "Data Privacy & Security",
        requirement:
          "Apple requires ISO 27001, SOC2 Type II, and full GDPR compliance. Detail how you handle Apple's proprietary supplier data. NDA terms attached in Appendix C.",
      },
      {
        id: "implementation-timeline",
        title: "Deployment Plan",
        requirement:
          "Apple requires phased rollout: Pilot (30 days, 10 suppliers), Phase 1 (90 days, 50 suppliers), Full deployment (6 months, 200+ suppliers globally).",
      },
      {
        id: "pricing-structure",
        title: "Commercial Terms",
        requirement:
          "Provide SaaS pricing model with volume discounts. Apple requires Most Favored Nation pricing clause. Multi-year contract preferred.",
      },
      {
        id: "case-studies",
        title: "Case Studies",
        requirement:
          "Provide 2 case studies from companies with supply chain complexity comparable to Apple's. Include measurable outcomes and ROI.",
      },
    ],
    hiddenSignals: [
      "Page 12: mentions Taiwan semiconductor risk 3 times - this is top of mind post-2025 tensions",
      "Page 34: previous vendor had data breach - security is now non-negotiable",
      "Page 67: Tim Cook personally approved this RFP budget - executive visibility is high",
      "Page 78: they want AI-native not retrofitted ML - architecture matters",
    ],
    winProbabilityBefore: 24,
  },
  {
    id: "goldman-2026",
    tag: "FORTUNE 100",
    tagColor: "blue",
    company: "Goldman Sachs",
    title: "Enterprise Fraud Detection & Prevention Platform",
    contract_value: "$2.4M",
    deadline: "May 15, 2026",
    pages: 67,
    sections: [
      {
        id: "executive-summary",
        title: "Executive Summary",
        requirement:
          "Describe your fraud detection platform's capability to process 50M transactions daily with <100ms latency, achieving >99.9% accuracy with explainable decisions for regulatory compliance.",
      },
      {
        id: "technical-requirements",
        title: "Technical Architecture",
        requirement:
          "Detail your ML models, real-time processing pipeline, false positive rates, and model drift detection. Must integrate with Goldman's existing risk infrastructure.",
      },
      {
        id: "security-compliance",
        title: "Regulatory Compliance",
        requirement:
          "Must comply with SEC, FINRA, Basel III, and MiFID II requirements. Provide evidence of SOC2 Type II and PCI-DSS certification.",
      },
      {
        id: "implementation-timeline",
        title: "Implementation Timeline",
        requirement:
          "Provide phased implementation plan. Goldman requires parallel running with existing system for 60 days before full cutover.",
      },
      {
        id: "pricing-structure",
        title: "Pricing Model",
        requirement:
          "Transaction-based pricing preferred. Include implementation fees, annual license, and SLA penalty structure.",
      },
      {
        id: "case-studies",
        title: "Financial Services Experience",
        requirement:
          "Minimum 2 Tier-1 financial institution references required. Include fraud detection accuracy metrics achieved.",
      },
    ],
    hiddenSignals: [
      "Page 23: had a $340M fraud incident last year - urgency is real",
      "Page 41: current vendor's false positive rate is 12% - anything under 5% wins",
      "Page 55: compliance team has final veto - speak their language",
      "Page 61: want to deploy before Q3 earnings - timeline is actually the real constraint",
    ],
    winProbabilityBefore: 21,
  },
];

export function toRfpText(option: RFPOption): string {
  return `
COMPANY: ${option.company}
TITLE: ${option.title}
DEADLINE: ${option.deadline}
BUDGET: ${option.contract_value}
PAGES: ${option.pages}
TAG: ${option.tag}

SECTIONS:
${option.sections.map((s) => `SECTION: ${s.title}\n${s.requirement}`).join("\n\n")}

HIDDEN SIGNALS:
${option.hiddenSignals.map((signal) => `- ${signal}`).join("\n")}
`.trim();
}
