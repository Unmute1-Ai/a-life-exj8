// @vitest-environment happy-dom
import { describe, expect, it, vi } from "vitest";
import {
  downloadTurnReport,
  formatTurnReportJson,
  formatTurnReportMarkdown,
  turnReportFileName,
  type TurnResult,
} from "./turn-report";

const result: TurnResult = {
  requestId: "3f9d2b6a-1111-4c22-8e55-a1b2c3d4e5f6",
  answer: "Integrated assessment body with evidence and uncertainty.",
  experts: [
    { id: "context", label: "Context", output: "Context specialist assessment." },
    { id: "pattern", label: "Pattern", output: "Pattern specialist assessment." },
    { id: "safety", label: "Safety", output: "Safety specialist assessment." },
  ],
  routing: ["context", "pattern", "safety"],
  authority: {
    state: "ADVISORY_ONLY",
    executionAllowed: false,
    note: "No action executed. Digest is integrity metadata, not proof of truth or authorization.",
  },
  receipt: {
    algorithm: "SHA-256",
    digest: "9a1f4c0b7e2d3a5b6c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b",
  },
  provider: "gpt-4o-mini",
};

const GENERATED_AT = "2026-11-30T00:00:00.000Z";

describe("formatTurnReportMarkdown", () => {
  it("contains the receipt digest verbatim", () => {
    const report = formatTurnReportMarkdown(result, GENERATED_AT);
    expect(report).toContain(`Digest: ${result.receipt.digest}`);
  });

  it("contains every part of the result object", () => {
    const report = formatTurnReportMarkdown(result, GENERATED_AT);
    expect(report).toContain(result.requestId);
    expect(report).toContain(result.answer);
    expect(report).toContain(result.provider);
    for (const expert of result.experts) {
      expect(report).toContain(expert.label);
      expect(report).toContain(expert.output);
    }
    for (const routed of result.routing) {
      expect(report).toContain(routed);
    }
    expect(report).toContain(result.authority.state);
    expect(report).toContain(result.authority.note);
    expect(report).toContain("Execution allowed: false");
    expect(report).toContain(result.receipt.algorithm);
  });

  it("is deterministic for a fixed timestamp", () => {
    expect(formatTurnReportMarkdown(result, GENERATED_AT)).toBe(
      formatTurnReportMarkdown(result, GENERATED_AT),
    );
  });
});

describe("formatTurnReportJson", () => {
  it("round-trips the full result object without loss", () => {
    expect(JSON.parse(formatTurnReportJson(result))).toEqual(result);
  });

  it("contains the receipt digest verbatim", () => {
    expect(formatTurnReportJson(result)).toContain(result.receipt.digest);
  });
});

describe("turnReportFileName", () => {
  it("names the file after the request id with the right extension", () => {
    expect(turnReportFileName(result, "markdown")).toBe(
      "u1-turn-report-3f9d2b6a-1111-4c22-8e55-a1b2c3d4e5f6.md",
    );
    expect(turnReportFileName(result, "json")).toBe(
      "u1-turn-report-3f9d2b6a-1111-4c22-8e55-a1b2c3d4e5f6.json",
    );
  });
});

describe("downloadTurnReport", () => {
  it("hands the browser a blob-URL anchor with the report filename", () => {
    const click = vi.fn();
    const anchor = { href: "", download: "", click, remove: vi.fn() } as unknown as HTMLAnchorElement;
    const createElement = vi.spyOn(document, "createElement").mockReturnValue(anchor);
    const appendChild = vi.spyOn(document.body, "appendChild").mockImplementation((el) => el);
    const createObjectURL = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:mock-url");
    const revokeObjectURL = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});

    try {
      downloadTurnReport(result, "json");

      expect(createObjectURL).toHaveBeenCalledOnce();
      expect(anchor.download).toBe(turnReportFileName(result, "json"));
      expect(anchor.href).toBe("blob:mock-url");
      expect(click).toHaveBeenCalledOnce();
      expect(revokeObjectURL).toHaveBeenCalledWith("blob:mock-url");
      expect(appendChild).toHaveBeenCalledOnce();
    } finally {
      createElement.mockRestore();
      appendChild.mockRestore();
      createObjectURL.mockRestore();
      revokeObjectURL.mockRestore();
    }
  });
});
