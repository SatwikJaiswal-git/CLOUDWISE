export interface WorkloadTemplate {
  id: string;
  name: string;
  tagline: string;
  users: number;
  storageGb: number;
  dataOutGb: number;
  needsOsControl: boolean;
  dataMustStayOnCampus: boolean;
  /** 24 hourly traffic values in requests per second (00:00 → 23:00) */
  trafficCurve: number[];
}

export const WORKLOAD_TEMPLATES: WorkloadTemplate[] = [
  {
    id: "college-erp",
    name: "College ERP",
    tagline: "High daytime attendance & exam portal spikes, quiet nights",
    users: 1200,
    storageGb: 250,
    dataOutGb: 400,
    needsOsControl: false,
    dataMustStayOnCampus: true,
    trafficCurve: [
      12, 8, 6, 5, 8, 18, 45, 95, 220, 340, 380, 310,
      260, 290, 360, 320, 210, 130, 85, 65, 50, 38, 25, 16,
    ],
  },
  {
    id: "food-delivery",
    name: "Food Delivery",
    tagline: "Sharp lunch (12–14h) and dinner (19–22h) traffic peaks",
    users: 850,
    storageGb: 180,
    dataOutGb: 620,
    needsOsControl: false,
    dataMustStayOnCampus: false,
    trafficCurve: [
      30, 18, 10, 8, 10, 20, 45, 80, 110, 95, 140, 290,
      460, 420, 230, 120, 140, 240, 410, 540, 580, 430, 210, 90,
    ],
  },
  {
    id: "incubation-saas",
    name: "Incubation SaaS MVP",
    tagline: "Lean student startup web app with steady office-hour load",
    users: 25,
    storageGb: 40,
    dataOutGb: 90,
    needsOsControl: false,
    dataMustStayOnCampus: false,
    trafficCurve: [
      4, 3, 2, 2, 3, 5, 10, 18, 26, 32, 35, 34,
      28, 30, 36, 34, 28, 22, 16, 12, 10, 8, 6, 5,
    ],
  },
  {
    id: "ai-inference-lab",
    name: "AI Research Server",
    tagline: "Custom Linux packages & OS-level GPU/driver control",
    users: 60,
    storageGb: 500,
    dataOutGb: 300,
    needsOsControl: true,
    dataMustStayOnCampus: false,
    trafficCurve: [
      60, 55, 50, 48, 50, 55, 70, 95, 130, 165, 185, 190,
      175, 185, 210, 225, 210, 180, 145, 120, 100, 85, 75, 65,
    ],
  },
];

export const DEFAULT_WORKLOAD = WORKLOAD_TEMPLATES[1]; // Food Delivery
