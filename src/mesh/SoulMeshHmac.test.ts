import assert from 'node:assert/strict';
import test from 'node:test';
import { createHmac } from 'node:crypto';
import { signSoulMeshMessage, verifySoulMeshHmac } from './SoulMeshHmac';

test('N03 verifies the modern 1.1.0 signed message produced by its helper', () => {
  const secret = '01234567890123456789012345678901';
  const message = {
    protocol: 'soul-mesh/1' as const,
    contractVersion: '1.1.0' as const,
    id: 'n03-message',
    correlationId: 'n03-correlation',
    source: 'N02' as const,
    target: 'N03' as const,
    kind: 'request' as const,
    capability: 'audio.transcribe',
    payload: { value: 'test' },
    timestamp: Date.now(),
  };
  const signed = signSoulMeshMessage(message, secret);
  assert.equal(verifySoulMeshHmac(signed, secret), true);
  assert.equal(verifySoulMeshHmac(signed, secret), false);
});

test('N03 verifies retained top-level nonce modern registration envelopes', () => {
  const secret = '01234567890123456789012345678901';
  const nonce = '0123456789abcdef0123456789abcdef';
  const message = {
    protocol: 'soul-mesh/1' as const,
    contractVersion: '1.1.0' as const,
    id: 'n03-registration',
    correlationId: 'n03-registration-correlation',
    source: 'N01' as const,
    target: 'N03' as const,
    kind: 'request' as const,
    capability: 'mesh.handshake',
    payload: { nucleus: 'N01' },
    timestamp: Date.now(),
    nonce,
  };
  const unsigned = JSON.stringify({
    protocol: message.protocol,
    contractVersion: message.contractVersion,
    id: message.id,
    correlationId: message.correlationId,
    source: message.source,
    target: message.target,
    kind: message.kind,
    capability: message.capability,
    payload: message.payload,
    timestamp: message.timestamp,
    nonce,
  });
  const hmac = createHmac('sha256', secret).update(unsigned).digest('hex');
  const signed = { ...message, hmac };
  assert.equal(verifySoulMeshHmac(signed, secret), true);
});

test('N03 rejects HMAC keys below the shared 32-byte Mesh minimum', () => {
  const secret = 'short-n03-key';
  const message = {
    protocol: 'soul-mesh/1' as const,
    contractVersion: '1.1.0' as const,
    id: 'n03-short-key',
    correlationId: 'n03-short-key-correlation',
    source: 'N02' as const,
    target: 'N03' as const,
    kind: 'request' as const,
    capability: 'audio.transcribe',
    payload: { value: 'test' },
    timestamp: Date.now(),
  };
  assert.throws(() => signSoulMeshMessage(message, secret), /SOUL_MESH_HMAC_SECRET_TOO_SHORT/);
  assert.equal(verifySoulMeshHmac({ ...message, nonce: '01234567890123456789012345678901', hmac: '0'.repeat(64) }, secret), false);
});

test('N03 modern HMAC matches the N07 Go canonicalWire golden vector', () => {
  const secret = '01234567890123456789012345678901';
  const nonce = 'modern-vector-nonce';
  const message = {
    protocol: 'soul-mesh/1' as const,
    contractVersion: '1.1.0' as const,
    id: 'modern-vector-1',
    correlationId: 'modern-correlation',
    source: 'N03' as const,
    target: 'N07' as const,
    kind: 'request' as const,
    capability: 'mesh.ping',
    payload: {
      z: '<tag>&',
      a: { '10': 'ten', '2': 'two', line: '\u2028' },
      floatLarge: 1e6,
      floatSmall: 1e-6,
      floatNegative: -1e-5,
    },
    timestamp: 1790000000000,
    nonce,
    meta: { runtime: 'n03', transport: 'HTTP', encoding: 'json', version: '1.1.0', nonce },
  };
  const signed = signSoulMeshMessage(message, secret);
  assert.equal(signed.hmac, 'f149a9f325bc7962736ebcc3b26651583acde1383afc36de4fb5ad49e5c306a0');
  assert.equal(verifySoulMeshHmac(signed, secret, 1790000000000), true);
});

test('N03 rejects signed envelopes outside shared 30-second Mesh clock skew', () => {
  const secret = '01234567890123456789012345678901';
  const base = {
    protocol: 'soul-mesh/1' as const,
    contractVersion: '1.1.0' as const,
    id: 'n03-clock-skew',
    correlationId: 'n03-clock-skew-correlation',
    source: 'N02' as const,
    target: 'N03' as const,
    kind: 'request' as const,
    capability: 'audio.transcribe',
    payload: { value: 'clock-skew-regression' },
  };

  const now = Date.now();
  for (const offsetMs of [-30_001, 30_001]) {
    const signed = signSoulMeshMessage(
      { ...base, id: `n03-clock-skew-${offsetMs}`, timestamp: now + offsetMs },
      secret,
    );
    assert.equal(verifySoulMeshHmac(signed, secret, now), false);
  }
});

test('N03 verifies the N07 Go-signed legacy response golden vector', () => {
  const secret = '01234567890123456789012345678901';
  const nonce = 'legacy-vector-nonce';
  const response = {
    protocol: 'soul-mesh/1' as const,
    contractVersion: '1.1.0' as const,
    id: 'legacy-vector-response',
    correlationId: 'modern-correlation',
    source: 'N07' as const,
    target: 'N03' as const,
    kind: 'response' as const,
    capability: 'mesh.ping',
    payload: {
      z: '<tag>&',
      a: { '10': 'ten', '2': 'two', line: '\u2028' },
      floatLarge: 1e6,
      floatSmall: 1e-6,
      floatNegative: -1e-5,
    },
    timestamp: 1790000000000,
    nonce,
    hmac: 'f7ef15115ca97c0d41b19079a20a3d9cb0fe1be2d576b5b89e54ac0d0f41684e',
  };
  assert.equal(verifySoulMeshHmac(response as any, secret, 1790000000000), true);
});
