# U1 Organism v0.1.0

Unmute1AI's adaptive intelligence organism. The architecture coordinates perception, application-level Mixture of Experts (MoE), Mixture of Agents (MoA) synthesis, falsification, experience, and U1Si-Q authority. U1Si-Q is an organism subsystem, not a firewall metaphor.

## Visual walkthrough

![First screen: the U1 Organism hero and live system map (Perception, MoE routing, MoA synthesis, Falsification, Experience, U1Si-Q)](docs/walkthrough/01-home-system-map.png)
First screen: the hero and live system map, with the U1 core shown as "Standing by".

![Interaction section with the "Model provider not configured" status and the provider-connection notice](docs/walkthrough/02-interaction-provider-notice.png)
The interaction section with no `MODEL_API_KEY` set: the status badge says the provider is not configured and a notice explains that the build will not make up model output.

![Starting point 03 loaded into the input box, character counter at 103/6000 and the Run Organism button enabled](docs/walkthrough/03-starting-point-selected.png)
Clicking a starting point fills the input, updates the character counter and enables Run Organism.

![Turn not completed card: model provider is not connected, no synthetic answer substituted, no action executed](docs/walkthrough/04-turn-not-completed.png)
Running a turn without a provider fails closed: the API returns 503 and the UI shows "Turn not completed" with no synthetic answer and no action executed.

![Mixture of Experts specialist list, Mixture of Agents steps and the Experience ledger awaiting verified experience](docs/walkthrough/05-experts-agents-ledger.png)
The architecture panels: six available specialists (Mixture of Experts), the four-step Mixture of Agents flow, and the Experience ledger, which waits for verified outcomes.

![Mobile view at 390x844 of the interaction section with the stacked composer and starting points](docs/walkthrough/06-mobile-interaction.png)
Mobile layout (390x844): the interaction section stacks into a single column.

Captured 2026-12-28 from a local production build (`npm install && npm run build && npx next start -p 5220`) with headless Microsoft Edge driven by Playwright at 1280x800 (mobile 390x844). No model provider was configured, so the organism output (integrated assessment, specialist signals, SHA-256 receipt and turn-report download) is not shown; it needs `MODEL_API_KEY`.

## Implemented
- Responsive organism operator UI.
- Server-side specialist routing across Context, Pattern, Prediction, Critic, Safety, and Accessibility.
- Specialist assessments synthesized through a separate MoA pass.
- OpenAI-compatible chat-completions provider adapter.
- Explicit missing-provider/error states; no fabricated model outputs.
- Advisory-only execution posture: model responses cannot execute actions or grant permissions.
- SHA-256 digest receipt with explicit limitations.

## Run locally
Requires Node.js 20.9+ (Node 24 recommended) and npm.

```bash
npm install
cp .env.example .env.local
# Set MODEL_API_KEY in .env.local
npm run dev
```

Open http://localhost:3000. Optional environment values: `MODEL_BASE_URL` (defaults to https://api.openai.com/v1) and `MODEL_NAME` (defaults to gpt-4o-mini). Keep credentials server-side and never use NEXT_PUBLIC_ for secrets.

## API
- `GET /api/organism/turn`: provider readiness and specialist list.
- `POST /api/organism/turn`: accepts `{ "input": "..." }`, returns routed specialists, synthesis, advisory authority state, and a SHA-256 digest.
- `POST /api/organism/synthesize`: server-to-server MJ + Jake synthesis. Accepts the original input plus independent MJ and Jake assessments. Requires `Authorization: Bearer <COMPANION_SHARED_SECRET>`.

## Companion integration
The Myelin API calls the synthesis endpoint after the user selects Together and provides one-turn consent. Set `COMPANION_SHARED_SECRET` on this deployment and the identical value as `MJ_ORGANISM_COMPANION_TOKEN` on the Myelin API server. The endpoint fails closed when the credential or model provider is missing.

## Invariants and limitations
**Intelligence recommends. Authority decides.** Confidence and specialist consensus never grant permissions. Real execution requires a separately implemented server-enforced U1Si-Q service with identity, scoped capabilities, approval policy, replay protection, and audit verification.

This is an application scaffold, not a trained neural MoE model, sentient system, clinical inference product, or autonomous agent. Durable learning, outcome capture, calibration metrics, microphone capture, and real action execution are not yet implemented. A digest is integrity metadata, not proof of truth, provenance, authorization, or execution.

Run `npm run build` to verify the production build.
