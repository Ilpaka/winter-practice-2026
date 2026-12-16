const HEADERS = [
  'request_id', 'created_at', 'name', 'phone', 'email', 'item_id', 'delivery_date',
  'delivery_zone', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'status',
  'utm_term', 'custom_composition', 'total_price', 'recipient_name', 'recipient_phone', 'request_digest'
];
const ZONES = ['center', 'north', 'south', 'suburb', 'pickup'];
const MEDIA = ['social', 'affiliate', 'qr', 'email', 'cpc', 'referral', 'none'];
const TIME_ZONE = 'Europe/Moscow';
const REQUEST_ID = /^REQ-[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

function outcome(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

function bouquet(raw) {
  if (!raw || typeof raw !== 'object' || !raw.stems || typeof raw.greenery !== 'boolean') return null;
  const types = [
    ['rose', 'Розы', 190], ['peony', 'Пионовидные розы', 260],
    ['chrysanthemum', 'Хризантемы', 150], ['eustoma', 'Эустома', 220]
  ];
  const wraps = { kraft: ['крафт', 250], film: ['плёнка', 350], hatbox: ['шляпная коробка', 900] };
  if (!Object.prototype.hasOwnProperty.call(wraps, raw.wrap)) return null;
  const wrap = wraps[raw.wrap];
  let total = wrap[1] + (raw.greenery ? 300 : 0);
  let count = 0;
  const description = [];
  for (const [key, name, rate] of types) {
    const quantity = raw.stems[key];
    if (!Number.isInteger(quantity) || quantity < 0 || quantity > 51) return null;
    count += quantity;
    total += quantity * rate;
    if (quantity) description.push(name + ' — ' + quantity + ' шт.');
  }
  if (count < 5 || count > 51) return null;
  if (raw.greenery) description.push('зелень');
  description.push(wrap[0]);
  return { description: description.join(', '), total };
}

function inspectOrder(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { error: 'payload' };
  const names = [
    'request_id', 'name', 'phone', 'email', 'item_id', 'delivery_date', 'delivery_zone',
    'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'recipient_name', 'recipient_phone'
  ];
  const values = {};
  for (const key of names) {
    if (raw[key] === undefined || raw[key] === '') values[key] = '';
    else if (typeof raw[key] === 'string' && raw[key].length <= 200) values[key] = raw[key].trim();
    else return { error: 'invalid_field', field: key };
  }

  const isPhone = (value) => /^\+7\d{10}$/.test(value);
  const isName = (value) => value.length >= 2 && value.length <= 60 && !/[\r\n]/.test(value);
  const isId = (value) => /^(?:B-(?:0[1-9]|1\d|2[0-4])|CUSTOM)$/.test(value);
  const date = new Date(values.delivery_date + 'T00:00:00Z');
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(values.delivery_date) &&
    Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === values.delivery_date;
  const checks = {
    request_id: REQUEST_ID.test(values.request_id),
    name: isName(values.name),
    phone: isPhone(values.phone),
    email: !values.email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email),
    item_id: isId(values.item_id),
    delivery_date: validDate,
    delivery_zone: ZONES.includes(values.delivery_zone),
    recipient_name: !values.recipient_name || isName(values.recipient_name),
    recipient_phone: !values.recipient_phone || isPhone(values.recipient_phone),
    consent: raw.consent === true
  };
  const failed = Object.keys(checks).find((key) => !checks[key]);
  if (failed) return { error: 'invalid_field', field: failed };

  const defaultUtm = {
    utm_source: 'direct', utm_medium: 'none', utm_campaign: 'not_set',
    utm_content: 'not_set', utm_term: 'not_set'
  };
  for (const [key, fallback] of Object.entries(defaultUtm)) {
    if (!values[key]) values[key] = fallback;
    if (!/^[a-z0-9_]{1,100}$/.test(values[key]) ||
        (key === 'utm_medium' && !MEDIA.includes(values[key]))) return { error: 'invalid_field', field: key };
  }

  const custom = values.item_id === 'CUSTOM' ? bouquet(raw.custom_composition) : null;
  if (values.item_id === 'CUSTOM' && !custom) return { error: 'invalid_field', field: 'item_id' };
  return { ...values, request_id: 'REQ-' + values.request_id.slice(4).toLowerCase(), custom, recover: raw.recover === true };
}

function doPost(event) {
  let payload;
  try {
    const body = event && event.postData && event.postData.contents;
    if (!body || body.length > 5000) return outcome({ ok: false, error: 'payload' });
    payload = JSON.parse(body);
  } catch {
    return outcome({ ok: false, error: 'payload' });
  }
  const order = inspectOrder(payload);
  if (order.error) return outcome({ ok: false, ...order });

  const lock = LockService.getScriptLock();
  try {
    if (!lock.tryLock(10000)) return outcome({ ok: false, error: 'busy' });
    const id = PropertiesService.getScriptProperties().getProperty('ORDERS_SHEET_ID');
    if (!id) return outcome({ ok: false, error: 'configuration' });
    const result = saveOrder(id, order);
    return outcome(result);
  } catch {
    // A runtime error may occur after Sheets committed. The same request can be recovered.
    return outcome({ ok: false, error: 'storage' });
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function saveOrder(id, order) {
  const opening = Sheets.Spreadsheets.Values.get(id, 'leads!A1:S1').values?.[0] || [];
  if (opening.length !== HEADERS.length || opening.some((value, i) => value !== HEADERS[i])) {
    return { ok: false, error: 'configuration' };
  }

  const { recover, ...data } = order;
  const digest = Utilities.base64EncodeWebSafe(
    Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, JSON.stringify(data), Utilities.Charset.UTF_8)
  );
  const requestIds = Sheets.Spreadsheets.Values.get(id, 'leads!A2:A').values || [];
  const found = requestIds.flatMap(([value], index) => value === order.request_id ? [index + 2] : []);
  const success = { ok: true, request_id: order.request_id };
  if (order.custom) success.total_price = order.custom.total;
  if (found.length > 1) return { ok: false, error: 'conflict' };
  if (found.length === 1) {
    const stored = Sheets.Spreadsheets.Values.get(id, 'leads!S' + found[0]).values?.[0]?.[0];
    if (stored !== digest) return { ok: false, error: 'conflict' };
    return recover ? { ...success, recovered: true } : { ok: false, error: 'duplicate' };
  }

  const now = new Date();
  const today = Utilities.formatDate(now, TIME_ZONE, 'yyyy-MM-dd');
  if (order.delivery_date <= today) return { ok: false, error: 'invalid_field', field: 'delivery_date' };
  const localTime = Utilities.formatDate(now, TIME_ZONE, "yyyy-MM-dd'T'HH:mm:ss");
  const toSerial = (value) => Date.parse(value) / 86400000 + 25569;
  const row = [
    order.request_id, toSerial(localTime + 'Z'), order.name, order.phone, order.email, order.item_id,
    toSerial(order.delivery_date + 'T00:00:00Z'), order.delivery_zone, order.utm_source,
    order.utm_medium, order.utm_campaign, order.utm_content, 'new', order.utm_term,
    order.custom?.description || '', order.custom?.total ?? '',
    order.recipient_name, order.recipient_phone, digest
  ];
  const response = Sheets.Spreadsheets.Values.append({ values: [row] }, id, 'leads!A1:S', {
    valueInputOption: 'RAW',
    insertDataOption: 'INSERT_ROWS'
  });
  return response?.updates?.updatedRows === 1 ? success : { ok: false, error: 'storage' };
}

function setupLeads() {
  const id = PropertiesService.getScriptProperties().getProperty('ORDERS_SHEET_ID');
  if (!id) throw new Error('Set ORDERS_SHEET_ID in script properties.');
  const book = SpreadsheetApp.openById(id);
  book.setSpreadsheetTimeZone(TIME_ZONE);
  const sheet = book.getSheetByName('leads') || book.insertSheet('leads');
  const header = sheet.getRange(1, 1, 1, HEADERS.length);
  const existing = header.getValues()[0];
  if (existing.some(Boolean) && existing.some((value, i) => value !== HEADERS[i])) {
    throw new Error('Verify existing leads headers before setup.');
  }
  header.setValues([HEADERS]);
  sheet.setFrozenRows(1);
  sheet.getRange('B2:B').setNumberFormat('yyyy-mm-dd hh:mm:ss');
  sheet.getRange('G2:G').setNumberFormat('yyyy-mm-dd');
  const status = SpreadsheetApp.newDataValidation()
    .requireValueInList(['new', 'confirmed', 'paid', 'delivered', 'cancelled'], true)
    .setAllowInvalid(false).build();
  sheet.getRange('M2:M').setDataValidation(status);
  const guide = [
    SpreadsheetApp.newConditionalFormatRule()
      .whenFormulaSatisfied('=AND($A2<>"",COUNTIF($A$2:$A,$A2)>1)')
      .setBackground('#f9d5df').setRanges([sheet.getRange('A2:A')]).build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenFormulaSatisfied('=AND(COUNTA($A2:$M2)>0,OR($A2="",$B2="",$C2="",$D2="",$F2="",$G2="",$H2="",$I2="",$J2="",$K2="",$L2="",$M2=""))')
      .setBackground('#f9d5df').setRanges([sheet.getRange('A2:M')]).build()
  ];
  // Idempotently install only the two setup rules, preserving any other rules.
  const formula = (rule) => rule.getBooleanCondition()?.getCriteriaValues()?.[0];
  const formulas = guide.map(formula);
  sheet.setConditionalFormatRules(sheet.getConditionalFormatRules().filter((rule) => !formulas.includes(formula(rule))).concat(guide));
}
