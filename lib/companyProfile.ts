export interface CompanyProfile {
  name: string;
  /** Used by analyze fit copy and onboarding — always set for demo profiles */
  industry?: string;
  founded: number;
  team: number;
  product: string;
  clients: string[];
  strengths: string[];
  weaknesses: string[];
  employees: number;
  revenue: string;
  description: string;
  differentiators: string[];
  certifications: { name: string; status: string }[];
}

export const companyProfile: CompanyProfile = {
  name: "ShieldAI",
  industry: "Cybersecurity",
  founded: 2023,
  team: 12,
  product: "AI-native cybersecurity platform",
  clients: [
    "NorthRiver Health Systems (mid-market healthcare)",
    "Pinnacle Retail Group (mid-market ecommerce)",
    "Atlas Logistics Network (mid-market transportation)",
  ],
  strengths: [
    "AI-native architecture",
    "24hr deployment",
    "50% cheaper than incumbents",
  ],
  weaknesses: [
    "No Fortune 100 clients yet",
    "Small team",
    "Limited compliance certs",
  ],
  // Compatibility fields used by existing PropelAI pages/routes.
  employees: 12,
  revenue: "$1.1M ARR",
  description:
    "ShieldAI is an early-stage cybersecurity startup focused on fast, AI-native detection and response for lean security teams. The platform is strong on automation speed and affordability, but the company is still building enterprise maturity, reference depth, and compliance breadth required by top-tier financial institutions.",
  differentiators: [
    "AI-native architecture with rapid model-driven triage",
    "24-hour deployment for initial production use cases",
    "Commercial model roughly 50% below incumbent enterprise vendors",
  ],
  certifications: [
    { name: "SOC 2 Type I", status: "In progress toward Type II" },
    { name: "ISO 27001", status: "Planned (not yet certified)" },
  ],
};

export const rebootProfile = {
  name: "Reboot",
  website: "reboot.dev",
  founded: 2023,
  industry: "AI Developer Platform / Chat Infrastructure",
  tagline: "AI's new UI - Build reactive, stateful, multiplayer AI chat apps",
  product: `Reboot is a developer platform for building AI-powered chat applications that go far beyond plain text. While most AI interfaces are stateless single-turn text boxes, Reboot enables developers to build reactive, stateful, multiplayer chat experiences - think shared AI workspaces, collaborative document editing with AI, live citizen service portals, and multi-user AI assistants. Reboot handles all the hard infrastructure: state management, real-time sync, multiplayer sessions, and AI integration - so developers can focus on building the experience, not the plumbing. Text-only AI is already dated. Reboot is the platform for what comes next.`,
  teamSize: "6-20",
  revenue: "Pre-revenue / Early stage",
  location: "San Francisco, CA",
  clients: [
    "Early design partners (developer community)",
    "Beta users building on the platform",
    "Open source contributors",
  ],
  strengths: [
    "Only platform purpose-built for stateful multiplayer AI chat - not a retrofit",
    "Handles real-time sync, state management, and AI integration in one platform",
    "Developer-first: drop-in SDK, works with any LLM including Claude and Gemini",
    "Reactive architecture means citizens get live updates without refreshing",
    "Built for multi-user sessions - multiple caseworkers and citizens in one AI thread",
  ],
  weaknesses: [
    "Early stage - limited enterprise deployments",
    "No FedRAMP or government certifications yet",
    "Small team",
    "New product category - requires buyer education",
    "No dedicated government sales team yet",
  ],
  certifications: [] as string[],
  winProbabilityBefore: 19,
  reframeGuide: [
    {
      weakness: "Early stage",
      reframe:
        "Every government agency that deploys Reboot becomes a design partner. Your team shapes the roadmap directly. You get capabilities built for your specific workflows - not ones designed for someone else 10 years ago.",
    },
    {
      weakness: "No FedRAMP yet",
      reframe:
        "Our FedRAMP authorization process begins Q3 2026, timed to your full rollout window. Our infrastructure is built on AWS GovCloud with SOC2-ready architecture from day one - not retrofitted after the fact.",
    },
    {
      weakness: "New product category",
      reframe:
        "You're not buying a chatbot. Every vendor in this RFP is offering you a chatbot. Reboot offers a live, collaborative AI workspace where caseworkers and citizens share context in real time. That's not a marginal improvement - it's a generational leap.",
    },
    {
      weakness: "Small team",
      reframe:
        "Your implementation is led directly by Reboot's founding engineers. Not an offshore delivery team reading from a runbook. When something needs fixing, it's fixed in 48 hours.",
    },
  ],
};
