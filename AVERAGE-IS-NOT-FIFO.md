# Average cost is not FIFO

Lots, oldest first:

| Lot | Quantity | Unit cost |
| --- | --- | --- |
| first | 2 | 10 |
| second | 1 | 12 |

You sell at 15. Held quantity is 3. Total cost is `2 * 10 + 1 * 12 = 32`.

## FIFO

The oldest lot is used up before the next one is touched.

| You sell | Lots consumed | Gain |
| --- | --- | --- |
| 1 | 1 from the lot at 10 | `15 - 10 = 5` |
| 2 | 2 from the lot at 10 | `2 * (15 - 10) = 10` |

The lot at 12 is still open after either of those sales. `fifoGain` is that integer. It does not blend the 12 into the sale.

## Average cost

One blended cost. The gain is an unreduced fraction whose denominator is the quantity you held before the sale:

`(sellQty * sellPrice * held - sellQty * totalCost) / held`

| You sell | Fraction | Why |
| --- | --- | --- |
| 1 | `13/3` | `(15 * 3 - 32) / 3` |
| 2 | `26/3` | `(30 * 3 - 2 * 32) / 3` |

`13/3` is not `5`. `26/3` is not `10`. If a report says FIFO and the number is `13/3`, it used the blended cost.

## When they agree

One lot only: 2 at unit cost 10, sell both at 15.

FIFO gain is `10`. Average gain is `20/2`. That is the same `10`, and the denominator stays `2` because the function does not reduce. Agreement means the value matches, not that the written fraction is the integer `10/1`.

A sale larger than the open lots throws. There is no silent zero-cost remainder in this file.

## What this file is not

`src/average.ts` does not read a ledger, does not parse Hyperion, and does not replace `runFifo`. Transfers, mints, and the micro-unit matcher stay in `src/fifo.ts`.

This is not tax, legal, or accounting advice. A jurisdiction that wants average cost, specific identification, or something else will not be satisfied by either function. The only claim is that these two arithmetic rules disagree on two lots with different unit costs.
