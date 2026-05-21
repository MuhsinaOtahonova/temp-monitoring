const { getDb } = require('./database');

const SPREADSHEET_ID = '1elkZMdFzl3cc3PisG2rTgw2FkhTrDEjFsrMwnlu5Qn8';
const ADJUSTED_READINGS_GID = '37900408';
const MEASURING_POINTS_GID = '0';

/**
 * Fetches CSV data from a Google Sheet tab via the public gviz API.
 */
async function fetchSheetCSV(gid) {
  const url = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:csv&gid=${gid}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch sheet gid=${gid}: ${response.status}`);
  }
  return await response.text();
}

/**
 * Parses CSV text into an array of objects using headers as keys.
 */
function parseCSV(csvText) {
  const lines = csvText.split('\n').filter(l => l.trim());
  if (lines.length < 2) return [];

  const headers = parseCSVLine(lines[0]);
  const rows = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = values[idx] || '';
    });
    rows.push(obj);
  }
  return rows;
}

/**
 * Parses a single CSV line handling quoted fields.
 */
function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

/**
 * Syncs adjusted readings from Google Sheets into the SQLite database.
 * Only imports new readings that don't already exist.
 */
async function syncAdjustedReadings() {
  const db = getDb();
  
  console.log('Syncing adjusted readings from Google Sheets...');
  const csvText = await fetchSheetCSV(ADJUSTED_READINGS_GID);
  const rows = parseCSV(csvText);
  
  if (rows.length === 0) {
    console.log('No data to sync.');
    return { inserted: 0, skipped: 0 };
  }

  const insertStmt = db.prepare(`
    INSERT OR IGNORE INTO adjusted_readings 
    (reading_id, device_id, point_id, raw_data_ref, timestamp, raw_temperature, 
     adjusted_temperature, calibration_offset_applied, alert_triggered, alert_type)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  let inserted = 0;
  let skipped = 0;

  const insertMany = db.transaction((rows) => {
    for (const row of rows) {
      const readingId = row['Reading ID'];
      if (!readingId) { skipped++; continue; }

      const result = insertStmt.run(
        readingId,
        row['Device ID'] || '',
        row['Point ID'] || '',
        row['Raw Data Ref'] || '',
        row['Timestamp'] || '',
        parseFloat(row['Raw Temperature']) || 0,
        parseFloat(row['Adjusted Temperature']) || 0,
        parseFloat(row['Calibration Offset Applied']) || 0,
        row['Alert Triggered'] === 'TRUE' ? 1 : 0,
        row['Alert Type'] || ''
      );
      
      if (result.changes > 0) inserted++;
      else skipped++;
    }
  });

  insertMany(rows);
  console.log(`Sync complete: ${inserted} inserted, ${skipped} skipped.`);
  return { inserted, skipped, total: rows.length };
}

/**
 * Syncs measuring points data from Google Sheets.
 */
async function syncMeasuringPoints() {
  const db = getDb();
  
  console.log('Syncing measuring points from Google Sheets...');
  const csvText = await fetchSheetCSV(MEASURING_POINTS_GID);
  const rows = parseCSV(csvText);

  if (rows.length === 0) return { updated: 0 };

  const upsertStmt = db.prepare(`
    INSERT INTO measuring_points 
    (point_id, device_id, user_id, name, type, location_photo, location,
     min_threshold, max_threshold, tolerance, alerts_enabled, email_enabled,
     chat_enabled, push_enabled, created_by, modified_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(point_id) DO UPDATE SET
      device_id = excluded.device_id,
      user_id = excluded.user_id,
      name = excluded.name,
      type = excluded.type,
      min_threshold = excluded.min_threshold,
      max_threshold = excluded.max_threshold,
      tolerance = excluded.tolerance,
      alerts_enabled = excluded.alerts_enabled,
      email_enabled = excluded.email_enabled,
      chat_enabled = excluded.chat_enabled,
      push_enabled = excluded.push_enabled,
      modified_at = datetime('now')
  `);

  let updated = 0;
  const upsertMany = db.transaction((rows) => {
    for (const row of rows) {
      upsertStmt.run(
        row['Point ID'],
        row['Device ID'] || '',
        row['User ID'] || '',
        row['Name'] || '',
        row['Type'] || 'other',
        row['Location Photo'] || '',
        row['Location'] || '',
        parseFloat(row['Min Threshold']) || -100,
        parseFloat(row['Max Threshold']) || -40,
        parseFloat(row['Tolerance']) || 2,
        row['Alerts Enabled'] === 'TRUE' ? 1 : 0,
        row['Email Enabled'] === 'TRUE' ? 1 : 0,
        row['Chat Enabled'] === 'TRUE' ? 1 : 0,
        row['Push Enabled'] === 'TRUE' ? 1 : 0,
        row['Created By'] || 'system',
        row['Modified By'] || 'system'
      );
      updated++;
    }
  });

  upsertMany(rows);
  console.log(`Measuring points sync: ${updated} rows processed.`);
  return { updated };
}

module.exports = { syncAdjustedReadings, syncMeasuringPoints, fetchSheetCSV, parseCSV };
