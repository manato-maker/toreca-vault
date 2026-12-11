// Bundle for a standalone, owner-only Apps Script project. No POST, remote
// mutation endpoint, scheduler, Cloud calls, deploy or live-data import.
import { renderDashboard, isScratchWebAppUrl } from '../src/dashboard-view.js';
import { parseIntakeRow } from '../src/google-sheets-row-parser.js';
import { createPrivateSheetsWorkbook } from '../src/private-sheets-workbook.js';
import { createPrivateSheetsReportProcessor } from '../src/private-sheets-report.js';
import { runScratchWindow } from './batch.js';

function ownedProperties() {
  const props = PropertiesService.getScriptProperties();
  const normalize = email => String(email || '').trim().toLowerCase();
  const expected = normalize(props.getProperty('TV_SCRATCH_OWNER_EMAIL'));
  const current = normalize(Session.getActiveUser().getEmail());
  const effective = normalize(Session.getEffectiveUser().getEmail());
  if (!expected || current !== expected || effective !== expected) throw new Error('scratch owner only');
  return props;
}

function sha256(value) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, value, Utilities.Charset.UTF_8)
    .map(byte => (byte & 255).toString(16).padStart(2,'0')).join('');
}

function workbook(props) {
  return createPrivateSheetsWorkbook({
    spreadsheetId: props.getProperty('TV_SCRATCH_SPREADSHEET_ID'), values: Sheets.Spreadsheets.Values, sha256
  });
}

export function view(event) {
  try {
    const props = ownedProperties(); // Require both identities before reading Sheets.
    const url = ScriptApp.getService().getUrl();
    if (!isScratchWebAppUrl(url)) throw new Error('scratch URL unavailable');
    const snapshot = workbook(props).readSnapshot();
    const params = event?.parameter || {};
    const html = renderDashboard(snapshot, snapshot.revision, params.month || '', new Date(), params.type || 'all', '', {
      calendarOnly: params.view === 'calendar', selectedDate: params.date || '', webAppUrl: url
    });
    return HtmlService.createHtmlOutput(html)
      .setTitle('Toreca Vault 試作').addMetaTag('viewport', 'width=device-width, initial-scale=1');
  } catch {
    return HtmlService.createHtmlOutput('非公開の試作画面は現在表示できません。');
  }
}

// Invoke manually from the Apps Script editor only. Trailing-underscore entry
// point is private to HtmlService. Row selector comes from script properties,
// never a query parameter, browser request, or imported production data.
export function runOne() {
  const props = ownedProperties();
  if (props.getProperty('TV_SCRATCH_WRITE_ENABLED') !== 'synthetic-one-row') return 'disabled';
  const rowNumber = Number(props.getProperty('TV_SCRATCH_ROW'));
  if (!Number.isSafeInteger(rowNumber) || rowNumber < 2 || rowNumber > 1001) return 'invalid-scratch-row';
  return processor(props)(rowNumber);
}

function processor(props) {
  return createPrivateSheetsReportProcessor({
    workbook: workbook(props), lock: LockService.getScriptLock(), sha256,
    parseRow: row => parseIntakeRow(row, sha256),
    allowRow: row => /^normalchat:synthetic-[A-Za-z0-9_-]{1,60}$/.test(row.values[0])
  });
}

export function runBatch() {
  const props = ownedProperties();
  if (props.getProperty('TV_SCRATCH_WRITE_ENABLED') !== 'synthetic-three-row-window') return {status:'disabled'};
  return runScratchWindow(Number(props.getProperty('TV_SCRATCH_ROW')), () => processor(props));
}
