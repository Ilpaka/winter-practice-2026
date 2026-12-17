import assert from 'node:assert/strict';
import test from 'node:test';
import webhook from '../api/telegram.js';

const secret = 'fixture_webhook_secret';
process.env.TELEGRAM_WEBHOOK_SECRET = secret;

function request({ text = '/start', chat = 'private', header = secret, method = 'POST', body } = {}) {
  const headers = { 'content-type': 'application/json' };
  if (header) headers['x-telegram-bot-api-secret-token'] = header;
  return new Request('https://example.test/api/telegram', {
    method,
    headers,
    body: method === 'POST' ? body ?? JSON.stringify({ message: { chat: { id: 123, type: chat }, text } }) : undefined,
  });
}

test('routes text commands and deep-link commands to the correct attributed pages', async () => {
  for (const [command, branch, pathname, campaign, hash] of [
    [' УХОД ', 'care', '/care.html', 'mothers_day_nov_2026', ''],
    ['/start care', 'care', '/care.html', 'mothers_day_nov_2026', ''],
    ['ОФИС', 'office', '/delivery.html', 'office_flowers_2026', '#office'],
    ['/start@LepestokExampleBot office', 'office', '/delivery.html', 'office_flowers_2026', '#office'],
  ]) {
    const response = await webhook.fetch(request({ text: command }));
    assert.equal(response.status, 200);
    const reply = await response.json();
    assert.equal(reply.method, 'sendMessage');
    assert.equal(reply.chat_id, 123);
    assert.equal(reply.reply_markup.inline_keyboard.length, 1);
    const url = new URL(reply.reply_markup.inline_keyboard[0][0].url);
    assert.equal(url.origin, 'https://lepestok24-practice.vercel.app');
    assert.equal(url.pathname, pathname);
    assert.equal(url.hash, hash);
    assert.deepEqual(Object.fromEntries(url.searchParams), {
      utm_source: 'telegram',
      utm_medium: 'social',
      utm_campaign: campaign,
      utm_content: 'bot_' + branch,
      utm_term: 'not_set',
    });
  }
});

test('the start and unknown commands both return a two-link menu', async () => {
  for (const text of ['/start', '/start unexpected', 'Что посоветуете?']) {
    const response = await webhook.fetch(request({ text }));
    assert.equal(response.status, 200);
    const result = await response.json();
    assert.equal(result.reply_markup.inline_keyboard.length, 2);
    assert.match(result.text, /УХОД.*ОФИС/);
  }
});

test('rejects unsupported methods and rejects absent, incorrect or unconfigured secrets', async () => {
  const get = await webhook.fetch(request({ method: 'GET' }));
  assert.equal(get.status, 405);
  assert.equal(get.headers.get('allow'), 'POST');
  assert.equal((await webhook.fetch(request({ header: '' }))).status, 403);
  assert.equal((await webhook.fetch(request({ header: secret.replace('fixture', 'invalid') }))).status, 403);
  delete process.env.TELEGRAM_WEBHOOK_SECRET;
  try {
    assert.equal((await webhook.fetch(request())).status, 503);
  } finally {
    process.env.TELEGRAM_WEBHOOK_SECRET = secret;
  }
});

test('acknowledges group messages, non-text and other update types without replying', async () => {
  for (const input of [
    request({ chat: 'group' }),
    request({ text: null }),
    request({ body: 'null' }),
    request({ body: '{"callback_query":{}}' }),
    request({ body: '{"message":{"from":{"is_bot":true},"chat":{"id":123,"type":"private"},"text":"УХОД"}}' }),
  ]) {
    const response = await webhook.fetch(input);
    assert.equal(response.status, 204);
    assert.equal(await response.text(), '');
  }
  assert.equal((await webhook.fetch(request({ body: '{' }))).status, 400);
});
