# Hyperion rows → LedgerEvent (host-fed)

> **Trust:** `educational-reference`. `src/hyperionLedgerMap.ts` does **not** call Hyperion.

| Responsibility | Who |
| --- | --- |
| `/v2/history/get_actions` pagination + cursor | Host |
| Stable `id` (trx + act index or global sequence) | Host |
| Unit prices on transfer rows | Host / policy |
| `transfer: ignore \| dispose` before FIFO | Host + `FifoPolicy` |
| Lot matching | `fifo.ts` |

```ts
const mapped = mapHyperionRows(rows, {
  focusAccount: "alice",
  defaultAssetKey: "WAX",
  defaultUnitPrice: 0.05, // policy, not a live quote
});
if (mapped.ok) {
  // feed mapped.events into runFifo(...)
}
```

## Honesty gates

- Not tax, legal, or accounting advice.
- Sells do **not** match backward.
- Mint without cost stays a policy choice (`mintBasis`), not a chain fact.
- Average cost is a different method — see [AVERAGE-IS-NOT-FIFO.md](../AVERAGE-IS-NOT-FIFO.md).

## What this page will not claim

- Complete coverage of AtomicMarket fills, packs, or blends.
- Live endpoint health or rate-limit strategy (see endpoint switcher labs).
- A broadcast from this repository.
