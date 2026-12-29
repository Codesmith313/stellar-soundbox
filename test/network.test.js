import test from 'node:test';
import assert from 'node:assert/strict';
import { NETWORKS } from '../src/stellar.js';
import { networkName, networkNotice } from '../src/network.js';

test('names every supported network', () => {
  for (const network of Object.keys(NETWORKS)) {
    assert.ok(networkNotice(network).startsWith(networkName(network)));
  }
});

test('tells real money from practice money', () => {
  assert.match(networkNotice('public'), /^Mainnet: real money/);
  assert.match(networkNotice('testnet'), /^Testnet: practice money/);
});

test('says when the live stream is on another network', () => {
  assert.equal(networkNotice('public', 'public'), networkNotice('public'));
  assert.match(networkNotice('public', 'testnet'), /Still listening on Testnet\. .* use Mainnet\.$/);
});
