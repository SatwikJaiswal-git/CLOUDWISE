import { WORKLOAD_TEMPLATES } from "@/config/templates";
import { workloadInputSchema, type WorkloadInput } from "./validation";

export interface AiParseResult {
  workload: WorkloadInput;
  source: "groq" | "huggingface" | "smart-fallback";
  model: string;
  note?: string;
}

const SYSTEM_PROMPT = `You convert a plain-English description of a startup/college web workload into JSON for a cloud cost calculator.
Respond with ONLY a valid JSON object matching this exact schema (no markdown, no explanation):
{
  "name": string (short descriptive title, 2-5 words),
  "users": integer (between 1 and 1000000),
  "trafficCurve": array of EXACTLY 24 non-negative numbers (hourly req/s from 00:00 to 23:00),
  "storageGb": number (>= 0),
  "dataOutGb": number (>= 0),
  "needsOsControl": boolean,
  "dataMustStayOnCampus": boolean
}
Tips:
- Food delivery peaks around lunch (12-14) and dinner (19-22).
- College ERP / campus apps peak 09:00-16:00 and are quiet at night.
- Mentioning "root", "custom OS", "kernel", "Docker host", "GPU drivers", or "Linux packages" means needsOsControl=true.
- Mentioning "on campus", "stay on premise", "local college server", "private", or "confidential student data" means dataMustStayOnCampus=true.`;

function extractJsonObject(text: string): unknown | null {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }
}

function deterministicFallbackParse(description: string): WorkloadInput {
  const lower = description.toLowerCase();

  // Detect closest base template shape
  let baseCurve = WORKLOAD_TEMPLATES[2].trafficCurve; // SaaS MVP default
  let baseName = "Custom Startup Workload";

  if (lower.includes("food") || lower.includes("delivery") || lower.includes("zomato") || lower.includes("swiggy")) {
    baseCurve = WORKLOAD_TEMPLATES[1].trafficCurve;
    baseName = "Food Delivery App";
  } else if (lower.includes("erp") || lower.includes("college") || lower.includes("campus") || lower.includes("exam") || lower.includes("student")) {
    baseCurve = WORKLOAD_TEMPLATES[0].trafficCurve;
    baseName = "College Portal / ERP";
  } else if (lower.includes("ai") || lower.includes("ml") || lower.includes("gpu") || lower.includes("model")) {
    baseCurve = WORKLOAD_TEMPLATES[3].trafficCurve;
    baseName = "AI / ML Workload";
  }

  // Extract users
  let users = 150;
  const userMatch = lower.match(/(\d[\d,]*)\s*(users|students|customers|people|employees|members|daily active)/);
  if (userMatch) {
    users = Math.max(1, parseInt(userMatch[1].replace(/,/g, ""), 10));
  }

  // Extract storage
  let storageGb = 120;
  const storageMatch = lower.match(/(\d+(?:\.\d+)?)\s*(tb|gb)\s*(of\s*)?(storage|disk|db|database|files|data)/);
  if (storageMatch) {
    const val = parseFloat(storageMatch[1]);
    storageGb = storageMatch[2] === "tb" ? Math.round(val * 1024) : Math.round(val);
  }

  // Extract bandwidth / data out
  let dataOutGb = 200;
  const bwMatch = lower.match(/(\d+(?:\.\d+)?)\s*(tb|gb)\s*(of\s*)?(bandwidth|egress|transfer|out|traffic)/);
  if (bwMatch) {
    const val = parseFloat(bwMatch[1]);
    dataOutGb = bwMatch[2] === "tb" ? Math.round(val * 1024) : Math.round(val);
  }

  // Extract peak req/s and scale curve proportionally
  let curve = [...baseCurve];
  const rpsMatch = lower.match(/(\d+(?:\.\d+)?)\s*(req\/s|rps|requests?\s*per\s*second|req\s*per\s*sec)/);
  if (rpsMatch) {
    const targetPeak = Math.max(1, parseFloat(rpsMatch[1]));
    const currentPeak = Math.max(...curve);
    if (currentPeak > 0) {
      curve = curve.map((v) => Math.max(1, Math.round((v / currentPeak) * targetPeak)));
    }
  } else if (users > 0) {
    // Gentle scaling hint when only users are given
    const scaleFactor = Math.min(4, Math.max(0.25, users / 500));
    curve = curve.map((v) => Math.max(1, Math.round(v * scaleFactor)));
  }

  const needsOsControl =
    /\b(os|root|kernel|custom linux|ubuntu packages|ssh|full control|gpu driver|bare metal|iaas)\b/.test(
      lower
    );

  const dataMustStayOnCampus =
    /\b(on[- ]campus|stay on[- ]prem|on[- ]premise|inside college|campus server|must stay local|data residency|private cloud)\b/.test(
      lower
    );

  return workloadInputSchema.parse({
    name: baseName,
    users,
    trafficCurve: curve,
    storageGb,
    dataOutGb,
    needsOsControl,
    dataMustStayOnCampus,
  });
}

