const GA4_PROPERTY = 'properties/570491938';
const CAMPAIGN_SHEET = 'ga4_campaigns';
const CAMPAIGN_DIMENSIONS = ['date', 'sessionSource', 'sessionMedium', 'sessionCampaignName'];
const CAMPAIGN_HEADERS = [...CAMPAIGN_DIMENSIONS, 'sessions'];

function exportGa4Campaigns() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(0)) return { skipped: 'already_running' };
  try {
    const spreadsheetId = PropertiesService.getScriptProperties().getProperty('GA4_EXPORT_SPREADSHEET_ID');
    if (!spreadsheetId) throw new Error('Set GA4_EXPORT_SPREADSHEET_ID in script properties.');
    const rows = fetchCampaignRows();
    const book = SpreadsheetApp.openById(spreadsheetId);
    let sheet = book.getSheetByName(CAMPAIGN_SHEET);
    if (!sheet) {
      sheet = book.insertSheet(CAMPAIGN_SHEET);
      SpreadsheetApp.flush();
    }
    replaceCampaignRows(spreadsheetId, sheet, rows);
    console.info('GA4 campaign rows exported: ' + rows.length);
    return { rows: rows.length };
  } finally {
    lock.releaseLock();
  }
}

function fetchCampaignRows() {
  const rows = [];
  let total;
  do {
    const report = AnalyticsData.Properties.runReport({
      dateRanges: [{ startDate: '30daysAgo', endDate: 'yesterday' }],
      dimensions: CAMPAIGN_DIMENSIONS.map(name => ({ name })),
      metrics: [{ name: 'sessions' }],
      orderBys: CAMPAIGN_DIMENSIONS.map(dimensionName => ({ dimension: { dimensionName } })),
      offset: String(rows.length),
      limit: '10000'
    }, GA4_PROPERTY);
    const page = report.rows || [];
    const count = report.rowCount ?? 0;
    if (total === undefined) total = count;
    if (!Number.isSafeInteger(count) || count !== total || rows.length + page.length > total ||
        (!page.length && rows.length < total)) {
      throw new Error('Incomplete GA4 report. Run the export again.');
    }
    for (const row of page) {
      const [date, source, medium, campaign] = row.dimensionValues.map(({ value }) => value);
      const sessions = row.metricValues[0]?.value;
      if (!/^\d{8}$/.test(date) || !/^\d+$/.test(sessions) || !Number.isSafeInteger(Number(sessions)) ||
          [source, medium, campaign].some(value => typeof value !== 'string')) {
        throw new Error('Unexpected GA4 report row.');
      }
      const iso = date.slice(0, 4) + '-' + date.slice(4, 6) + '-' + date.slice(6, 8);
      const serial = Date.parse(iso + 'T00:00:00Z') / 86400000 + 25569;
      rows.push({ values: [
        {
          userEnteredValue: { numberValue: serial },
          userEnteredFormat: { numberFormat: { type: 'DATE', pattern: 'yyyy-mm-dd' } }
        },
        ...[source, medium, campaign].map(stringValue => ({ userEnteredValue: { stringValue } })),
        { userEnteredValue: { numberValue: Number(sessions) } }
      ] });
    }
  } while (rows.length < total);
  return rows;
}

function replaceCampaignRows(spreadsheetId, sheet, rows) {
  const sheetId = sheet.getSheetId();
  const rowCount = Math.max(sheet.getLastRow(), rows.length + 1);
  const requests = [];
  const missingRows = rowCount - sheet.getMaxRows();
  const missingColumns = CAMPAIGN_HEADERS.length - sheet.getMaxColumns();
  if (missingRows > 0) requests.push({ appendDimension: { sheetId, dimension: 'ROWS', length: missingRows } });
  if (missingColumns > 0) requests.push({ appendDimension: { sheetId, dimension: 'COLUMNS', length: missingColumns } });
  requests.push({ updateCells: {
    range: { sheetId, startRowIndex: 0, endRowIndex: rowCount, startColumnIndex: 0, endColumnIndex: CAMPAIGN_HEADERS.length },
    fields: 'userEnteredValue,userEnteredFormat.numberFormat',
    rows: [
      { values: CAMPAIGN_HEADERS.map(stringValue => ({ userEnteredValue: { stringValue } })) },
      ...rows
    ]
  } });
  Sheets.Spreadsheets.batchUpdate({ requests }, spreadsheetId);
}

function installCampaignExportTrigger() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(0)) return { skipped: 'already_running' };
  try {
    const handler = 'exportGa4Campaigns';
    const exists = ScriptApp.getProjectTriggers().some(trigger => trigger.getHandlerFunction() === handler);
    if (!exists) ScriptApp.newTrigger(handler).timeBased().everyDays(1).atHour(8).inTimezone('Europe/Moscow').create();
    return { installed: !exists };
  } finally {
    lock.releaseLock();
  }
}
