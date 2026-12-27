import { describe, expect, it } from "vitest";
import { appendEvent, buildPluralEvidenceGraph, verifyFabricChain, interruptFabric, type FabricEvent } from "./cognitive-fabric";
const assessments = [
 {id:"context",label:"Context",role:"Separate facts from assumptions.",output:"The site is open but entry may be blocked."},
 {id:"skeptic",label:"Skeptic",role:"Find alternative explanations.",output:"Open may refer only to hours, not every entrance."},
 {id:"accessibility",label:"Accessibility",role:"Evaluate access and autonomy.",output:"A locked accessible entrance may deny an accessible route."},
 {id:"safety",label:"Safety",role:"Identify risks.",output:"Do not infer an alternative safe route without evidence."}
];
describe("U1 Cognitive Fabric",()=>{
 it("preserves independent interpretations",()=>{const g=buildPluralEvidenceGraph("The accessible entrance is locked.","text",assessments);expect(g.interpretations).toHaveLength(4);expect(g.events.length).toBeGreaterThan(4);});
 it("records a challenge for each interpretation",()=>{const g=buildPluralEvidenceGraph("test","text",assessments);expect(g.events.filter(e=>e.kind==="challenge")).toHaveLength(4);});
 it("produces a verifiable hash chain",()=>{const g=buildPluralEvidenceGraph("test","text",assessments);expect(verifyFabricChain(g.events)).toBe(true);});
 it("detects tampering",()=>{const g=buildPluralEvidenceGraph("test","text",assessments);const e=[...g.events] as FabricEvent[];e[0]={...e[0],actorId:"tampered"};expect(verifyFabricChain(e)).toBe(false);});
 it("records human interruption without deleting history",()=>{const g=buildPluralEvidenceGraph("test","text",assessments);const prior=g.events.length;const r=interruptFabric(g.events,{modality:"switch",intent:"interrupt",content:"Stop",interrupt:true,consentScope:"analysis-only"});expect(r.planStatus).toBe("interrupted");expect(g.events.length).toBe(prior+1);expect(verifyFabricChain(g.events)).toBe(true);});
 it("does not authorize external actions",()=>{const g=buildPluralEvidenceGraph("test","text",assessments);expect(g.events.some(e=>e.kind==="human_interrupt")).toBe(false);});
});
