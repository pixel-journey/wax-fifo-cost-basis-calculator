import { describe, expect, it } from "vitest";
import {
  mapHyperionRows,
  sellsDoNotMatchBackward,
} from "./hyperionLedgerMap";

describe("hyperionLedgerMap", () => {
  it("maps transfers relative to focus and sorts by time", () => {
    const mapped = mapHyperionRows(
      [
        {
          id: "b",
          timestamp: "2024-02-01T00:00:00.000Z",
          account: "eosio.token",
          name: "transfer",
          data: {
            from: "market",
            to: "alice",
            quantity: "10.00000000 WAX",
            memo: "buy",
          },
        },
        {
          id: "a",
          timestamp: "2024-01-01T00:00:00.000Z",
          account: "eosio.token",
          name: "transfer",
          data: {
            from: "alice",
            to: "bob",
            quantity: "2.00000000 WAX",
            memo: "",
          },
        },
      ],
      {
        focusAccount: "alice",
        defaultAssetKey: "WAX",
        defaultUnitPrice: 0.05,
      }
    );
    expect(mapped.ok).toBe(true);
    if (mapped.ok) {
      expect(mapped.events).toHaveLength(2);
      expect(mapped.events[0].id).toBe("a");
      expect(mapped.events[0].kind).toBe("dispose");
      expect(mapped.events[1].kind).toBe("acquire");
      expect(mapped.warnings.some((w) => w.includes("tax"))).toBe(true);
    }
    expect(sellsDoNotMatchBackward()).toBe(true);
  });
});
