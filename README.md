# N03 — Sistema Auditivo e de Fala do Soul

N03 (`nexus-aeternum-fusion`) é o núcleo destinado à percepção auditiva, fala e processamento multimodal de áudio do SOUL. O runtime atual usa adapters Gemini para os caminhos de áudio implementados; Whisper e Kokoro permanecem adapters locais opcionais e condicionais. A presença de código ou dependência não prova credenciais, conexão com provider nem transação E2E.

## Soul Mesh — topologia K6

O SOUL possui sete núcleos ativos (N01–N07). N03 mantém seis relações peer bidirecionais: **N01, N02, N04, N05, N06 e N07**, cada uma com canais IN e OUT. Essa topologia declarada não equivale a seis peers online.

A fundação Mesh está em `src/mesh/`:

- `SoulMeshProtocol.ts` — identidade N03 e protocolo `soul-mesh/1` v1.1.0.
- `SoulMeshHttpTransport.ts` — HTTP com retry, backoff e circuit-breaker.
- `SoulMeshRouter.ts` — despacho de requests.
- `SoulMeshDiscovery.ts` — persistência local de peers como fallback.
- `SoulMeshPeerTransport.ts` — validação de origem/destino e canais.
- `N03AudioCapabilityRegistry.ts` — catálogo das capacidades auditivas e de fala.

## Capabilities auditivas e de fala

O registry atual contém **11 IDs únicos**:

**7 marcadas `implemented` e com caminhos de handler no runtime:**
- `audio.transcribe` — transcrição por adapter Gemini.
- `speech.synthesize` — síntese por adapter Gemini.
- `audio.transform` — transformação local PCM16/WAV e delegação de artefatos documentais a N04.
- `audio.analyze.emotion` — análise de áudio por Gemini.
- `speech.translate` — transcrição e tradução por Gemini.
- `audio.summarize` — sumarização de áudio por Gemini.
- `speaker.identify` — diarização/segmentação de turnos de fala; não identifica a identidade civil de uma pessoa.

**4 marcadas `adapter-required`; não devem ser anunciadas como executáveis:**
- `audio.listen.continuous` — requer adapter de stream de áudio do dispositivo/browser.
- `audio.denoise` — requer runtime DSP de redução de ruído.
- `audio.transcribe.whisper@1.0.0` — adapter Whisper local, condicionado a checkout e pesos configurados.
- `speech.synthesize.kokoro@1.0.0` — adapter Kokoro local, condicionado a checkout e pesos configurados.

O teste de paridade deve comparar os IDs `implemented` com os handlers ativos; a declaração no registry, isoladamente, não prova execução, conexão do provider ou E2E.

## Provedores

Os adapters Gemini usam credenciais somente no runtime/servidor. Whisper e Kokoro são opcionais e só podem ser considerados ativos quando seus adapters, modelos/pesos e configuração estiverem realmente disponíveis. Nunca registrar chaves no código ou Git.

## Estado

Consulte `MESH_STATUS.md`. A topologia e os contratos estão preparados; comunicação E2E só pode ser confirmada quando os núcleos estiverem executando e acessíveis.

O endpoint legado `api/soul-mesh.ts` permanece preservado. A nova camada é aditiva e não remove código existente.

## Desenvolvimento

```sh
npm i
npm run dev
npm run build
```
