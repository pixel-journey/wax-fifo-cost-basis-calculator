# Education — oldest lots first

> **Rung:** `npm test` passes. The ledger is an argument. Hyperion is not parsed. This is **not** tax, legal, or accounting advice.  
> **The test is the rule.** Dust floors: [px-token-dust-truncation-visualizer](https://github.com/pixel-journey/px-token-dust-truncation-visualizer).

## Learning outcomes

| Level | After this file |
| --- | --- |
| Beginner | Match a sale against the oldest open lot |
| Intermediate | Multi-lot sells, same-timestamp id order, asset isolation |
| Masterclass | Refuse to call this a tax report or Hyperion parse |

---

## Beginner — one scene

| Ledger | Locked result |
| --- | --- |
| Buy 2 at 10, buy 1 at 12, sell 1 at 15 | realized gain `5` (lot `a` at cost 10) |
| Buy 1 at 10, buy 1 at 20, sell 2 at 30 | gain `30` |
| Sell before any buy | no match, gain `0` |

```bash
npm test
```

---

## Intermediate

| Rule | Detail |
| --- | --- |
| Match order | oldest open lot first |
| Same timestamp | ties break by id, not input order |
| Assets | WAX and `nft:1` do not mix |
| Quantity 0 | throws |
| Mint at price 0 | skipped unless `mintBasis: "zero"` |

### Attack → test

| Attack | Lab behavior |
| --- | --- |
| Match sell backward to later lots | refused |
| Mix NFT lots into WAX sell | asset isolation |
| Treat skipped mint as cost 0 | only with explicit policy |

### Exercises

1. Buy 2@10, buy 1@12, sell 1@15 — gain? (**5**.)  
2. Sell with no open lots — gain? (**0**.)  
3. Is this tax advice? (**No**.)

---


## Average cost is a different number

Same lots, oldest first: 2 at unit cost 10, then 1 at unit cost 12. Sale price 15.

| Sale | FIFO | Average, unreduced |
| --- | --- | --- |
| 1 unit | `5` | `13/3` |
| 2 units | `10` | `26/3` |
| 2 units, and that was the only lot, cost 10 | `10` | `20/2` |

`20/2` is the same gain as `10`. The denominator stays the quantity you held, so the fraction is not reduced to `10/1`. `13/3` is not `5`. Labeling the average as FIFO is the mistake. [AVERAGE-IS-NOT-FIFO.md](AVERAGE-IS-NOT-FIFO.md). `src/average.ts` does not replace `runFifo`, and it is still not tax advice.

## Masterclass

Hyperion history, jurisdiction rules, and report formats are outside this pure matcher. Self-transfers and unknown-basis mints are skipped unless policy says otherwise.

---

## What this course will not teach

- Live Hyperion parsing
- Tax forms or legal findings
- That realized gain is a chain balance change
