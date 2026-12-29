import test from 'node:test';
import assert from 'node:assert/strict';
import { DROP_ALERT_DELAY, createDropWatcher } from '../src/connection.js';
import { PHRASES, connectionAnnouncement } from '../src/announce.js';

function setup(t) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const said = [];
  const alert = createDropWatcher({
    delay: DROP_ALERT_DELAY,
    onDrop: () => said.push('lost'),
    onRecover: () => said.push('restored'),
  });
  return { alert, said, tick: (ms) => t.mock.timers.tick(ms) };
}

test('speaks once after the delay, not on every retry', (t) => {
  const { alert, said, tick } = setup(t);
  alert.connected();
  alert.lost();
  tick(DROP_ALERT_DELAY - 1);
  assert.deepEqual(said, []);
  // A retry must not restart the delay.
  alert.lost();
  tick(1);
  assert.deepEqual(said, ['lost']);
  for (let i = 0; i < 20; i++) {
    alert.lost();
    tick(DROP_ALERT_DELAY);
  }
  assert.deepEqual(said, ['lost']);
});

test('speaks once on recovery, then again for a new drop', (t) => {
  const { alert, said, tick } = setup(t);
  alert.lost();
  tick(DROP_ALERT_DELAY);
  alert.connected();
  alert.connected();
  assert.deepEqual(said, ['lost', 'restored']);
  alert.lost();
  tick(DROP_ALERT_DELAY);
  assert.deepEqual(said, ['lost', 'restored', 'lost']);
});

test('stays quiet for a short gap', (t) => {
  const { alert, said, tick } = setup(t);
  alert.lost();
  tick(DROP_ALERT_DELAY - 1);
  alert.connected();
  tick(DROP_ALERT_DELAY * 2);
  assert.deepEqual(said, []);
});

test('stays quiet after a reset', (t) => {
  const { alert, said, tick } = setup(t);
  alert.lost();
  alert.reset();
  tick(DROP_ALERT_DELAY * 2);
  assert.deepEqual(said, []);

  alert.lost();
  tick(DROP_ALERT_DELAY);
  alert.reset();
  alert.connected();
  assert.deepEqual(said, ['lost']);
});

test('has connection phrases in each language, with English as the fallback', (t) => {
  assert.match(connectionAnnouncement('lost'), /^Connection lost/);
  assert.match(connectionAnnouncement('restored'), /^Connection restored/);
  assert.match(connectionAnnouncement('lost', 'pcm'), /^Network don cut/);
  assert.match(connectionAnnouncement('restored', 'pcm'), /^Network don come back/);

  PHRASES.partial = { label: 'Partial', paid: () => '', warn: () => '' };
  t.after(() => delete PHRASES.partial);
  assert.equal(connectionAnnouncement('lost', 'partial'), connectionAnnouncement('lost'));
});
