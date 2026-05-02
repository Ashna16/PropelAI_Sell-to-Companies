export interface RFPSection {
  id: string;
  title: string;
  content: string;
  wordLimit?: number;
}

export interface RFPData {
  company: string;
  title: string;
  deadline: string;
  budget: string;
  sections: RFPSection[];
  painPoints: string[];
  winningFactors: string[];
}

export const rfpData: RFPData = {
  company: "Goldman Sachs",
  title: "Enterprise Cybersecurity Platform RFP 2026",
  deadline: "May 15, 2026",
  budget: "$2.4M annual contract",
  sections: [
    {
      id: "executive-summary",
      title: "Executive Summary",
      wordLimit: 150,
      content:
        "Goldman Sachs seeks a cybersecurity partner that can modernize threat detection and response across its global banking footprint without disrupting existing controls. The selected vendor must reduce detection latency, provide measurable analyst productivity gains, and support board-level reporting. Responses should clearly describe business outcomes, implementation confidence, and operational governance. Proposals that rely on generic claims or abstract roadmaps will be scored poorly. Goldman expects evidence of enterprise execution discipline, transparent risk ownership, and the ability to operate within strict regulatory and data-handling boundaries. Vendors should explain why their platform is a safer long-term option than incumbent enterprise tooling and how they will de-risk migration in the first 90 days.",
    },
    {
      id: "technical-requirements",
      title: "Technical Requirements",
      content: `Provide detailed responses for all required capabilities below:
1. Native integration with Splunk Enterprise Security and Microsoft Sentinel.
2. Real-time endpoint, identity, and cloud workload threat correlation.
3. Automated incident triage with analyst override and audit logging.
4. API-first architecture with documented webhook/event support.
5. Role-based access controls with least-privilege defaults.
6. Detection content mapped to MITRE ATT&CK techniques.
7. High-availability architecture with 99.95% uptime SLA.
8. Ability to ingest and normalize >2TB of security telemetry per day.`,
    },
    {
      id: "security-compliance",
      title: "Security & Compliance",
      content: `Vendors must demonstrate compliance readiness across the following controls:
- SOC 2 Type II: current report covering Security, Availability, and Confidentiality.
- ISO 27001: current certification for all delivery environments handling client data.
- GDPR: lawful processing model, data subject rights handling, and breach notification workflows.

Proposal must include the latest attestations, remediation disclosures, and a summary of open exceptions (if any). Vendors without current SOC 2 and ISO 27001 evidence will be considered high-risk and may not progress.`,
    },
    {
      id: "implementation-timeline",
      title: "Implementation Timeline",
      content:
        "Goldman Sachs requires a 90-day deployment from contract signature to production operation for agreed scope. Responses must provide a phased plan: Days 1-30 (integration and baseline), Days 31-60 (tuning and response playbooks), Days 61-90 (production hardening and SOC handoff). Include named roles, decision gates, dependencies, and contingency actions. Timeline confidence and execution detail are heavily weighted.",
    },
    {
      id: "pricing-structure",
      title: "Pricing Structure",
      content:
        "Submit itemized annual pricing in USD with clear line items for platform licensing, implementation services, support, and optional modules. Pricing must identify assumptions (users, endpoints, data volume), overage terms, and any multi-year discounts. Goldman will evaluate total cost of ownership, pricing transparency, and commercial predictability over 3 years.",
    },
    {
      id: "case-studies",
      title: "Case Studies",
      content:
        "Provide at least 2 enterprise client case studies with contract scope, deployment duration, measurable outcomes, and reference availability. Preference is given to regulated industries with complex security operations. Case studies should demonstrate successful onboarding under tight deadlines and sustained operational performance.",
    },
  ],
  painPoints: [
    "Procurement is signaling low tolerance for migration risk; they fear operational disruption more than feature gaps.",
    "They are likely dissatisfied with incumbent analyst workflow efficiency but will not state this directly in scoring language.",
    "Evidence quality matters more than narrative polish; unsupported claims are quietly down-scored.",
    "They expect vendor maturity in executive communication, not just technical depth.",
    "The 90-day timeline is a stress test for delivery discipline and cross-functional coordination.",
  ],
  winningFactors: [
    "Credible 90-day deployment plan with named accountability.",
    "Clear integration story with existing enterprise tools and controls.",
    "Proof-driven outcomes (MTTD, MTTR, analyst productivity) rather than marketing language.",
    "Commercial transparency and predictable 3-year cost profile.",
    "Confidence that the vendor can operate safely under strict regulatory scrutiny.",
  ],
};

