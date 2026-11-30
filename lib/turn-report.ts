export type TurnExpert = { id: string; label: string; output: string };
export type TurnResult = {
  requestId: string;
  answer: string;
  experts: TurnExpert[];
  routing: string[];
  authority: { state: string; executionAllowed: boolean; note: string };
  receipt: { algorithm: string; digest: string };
  provider: string;
};
export type TurnReportFormat = "markdown" | "json";

export function turnReportFileName(result: TurnResult, format: TurnReportFormat): string {
  return `u1-turn-report-${result.requestId}.${format === "json" ? "json" : "md"}`;
}

// Pure: same result in, same report text out. No clock, no DOM — the timestamp
// comes from the caller so the unit tests stay deterministic.
export function formatTurnReportMarkdown(result: TurnResult, generatedAt = new Date().toISOString()): string {
  const lines = [
    "# U1 Organism — Turn Report",
    "",
    `- Request ID: ${result.requestId}`,
    `- Model provider: ${result.provider}`,
    `- Generated: ${generatedAt}`,
    "",
    "## Integrated assessment",
    "",
    result.answer,
    "",
    `## Specialist signals (${result.experts.length} active)`,
    "",
    ...result.experts.flatMap((expert) => [
      `### ${expert.label} (${expert.id})`,
      "",
      expert.output,
      "",
    ]),
    "## Routing",
    "",
    result.routing.map((id, i) => `${i + 1}. ${id}`).join("\n"),
    "",
    "## Authority state",
    "",
    `- State: ${result.authority.state}`,
    `- Execution allowed: ${result.authority.executionAllowed}`,
    `- Note: ${result.authority.note}`,
    "",
    `## Glass Box receipt (${result.receipt.algorithm})`,
    "",
    `Digest: ${result.receipt.digest}`,
    "",
    "Advisory only. Intelligence recommends; authority decides.",
    "",
  ];
  return lines.join("\n");
}

export function formatTurnReportJson(result: TurnResult): string {
  return JSON.stringify(result, null, 2);
}

// The one side effect: build the blob and hand it to the browser's download
// machinery. Everything it needs is already held by the client.
export function downloadTurnReport(result: TurnResult, format: TurnReportFormat): void {
  const content = format === "json" ? formatTurnReportJson(result) : formatTurnReportMarkdown(result);
  const blob = new Blob([content], { type: format === "json" ? "application/json" : "text/markdown" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = turnReportFileName(result, format);
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
