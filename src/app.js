import { NETWORKS, isValidAccount, parsePayments, toStroops, formatAmount } from './stellar.js';
import { PHRASES, announcement } from './announce.js';
import { clearSecretKey, explainAddress } from './address.js';
import { loadSettings, saveSettings } from './settings.js';

const $ = (id) => document.getElementById(id);
const seen = new Set();
let stream = null;

for (const [value, { label }] of Object.entries(PHRASES)) {
  $('lang').add(new Option(label, value));
}

const saved = loadSettings();
if (saved.account) $('account').value = saved.account;
if (saved.network) $('network').value = saved.network;
if (saved.lang) $('lang').value = saved.lang;
if (saved.minimum !== undefined) $('minimum').value = saved.minimum;

function saveCurrentSettings() {
  saveSettings({
    account: $('account').value.trim(),
    network: $('network').value,
    lang: $('lang').value,
    minimum: $('minimum').value.trim(),
  });
}

function speak(text) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.speak(new SpeechSynthesisUtterance(text));
}

function show(payment) {
  const item = document.createElement('li');
  item.className = payment.trusted ? 'ok' : 'bad';
  const asset = payment.trusted ? payment.code : `${payment.code} (UNKNOWN TOKEN)`;
  item.textContent =
    `${formatAmount(payment.amount)} ${asset} from ` +
    `${payment.from.slice(0, 4)}…${payment.from.slice(-4)} at ` +
    new Date(payment.at).toLocaleTimeString();
  $('payments').prepend(item);
}

function stop() {
  stream?.close();
  stream = null;
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  $('start').textContent = 'Start listening';
  $('status').textContent = 'Stopped';
}

// Clear a pasted secret key straight away, without waiting for Start.
$('account').addEventListener('input', () => {
  if (clearSecretKey($('account'), $('status'))) return;
  const account = $('account').value.trim();
  if (account === '' || isValidAccount(account)) saveCurrentSettings();
});

for (const id of ['network', 'lang', 'minimum']) {
  $(id).addEventListener('input', saveCurrentSettings);
  $(id).addEventListener('change', saveCurrentSettings);
}

$('form').addEventListener('submit', (event) => {
  event.preventDefault();
  if (stream) return stop();

  if (clearSecretKey($('account'), $('status'))) return;
  const account = $('account').value.trim();
  const network = $('network').value;
  if (!isValidAccount(account)) {
    $('status').textContent = explainAddress(account);
    return;
  }
  let minimum;
  try {
    minimum = toStroops($('minimum').value || '0');
  } catch {
    $('status').textContent = 'Minimum amount must be a number.';
    return;
  }
  saveCurrentSettings();

  // Browsers only allow speech after a tap, so speak once here.
  speak('Soundbox ready');
  $('status').textContent = 'Connecting…';
  $('start').textContent = 'Stop';

  stream = new EventSource(
    `${NETWORKS[network].horizon}/accounts/${account}/payments?cursor=now`,
  );
  stream.onopen = () => ($('status').textContent = `Listening on ${network}`);
  stream.onerror = () => ($('status').textContent = 'Connection lost. Retrying…');
  stream.onmessage = (message) => {
    for (const payment of parsePayments(JSON.parse(message.data), account, network)) {
      if (seen.has(payment.id)) continue;
      seen.add(payment.id);
      // The minimum hides spam dust.
      if (toStroops(payment.amount) < minimum) continue;
      show(payment);
      speak(announcement(payment, $('lang').value));
    }
  };
});
