import { describe, expect, it } from "vitest";
import { clinicCases, outcomeOf } from "@/lib/analytics";
import type { MemoryRecord } from "@/lib/types";

const rec = (over: Partial<MemoryRecord>): MemoryRecord => ({
  id: "m1",
  documentId: "doc-1",
  source: "clinic",
  text: "",
  type: "world",
  date: null,
  learnedAt: null,
  tags: [],
  kind: "case",
  patientId: null,
  outcome: null,
  ...over,
});

describe("outcomeOf", () => {
  it("reads a known outcome tag", () => {
    expect(outcomeOf(["case", "outcome:improved"])).toBe("improved");
    expect(outcomeOf(["outcome:no_change"])).toBe("no_change");
  });

  it("returns null for missing or unknown outcomes", () => {
    expect(outcomeOf([])).toBeNull();
    expect(outcomeOf(["outcome:cured"])).toBeNull();
    expect(outcomeOf(["outcome:"])).toBeNull();
  });
});

describe("clinicCases", () => {
  it("groups memories from one document into one case", () => {
    const cases = clinicCases([
      rec({ id: "a", text: "short", date: "2026-06-02", learnedAt: "2026-06-03T10:00:00Z" }),
      rec({ id: "b", text: "the longest sentence here", outcome: "resolved", date: "2026-06-01", learnedAt: "2026-06-03T09:00:00Z" }),
      rec({ id: "c", documentId: "doc-2", text: "other case" }),
    ]);
    expect(cases).toHaveLength(2);
    const first = cases.find((c) => c.documentId === "doc-1")!;
    expect(first.memories).toBe(2);
    expect(first.outcome).toBe("resolved");
    expect(first.date).toBe("2026-06-01");
    expect(first.learnedAt).toBe("2026-06-03T09:00:00Z");
    expect(first.text).toBe("the longest sentence here");
  });

  it("keeps memories without a document id as separate cases", () => {
    const cases = clinicCases([rec({ id: "x", documentId: null }), rec({ id: "y", documentId: null })]);
    expect(cases.map((c) => c.documentId)).toEqual(["unit:x", "unit:y"]);
    expect(cases.every((c) => c.outcome === null)).toBe(true);
  });

  it("ignores non case memories", () => {
    expect(clinicCases([rec({ kind: "note" })])).toEqual([]);
  });
});
