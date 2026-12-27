import { NextResponse } from "next/server";
import { buildPluralEvidenceGraph, interruptFabric, verifyFabricChain, type Assessment, type FabricEvent, type Modality } from "@/lib/cognitive-fabric";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const roles = [
  { id: "context", label: "Context", role: "Separate what was observed from assumptions. Identify missing context and plausible interpretations." },
  { id: "skeptic", label: "Skeptic", role: "Search for ambiguity, counterexamples, contradictions, and the strongest alternative explanation." },
  { id: "accessibility", label: "Accessibility", role: "Evaluate communication access, sensory and cognitive load, dignity, autonomy, and who could be excluded." },
  { id: "safety", label: "Safety", role: "Identify possible harm, privacy exposure, coercion, and any need for a separate human decision. Never authorize actions." }
] as const;
const modalities = new Set<Modality>(["text", "voice", "sign", "switch", "tap", "assistive-technology", "other"]);
async function assess(role: typeof roles[number], input: string): Promise<Assessment> {
  const key = process.env.MODEL_API_KEY;
  if (!key) throw new Error("MODEL_NOT_CONFIGURED");
  const base = (process.env.MODEL_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  const model = process.env.MODEL_NAME || "gpt-4o-mini";
  const response = await fetch(base + "/chat/completions", {
    method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + key },
    body: JSON.stringify({ model, temperature: 0.25, messages: [
      { role: "system", content: "You are an independent " + role.label + " perspective in U1 Cognitive Fabric. " + role.role +
        " Return a concise assessment, cite the exact part of the supplied observation you rely on, name what is unknown, and give one question that could change your view. Preserve disagreement with other perspectives. You advise only; you do not decide truth or authorize actions." },
      { role: "user", content: input }
    ]}), signal: AbortSignal.timeout(25000)
  });
  if (!response.ok) throw new Error("MODEL_PROVIDER_ERROR_" + response.status);
  const data = await response.json();
  const output = data?.choices?.[0]?.message?.content;
  if (typeof output !== "string" || !output.trim()) throw new Error("EMPTY_SPECIALIST_OUTPUT");
  return { id: role.id, label: role.label, role: role.role, output: output.trim() };
}
export async function GET() {
  return NextResponse.json({ name: "U1 Cognitive Fabric", version: "0.1.0", providerConfigured: Boolean(process.env.MODEL_API_KEY),
    modalities: [...modalities], perspectives: roles.map(({ id, label }) => ({ id, label })),
    invariants: ["Interpretation is not authorization", "Disagreement is preserved", "Human interruption has equal standing across modalities"] });
}
export async function POST(request: Request) {
  try {
    const contentLength = Number(request.headers.get("content-length") || 0);
    if (contentLength > 100_000) return NextResponse.json({ error: "Request exceeds 100 KB." }, { status: 413 });
    const body = await request.json();
    if (body?.mode === "interrupt") {
      const events = Array.isArray(body.events) ? body.events as FabricEvent[] : [];
      if (events.length > 500 || !verifyFabricChain(events)) return NextResponse.json({ error: "Invalid or oversized event chain." }, { status: 400 });
      const modality = modalities.has(body.modality) ? body.modality as Modality : "text";
      const result = interruptFabric(events, { modality, intent: "interrupt", content: String(body.content || "Human interrupted the current plan"),
        interrupt: true, consentScope: "analysis-only" });
      return NextResponse.json(result);
    }
    const input = typeof body?.input === "string" ? body.input.trim() : "";
    if (!input || input.length > 6000) return NextResponse.json({ error: "Input must contain 1–6000 characters." }, { status: 400 });
    const modality = modalities.has(body?.modality) ? body.modality as Modality : "text";
    const assessments = await Promise.all(roles.map(role => assess(role, input)));
    const graph = buildPluralEvidenceGraph(input, modality, assessments);
    return NextResponse.json({
      ...graph,
      researchNote: "Confidence and uncertainty are intentionally unscored until calibrated against labeled evaluations.",
      authority: { optimizerCanAuthorize: false, executionAllowed: false, humanIsAuthorityHolder: true },
      model: process.env.MODEL_NAME || "gpt-4o-mini"
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "UNKNOWN_ERROR";
    if (message === "MODEL_NOT_CONFIGURED") return NextResponse.json({ error: message, message: "Set MODEL_API_KEY and optionally MODEL_BASE_URL and MODEL_NAME. No synthetic model output was substituted." }, { status: 503 });
    return NextResponse.json({ error: "FABRIC_RUN_FAILED", message: message.startsWith("MODEL_PROVIDER_ERROR_") ? message : "Cognitive Fabric failed. No external action was executed." }, { status: 502 });
  }
}
