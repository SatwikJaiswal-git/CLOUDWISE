import {
  RATE_CARD,
  SYSTEM_PARAMETERS,
  type VmOption,
} from "@/config/cloudwise";
import type { WorkloadInput } from "./validation";

export type ServiceModel = "IaaS" | "PaaS" | "SaaS";
export type DeploymentModel = "Public" | "Private" | "Hybrid" | "Community";

export interface CostOptionBreakdown {
  id:
    | "on_demand_iaas"
    | "reserved_iaas"
    | "paas"
    | "saas"
    | "on_premise";
  label: string;
  serviceModel: string;
  instanceLabel: string;
  computeMonthlyInr: number;
  storageMonthlyInr: number;
  transferMonthlyInr: number;
  totalMonthlyInr: number;
  notes: string;
}

export interface HourlyElasticityPoint {
  hour: number;
  hourLabel: string;
  rps: number;
  neededInstances: number;
  activeInstances: number;
  fixedPeakInstances: number;
  capacityServedRps: number;
  slaBreach: boolean;
  deficitInstances: number;
}

export interface ElasticitySummary {
  unitLabel: string;
  unitCapacityRps: number;
  unitHourlyRateInr: number;
  peakRps: number;
  averageRps: number;
  peakToAverageRatio: number;
  peakInstances: number;
  minInstancesUsed: number;
  elasticInstanceHoursPerDay: number;
  fixedInstanceHoursPerDay: number;
  overProvisioningWastePct: number;
  elasticComputeMonthlyInr: number;
  fixedComputeMonthlyInr: number;
  moneySavedByScalingMonthlyInr: number;
  slaBreachCount: number;
  slaBreachHours: number[];
  hourlySeries: HourlyElasticityPoint[];
}

export interface Recommendation {
  serviceModel: ServiceModel;
  serviceRuleId: string;
  serviceReason: string;
  deploymentModel: DeploymentModel;
  deploymentRuleId: string;
  deploymentReason: string;
}

