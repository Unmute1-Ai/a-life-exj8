"use client";
import Link from "next/link";
import { useState } from "react";
import type { FabricEvent, Modality } from "@/lib/cognitive-fabric";
import styles from "./fabric.module.css";
type Result = {
  observation: { id: string; content: string; modality: string };
  interpretations: { id: string; label: string; output: string; confidence: number | null; uncertainty: number | null; evidence: string[] }[];
  inquiries: { id: string; question: string; target: string }[];
  events: FabricEvent[]; divergence: number; divergenceLabel: string; chainValid: boolean;
  researchNote: string; authority: { optimizerCanAuthorize: boolean; executionAllowed: boolean; humanIsAuthorityHolder: boolean };
};
const modalities: Modality[] = ["text","voice","sign","switch","tap","assistive-technology"];
export default function FabricClient() {
 const [input,setInput]=useState("The building is open, but the accessible entrance is locked.");
 const [modality,setModality]=useState<Modality>("text");
 const [result,setResult]=useState<Result|null>(null);
 const [busy,setBusy]=useState(false); const [status,setStatus]=useState("Ready. No analysis has run.");
 const [error,setError]=useState("");
 async function run(){setBusy(true);setError("");setStatus("Running independent perspectives. Preserving disagreement.");try{
  const r=await fetch("/api/fabric",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({input,modality})});
  const d=await r.json();if(!r.ok)throw new Error(d.message||d.error||"Fabric run failed");
  setResult(d);localStorage.setItem("u1-fabric-last-run",JSON.stringify(d));setStatus("Four perspectives returned. No consensus or authority was fabricated.");
 }catch(e){setError(e instanceof Error?e.message:"Unable to run.");setStatus("Run failed. No substitute output was generated.");}finally{setBusy(false)}}
 async function interrupt(){try{if(!result){setStatus("Run a situation first. There is no active plan to interrupt.");return;}
  const r=await fetch("/api/fabric",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({mode:"interrupt",events:result.events,modality,content:"Human interrupted and redirected the current analysis."})});
  const d=await r.json();if(!r.ok)throw new Error(d.message||"Interrupt failed");
  setResult({...result,events:[...result.events,d.event]});setStatus("Interruption recorded. Previous interpretations remain in the event history.");
 }catch(e){setStatus(e instanceof Error?e.message:"Interrupt failed.");}}
 function exportRun(){if(!result)return;const blob=new Blob([JSON.stringify(result,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="u1-cognitive-fabric-run.json";a.click();URL.revokeObjectURL(url);}
 return <main className={styles.shell}>
  <a className={styles.skip} href="#fabric-main">Skip to main content</a>
  <header className={styles.header}><Link href="/" className={styles.back}>← U1 ORGANISM</Link><p className={styles.kicker}>UNMUTE1AI / RESEARCH SYSTEMS</p><h1>Cognitive <em>Fabric</em></h1>
   <p className={styles.lede}>A system that can hold competing interpretations without pretending they are the same thing.</p>
   <div className={styles.rule}>ACCESSIBILITY FIRST <span>·</span> INTERPRETATION ≠ AUTHORIZATION <span>·</span> HUMAN INTERRUPT ALWAYS WINS</div>
  </header>
  <section id="fabric-main" className={styles.panel} aria-labelledby="input-title">
   <p className={styles.kicker}>01 / OBSERVATION</p><h2 id="input-title">Give the system a situation</h2>
   <label htmlFor="fabric-input">Observation or question</label><textarea id="fabric-input" value={input} onChange={e=>setInput(e.target.value)} maxLength={6000} rows={4}/>
   <label htmlFor="fabric-modality">Communication modality</label><select id="fabric-modality" value={modality} onChange={e=>setModality(e.target.value as Modality)}>{modalities.map(m=><option key={m} value={m}>{m}</option>)}</select>
   <div className={styles.actions}><button onClick={run} disabled={busy||!input.trim()}>{busy?"PROCESSING…":"RUN FOUR PERSPECTIVES ↗"}</button><button className={styles.secondary} onClick={interrupt} disabled={!result}>INTERRUPT / REDIRECT</button></div>
   <p className={styles.status} role="status" aria-live="polite" aria-atomic="true">{status}</p>{error&&<p className={styles.error}>{error}</p>}
  </section>
  {result&&<section className={styles.panel} aria-labelledby="graph-title">
   <div className={styles.head}><div><p className={styles.kicker}>02 / PLURAL EVIDENCE GRAPH</p><h2 id="graph-title">Interpretations stay separate</h2></div><span className={styles.valid}>{result.chainValid?"CHAIN VALID":"CHAIN INVALID"}</span></div>
   <p className={styles.note}>Surface divergence proxy: {Math.round(result.divergence*100)}%. This is lexical difference, not a calibrated measure of semantic disagreement.</p>
   <div className={styles.cards}>{result.interpretations.map(x=><article className={styles.card} key={x.id}><h3>{x.label}</h3><p>{x.output}</p><small>Confidence: unscored · Uncertainty: unscored</small><small>Evidence lineage: {x.evidence.join(", ")}</small></article>)}</div>
   <div className={styles.questions}><div><p className={styles.kicker}>03 / NEXT INQUIRIES</p><h3>Questions worth investigating</h3>{result.inquiries.map((q,i)=><div className={styles.question} key={q.id}><b>0{i+1}</b><p>{q.question}</p></div>)}</div>
    <div><p className={styles.kicker}>04 / AUTHORITY BOUNDARY</p><h3>Optimizer cannot authorize</h3><p>Human authority holder: {String(result.authority.humanIsAuthorityHolder)}</p><p>External execution: disabled</p><p>Confidence and consensus never grant permission.</p></div></div>
   <p className={styles.note}>{result.researchNote}</p><details><summary>Inspect event chain and raw graph</summary><pre>{JSON.stringify(result,null,2)}</pre></details>
   <button className={styles.secondary} onClick={exportRun}>EXPORT RECEIPT / GRAPH JSON</button>
  </section>}
  <footer>U1 COGNITIVE FABRIC · RESEARCH PROTOTYPE · NO EXTERNAL ACTIONS</footer>
 </main>;
}
