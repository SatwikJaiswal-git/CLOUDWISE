import { neon } from "@neondatabase/serverless";
import crypto from "node:crypto";
import type { EstimateResult } from "./engine";
import type { WorkloadInput } from "./validation";

export interface SavedScenarioRecord {
  id: string;
  name: string;
  input: WorkloadInput;
  result: EstimateResult;
  createdAt: string;
}

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super(
      "Cloud database is not configured. Please set DATABASE_URL (Neon Postgres) in your environment variables."
    );
    this.name = "DatabaseNotConfiguredError";
  }
}

function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new DatabaseNotConfiguredError();
  }
  return neon(url);
}

let schemaReady = false;

async function ensureSchema() {
  if (schemaReady) return;
  const sql = getSql();
  await sql`
    CREATE TABLE IF NOT EXISTS scenarios (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      input_json JSONB NOT NULL,
      result_json JSONB NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  schemaReady = true;
}

export async function createScenario(
  input: WorkloadInput,
  result: EstimateResult
): Promise<SavedScenarioRecord> {
  await ensureSchema();
  const sql = getSql();
  const id = crypto.randomBytes(5).toString("hex"); // short shareable 10-char URL id

  const rows = await sql`
    INSERT INTO scenarios (id, name, input_json, result_json)
    VALUES (${id}, ${input.name}, ${JSON.stringify(input)}::jsonb, ${JSON.stringify(result)}::jsonb)
    RETURNING id, name, input_json, result_json, created_at
  `;

  const row = rows[0];
  return {
    id: row.id as string,
    name: row.name as string,
    input: row.input_json as WorkloadInput,
    result: row.result_json as EstimateResult,
    createdAt: new Date(row.created_at as string).toISOString(),
  };
}

export async function listScenarios(limit = 50): Promise<SavedScenarioRecord[]> {
  await ensureSchema();
  const sql = getSql();

  const rows = await sql`
    SELECT id, name, input_json, result_json, created_at
    FROM scenarios
    ORDER BY created_at DESC
    LIMIT ${limit}
  `;

  return rows.map((row) => ({
    id: row.id as string,
    name: row.name as string,
    input: row.input_json as WorkloadInput,
    result: row.result_json as EstimateResult,
    createdAt: new Date(row.created_at as string).toISOString(),
  }));
}

export async function getScenarioById(
  id: string
): Promise<SavedScenarioRecord | null> {
  await ensureSchema();
  const sql = getSql();

  const rows = await sql`
    SELECT id, name, input_json, result_json, created_at
    FROM scenarios
    WHERE id = ${id}
    LIMIT 1
  `;

  if (rows.length === 0) return null;
  const row = rows[0];
  return {
    id: row.id as string,
    name: row.name as string,
    input: row.input_json as WorkloadInput,
    result: row.result_json as EstimateResult,
    createdAt: new Date(row.created_at as string).toISOString(),
  };
}

export async function deleteScenarioById(id: string): Promise<boolean> {
  await ensureSchema();
  const sql = getSql();

  const rows = await sql`
    DELETE FROM scenarios
    WHERE id = ${id}
    RETURNING id
  `;
  return rows.length > 0;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}
