# Cognitive Fabric inside the U1 stack

This work belongs inside the existing U1 Organism, not as another disconnected product.

## Existing assets to reuse

| Existing repository | Existing capability | Cognitive Fabric integration |
|---|---|---|
| [a-life-exj8](https://github.com/Unmute1-Ai/a-life-exj8) | MoE specialist routing, MoA synthesis, falsification, advisory-only posture | Host the Plural Evidence Graph and independent perspective workflow. Fabric extends the organism; it does not replace its current turn path. |
| [myelin](https://github.com/Unmute1-Ai/myelin) | TypeScript API infrastructure, Postgres/Drizzle, auth/RBAC, audit | Future durable graph/event storage and typed client contracts. Do not duplicate the database layer. |
| [U1Ai](https://github.com/Unmute1-Ai/U1Ai) | Provider adapters and U1Si-Q control-plane architecture | Keep provider selection and authorization separate from cognition. U1Si-Q remains the only authority boundary. |
| [glass-box](https://github.com/Unmute1-Ai/glass-box) | Reproducible policy/evidence testing | Add event-chain, interruption, dissent-retention, and authority-lift scenarios to the public evidence suite. |
| [annealmesh](https://github.com/Unmute1-Ai/annealmesh) | QUBO solver and scheduling experiments | Optimize which inquiry to investigate next, not which interpretation is true or which action is allowed. |

## Architecture rule

The Plural Evidence Graph (PEG) is the canonical *epistemic* state for this research track. Existing U1Si-Q remains the canonical *authority* state. Neither may overwrite the other.

- PEG can record observations, interpretations, evidence links, challenges, corrections, and interruptions.
- U1Si-Q can decide whether a separately requested effect is permitted.
- AnnealMesh may rank bounded investigations.
- A model's confidence, a majority vote, an optimization score, or a graph edge never becomes permission.

## Current release boundary

This PR adds a per-run graph and an operator UI. It does not yet connect persistent events to Myelin/Postgres, call AnnealMesh from the Next.js runtime, or execute tools. Those are deliberate integration seams, not claims of completed integration.

## Next integration sequence

1. Run the PR's test/lint/build gates.
2. Add a typed PEG event contract to Myelin's API spec and Drizzle schema.
3. Persist immutable events with tenant and user ownership, explicit retention, export, and deletion.
4. Add AnnealMesh as a separate optimization service or bounded worker; benchmark against greedy under equal budgets.
5. Add PEG challenge/interrupt and authority-boundary scenarios to Glass Box.
6. Add provider-backed benchmark runs and disabled-user accessibility evaluation.
