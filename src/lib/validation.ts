import { z } from "zod";

export const workloadInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Scenario name is required")
    .max(100, "Scenario name must be 100 characters or fewer")
    .default("Untitled Workload"),
  users: z.coerce
    .number({ invalid_type_error: "Users must be a number" })
    .int("Users must be a whole number")
    .min(1, "Users must be at least 1")
    .max(1000000, "Users cannot exceed 1,000,000"),
  trafficCurve: z
    .array(
      z.coerce
        .number({ invalid_type_error: "Traffic values must be numbers" })
        .min(0, "Traffic (req/s) cannot be negative")
        .max(50000, "Traffic (req/s) cannot exceed 50,000")
    )
    .length(24, "Traffic curve must contain exactly 24 hourly values"),
  storageGb: z.coerce
    .number({ invalid_type_error: "Storage must be a number" })
    .min(0, "Storage cannot be negative")
    .max(1000000, "Storage cannot exceed 1,000,000 GB"),
  dataOutGb: z.coerce
    .number({ invalid_type_error: "Data transfer out must be a number" })
    .min(0, "Data transfer out cannot be negative")
    .max(1000000, "Data transfer out cannot exceed 1,000,000 GB"),
  needsOsControl: z.boolean(),
  dataMustStayOnCampus: z.boolean(),
});

export type WorkloadInput = z.infer<typeof workloadInputSchema>;

export const saveScenarioSchema = workloadInputSchema.extend({
  name: z
    .string()
    .trim()
    .min(2, "Please enter a scenario name (at least 2 characters)")
    .max(100, "Scenario name must be 100 characters or fewer"),
});

export const aiParseRequestSchema = z.object({
  description: z
    .string()
    .trim()
    .min(8, "Please describe your workload in at least 8 characters")
    .max(1200, "Description is too long (max 1,200 characters)"),
});
