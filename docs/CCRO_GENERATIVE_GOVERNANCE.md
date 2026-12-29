# N03 — CC–RO Generative Governance

**Owner:** N03 auditory perception, audio, speech and multimodal media transformation.  
**State:** proposed per-nucleus optimization contract; current executable and adapter-required counts must be reconciled against exact HEAD.

## Foundations
- Identity/provenance of audio artifact, source, speaker claim, language, timestamps, model/provider, transformation and result.
- Signal integrity, privacy, consent, retention and scope.
- Separation of media observation, model interpretation, inference and human-verified identity/emotion claims.
- Typed artifacts and stable correlation across downstream consumers.
- Ownership of native audio/speech handlers.

## Principles
- N03 owns perception and speech transformations; N04 owns downstream document/tool/workflow execution; N02/N05 may reason over authorized transcripts; N06 may use the output in cognitive support.
- Audio input is not automatically safe, truthful, consented or correctly attributed.
- A declared registry capability is not a handler; a wired handler is not a live provider result.
- Preserve raw/derived artifact relationships and transformation lineage.
- Never infer speaker identity, emotion, diagnosis or intent as certain from a model score alone.

## Operational rules
1. Inspect current registry, router, handler, provider adapter, tests and active branches before editing capability counts.
2. Maintain explicit states: DECLARED, ADAPTER_REQUIRED, REGISTERED, EXECUTABLE, TESTED, INTEGRATED, ONLINE_VERIFIED.
3. Reconcile conflicting snapshots: MESH_STATUS describes four canonical handlers wired; PR #42 describes seven implemented plus four adapter-required. Do not select a count without inspecting exact current registry and handler tests.
4. Bind every transcript/transform to artifact hash, source, model/provider/version, language, timestamp range, parameters and correlation.
5. Validate file/container/codec/size/duration/sample rate/channel count and malformed/truncated inputs; fail closed for unsupported media.
6. Separate audio.transcribe, speech.synthesize, audio.analyze.emotion, audio.summarize, audio.listen.continuous, audio.denoise, speaker.identify, speech.translate and audio.transform by actual contract and handler.
7. Keep credentials server-side; never put provider secrets in mobile clients or Git.
8. For continuous listening and speaker processing, require explicit permission, retention limits and cancellation/stop behavior.
9. For a failure or unknown, pause only the affected media path; branch investigation across codec, provider, model, contract, permission and downstream consumer possibilities.
10. Pair preventive mechanisms (validation, consent, provenance, size/time bounds) with generative ones (new adapter, transform, composition or resilience capability).
11. Test privacy leakage, replay, cancellation, malformed media, empty/oversized input, provider outage, retry and downstream artifact integrity.
12. Revisit derived transcripts and downstream decisions when provider/model or source evidence changes.

## Functional affinity
- N02: semantic analysis/reasoning over authorized transcripts; N02 remains owner of reasoning.
- N04: document/artifact analysis and workflow execution; pass typed artifacts and metadata, not hidden N03 state.
- N05: conversation/inference and retrieval can cite transcript chunks; N05 owns retrieval and answer generation.
- N06: cognitive support can consume transcripts only under authorization and provenance.
- N01/N07: Mesh identity, correlation, routing, resource admission and bounded execution; neither owns the audio model.
- SARA/CCRO: audit media-processing decisions and evidence without storing sensitive raw audio beyond policy.

## Required input/output contract
Input: artifact/source reference, media type, codec, size/duration, language/task, caller/scope/consent, model/provider constraints, correlation/idempotency, resource/time budget.

Output: typed artifact/result, hash, transformation lineage, model/provider/version, time offsets, confidence semantics, warnings, evidence refs, privacy/retention metadata, trace/correlation and explicit execution status.

## Known work and unresolved gates
- N03 current README describes adapter-required paths and E2E commissioning as pending.
- PR #42 corrected the registry test to seven implemented and four adapter-required; MESH_STATUS still describes four canonical handlers wired. Reconcile exact HEAD before promoting.
- PR #49 aligns HMAC with N07 Go canonical envelope; exact cross-language ingress/egress response tests remain necessary.
- Earlier audio work includes Gemini, Whisper/Kokoro, Google Cloud Speech/TTS and Hugging Face Transformers. Confirm which adapters are actually present and executable on current HEAD.
- Five core peer links are structurally declared; live bidirectional capability execution is not proven by health/ping.
- Workflow fan-out was paused/manual in the forensic snapshot; exact-head CI and live provider E2E remain gates.

## Optimization acceptance
Require real handler tests for each advertised capability, privacy/security/negative/boundary tests, exact provider provenance, Mesh correlation, CI on exact commit and a live provider/peer result before declaring integration. Unit fixtures alone do not prove audio service operation.


## Cross-cutting addendum — perspective exchange, unknown gaps and retrospective descent

**State:** proposed domain application; not a runtime or production claim.  
**Source:** current SOUL/CC–RO direction received 2026-12-28; technical synthesis, not a verbatim history export.

