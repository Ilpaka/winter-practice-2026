(() => {
  const form = document.querySelector('#order-form');
  const fields = form.elements;
  const notice = form.querySelector('[data-notice]');
  const submitButton = document.querySelector('#order-submit');
  const url = new URLSearchParams(location.search);
  const item = url.get('item');
  const keys = ['rose', 'peony', 'chrysanthemum', 'eustoma'];
  const composition = {
    stems: Object.fromEntries(keys.map((key) => {
      const value = url.get(key);
      return [key, /^\d{1,2}$/.test(value || '') ? Number(value) : NaN];
    })),
    wrap: url.get('wrap'),
    greenery: url.get('greenery') === '1'
  };
  const quote = item === 'CUSTOM' ? window.lepestokBouquet(composition) : null;
  if (quote) {
    fields.item_id.add(new Option('CUSTOM · Ваш букет', 'CUSTOM'));
    const preview = document.querySelector('#custom-preview');
    const currency = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 });
    preview.textContent = quote.description + ' · ' + currency.format(quote.price);
    preview.hidden = false;
  }
  if ([...fields.item_id.options].some(({ value }) => value === item)) fields.item_id.value = item;

  function tomorrow() {
    // All delivery dates use the case's Moscow calendar, including on devices abroad.
    const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Moscow' }).format(new Date());
    return new Date(Date.parse(today + 'T00:00:00Z') + 86400000).toISOString().slice(0, 10);
  }
  fields.delivery_date.min = tomorrow();
  function normalizePhone(value) {
    return value.trim().replace(/[\s()-]/g, '');
  }
  function fieldIssue(key, message, type) {
    const field = fields[key];
    const error = document.getElementById(key + '-error');
    if (!field || !error) {
      notice.textContent = message;
      return;
    }
    error.textContent = message;
    field.setAttribute('aria-invalid', 'true');
    window.lepestokEvent('form_error', { field_name: key, error_type: type });
  }
  function clearIssue(field) {
    const error = document.getElementById(field.name + '-error');
    if (error) {
      error.textContent = '';
      field.removeAttribute('aria-invalid');
    }
  }

  const serviceUrl = window.lepestokConfig.ordersUrl;
  const configured = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(serviceUrl);
  const unconfigured = 'Приём заявок пока не подключён. Данные не отправляются.';
  if (!configured) notice.textContent = unconfigured;
  for (const [key, value] of Object.entries(window.lepestokAttribution)) fields[key].value = value;

  function validate(payload) {
    const problems = [];
    function check(condition, key, message, type = 'format') {
      if (!condition) problems.push([key, message, type]);
    }
    check(payload.name.length >= 2 && payload.name.length <= 60, 'name', 'Введите имя из 2–60 символов.', payload.name ? 'format' : 'required');
    check(/^\+7\d{10}$/.test(payload.phone), 'phone', 'Введите +7 и 10 цифр.', payload.phone ? 'format' : 'required');
    check(!payload.email || (!fields.email.validity.typeMismatch && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)), 'email', 'Проверьте адрес e-mail.');
    check(/^(B-(0[1-9]|1\d|2[0-4])|CUSTOM)$/.test(payload.item_id), 'item_id', 'Выберите артикул или соберите букет в конструкторе.', 'required');
    check(payload.delivery_date >= fields.delivery_date.min && fields.delivery_date.validity.valid, 'delivery_date', 'Выберите дату начиная с завтрашнего дня.', payload.delivery_date ? 'range' : 'required');
    check(['center', 'north', 'south', 'suburb', 'pickup'].includes(payload.delivery_zone), 'delivery_zone', 'Выберите зону доставки.', 'required');
    check(!payload.recipient_name || (payload.recipient_name.length >= 2 && payload.recipient_name.length <= 60), 'recipient_name', 'Введите имя из 2–60 символов.');
    check(!payload.recipient_phone || /^\+7\d{10}$/.test(payload.recipient_phone), 'recipient_phone', 'Введите +7 и 10 цифр.');
    check(payload.consent, 'consent', 'Подтвердите согласие на обработку данных.', 'required');
    for (const issue of problems) fieldIssue(...issue);
    if (problems.length) fields[problems[0][0]].focus();
    return problems.length === 0;
  }

  let pendingInMemory;
  async function getAttempt(payload) {
    const bytes = new TextEncoder().encode(JSON.stringify(payload));
    const hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))]
      .map((byte) => byte.toString(16).padStart(2, '0')).join('');
    if (pendingInMemory?.hash === hash) {
      return { id: pendingInMemory.id, recover: true };
    }
    let stored;
    try { stored = JSON.parse(sessionStorage.getItem('lepestok_pending')); } catch { /* Use memory. */ }
    if (stored?.hash === hash && /^REQ-[a-f0-9-]{36}$/i.test(stored.id)) {
      pendingInMemory = { hash, id: stored.id };
      return { id: stored.id, recover: true };
    }
    const id = 'REQ-' + crypto.randomUUID();
    pendingInMemory = { hash, id };
    try { sessionStorage.setItem('lepestok_pending', JSON.stringify(pendingInMemory)); } catch { /* Use memory. */ }
    return { id, recover: false };
  }

  async function sendAttempt(payload, requestId, recover) {
    const body = JSON.stringify({ ...payload, request_id: requestId, recover });
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);
    try {
      const response = await fetch(serviceUrl, {
        method: 'POST', credentials: 'omit', signal: controller.signal, body
      });
      return response.ok ? await response.json() : null;
    } catch {
      // The order may already be saved even if the response could not be read.
      return undefined;
    } finally {
      clearTimeout(timeout);
    }
  }

  form.addEventListener('input', ({ target }) => {
    clearIssue(target);
    if (target === fields.item_id) {
      document.querySelector('#custom-preview').hidden = !(quote && fields.item_id.value === 'CUSTOM');
    }
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submitButton.disabled) return;
    fields.delivery_date.min = tomorrow();
    notice.textContent = '';
    [...fields].forEach(clearIssue);
    const payload = {
      name: fields.name.value.trim(), phone: normalizePhone(fields.phone.value), email: fields.email.value.trim(),
      item_id: fields.item_id.value, delivery_date: fields.delivery_date.value, delivery_zone: fields.delivery_zone.value,
      recipient_name: fields.recipient_name.value.trim(), recipient_phone: normalizePhone(fields.recipient_phone.value),
      consent: fields.consent.checked, ...window.lepestokAttribution
    };
    if (!validate(payload)) {
      if (!configured) notice.textContent = unconfigured;
      return;
    }
    fields.custom_composition.value = payload.item_id === 'CUSTOM' ? JSON.stringify(composition) : '';
    if (fields.custom_composition.value) payload.custom_composition = JSON.parse(fields.custom_composition.value);
    if (!configured) {
      notice.textContent = unconfigured;
      window.lepestokEvent('form_error', { field_name: 'form', error_type: 'server' });
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = 'Отправляем…';
    form.setAttribute('aria-busy', 'true');
    try {
      const attempt = await getAttempt(payload);
      fields.request_id.value = attempt.id;
      let result = await sendAttempt(payload, attempt.id, attempt.recover);
      if (result === undefined || (result?.ok === false && ['busy', 'storage'].includes(result.error))) {
        result = await sendAttempt(payload, attempt.id, true);
      }
      if (result?.ok !== true || result.request_id !== attempt.id) {
        const input = result?.error === 'invalid_field' && fields[result.field];
        if (input && document.getElementById(input.name + '-error')) {
          fieldIssue(input.name, 'Проверьте это поле. Приёмник отклонил значение.', 'server');
          input.focus();
          return;
        }
        throw new Error('Receiver');
      }
      const parameters = { lead_item_id: payload.item_id, lead_zone: payload.delivery_zone, currency: 'RUB' };
      if (payload.item_id === 'CUSTOM' && result.total_price === quote?.price) parameters.value = result.total_price;
      window.lepestokEvent('generate_lead', parameters);
      submitButton.textContent = 'Заявка отправлена';
      try {
        sessionStorage.removeItem('lepestok_pending');
        sessionStorage.setItem('lepestok_confirmed', attempt.id);
        location.assign('thanks.html');
      } catch {
        notice.textContent = 'Заявка принята. Номер заявки: ' + attempt.id;
      }
    } catch {
      notice.textContent = 'Не удалось подтвердить приём заявки. Повторите отправку с теми же данными, чтобы проверить результат.';
      window.lepestokEvent('form_error', { field_name: 'form', error_type: 'server' });
    } finally {
      form.removeAttribute('aria-busy');
      if (submitButton.textContent !== 'Заявка отправлена') {
        submitButton.disabled = false;
        submitButton.textContent = 'Отправить заявку';
      }
    }
  });

  submitButton.disabled = false;
})();
