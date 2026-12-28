import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NETWORKS, parsePayments } from '../src/stellar.js';
import { announcement } from '../src/announce.js';

// Real testnet operations recorded from Horizon, without `_links` and `parameters`.
const { usdcSplit, swap, unknownToken } = JSON.parse(
  readFileSync(new URL('./fixtures/contract-transfers.json', import.meta.url), 'utf8'),
);

test('announces USDC received through a contract', () => {
  const [change] = usdcSplit.asset_balance_changes;
  const payments = parsePayments(usdcSplit, change.to);
  assert.equal(payments.length, 1);
  assert.equal(payments[0].trusted, true);
  assert.equal(payments[0].from, change.from);
  assert.equal(payments[0].at, usdcSplit.created_at);
  assert.equal(announcement(payments[0]), 'Payment received. 9.75 U S D C.');
});

test('counts only what the account gained in a swap', () => {
  // The account sends 1.1034 USDC, then gets 9.995 XLM and a 0.0017 USDC refund.
  const payments = parsePayments(swap, swap.source_account);
  assert.deepEqual(payments.map((p) => [p.code, p.amount, p.trusted]), [['XLM', '9.9950000', true]]);
});

test('flags unknown tokens and fake USDC sent through a contract', () => {
  const [unknown] = parsePayments(unknownToken, unknownToken.source_account);
  assert.equal(unknown.trusted, false);
  assert.match(announcement(unknown), /Do not release goods/);

  const [change] = usdcSplit.asset_balance_changes;
  const fake = { ...usdcSplit, asset_balance_changes: [{ ...change, asset_issuer: NETWORKS.public.usdcIssuer }] };
  assert.equal(parsePayments(fake, change.to)[0].trusted, false);
});

test('adds up repeated transfers and keeps assets and issuers apart', () => {
  const [change] = usdcSplit.asset_balance_changes;
  const fake = { ...change, asset_issuer: NETWORKS.public.usdcIssuer };
  const record = { ...usdcSplit, asset_balance_changes: [change, fake, { ...change, amount: '0.2500001' }] };
  const payments = parsePayments(record, change.to);
  assert.deepEqual(payments.map((p) => [p.amount, p.trusted]), [['10.0000001', true], ['9.7500000', false]]);
  assert.equal(new Set(payments.map((p) => p.id)).size, 2);
});

test('names the issuer as the sender of a mint', () => {
  const { from, ...change } = usdcSplit.asset_balance_changes[0];
  const record = { ...usdcSplit, asset_balance_changes: [{ ...change, type: 'mint' }] };
  assert.equal(parsePayments(record, change.to)[0].from, change.asset_issuer);
});

test('ignores outgoing, failed, unrelated and empty contract calls', () => {
  const [{ from, to }] = usdcSplit.asset_balance_changes;
  assert.deepEqual(parsePayments(usdcSplit, from), []);
  assert.deepEqual(parsePayments(usdcSplit, usdcSplit.source_account), []);
  assert.deepEqual(parsePayments({ ...usdcSplit, transaction_successful: false }, to), []);
  assert.deepEqual(parsePayments({ ...usdcSplit, asset_balance_changes: null }, to), []);
});

test('still reads ordinary payments', () => {
  const [{ from, to }] = usdcSplit.asset_balance_changes;
  const payment = { id: '1', type: 'payment', to, from, amount: '5.0000000', asset_type: 'native' };
  assert.equal(parsePayments(payment, to)[0].amount, '5.0000000');
  assert.deepEqual(parsePayments({ type: 'account_merge' }, to), []);
});
