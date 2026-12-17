import { timingSafeEqual } from 'node:crypto';

const site = 'https://lepestok24-practice.vercel.app';

function campaignUrl(path, campaign, content) {
  const url = new URL(path, site);
  url.search = new URLSearchParams({
    utm_source: 'telegram',
    utm_medium: 'social',
    utm_campaign: campaign,
    utm_content: content,
    utm_term: 'not_set',
  }).toString();
  return url.href;
}

const care = {
  text: 'Как ухаживать за букетом',
  url: campaignUrl('/care.html', 'mothers_day_nov_2026', 'bot_care'),
};
const office = {
  text: 'Цветы для офиса',
  url: campaignUrl('/delivery.html#office', 'office_flowers_2026', 'bot_office'),
};

function matchesSecret(actual, expected) {
  if (!actual) return false;
  const supplied = Buffer.from(actual);
  const configured = Buffer.from(expected);
  return supplied.length === configured.length && timingSafeEqual(supplied, configured);
}

function selectReply(text) {
  const input = text.trim().toLowerCase();
  const start = input.match(/^\/start(?:@[a-z0-9_]+)?(?:\s+(\S+))?$/);
  const command = start ? start[1] : input;
  if (command === 'care' || command === 'уход') {
    return { text: 'Откройте памятку о том, как дольше сохранить букет свежим.', buttons: [care] };
  }
  if (command === 'office' || command === 'офис') {
    return { text: 'Узнайте, как заказать регулярную доставку цветов в офис.', buttons: [office] };
  }
  return {
    text: 'Здравствуйте! Я бот мастерской «Лепесток 24». Напишите УХОД или ОФИС либо выберите ссылку ниже.',
    buttons: [care, office],
  };
}

export default {
  async fetch(request) {
    if (request.method !== 'POST') {
      return new Response(null, { status: 405, headers: { Allow: 'POST' } });
    }
    const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
    if (!secret || !/^[A-Za-z0-9_-]{1,256}$/.test(secret)) {
      return new Response(null, { status: 503 });
    }
    if (!matchesSecret(request.headers.get('x-telegram-bot-api-secret-token'), secret)) {
      return new Response(null, { status: 403 });
    }

    let update;
    try {
      update = await request.json();
    } catch {
      return new Response(null, { status: 400 });
    }
    const message = update?.message;
    if (message?.chat?.type !== 'private' || !Number.isSafeInteger(message.chat.id)
        || message.chat.id <= 0 || message.from?.is_bot === true || typeof message.text !== 'string') {
      return new Response(null, { status: 204 });
    }

    const reply = selectReply(message.text);
    return Response.json({
      method: 'sendMessage',
      chat_id: message.chat.id,
      text: reply.text,
      reply_markup: { inline_keyboard: reply.buttons.map(button => [button]) },
    });
  },
};
