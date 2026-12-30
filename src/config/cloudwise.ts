/**
 * CLOUDWISE — Central System Parameters & ABES Cloud Rate Card
 * ------------------------------------------------------------
 * Every hackathon parameter lives in THIS SINGLE FILE so it is
 * easy to inspect, explain during viva, and update live.
 *
 * Source: Cloud Hackathon 2026 · Problem 2 (Page 1)
 */

export const PROJECT_IDENTITY = {
  problemNumber: 2,
  problemName: "CloudWise",
  college: "ABES Engineering College, Ghaziabad",
  defaultRollNo: "YOUR_ROLL_NO",
} as const;

export const SYSTEM_PARAMETERS = {
  /** Target CPU/capacity utilisation per instance (70%) */
  targetUtilisation: 0.7,
  /** Minimum running instances at every hour of the day */
  minInstances: 1,
  /** Hours before a newly launched instance begins serving traffic */
  scaleUpDelayHours: 1,
  /** Billing window for monthly cost comparison */
  daysInMonth: 30,
  hoursInDay: 24,
  hoursInMonth: 720, // 30 * 24
  /** Discount applied to Reserved IaaS instances (40% off) */
  reservedDiscount: 0.4,
  /** Amortisation period for on-premise server hardware (36 months) */
  onPremAmortisationMonths: 36,
} as const;

export interface VmOption {
  id: "iaas_small" | "iaas_medium" | "iaas_large";
  name: string;
  vcpu: number;
  ramGb: number;
  hourlyRateInr: number;
  capacityRps: number;
}

export const RATE_CARD = {
  currency: "INR",
  currencySymbol: "₹",
  iaasVms: [
    {
      id: "iaas_small",
      name: "IaaS VM Small (2 vCPU, 4 GB)",
      vcpu: 2,
      ramGb: 4,
      hourlyRateInr: 4,
      capacityRps: 100,
    },
    {
      id: "iaas_medium",
      name: "IaaS VM Medium (4 vCPU, 8 GB)",
      vcpu: 4,
      ramGb: 8,
      hourlyRateInr: 8,
      capacityRps: 200,
    },
    {
      id: "iaas_large",
      name: "IaaS VM Large (8 vCPU, 16 GB)",
      vcpu: 8,
      ramGb: 16,
      hourlyRateInr: 16,
      capacityRps: 400,
    },
  ] as readonly VmOption[],
  paas: {
    name: "PaaS app instance",
    hourlyRateInr: 6,
    capacityRps: 150,
  },
  saas: {
    name: "SaaS subscription",
    perUserMonthlyInr: 150,
  },
  onPremise: {
    name: "On-premise server (= VM Large)",
    oneTimeCostInr: 240000,
    monthlyPowerAndUpkeepInr: 3000,
    capacityRps: 400,
    get monthlyHardwareAmortisedInr() {
      return this.oneTimeCostInr / SYSTEM_PARAMETERS.onPremAmortisationMonths;
    },
  },
  storagePerGbMonthInr: 2,
  dataTransferOutPerGbInr: 5,
} as const;

export interface DecisionRuleDoc {
  id: string;
  category: "Service Model" | "Deployment Model";
  priority: number;
  condition: string;
  recommendation: string;
  explanation: string;
}

/**
 * Single source of truth for the rules documented on /how-we-decide.
 * Matches the exact evaluation order in src/lib/engine.ts.
 */
export const DECISION_RULES: readonly DecisionRuleDoc[] = [
  {
    id: "S1",
    category: "Service Model",
    priority: 1,
    condition: "OS-level control is required (needsOsControl === true)",
    recommendation: "IaaS",
    explanation:
      "When your startup needs root access, custom kernels, system packages, or OS-level tuning, PaaS and SaaS are too restrictive—IaaS gives full virtual-machine control.",
  },
  {
    id: "S2",
    category: "Service Model",
    priority: 2,
    condition:
      "No OS control needed, standard low-traffic workload (peak RPS ≤ 40), and SaaS is cheaper than PaaS or users ≤ 25",
    recommendation: "SaaS",
    explanation:
      "For small teams with modest, predictable usage, a turnkey SaaS subscription (₹150/user/month) eliminates infrastructure overhead and often costs less than running dedicated instances.",
  },
  {
    id: "S3",
    category: "Service Model",
    priority: 3,
    condition:
      "No OS control needed, traffic is bursty (peak-to-average ratio ≥ 2.5×) or high (peak RPS > 40)",
    recommendation: "PaaS",
    explanation:
      "Managed PaaS app instances scale automatically one instance at a time without server patching, making them ideal for variable or high-demand web apps.",
  },
  {
    id: "S4",
    category: "Service Model",
    priority: 4,
    condition: "Default when no OS control is needed and SaaS is more expensive than PaaS",
    recommendation: "PaaS",
    explanation:
      "PaaS balances cost efficiency and developer velocity by abstracting away OS management while offering measured pay-as-you-go scaling.",
  },
  {
    id: "D1",
    category: "Deployment Model",
    priority: 1,
    condition: "Data must stay on campus AND traffic is highly bursty (peak-to-average ratio ≥ 3.0×)",
    recommendation: "Hybrid",
    explanation:
      "Sensitive data stays securely on campus (private infrastructure), while sudden traffic spikes burst to elastic public cloud capacity instead of buying idle peak hardware.",
  },
  {
    id: "D2",
    category: "Deployment Model",
    priority: 2,
    condition: "Data must stay on campus AND traffic is steady (peak-to-average ratio < 3.0×)",
    recommendation: "Private",
    explanation:
      "Strict data-residency requirements with steady load fit a dedicated private cloud or on-premise cluster kept inside the campus network.",
  },
  {
    id: "D3",
    category: "Deployment Model",
    priority: 3,
    condition:
      "Data can leave campus, but workload resembles shared institutional infrastructure (name contains ERP, campus, university, college, or portal) and users ≥ 200",
    recommendation: "Community",
    explanation:
      "Shared educational or departmental platforms benefit from a community cloud jointly governed by institutions with similar compliance and privacy needs.",
  },
  {
    id: "D4",
    category: "Deployment Model",
    priority: 4,
    condition: "Data does not need to stay on campus (default for startups)",
    recommendation: "Public",
    explanation:
      "Public cloud offers zero upfront hardware cost, rapid elasticity, and pure pay-as-you-go economics—best for fast-moving startups from an incubation cell.",
  },
];
