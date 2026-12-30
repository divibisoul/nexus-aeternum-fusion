import {createHash} from 'node:crypto';
import {observeSandhiEffect,sandhiObservationEnabled} from '../soul-mesh/SandhiObservation';
import { analyzeEmotion, synthesizeSpeech, summarizeAudio, transcribeAudio, translateAudio, identifySpeakers } from './GeminiAudioAdapter';
import { N03_AUDIO_CAPABILITIES } from './N03AudioCapabilityRegistry';
import { SoulMeshRouter } from './SoulMeshRouter';
import { MESH_PEERS } from './SoulMeshProtocol';
import { describeWhisperAdapter, isWhisperAdapterExecutable, transcribeWithWhisper } from './WhisperAdapter';
import { describeKokoroAdapter, isKokoroAdapterExecutable, synthesizeWithKokoro } from './KokoroAdapter';
import { N03_RESIDENT_AGENT } from './N03ResidentAgent';
import { N03CapabilityRuntime } from './N03CapabilityRuntime';

export const N03_NUCLEUS_ID = 'N03' as const;

const channels = {
  inChannels: MESH_PEERS.map(peer => `N03.IN.${peer}`),
  outChannels: MESH_PEERS.map(peer => `N03.OUT.${peer}`),
};

export const declaredN03Capabilities = () => [
  'mesh.handshake',
  'mesh.ping',
  'mesh.describe',
  'mesh.resident.describe@1.0.0',
  'capability.list',
  'sara.health',
  'sara.cycle',
  'sara.audit',
  'sara.regenerate',
  'sara.state',
  'sara.capabilities',
  'sara.trace',
  ...N03_AUDIO_CAPABILITIES.map(capability => capability.id),
];

function audioInput(payload: unknown): { data: string; mimeType: string } {
  if (!payload || typeof payload !== 'object') throw new Error('AUDIO_DATA_AND_MIME_TYPE_REQUIRED');
  const value = payload as Record<string, unknown>;
  if (!value.data || !value.mimeType) throw new Error('AUDIO_DATA_AND_MIME_TYPE_REQUIRED');
  return { data: String(value.data), mimeType: String(value.mimeType) };
}

function registerWhisper(router: SoulMeshRouter): void {
  if (!isWhisperAdapterExecutable()) return;
  router.register('audio.transcribe.whisper@1.0.0', async message => {
    const a = audioInput(message.payload);
    const value = message.payload as Record<string, unknown>;
    return transcribeWithWhisper({
      data: a.data,
      mimeType: a.mimeType,
      language: typeof value.language === 'string' ? value.language : undefined,
      task: value.task === 'translate' ? 'translate' : 'transcribe',
      wordTimestamps: value.wordTimestamps === true,
      initialPrompt: typeof value.initialPrompt === 'string' ? value.initialPrompt : undefined,
    });
  });
}

function registerKokoro(router: SoulMeshRouter): void {
  if (!isKokoroAdapterExecutable()) return;
  router.register('speech.synthesize.kokoro@1.0.0', async message => {
    const value = message.payload as Record<string, unknown>;
    const text = String(value?.text || '');
    return synthesizeWithKokoro({
      text,
      language: typeof value?.language === 'string' ? value.language : undefined,
      voice: typeof value?.voice === 'string' ? value.voice : undefined,
      speed: typeof value?.speed === 'number' ? value.speed : undefined,
      device: typeof value?.device === 'string' ? value.device : undefined,
    });
  });
}

