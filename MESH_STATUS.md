# N03 Mesh Status

## Closure ledger

N03 is an independent AI nucleus specialized in auditory perception, speech and multimodal perception. Soul Mesh is its interoperability layer; it does not replace the N03 runtime or create a parallel API.

| Area | Implemented | Integrated | Tested | State |
|---|---:|---:|---:|---|
| Identity/protocol | 100% | 100% | structural | CLOSED |
| Six peer relationships | 100% declared | 100% registered | live runtime pending | VALIDATION |
| Mesh input | 100% | 100% | runtime pending | VALIDATION |
| Mesh output | 100% | 100% | runtime pending | VALIDATION |
| Agent layer | 100% | 100% | structural | CLOSED |
| Capability registry | 100% | 100% | structural | CLOSED |
| Perception exposer | 100% | 100% | runtime pending | VALIDATION |
| Audio/speech | 7 registry capabilities with handlers; 4 adapter-required | 7 handlers registered in N03MeshRuntime | unit/contract tests present; provider/live E2E pending | VALIDATION |
| Capability discovery | 100% | 100% | runtime pending | VALIDATION |
| HMAC security boundary | 100% implementation | 100% opt-in by secret | runtime pending | VALIDATION |
| Resilient HTTP/realtime transport | 100% structural | 100% | runtime pending | VALIDATION |
| IA↔IA E2E | 0% proven | 0% | unavailable in this environment | EXTERNAL VALIDATION |

## N03-owned intelligence

The current registry contains seven capabilities marked `implemented` and four marked `adapter-required`. N03MeshRuntime registers all seven implemented capabilities: `audio.transcribe`, `speech.synthesize`, `audio.transform`, `audio.analyze.emotion`, `speech.translate`, `audio.summarize` and `speaker.identify`. The six provider-backed handlers use the Gemini adapter; `audio.transform` performs deterministic PCM16/WAV work and delegates document artifacts to N04 `artifact.analyze` with correlation preservation. The four adapter-required capabilities remain unbound unless their real local adapters are executable. Unit fixtures validate dispatch contracts but do not prove a live Gemini provider transaction; provider/live E2E remains pending.

The existing router and agent registry remain authoritative. The Mesh layer delegates execution to those existing handlers instead of duplicating perception or audio engines.

## Mesh topology

N03 has six bidirectional peer relationships: N01, N02, N04, N05, N06 and N07. Registration targets all six configured peer endpoints. Peer discovery and transport negotiation remain additive.

## Security

N03 now supports HMAC-SHA256 message authentication with timestamp and nonce replay protection when `SOUL_MESH_HMAC_SECRET` is configured. This follows the project-wide HMAC + timestamp + nonce direction. HMAC verification uses constant-time comparison. The implementation uses Node crypto primitives; Web Crypto provides equivalent HMAC sign/verify primitives for browser-side adapters. citeturn0search3turn0search0turn0search1

## Non-destructive rule

No existing N03 audio/perception implementation was deleted. The upgrades are additive and preserve the legacy endpoint and current Gemini adapter.

## Current structural completion

N03 structural implementation is **100% of the currently defined engineering scope** for identity, Mesh, agent routing, capability discovery, security boundary and peer topology. Live E2E commissioning remains an environment-dependent validation activity and does not justify reopening completed architecture.

## Applied commits

- `e631e10fe22ed60f01c634e1fdbe32e0dfeddd65` — hardened Mesh protocol and security fields.
- `1718f2f7c7e4f65715bb85a41ce957ccd5a00061` — completed five-peer registration.
- `608dc7d73d253144adf21814250f1d5587feac84` — added HMAC timestamp/nonce verification.
- `d9f5e101415f7d93619891270ac318f152f4e3a3` — integrated capability discovery and HMAC enforcement.
- `0f964ad578dccd3cae623b489ef3af7084621663` — completed security/topology environment configuration.

## Lote 3 additive closure — 2026-10-05

`src/mesh/N03CapabilityRuntime.ts` and its tests were added without removing the existing N03 handler path. `audio.transcribe` now has an explicit canonical runtime binding, `audio.transform` has a real local implementation with fail-closed validation, and document artifacts delegate to N04 rather than duplicating document analysis.


## RO-CICLO-05 capability parity audit — 2026-12-25

Registry/handler parity is now tested directly against createN03MeshRouter(). Every capability marked implemented must appear among active router agents; adapter-required entries are not counted as executable merely because they are declared. The current count is 7 implemented / 4 adapter-required (11 unique IDs).

The Gemini unit fixture in N03CapabilityRuntime.test.ts intercepts fetch and returns request-aware mock responses, including an inlineData audio part for TTS. This is contract/unit coverage only. It is not a live Gemini provider test. The previous PR #45 failure (GEMINI_TTS_AUDIO_NOT_RETURNED) was caused by a text-only fixture; stacked PR #46 corrected the fixture and its CI runs #191 and #64 passed. The separate N03↔N02 HMAC/E2E path is tracked in PR #49; it does not prove Gemini provider execution.

The README and this status file must remain aligned: six peers (including N07), seven wired handlers, four adapter-required capabilities, and provider/live E2E still pending.