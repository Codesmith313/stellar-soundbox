import test from 'node:test';
import assert from 'node:assert/strict';
import { NETWORKS, buildPayUri } from '../src/stellar.js';
import { encodeQr } from '../src/qr.js';

const DEST = NETWORKS.testnet.usdcIssuer;

test('builds a SEP-7 URI for native XLM on testnet', () => {
  const uri = buildPayUri({ destination: DEST, amount: '15.50', asset: 'XLM', network: 'testnet' });
  assert.ok(uri.startsWith('web+stellar:pay?'));
  const query = uri.slice('web+stellar:pay?'.length);
  const params = new URLSearchParams(query);
  assert.equal(params.get('destination'), DEST);
  assert.equal(params.get('amount'), '15.5');
  assert.equal(params.get('asset_code'), null);
  assert.equal(params.get('asset_issuer'), null);
  assert.equal(params.get('network_passphrase'), NETWORKS.testnet.passphrase);
  assert.ok(!query.includes('+'), 'spaces in passphrase should be percent-encoded');
});

test('includes asset_code, asset_issuer and mainnet passphrase for USDC and EURC', () => {
  const usdc = buildPayUri({ destination: DEST, amount: '10', asset: 'USDC', network: 'public' });
  const p1 = new URLSearchParams(usdc.slice('web+stellar:pay?'.length));
  assert.equal(p1.get('asset_code'), 'USDC');
  assert.equal(p1.get('asset_issuer'), NETWORKS.public.usdcIssuer);
  assert.equal(p1.get('network_passphrase'), NETWORKS.public.passphrase);

  const eurc = buildPayUri({ destination: DEST, amount: '0.25', asset: 'EURC', network: 'testnet' });
  const p2 = new URLSearchParams(eurc.slice('web+stellar:pay?'.length));
  assert.equal(p2.get('asset_code'), 'EURC');
  assert.equal(p2.get('asset_issuer'), NETWORKS.testnet.eurcIssuer);
  assert.equal(p2.get('network_passphrase'), NETWORKS.testnet.passphrase);
});

test('rejects invalid destination, amount, asset or network', () => {
  assert.throws(() => buildPayUri({ destination: 'not-a-key', amount: '5', asset: 'XLM', network: 'testnet' }));
  assert.throws(() => buildPayUri({ destination: DEST, amount: '0', asset: 'XLM', network: 'testnet' }));
  assert.throws(() => buildPayUri({ destination: DEST, amount: '-5', asset: 'XLM', network: 'testnet' }));
  assert.throws(() => buildPayUri({ destination: DEST, amount: 'abc', asset: 'XLM', network: 'testnet' }));
  assert.throws(() => buildPayUri({ destination: DEST, amount: '5', asset: 'FAKE', network: 'testnet' }));
  assert.throws(() => buildPayUri({ destination: DEST, amount: '5', asset: 'XLM', network: 'futurenet' }));
});

test('encodes a full SEP-7 USDC URI into a valid QR matrix', () => {
  const uri = buildPayUri({ destination: DEST, amount: '250.75', asset: 'USDC', network: 'public' });
  const matrix = encodeQr(uri);
  const n = matrix.length;
  assert.equal((n - 17) % 4, 0, 'size should match 17 + 4 * version');
  assert.ok(n >= 57, 'long SEP-7 URI should select version >= 10');
  for (const row of matrix) assert.equal(row.length, n);
  // Top-left finder pattern corner and center must be dark
  assert.equal(matrix[0][0], 1);
  assert.equal(matrix[3][3], 1);
  assert.equal(matrix[1][1], 0);
  // Top-right and bottom-left finder centers must be dark
  assert.equal(matrix[3][n - 4], 1);
  assert.equal(matrix[n - 4][3], 1);
});