export function createN03MeshRouter(): SoulMeshRouter {
  const router = new SoulMeshRouter();
  const capabilityRuntime = new N03CapabilityRuntime();

  router.register('mesh.handshake', message => ({
    nucleus: N03_NUCLEUS_ID,
    protocol: 'soul-mesh/1',
    contractVersion: '1.1.0',
    capabilities: declaredN03Capabilities(),
    transports: ['http'],
    timestamp: Date.now(),
    echoCorrelationId: message.correlationId,
  }));

  router.register('audio.transcribe', async message => {
    const a = audioInput(message.payload);
    return { text: await transcribeAudio(a.data, a.mimeType), provider: 'gemini' };
  });

  router.register('audio.analyze.emotion', async message => {
    const a = audioInput(message.payload);
    return { analysis: await analyzeEmotion(a.data, a.mimeType), provider: 'gemini' };
  });

  router.register('audio.summarize', async message => {
    const a = audioInput(message.payload);
    return { summary: await summarizeAudio(a.data, a.mimeType), provider: 'gemini' };
  });

  router.register('speech.translate', async message => {
    const a = audioInput(message.payload);
    const value = message.payload as Record<string, unknown>;
    const targetLanguage = typeof value.targetLanguage === 'string' && value.targetLanguage.trim()
      ? value.targetLanguage
      : 'Português do Brasil';
    return { ...(await translateAudio(a.data, a.mimeType, targetLanguage)), provider: 'gemini' };
  });

  router.register('speaker.identify', async message => {
    const a = audioInput(message.payload);
    return { transcript: await identifySpeakers(a.data, a.mimeType), provider: 'gemini' };
  });

  router.register('speech.synthesize', async message => {
    const value = message.payload as Record<string, unknown>;
    const text = String(value?.text || '');
    if (!text.trim()) throw new Error('TEXT_REQUIRED');
    const audio = await synthesizeSpeech(text, String(value?.voice || 'Kore'));
    return { audio, provider: 'gemini' };
  });

  router.register('mesh.resident.describe@1.0.0', () => ({
    ...N03_RESIDENT_AGENT,
    whisper: describeWhisperAdapter(),
    kokoro: describeKokoroAdapter(),
  }));

  router.register('mesh.ping', message => ({
    ok: true,
    handler: 'N03.mesh.ping',
    echoed: message.payload,
    processedAt: Date.now(),
  }));

  router.register('mesh.describe', () => {
    const agents = router.listAgents();
    return {
      nucleus: N03_NUCLEUS_ID,
      peers: [...MESH_PEERS],
      ...channels,
      declaredCapabilities: declaredN03Capabilities(),
      executableCapabilities: [...new Set(agents.flatMap(agent => agent.capabilities))],
      agents,
      preservedAgentVersions: router.listPreservedAgents(),
      residentAgent: N03_RESIDENT_AGENT,
      whisper: describeWhisperAdapter(),
      kokoro: describeKokoroAdapter(),
      status: 'online',
      contractVersion: '1.1.0',
    };
  });

  router.register('capability.list', () => ({
    nucleus: N03_NUCLEUS_ID,
    capabilities: N03_AUDIO_CAPABILITIES,
    agents: router.listAgents(),
    preservedAgentVersions: router.listPreservedAgents(),
    residentAgent: N03_RESIDENT_AGENT,
    whisper: describeWhisperAdapter(),
    kokoro: describeKokoroAdapter(),
    contractVersion: '1.1.0',
  }));

  registerWhisper(router);
  registerKokoro(router);
  registerN03CapabilityRuntime(router, capabilityRuntime);
  return router;
}

// Additive canonical runtime bindings. The older handlers above remain preserved
// for compatibility/history; these registrations become the active execution boundary.
export function registerN03CapabilityRuntime(router: SoulMeshRouter, runtime = new N03CapabilityRuntime()): SoulMeshRouter {
  router.registerPreservingPrevious('audio.transcribe', message => runtime.execute('audio.transcribe', message.payload));
  router.registerPreservingPrevious('audio.transform', async message => {
    const result = await runtime.execute('audio.transform', message.payload);
    // Local PCM transformation only. Identity, delegated artefacts and failed operations are not fruits.
    if (sandhiObservationEnabled()) {
      try {
        const input=message.payload as Record<string,unknown>;
        const output=result as Record<string,unknown>;
        if(output.transformed===true&&['normalize-pcm16','mono-pcm16'].includes(String(output.operation))&&typeof input.data==='string'&&typeof output.data==='string'){
          const inBytes=Buffer.from(input.data.trim(),'base64'), outBytes=Buffer.from(output.data,'base64');
          const digest=(b:Buffer)=>createHash('sha256').update(b).digest('hex');
          const inHash=digest(inBytes),outHash=digest(outBytes);
          if(inHash!==outHash)observeSandhiEffect({
            operation:'audio.transform',correlation:message.correlationId,origin:message.source,
            structuring:'Validated local PCM16 transformation',manifesting:'Changed local PCM16 bytes',
            input:{sha256:inHash,bytes:inBytes.length,operation:input.operation,mimeType:input.mimeType},
            validation:{sha256:inHash,operation:output.operation,sourceMimeType:output.sourceMimeType,targetMimeType:output.targetMimeType,localPcmTransformConfirmed:true},
            effect:{sha256:outHash,bytes:outBytes.length,operation:output.operation,transformed:true},
            beginMeasure:{inputBytes:inBytes.length},middleMeasure:{localPcmTransformConfirmed:true},endMeasure:{outputBytes:outBytes.length,changed:true},
            scope:'PROCESS_LOCAL_PCM16_WAV_TRANSFORM',
          });
        }
      }catch{/* Original transform result is independent of Sandhi observation. */}
    }
    return result;
  });
  return router;
}
