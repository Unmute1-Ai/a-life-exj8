import { createHash, randomUUID } from "node:crypto";

export type Modality = "text" | "voice" | "sign" | "switch" | "tap" | "assistive-technology" | "other";
export type EventKind = "observation" | "interpretation" | "evidence_link" | "challenge" | "human_interrupt" | "human_correction";
export type EvidenceRelation = "supports" | "contradicts" | "qualifies" | "context";
export type InteractionEnvelope = {
  modality: Modality;
  intent: "continue" | "interrupt" | "correct" | "redirect";
  content: string;
  interrupt: boolean;
  consentScope: "analysis-only";
};
export type Assessment = { id: string; label: string; role: string; output: string };
export type FabricEvent = {
  eventId: string; kind: EventKind; createdAt: string; actorId: string;
  payload: Record<string, unknown>; previousHash: string; eventHash: string;
};

function digest(value: string) { return createHash("sha256").update(value).digest("hex"); }
export function appendEvent(events: FabricEvent[], kind: EventKind, actorId: string, payload: Record<string, unknown>): FabricEvent {
  const body = { eventId: randomUUID(), kind, createdAt: new Date().toISOString(), actorId, payload,
    previousHash: events.at(-1)?.eventHash ?? "GENESIS" };
  const event = { ...body, eventHash: digest(JSON.stringify(body)) };
  events.push(event);
  return event;
}
export function verifyFabricChain(events: FabricEvent[]) {
  let previousHash = "GENESIS";
  for (const event of events) {
    const { eventHash, ...body } = event;
    if (body.previousHash !== previousHash || digest(JSON.stringify(body)) !== eventHash) return false;
    previousHash = eventHash;
  }
  return true;
}
function words(s: string) { return new Set((s.toLowerCase().match(/[a-z0-9']+/g) ?? []).filter(x => x.length > 2)); }
function lexicalDivergence(assessments: Assessment[]) {
  if (assessments.length < 2) return 0;
  const scores: number[] = [];
  for (let i = 0; i < assessments.length; i++) for (let j = i + 1; j < assessments.length; j++) {
    const a = words(assessments[i].output), b = words(assessments[j].output);
    const union = new Set([...a, ...b]);
    const intersection = [...a].filter(x => b.has(x)).length;
    scores.push(union.size ? 1 - intersection / union.size : 0);
  }
  return scores.reduce((a, b) => a + b, 0) / scores.length;
}
export function buildPluralEvidenceGraph(input: string, modality: Modality, assessments: Assessment[]) {
  const events: FabricEvent[] = [];
  const observationId = "obs-" + randomUUID();
  appendEvent(events, "observation", "human", {
    id: observationId, content: input, modality, source: "user",
    accessibilityImpact: 1, consentScope: "analysis-only"
  });
  const interpretations = assessments.map((assessment) => {
    const id = "int-" + assessment.id + "-" + randomUUID();
    appendEvent(events, "interpretation", assessment.id, {
      id, agentId: assessment.id, label: assessment.label, statement: assessment.output,
      confidence: null, uncertainty: null, rationale: assessment.role,
      epistemicNote: "No calibrated confidence score supplied; uncertainty remains unscored."
    });
    appendEvent(events, "evidence_link", "evidence-engine", {
      interpretationId: id, observationId, relation: "context" satisfies EvidenceRelation,
      strength: 1, note: "Interpretation is grounded in the submitted observation; this link does not prove it."
    });
    return { ...assessment, id, confidence: null, uncertainty: null, evidence: [observationId] };
  });
  const divergence = lexicalDivergence(assessments);
  for (const item of interpretations) {
    appendEvent(events, "challenge", "skeptic", {
      targetInterpretationId: item.id,
      question: "What evidence would falsify or materially change this interpretation?",
      reason: "Preserve the interpretation while requiring a path to disconfirmation."
    });
  }
  const inquiries = interpretations.map((item, index) => ({
    id: "q-" + index, target: item.id,
    question: `What observation would falsify or materially change the ${item.label} interpretation?`,
    uncertainty: 0.5, disagreement: divergence, relevance: 0.8,
    accessibilityImpact: item.id.toLowerCase().includes("access") ? 1 : 0.35,
    estimatedCost: 1
  }));
  inquiries.sort((a, b) => attentionScore(b) - attentionScore(a));
  return {
    observation: { id: observationId, content: input, modality },
    interpretations, inquiries, events, divergence,
    divergenceLabel: "lexical-divergence-proxy",
    chainValid: verifyFabricChain(events)
  };
}
export function attentionScore(item: { uncertainty: number; disagreement: number; relevance: number; accessibilityImpact: number; estimatedCost: number }) {
  return ((0.35 * item.uncertainty) + (0.35 * item.disagreement) +
    (0.30 * item.relevance) + item.accessibilityImpact) / Math.max(0.05, item.estimatedCost);
}
export function interruptFabric(events: FabricEvent[], envelope: InteractionEnvelope) {
  if (!verifyFabricChain(events)) throw new Error("Cannot append to an invalid event chain.");
  if (!envelope.interrupt || envelope.intent === "continue") throw new Error("An interrupt must explicitly redirect, correct, or interrupt.");
  if (envelope.consentScope !== "analysis-only") throw new Error("Unsupported consent scope.");
  const event = appendEvent(events, "human_interrupt", "human", envelope as unknown as Record<string, unknown>);
  return { event, planStatus: "interrupted" as const, historyPreserved: true as const,
    authority: "human" as const, effectsExecuted: false as const };
}
