/**
 * Simple JSON-file based database using only Node.js built-ins.
 * No native compilation required — works on all platforms.
 *
 * Stores data as a JSON file, with an in-memory cache for fast reads.
 * Suitable for development/demo. For production scale, swap to PostgreSQL.
 */

import fs from 'fs';
import path from 'path';
import { config } from '../config';

// ── Schema ───────────────────────────────────────────────────────

export interface DiagnosisRecord {
  id: string;
  created_at: string;
  crop: string;
  probable_issue: string;
  confidence: number;
  severity: string;
  symptoms: string;
  possible_causes: string;
  recommended_actions: string;
  prevention: string;
  treatment_guidance: string;
  follow_up: string;
  uncertainty: string | null;
  weather_location: string | null;
  weather_summary: string | null;
  advisory_summary: string;
  is_demo: boolean;
}

interface DbData {
  diagnosis_history: DiagnosisRecord[];
}

// ── In-memory state ──────────────────────────────────────────────

let dbPath = '';
let data: DbData = { diagnosis_history: [] };
let initialized = false;

// ── Init ─────────────────────────────────────────────────────────

export function initDb(): void {
  dbPath = path.resolve(config.db.path);
  const dbDir = path.dirname(dbPath);

  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  if (fs.existsSync(dbPath)) {
    try {
      const raw = fs.readFileSync(dbPath, 'utf-8');
      data = JSON.parse(raw) as DbData;
      if (!Array.isArray(data.diagnosis_history)) {
        data.diagnosis_history = [];
      }
    } catch {
      console.warn('[DB] Failed to parse existing DB file, starting fresh.');
      data = { diagnosis_history: [] };
    }
  } else {
    data = { diagnosis_history: [] };
    persist();
  }

  initialized = true;
}

function persist(): void {
  try {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('[DB] Failed to persist data:', err instanceof Error ? err.message : err);
  }
}

function ensureInitialized(): void {
  if (!initialized) {
    throw new Error('Database not initialized. Call initDb() first.');
  }
}

// ── CRUD Helpers ─────────────────────────────────────────────────

export function insertDiagnosis(record: DiagnosisRecord): void {
  ensureInitialized();
  data.diagnosis_history.push(record);
  persist();
}

export function getHistory(
  page: number,
  pageSize: number
): { records: DiagnosisRecord[]; total: number } {
  ensureInitialized();
  const all = [...data.diagnosis_history].reverse(); // newest first
  const total = all.length;
  const offset = (page - 1) * pageSize;
  const records = all.slice(offset, offset + pageSize);
  return { records, total };
}

export function getDiagnosisById(id: string): DiagnosisRecord | null {
  ensureInitialized();
  return data.diagnosis_history.find((r) => r.id === id) ?? null;
}

export function closeDb(): void {
  initialized = false;
}
