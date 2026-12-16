const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, 'Code.gs'), 'utf8');

function harness({ pages = [], lastRow = 5, maxRows = 10, maxColumns = 5, locked = false, firstRun = false } = {}) {
  const reads = [], writes = [], triggers = [], sheetActions = [];
  let releases = 0;
  const sheet = {
    getSheetId: () => 110,
    getLastRow: () => lastRow,
    getMaxRows: () => maxRows,
    getMaxColumns: () => maxColumns
  };
  const context = vm.createContext({
    LockService: { getScriptLock: () => ({ tryLock: () => !locked, releaseLock: () => releases++ }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: key => {
      assert.equal(key, 'GA4_EXPORT_SPREADSHEET_ID');
      return 'campaign-book';
    } }) },
    AnalyticsData: { Properties: { runReport(request, property) {
      assert.equal(property, 'properties/570491938');
      reads.push(request);
      const page = pages.shift();
      if (page instanceof Error) throw page;
      return page;
    } } },
    SpreadsheetApp: {
      openById(id) {
        assert.equal(id, 'campaign-book');
        return {
          getSheetByName(name) {
            assert.equal(name, 'ga4_campaigns');
            return firstRun ? null : sheet;
          },
          insertSheet(name) {
            assert.equal(name, 'ga4_campaigns');
            sheetActions.push('insert');
            return sheet;
          }
        };
      },
      flush() { sheetActions.push('flush'); }
    },
    Sheets: { Spreadsheets: { batchUpdate(request, id) {
      assert.equal(id, 'campaign-book');
      sheetActions.push('write');
      writes.push(JSON.parse(JSON.stringify(request)));
    } } },
    ScriptApp: {
      getProjectTriggers: () => triggers,
      newTrigger(handler) {
        assert.equal(handler, 'exportGa4Campaigns');
        return {
          timeBased() { return this; },
          everyDays(days) { assert.equal(days, 1); return this; },
          atHour(hour) { assert.equal(hour, 8); return this; },
          inTimezone(zone) { assert.equal(zone, 'Europe/Moscow'); return this; },
          create() { triggers.push({ getHandlerFunction: () => handler }); }
        };
      }
    },
    console: { info() {} }
  });
  vm.runInContext(source, context);
  return { context, reads, writes, triggers, sheetActions, releases: () => releases };
}

function reportRow(date, campaign) {
  return {
    dimensionValues: [date, 'instagram', 'social', campaign].map(value => ({ value })),
    metricValues: [{ value: '12' }]
  };
}

test('reads all pages before one replacement and writes date, string and numeric cells', () => {
  const report = harness({ pages: [
    { rowCount: 2, rows: [reportRow('20261215', '=literal')] },
    { rowCount: 2, rows: [reportRow('20261216', 'second')] }
  ] });
  assert.equal(report.context.exportGa4Campaigns().rows, 2);
  assert.equal(report.reads.length, 2);
  assert.equal(report.reads[1].offset, '1');
  assert.equal(report.reads[0].dateRanges[0].endDate, 'yesterday');
  assert.equal(report.writes.length, 1);
  const update = report.writes[0].requests[0].updateCells;
  assert.equal(update.range.sheetId, 110);
  assert.equal(update.range.endRowIndex, 5);
  assert.deepEqual(update.rows[0].values.map(cell => cell.userEnteredValue.stringValue),
    ['date', 'sessionSource', 'sessionMedium', 'sessionCampaignName', 'sessions']);
  const values = update.rows[1].values;
  assert.equal(values[0].userEnteredFormat.numberFormat.type, 'DATE');
  assert.equal(values[0].userEnteredValue.numberValue, Date.parse('2026-12-15') / 86400000 + 25569);
  assert.deepEqual(values[3].userEnteredValue, { stringValue: '=literal' });
  assert.deepEqual(values[4].userEnteredValue, { numberValue: 12 });
  assert.equal(report.releases(), 1);
});

test('empty report keeps the header and clears the previous output range in the same request', () => {
  const report = harness({ pages: [{}] });
  assert.equal(report.context.exportGa4Campaigns().rows, 0);
  const update = report.writes[0].requests[0].updateCells;
  assert.equal(update.rows.length, 1);
  assert.equal(update.range.endRowIndex, 5);
});

test('the first run creates only the destination sheet before writing', () => {
  const report = harness({ pages: [{}], firstRun: true, lastRow: 0 });
  report.context.exportGa4Campaigns();
  assert.deepEqual(report.sheetActions, ['insert', 'flush', 'write']);
  assert.equal(report.writes[0].requests[0].updateCells.range.sheetId, 110);
});

test('expands a small destination grid in the same write', () => {
  const report = harness({
    pages: [{ rowCount: 1, rows: [reportRow('20261215', 'first')] }],
    lastRow: 0, maxRows: 1, maxColumns: 4
  });
  report.context.exportGa4Campaigns();
  const requests = report.writes[0].requests;
  assert.deepEqual(requests[0], { appendDimension: { sheetId: 110, dimension: 'ROWS', length: 1 } });
  assert.deepEqual(requests[1], { appendDimension: { sheetId: 110, dimension: 'COLUMNS', length: 1 } });
  assert.ok(requests[2].updateCells);
});

test('failure or missing continuation page leaves the destination snapshot untouched', () => {
  for (const page of [new Error('GA4 unavailable'), { rowCount: 2, rows: [] }, { rowCount: 1 }]) {
    const report = harness({ pages: [{ rowCount: 2, rows: [reportRow('20261215', 'first')] }, page] });
    assert.throws(() => report.context.exportGa4Campaigns());
    assert.equal(report.writes.length, 0);
    assert.equal(report.releases(), 1);
  }
});

test('a concurrent execution skips reads and writes', () => {
  const report = harness({ locked: true });
  assert.equal(report.context.exportGa4Campaigns().skipped, 'already_running');
  assert.equal(report.reads.length, 0);
  assert.equal(report.writes.length, 0);
  assert.equal(report.releases(), 0);
});

test('trigger installation repeats safely for the same owner', () => {
  const report = harness();
  assert.equal(report.context.installCampaignExportTrigger().installed, true);
  assert.equal(report.context.installCampaignExportTrigger().installed, false);
  assert.equal(report.triggers.length, 1);
});