export async function parseWorkloadFromPlainEnglish(
  description: string
): Promise<AiParseResult> {
  // Prefer card-free Groq Free API when GROQ_API_KEY is configured
  const groqKey = process.env.GROQ_API_KEY;
  let groqError: string | null = null;
  if (groqKey) {
    const preferredModel = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";
    const groqCandidates: string[] = [preferredModel];

    async function callGroqChat(modelId: string): Promise<{ ok: true; data: WorkloadInput } | { ok: false; status: number; message: string }> {
      const response = await fetch(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${groqKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: modelId,
            temperature: 0.1,
            max_tokens: 500,
            response_format: { type: "json_object" },
            messages: [
              { role: "system", content: SYSTEM_PROMPT },
              { role: "user", content: description },
            ],
          }),
          signal: AbortSignal.timeout(15000),
        }
      );

      if (!response.ok) {
        let detail = "";
        try {
          const errBody = await response.json();
          detail = errBody?.error?.message || "";
        } catch {
          // ignore
        }
        return {
          ok: false,
          status: response.status,
          message: `Groq ${modelId} HTTP ${response.status}${detail ? `: ${detail}` : ""}`,
        };
      }

      const data = await response.json();
      const content: string = data?.choices?.[0]?.message?.content || "";
      const parsedJson = extractJsonObject(content);
      const validated = workloadInputSchema.safeParse(parsedJson);
      if (!validated.success) {
        return {
          ok: false,
          status: 422,
          message: `Groq ${modelId} returned invalid JSON schema`,
        };
      }

      return { ok: true, data: validated.data };
    }

    try {
      // 1. Try configured model first
      const firstAttempt = await callGroqChat(groqCandidates[0]);
      if (firstAttempt.ok) {
        return {
          workload: firstAttempt.data,
          source: "groq",
          model: groqCandidates[0],
        };
      }
      groqError = firstAttempt.message;

      // 2. Auto-discover an active chat model from Groq's /openai/v1/models endpoint
      const modelsRes = await fetch("https://api.groq.com/openai/v1/models", {
        headers: { Authorization: `Bearer ${groqKey}` },
        signal: AbortSignal.timeout(8000),
      });
      if (modelsRes.ok) {
        const modelsJson = await modelsRes.json();
        const available: string[] = (modelsJson?.data || [])
          .map((m: { id?: string }) => m.id)
          .filter(
            (id: unknown): id is string =>
              typeof id === "string" &&
              !groqCandidates.includes(id) &&
              !/whisper|guard|tts|playai|orpheus|embed|compound|vision/i.test(id)
          );

        // Prefer fast general-purpose instruction models
        const ranked = available.sort((a, b) => {
          const score = (id: string) =>
            /llama|qwen|gpt-oss|deepseek|mistral|gemma/i.test(id) ? 0 : 1;
          return score(a) - score(b);
        });

        for (const fallbackModel of ranked.slice(0, 4)) {
          const attempt = await callGroqChat(fallbackModel);
          if (attempt.ok) {
            return {
              workload: attempt.data,
              source: "groq",
              model: fallbackModel,
            };
          }
          groqError = attempt.message;
        }
      }
    } catch (err) {
      groqError = err instanceof Error ? err.message : "Groq request failed";
    }
  }

  const apiKey = process.env.HUGGINGFACE_API_KEY;
  const envModel = process.env.HUGGINGFACE_MODEL;
  const safeEnvModel =
    envModel && envModel !== "Qwen/Qwen2.5-7B-Instruct" ? envModel : null;

  if (!apiKey) {
    return {
      workload: deterministicFallbackParse(description),
      source: "smart-fallback",
      model: "built-in-parser",
      note: groqError
        ? `Used smart parser fallback — ${groqError}`
        : "GROQ_API_KEY is not set; used the built-in smart parser fallback.",
    };
  }

  const candidateModels = Array.from(
    new Set(
      [
        safeEnvModel,
        "google/gemma-3-4b-it",
        "Qwen/Qwen3.5-9B",
        "meta-llama/Llama-3.2-3B-Instruct",
        "meta-llama/Llama-3.1-8B-Instruct",
        "deepseek-ai/DeepSeek-V4.1-Flash",
      ].filter((m): m is string => Boolean(m))
    )
  );

  const errors: string[] = [];

  for (const candidateModel of candidateModels) {
    try {
      const response = await fetch(
        `https://router.huggingface.co/v1/chat/completions`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: candidateModel,
            temperature: 0.1,
            max_tokens: 500,
            messages: [
              { role: "system", content: SYSTEM_PROMPT },
              { role: "user", content: description },
            ],
          }),
          signal: AbortSignal.timeout(20000),
        }
      );

      if (!response.ok) {
        let detail = "";
        try {
          const errBody = await response.json();
          detail =
            errBody?.error?.message ||
            errBody?.error ||
            errBody?.message ||
            "";
        } catch {
          // ignore body parse errors
        }
        errors.push(`${candidateModel} → HTTP ${response.status}${detail ? `: ${detail}` : ""}`);
        continue;
      }

      const data = await response.json();
      const content: string = data?.choices?.[0]?.message?.content || "";
      const parsedJson = extractJsonObject(content);
      const validated = workloadInputSchema.safeParse(parsedJson);

      if (!validated.success) {
        errors.push(`${candidateModel} → invalid JSON schema`);
        continue;
      }

      return {
        workload: validated.data,
        source: "huggingface",
        model: candidateModel,
      };
    } catch (err) {
      errors.push(
        `${candidateModel} → ${err instanceof Error ? err.message : "request failed"}`
      );
    }
  }

  return {
    workload: deterministicFallbackParse(description),
    source: "smart-fallback",
    model: "built-in-parser",
    note: `Used built-in smart parser — ${errors[0] || "Unknown Hugging Face error"}`,
  };
}
