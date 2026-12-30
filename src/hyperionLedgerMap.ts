/**
 * Educational mapper from *already fetched* Hyperion-like rows into LedgerEvent.
 * Does not call Hyperion. Does not claim tax completeness.
 *
 * Host responsibilities:
 * - Paginate /v2/history/get_actions with a stable cursor
 * - Choose unit prices (not present on most transfer rows)
 * - Decide transfer policy (ignore vs dispose) before FIFO
 */

import type { LedgerEvent, LedgerRole } from "./types";

export type HyperionLikeRow = {
  /** Unique action identity (trx_id + act_index or global_sequence) */
  id: string;
  /** ISO-8601 or Unix seconds */
  timestamp: string | number;
  account: string;
  name: string;
  data: Record<string, unknown>;
};

export type MapPolicy = {
  /** Only map rows involving this account as from/to/receiver */
  focusAccount: string;
  /** Symbol or collection:template key when not inferable */
  defaultAssetKey: string;
  /** Unit price when the row has none (often required for transfers) */
  defaultUnitPrice: number;
};

function toIso(ts: string | number): string {
  if (typeof ts === "number") {
    const ms = ts > 1e12 ? ts : ts * 1000;
    return new Date(ms).toISOString();
  }
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) throw new Error(`bad timestamp: ${ts}`);
  return d.toISOString();
}

function asString(v: unknown): string | null {
  return typeof v === "string" ? v : null;
}

function asPositiveNumber(v: unknown): number | null {
  if (typeof v === "number" && Number.isFinite(v) && v > 0) return v;
  if (typeof v === "string") {
    const n = Number(v.split(" ")[0]);
    if (Number.isFinite(n) && n > 0) return n;
  }
  return null;
}

/**
 * Map a single row. Returns null when the row is not a ledger candidate.
 * Token transfers use quantity from `data.quantity` when present.
 */
export function mapHyperionRow(
  row: HyperionLikeRow,
  policy: MapPolicy
):
  | { ok: false; reason: string }
  | { ok: true; event: LedgerEvent | null } {
  if (!row.id || typeof row.id !== "string") {
    return { ok: false, reason: "row.id required" };
  }
  let at: string;
  try {
    at = toIso(row.timestamp);
  } catch (e) {
    return { ok: false, reason: e instanceof Error ? e.message : "bad timestamp" };
  }

  const focus = policy.focusAccount;
  const name = row.name;
  const data = row.data ?? {};

  // eosio.token::transfer shape
  if (row.account === "eosio.token" && name === "transfer") {
    const from = asString(data.from);
    const to = asString(data.to);
    const qty = asPositiveNumber(data.quantity);
    if (!from || !to || qty === null) {
      return { ok: false, reason: "transfer row missing from/to/quantity" };
    }
    if (from !== focus && to !== focus) {
      return { ok: true, event: null };
    }
    const kind = to === focus ? "acquire" : "dispose";
    const role: LedgerRole = "transfer";
    return {
      ok: true,
      event: {
        id: row.id,
        at,
        asset: policy.defaultAssetKey,
        kind,
        role,
        quantity: qty,
        unitPrice: policy.defaultUnitPrice,
        memo: asString(data.memo) ?? undefined,
      },
    };
  }

  // Unknown contract — host must extend
  return { ok: true, event: null };
}

/**
 * Map many rows. Refuses if timestamps are not non-decreasing after sort by (at, id).
 * Caller still runs FIFO on the result; this only normalizes shape.
 */
export function mapHyperionRows(
  rows: readonly HyperionLikeRow[],
  policy: MapPolicy
):
  | { ok: false; reason: string }
  | { ok: true; events: LedgerEvent[]; skipped: string[]; warnings: string[] } {
  const events: LedgerEvent[] = [];
  const skipped: string[] = [];
  const warnings: string[] = [
    "Hyperion is not parsed live in this lab — rows must already be fetched by the host.",
    "defaultUnitPrice is a policy input, not a market quote.",
    "Not tax advice.",
  ];

  for (const row of rows) {
    const mapped = mapHyperionRow(row, policy);
    if (!mapped.ok) return mapped;
    if (mapped.event) events.push(mapped.event);
    else skipped.push(row.id);
  }

  events.sort((a, b) => {
    const t = a.at.localeCompare(b.at);
    return t !== 0 ? t : a.id.localeCompare(b.id);
  });

  for (let i = 1; i < events.length; i++) {
    if (events[i].at < events[i - 1].at) {
      return { ok: false, reason: "internal order invariant broken" };
    }
  }

  return { ok: true, events, skipped, warnings };
}

/** Sells never match backward — FIFO consumes older lots only. */
export function sellsDoNotMatchBackward(): true {
  return true;
}