export const govtRfpData: RFPData = {
  company: "U.S. Department of Veterans Affairs",
  title: "Federal Cybersecurity Modernization RFP 2026",
  deadline: "June 30, 2026",
  budget: "$3.1M annual contract",
  sections: [
    {
      id: "executive-summary",
      title: "Executive Summary",
      wordLimit: 150,
      content:
        "The Department of Veterans Affairs seeks a cybersecurity partner capable of improving detection, response, and compliance outcomes across mission-critical systems while minimizing disruption to veteran-facing services. Vendors must show clear implementation governance, documented federal control alignment, and defensible operating metrics. Proposals should emphasize measurable risk reduction, continuity assurance, and transparent accountability. Responses that over-index on product marketing without explicit delivery controls will not score well. The Government is evaluating not only technical capabilities, but also execution maturity under federal oversight and audit expectations.",
    },
    {
      id: "technical-requirements",
      title: "Technical Requirements",
      content: `Provide detailed responses for all required capabilities below:
1. Integration with Splunk Enterprise Security and Microsoft Sentinel.
2. Continuous monitoring across endpoint, identity, cloud, and network controls.
3. Automated triage workflow with analyst override and full audit trail.
4. API-first architecture with event-driven integration support.
5. Role-based access controls and least-privilege policy enforcement.
6. Detection mappings aligned to MITRE ATT&CK.
7. High-availability architecture with 99.95% uptime SLA.
8. Capability to process high-volume federal telemetry securely.`,
    },
    {
      id: "security-compliance",
      title: "Security & Compliance",
      content: `Vendors must demonstrate compliance readiness across:
- SOC 2 Type II
- ISO 27001
- NIST 800-53 and FedRAMP Moderate control alignment.

Proposal must include documentation for incident reporting, data protection, and audit support workflows. Vendors should disclose current certification status and remediation plans for any gaps.`,
    },
    {
      id: "implementation-timeline",
      title: "Implementation Timeline",
      content:
        "A 90-day implementation is required from award to production for defined scope. Responses should include phases for onboarding, control tuning, operational transition, and readiness validation. Include decision gates, dependency assumptions, and mitigation plans.",
    },
    {
      id: "pricing-structure",
      title: "Pricing Structure",
      content:
        "Provide fully itemized annual pricing covering licensing, implementation labor, support, and optional services. Include assumptions, overage policies, and multi-year discount options. Pricing transparency and predictability are required.",
    },
    {
      id: "case-studies",
      title: "Case Studies",
      content:
        "Provide at least 2 enterprise or public-sector case studies showing deployment scope, schedule adherence, and measurable outcomes. Include references available upon request.",
    },
  ],
  painPoints: [
    "Program office is highly sensitive to audit findings and control evidence quality.",
    "Incumbent transition risk is a key concern even if not explicitly weighted.",
    "Vendors are expected to communicate in federal acquisition language, not startup sales language.",
    "Timeline realism matters more than feature breadth.",
    "Operational continuity for veteran services is non-negotiable.",
  ],
  winningFactors: [
    "Clear 90-day execution plan with risk controls.",
    "Federal compliance alignment and audit-ready reporting.",
    "Transparent pricing and contracting assumptions.",
    "Demonstrated ability to onboard quickly with low disruption.",
    "Credible governance and escalation model.",
  ],
};

// Compatibility export used across existing PropelAI UI/routes.
export const mockRFP = {
  id: "GS-CYBER-2026-041",
  title: rfpData.title,
  issuer: rfpData.company,
  issuingDepartment: "Global Information Security & Engineering",
  rfpNumber: "GS-RFP-CYBER-2026",
  issueDate: "2026-03-20",
  dueDate: rfpData.deadline,
  contractValue: rfpData.budget,
  contractDuration: "1 year base with 2 renewal options",
  category: "Enterprise Cybersecurity Platform",
  summary:
    "Goldman Sachs is evaluating cybersecurity platform vendors that can reduce detection and response latency while preserving regulatory control quality in a high-volume enterprise environment.",
  sections: rfpData.sections,
  evaluationCriteria: [
    { criterion: "Technical Requirements Coverage", weight: 35 },
    { criterion: "Implementation Confidence", weight: 25 },
    { criterion: "Security & Compliance Evidence", weight: 20 },
    { criterion: "Pricing Transparency", weight: 10 },
    { criterion: "Case Study Relevance", weight: 10 },
  ],
  mandatoryRequirements: [
    "Current SOC 2 Type II report",
    "Current ISO 27001 certification",
    "GDPR-ready controls and documentation",
    "90-day implementation plan",
    "At least 2 enterprise case studies",
  ],
  preferredCertifications: [
    "PCI DSS Service Provider",
    "FedRAMP Moderate",
    "CSA STAR Level 2",
  ],
  painPoints: rfpData.painPoints,
  winningFactors: rfpData.winningFactors,
};

export const mockRFPText = `
COMPANY: ${rfpData.company}
TITLE: ${rfpData.title}
DEADLINE: ${rfpData.deadline}
BUDGET: ${rfpData.budget}

SECTIONS:
${rfpData.sections.map((s) => `SECTION: ${s.title}\n${s.content}`).join("\n\n")}

HIDDEN PAIN POINTS:
${rfpData.painPoints.map((p) => `- ${p}`).join("\n")}

WINNING FACTORS:
${rfpData.winningFactors.map((w) => `- ${w}`).join("\n")}
`.trim();

export const govtMockRFPText = `
COMPANY: ${govtRfpData.company}
TITLE: ${govtRfpData.title}
DEADLINE: ${govtRfpData.deadline}
BUDGET: ${govtRfpData.budget}

SECTIONS:
${govtRfpData.sections.map((s) => `SECTION: ${s.title}\n${s.content}`).join("\n\n")}

HIDDEN PAIN POINTS:
${govtRfpData.painPoints.map((p) => `- ${p}`).join("\n")}

WINNING FACTORS:
${govtRfpData.winningFactors.map((w) => `- ${w}`).join("\n")}
`.trim();