- Preserve perspectives with different scopes or levels of detail. A narrower perspective may still contribute a missing distinction, source, boundary case or mechanism to a broader one.
- Compare both directions (A→B and B→A); record the third result as a separately identified artifact. Do not force equivalence, discard either source, or treat greater breadth as proof.
- A capability label without handler, provider, input/output contract, consent, provenance, failure behavior and tests is a GAP/UNKNOWN state, not proof of absence and not permission to invent an implementation.
- Branch investigation across codec/container, provider/model, permissions/consent, handler, runtime, artifact lineage and downstream consumer. One gap may reveal multiple dependent questions; each candidate needs its own identity and provenance.
- When later evidence changes an audio capability's interpretation, revisit affected earlier registry and contract layers append-only. Preserve what the earlier version actually declared; do not rewrite history.
- For each audio/speech cycle, preserve raw/derived artifact identity, source hash where available, provider/model/version, language/time offsets, consent/retention, correlation, operation status and observed fruit.
- Keep model interpretation separate from verified speaker identity, emotion, diagnosis or intent. An unknown or low-confidence result remains explicit.
- This addendum does not resolve the existing four-wired-handler versus seven-implemented/four-adapter-required discrepancy. Exact-HEAD registry, router, provider and tests remain the authority.

**Acceptance:** bidirectional perspective traces, a third artifact with provenance, gap-to-investigation links, exact-handler tests, privacy/consent tests, and real provider/peer evidence before integrated or online status.


## Exact-HEAD reconciliation note — peer topology and audio capability counts

**Read-only source snapshot:** N03 main commit `3325cfa8960f4624a5e00d691edb6e0e92f4b3ef`. This note records a discrepancy; it does not promote a capability to live/online.

- `src/mesh/SoulMeshProtocol.ts` defines six remote peers: N01, N02, N04, N05, N06 and N07.
- `src/mesh/N03PeerRegistration.ts` declares and attempts an outbound handshake to those same six peers. This is implementation evidence, not proof that six peers answered successfully.
- `src/mesh/N03MeshRuntime.ts` derives six inbound and six outbound channel names from MESH_PEERS.
- `MESH_STATUS.md` and earlier governance text still describe five peer relationships. The count is therefore a documented source discrepancy: current code declares six; older status text says five. Preserve both facts until the authoritative topology contract and its tests are reconciled.
- `src/mesh/SoulMeshPeerTransport.ts` exposes a predicate that accepts peer→N03 inbound messages only. A repository search found no call site for this predicate; it is not evidence of bidirectional channel enforcement. The outbound handshake path is implemented separately in N03PeerRegistration.
- `src/mesh/N03AudioCapabilityRegistry.ts` currently lists seven capabilities as implemented and four as adapter-required. `MESH_STATUS.md` still reports four canonical handlers wired. `N03MeshRuntime.ts` contains legacy registrations plus a preserving canonical runtime binding for audio.transcribe/audio.transform. Registry status, handler binding, behavior tests and live provider execution must remain separate states.
- The current registry's seven implemented entries are: audio.transcribe, speech.synthesize, audio.transform, audio.analyze.emotion, speech.translate, audio.summarize and speaker.identify. Four entries remain adapter-required: audio.listen.continuous, audio.denoise, audio.transcribe.whisper@1.0.0 and speech.synthesize.kokoro@1.0.0.

**Next gates:** reconcile the five-versus-six topology declaration; test all six peer handshakes in both directions with correlated responses; prove which of the seven registry entries has a directly exercised active handler; retain adapter-required status for the four unbound capabilities; and require real provider evidence before ONLINE_VERIFIED. No count is resolved solely by README, registry label, health response or structural channel list.


## Ontological framing and engineering boundary

The shared CC–RO framework preserves three dual nuclei and six identities: Brahmā–Sarasvatī, Viṣṇu–Lakṣmī and Śiva–Śakti. The triune relation is recorded as a conceptual/ontological model in which a relation can yield a third result that becomes input to another cycle. The Supreme Divinity as Provedor of mechanisms is a theological premise within that framework.

This framing does not make the local software component identical to a deity, does not transfer runtime ownership between repositories, and is not engineering evidence. Code-level manifestation still requires an explicit contract, implementation, test, trace and observed result. The local owner and its execution boundary remain unchanged.


## Operational mapping of CC, RO and the relational field

**State:** PROPOSED_DOMAIN_MAPPING for N03; it does not make the software component identical to a metaphysical nucleus.

CC examines capability contracts and peer evidence; RO transforms and manifests audio operations only through verified handlers; the relational field is the exchange among source, peer, artifact and consumer.

Keep the three operations distinct and mutually related. The relational field is not a new microservice or a substitute for local ownership. The supplied framework names a measure of relation but does not define a unit, calibration or measurement protocol; retain that as NOT_DEFINED and do not invent a metric. Symbolic/ontological framing can guide architecture, while only code, tests and proportional runtime traces establish local engineering behavior.