export interface EstimateResult {
  input: WorkloadInput;
  parameters: {
    targetUtilisation: number;
    minInstances: number;
    scaleUpDelayHours: number;
    daysInMonth: number;
    hoursInMonth: number;
    reservedDiscount: number;
  };
  recommendation: Recommendation;
  cheapestOptionId: CostOptionBreakdown["id"];
  chosenIaasVm: VmOption;
  chosenReservedVm: VmOption;
  costBreakdown: CostOptionBreakdown[];
  elasticity: ElasticitySummary;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Core formula from Page 1:
 * instances needed = ceiling(rps ÷ (capacity × targetUtilisation)), never below minimum.
 */
export function calculateInstancesNeeded(
  rps: number,
  capacityRps: number,
  targetUtilisation = SYSTEM_PARAMETERS.targetUtilisation,
  minInstances = SYSTEM_PARAMETERS.minInstances
): number {
  if (rps <= 0) return minInstances;
  const effectiveCapacity = capacityRps * targetUtilisation;
  return Math.max(minInstances, Math.ceil(rps / effectiveCapacity));
}

export function simulateElasticity(
  trafficCurve: number[],
  unitLabel: string,
  unitCapacityRps: number,
  unitHourlyRateInr: number
): ElasticitySummary {
  const {
    targetUtilisation,
    minInstances,
    scaleUpDelayHours,
    daysInMonth,
    hoursInDay,
  } = SYSTEM_PARAMETERS;

  const neededSeries = trafficCurve.map((rps) =>
    calculateInstancesNeeded(rps, unitCapacityRps, targetUtilisation, minInstances)
  );

  const peakInstances = Math.max(...neededSeries);
  const minInstancesUsed = Math.min(...neededSeries);
  const peakRps = Math.max(...trafficCurve);
  const averageRps = trafficCurve.reduce((sum, v) => sum + v, 0) / hoursInDay;
  const peakToAverageRatio = averageRps > 0 ? peakRps / averageRps : 1;

  // Simulate scale-up delay: a new instance requested at hour h serves traffic only after scaleUpDelayHours.
  // Hour 0 starts already provisioned at needed[0].
  const hourlySeries: HourlyElasticityPoint[] = [];
  let currentRunning = neededSeries[0];
  const pendingScaleUps: Array<{ readyAtHour: number; targetInstances: number }> = [];

  for (let hour = 0; hour < hoursInDay; hour++) {
    // Apply any instances that finished booting by this hour
    for (let i = pendingScaleUps.length - 1; i >= 0; i--) {
      if (pendingScaleUps[i].readyAtHour <= hour) {
        currentRunning = Math.max(currentRunning, pendingScaleUps[i].targetInstances);
        pendingScaleUps.splice(i, 1);
      }
    }

    const needed = neededSeries[hour];
    const active = currentRunning;
    const slaBreach = active < needed;
    const deficitInstances = Math.max(0, needed - active);

    if (needed > currentRunning) {
      // Scale-up triggered now, ready after scaleUpDelayHours
      pendingScaleUps.push({
        readyAtHour: hour + scaleUpDelayHours,
        targetInstances: needed,
      });
    } else if (needed < currentRunning) {
      // Scale-down can happen immediately (no delay specified for scale-down)
      currentRunning = needed;
    }

    hourlySeries.push({
      hour,
      hourLabel: `${String(hour).padStart(2, "0")}:00`,
      rps: trafficCurve[hour],
      neededInstances: needed,
      activeInstances: active,
      fixedPeakInstances: peakInstances,
      capacityServedRps: round2(active * unitCapacityRps * targetUtilisation),
      slaBreach,
      deficitInstances,
    });
  }

  const elasticInstanceHoursPerDay = neededSeries.reduce((sum, n) => sum + n, 0);
  const fixedInstanceHoursPerDay = peakInstances * hoursInDay;
  const overProvisioningWastePct =
    fixedInstanceHoursPerDay > 0
      ? ((fixedInstanceHoursPerDay - elasticInstanceHoursPerDay) / fixedInstanceHoursPerDay) * 100
      : 0;

  const elasticComputeMonthlyInr = elasticInstanceHoursPerDay * unitHourlyRateInr * daysInMonth;
  const fixedComputeMonthlyInr = fixedInstanceHoursPerDay * unitHourlyRateInr * daysInMonth;
  const moneySavedByScalingMonthlyInr = fixedComputeMonthlyInr - elasticComputeMonthlyInr;

  const slaBreachHours = hourlySeries.filter((p) => p.slaBreach).map((p) => p.hour);

  return {
    unitLabel,
    unitCapacityRps,
    unitHourlyRateInr,
    peakRps: round2(peakRps),
    averageRps: round2(averageRps),
    peakToAverageRatio: round2(peakToAverageRatio),
    peakInstances,
    minInstancesUsed,
    elasticInstanceHoursPerDay,
    fixedInstanceHoursPerDay,
    overProvisioningWastePct: round2(overProvisioningWastePct),
    elasticComputeMonthlyInr: round2(elasticComputeMonthlyInr),
    fixedComputeMonthlyInr: round2(fixedComputeMonthlyInr),
    moneySavedByScalingMonthlyInr: round2(moneySavedByScalingMonthlyInr),
    slaBreachCount: slaBreachHours.length,
    slaBreachHours,
    hourlySeries,
  };
}

function pickBestOnDemandIaasVm(trafficCurve: number[]): {
  vm: VmOption;
  computeMonthlyInr: number;
} {
  let best = RATE_CARD.iaasVms[0];
  let bestCost = Number.POSITIVE_INFINITY;

  for (const vm of RATE_CARD.iaasVms) {
    const dailyInstanceHours = trafficCurve.reduce(
      (sum, rps) => sum + calculateInstancesNeeded(rps, vm.capacityRps),
      0
    );
    const monthlyCost = dailyInstanceHours * vm.hourlyRateInr * SYSTEM_PARAMETERS.daysInMonth;
    if (monthlyCost < bestCost) {
      bestCost = monthlyCost;
      best = vm;
    }
  }

  return { vm: best, computeMonthlyInr: round2(bestCost) };
}

function pickBestReservedIaasVm(peakRps: number): {
  vm: VmOption;
  instanceCount: number;
  computeMonthlyInr: number;
} {
  let best = RATE_CARD.iaasVms[0];
  let bestCount = 1;
  let bestCost = Number.POSITIVE_INFINITY;
  const discountMultiplier = 1 - SYSTEM_PARAMETERS.reservedDiscount;

  for (const vm of RATE_CARD.iaasVms) {
    const count = calculateInstancesNeeded(peakRps, vm.capacityRps);
    const monthlyCost =
      count * vm.hourlyRateInr * discountMultiplier * SYSTEM_PARAMETERS.hoursInMonth;
    if (monthlyCost < bestCost) {
      bestCost = monthlyCost;
      bestCount = count;
      best = vm;
    }
  }

  return {
    vm: best,
    instanceCount: bestCount,
    computeMonthlyInr: round2(bestCost),
  };
}

export function estimateWorkload(input: WorkloadInput): EstimateResult {
  const storageMonthlyInr = round2(input.storageGb * RATE_CARD.storagePerGbMonthInr);
  const transferMonthlyInr = round2(input.dataOutGb * RATE_CARD.dataTransferOutPerGbInr);

  const peakRps = Math.max(...input.trafficCurve);
  const averageRps = input.trafficCurve.reduce((sum, v) => sum + v, 0) / 24;
  const peakToAverageRatio = averageRps > 0 ? peakRps / averageRps : 1;

  // 1. On-demand IaaS (best VM size auto-selected)
  const bestOnDemand = pickBestOnDemandIaasVm(input.trafficCurve);
  const onDemandOption: CostOptionBreakdown = {
    id: "on_demand_iaas",
    label: "On-demand IaaS",
    serviceModel: "IaaS",
    instanceLabel: bestOnDemand.vm.name,
    computeMonthlyInr: bestOnDemand.computeMonthlyInr,
    storageMonthlyInr,
    transferMonthlyInr,
    totalMonthlyInr: round2(bestOnDemand.computeMonthlyInr + storageMonthlyInr + transferMonthlyInr),
    notes: "Elastic hourly billing using the cheapest VM tier for your traffic curve.",
  };

  // 2. Reserved IaaS (40% off, 720 hours/month, sized for peak)
  const bestReserved = pickBestReservedIaasVm(peakRps);
  const reservedOption: CostOptionBreakdown = {
    id: "reserved_iaas",
    label: "Reserved IaaS",
    serviceModel: "IaaS",
    instanceLabel: `${bestReserved.instanceCount}× ${bestReserved.vm.name}`,
    computeMonthlyInr: bestReserved.computeMonthlyInr,
    storageMonthlyInr,
    transferMonthlyInr,
    totalMonthlyInr: round2(bestReserved.computeMonthlyInr + storageMonthlyInr + transferMonthlyInr),
    notes: "40% discount billed for all 720 hours/month, provisioned for peak load.",
  };

  // 3. PaaS app instances
  const paasDailyInstanceHours = input.trafficCurve.reduce(
    (sum, rps) => sum + calculateInstancesNeeded(rps, RATE_CARD.paas.capacityRps),
    0
  );
  const paasComputeMonthlyInr = round2(
    paasDailyInstanceHours * RATE_CARD.paas.hourlyRateInr * SYSTEM_PARAMETERS.daysInMonth
  );
  const paasOption: CostOptionBreakdown = {
    id: "paas",
    label: "PaaS App Instances",
    serviceModel: "PaaS",
    instanceLabel: RATE_CARD.paas.name,
    computeMonthlyInr: paasComputeMonthlyInr,
    storageMonthlyInr,
    transferMonthlyInr,
    totalMonthlyInr: round2(paasComputeMonthlyInr + storageMonthlyInr + transferMonthlyInr),
    notes: "₹6/hr per instance (150 req/s capacity), scales one instance at a time.",
  };

  // 4. SaaS subscription
  const saasComputeMonthlyInr = round2(input.users * RATE_CARD.saas.perUserMonthlyInr);
  const saasOption: CostOptionBreakdown = {
    id: "saas",
    label: "SaaS Subscription",
    serviceModel: "SaaS",
    instanceLabel: `${input.users.toLocaleString("en-IN")} users × ₹${RATE_CARD.saas.perUserMonthlyInr}`,
    computeMonthlyInr: saasComputeMonthlyInr,
    storageMonthlyInr: 0,
    transferMonthlyInr: 0,
    totalMonthlyInr: saasComputeMonthlyInr,
    notes: "Unlimited capacity; storage and data transfer are bundled in the per-user fee.",
  };

  // 5. On-premise server (= VM Large, amortised over 36 months + power & upkeep)
  const onPremServers = calculateInstancesNeeded(peakRps, RATE_CARD.onPremise.capacityRps);
  const monthlyPerServer =
    RATE_CARD.onPremise.monthlyHardwareAmortisedInr +
    RATE_CARD.onPremise.monthlyPowerAndUpkeepInr;
  const onPremComputeMonthlyInr = round2(onPremServers * monthlyPerServer);
  const onPremOption: CostOptionBreakdown = {
    id: "on_premise",
    label: "On-premise Server",
    serviceModel: "Private / On-prem",
    instanceLabel: `${onPremServers}× server (= VM Large)`,
    computeMonthlyInr: onPremComputeMonthlyInr,
    storageMonthlyInr,
    transferMonthlyInr,
    totalMonthlyInr: round2(onPremComputeMonthlyInr + storageMonthlyInr + transferMonthlyInr),
    notes: `₹2,40,000 amortised over 36 mo (₹6,667/mo) + ₹3,000/mo power & upkeep per server.`,
  };

  const costBreakdown = [
    onDemandOption,
    reservedOption,
    paasOption,
    saasOption,
    onPremOption,
  ];

  const cheapestOption = costBreakdown.reduce((min, opt) =>
    opt.totalMonthlyInr < min.totalMonthlyInr ? opt : min
  );

  // Recommendation Engine (matches DECISION_RULES in src/config/cloudwise.ts)
  let serviceModel: ServiceModel;
  let serviceRuleId: string;
  let serviceReason: string;

  if (input.needsOsControl) {
    serviceModel = "IaaS";
    serviceRuleId = "S1";
    serviceReason = `You require OS-level control, so IaaS (${bestOnDemand.vm.name}) is recommended for full VM, kernel, and package access.`;
  } else if (
    peakRps <= 40 &&
    (saasOption.totalMonthlyInr <= paasOption.totalMonthlyInr || input.users <= 25)
  ) {
    serviceModel = "SaaS";
    serviceRuleId = "S2";
    serviceReason = `No OS control is needed, peak traffic is low (${peakRps} req/s), and ${input.users} users fit a turnkey SaaS plan (₹${saasOption.totalMonthlyInr.toLocaleString("en-IN")}/mo) with zero ops overhead.`;
  } else if (peakToAverageRatio >= 2.5 || peakRps > 40) {
    serviceModel = "PaaS";
    serviceRuleId = "S3";
    serviceReason = `No OS control is required and traffic peaks at ${peakRps} req/s (${round2(peakToAverageRatio)}× average), so managed PaaS instances handle scaling cleanly without VM maintenance.`;
  } else {
    serviceModel = "PaaS";
    serviceRuleId = "S4";
    serviceReason = `No OS control is required and PaaS (₹${paasOption.totalMonthlyInr.toLocaleString("en-IN")}/mo) is more cost-effective than SaaS (₹${saasOption.totalMonthlyInr.toLocaleString("en-IN")}/mo) for ${input.users} users.`;
  }

  let deploymentModel: DeploymentModel;
  let deploymentRuleId: string;
  let deploymentReason: string;
  const lowerName = input.name.toLowerCase();
  const isInstitutionalName =
    lowerName.includes("erp") ||
    lowerName.includes("campus") ||
    lowerName.includes("university") ||
    lowerName.includes("college") ||
    lowerName.includes("portal");

  if (input.dataMustStayOnCampus && peakToAverageRatio >= 3.0) {
    deploymentModel = "Hybrid";
    deploymentRuleId = "D1";
    deploymentReason = `Data must stay on campus, while traffic spikes ${round2(peakToAverageRatio)}× above average—Hybrid keeps sensitive data private on campus and bursts stateless load to the public cloud.`;
  } else if (input.dataMustStayOnCampus) {
    deploymentModel = "Private";
    deploymentRuleId = "D2";
    deploymentReason = `Data must stay on campus and traffic is relatively steady (${round2(peakToAverageRatio)}× peak-to-average), making a dedicated Private cloud on campus the cleanest fit.`;
  } else if (isInstitutionalName && input.users >= 200) {
    deploymentModel = "Community";
    deploymentRuleId = "D3";
    deploymentReason = `Your workload ("${input.name}") serves ${input.users.toLocaleString("en-IN")} institutional users without strict on-campus residency—a Community cloud shares infrastructure across peer colleges.`;
  } else {
    deploymentModel = "Public";
    deploymentRuleId = "D4";
    deploymentReason = `Data does not need to remain on campus, so Public cloud gives your startup zero upfront CapEx, instant elasticity, and measured pay-as-you-go billing.`;
  }

  // Elasticity simulator runs on the recommended compute unit (PaaS if PaaS/SaaS, best IaaS VM if IaaS)
  const simUnit =
    serviceModel === "IaaS"
      ? {
          label: bestOnDemand.vm.name,
          capacityRps: bestOnDemand.vm.capacityRps,
          hourlyRateInr: bestOnDemand.vm.hourlyRateInr,
        }
      : {
          label: RATE_CARD.paas.name,
          capacityRps: RATE_CARD.paas.capacityRps,
          hourlyRateInr: RATE_CARD.paas.hourlyRateInr,
        };

  const elasticity = simulateElasticity(
    input.trafficCurve,
    simUnit.label,
    simUnit.capacityRps,
    simUnit.hourlyRateInr
  );

  return {
    input,
    parameters: {
      targetUtilisation: SYSTEM_PARAMETERS.targetUtilisation,
      minInstances: SYSTEM_PARAMETERS.minInstances,
      scaleUpDelayHours: SYSTEM_PARAMETERS.scaleUpDelayHours,
      daysInMonth: SYSTEM_PARAMETERS.daysInMonth,
      hoursInMonth: SYSTEM_PARAMETERS.hoursInMonth,
      reservedDiscount: SYSTEM_PARAMETERS.reservedDiscount,
    },
    recommendation: {
      serviceModel,
      serviceRuleId,
      serviceReason,
      deploymentModel,
      deploymentRuleId,
      deploymentReason,
    },
    cheapestOptionId: cheapestOption.id,
    chosenIaasVm: bestOnDemand.vm,
    chosenReservedVm: bestReserved.vm,
    costBreakdown,
    elasticity,
  };
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: amount >= 1000 ? 0 : 2,
  }).format(amount);
}
