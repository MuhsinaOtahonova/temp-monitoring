const { getDb } = require('./database');

/**
 * Seeds the database with initial data from the Google Spreadsheet.
 * This includes measuring points, devices, users, and configuration.
 */
function seedDatabase() {
  const db = getDb();
  
  // Check if already seeded
  const count = db.prepare('SELECT COUNT(*) as count FROM measuring_points').get();
  if (count.count > 0) {
    console.log('Database already seeded. Skipping.');
    return;
  }

  console.log('Seeding database...');

  // Seed Users
  const insertUser = db.prepare(`
    INSERT OR IGNORE INTO users (user_id, email, name, role, active)
    VALUES (?, ?, ?, ?, ?)
  `);
  
  insertUser.run('USER-01', 'bartosz.kedzia@aromat-vertex.pl', 'Bartosz Kędzia', 'admin', 1);
  insertUser.run('USER-02', 'admin@aromat-vertex.pl', 'Admin Test', 'admin', 1);

  // Seed Devices (20 devices from actual spreadsheet data)
  const insertDevice = db.prepare(`
    INSERT OR IGNORE INTO devices (device_id, mac_id, label, status, calibration_offset, notes, created_by, modified_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const devices = [
    ['DEV-01', 'A4:CF:12:C1:F0:7F', 'T-G1', 'active', 0, 'Migrated from Sheet2'],
    ['DEV-02', '5C:CF:7F:7F:02:C9', 'T-G10', 'active', 0, 'Migrated from \"Sheet2\"'],
    ['DEV-04', 'A4:CF:12:C1:F0:82', 'T-G12', 'active', 0, 'Migrated from Sheet2'],
    ['DEV-05', 'A4:CF:12:C1:F0:83', 'T-G13', 'active', 0, 'Migrated from Sheet2'],
    ['DEV-06', 'A4:CF:12:C1:F0:84', 'T-G15', 'active', 0, 'Migrated from Sheet2'],
    ['DEV-07', 'A4:CF:12:C1:F0:85', 'T-G16', 'active', 0, 'Migrated from Sheet2'],
    ['DEV-08', 'A4:CF:12:C1:F0:86', 'T-G2', 'active', 0, 'Migrated from Sheet2'],
    ['DEV-09', 'A4:CF:12:C1:F0:87', 'T-G3', 'active', 0, 'Migrated from Sheet2'],
    ['DEV-10', 'A4:CF:12:C1:F0:88', 'T-G4', 'active', 0, 'Migrated from Sheet2'],
    ['DEV-11', 'A4:CF:12:C1:F0:89', 'T-G5', 'active', 0, 'Migrated from Sheet2'],
    ['DEV-12', 'A4:CF:12:C1:F0:8A', 'T-G6', 'active', 0, 'Migrated from Sheet2'],
    ['DEV-13', 'A4:CF:12:C1:F0:8B', 'T-G7', 'active', 0, 'Migrated from Sheet2'],
    ['DEV-14', 'A4:CF:12:C1:F0:8C', 'T-G8', 'active', 0, 'Migrated from Sheet2'],
    ['DEV-15', 'A4:CF:12:C1:F0:8D', 'T-L2', 'active', 0, 'Migrated from Sheet2'],
    ['DEV-16', 'A4:CF:12:C1:F0:8E', 'T-L3', 'active', 0, 'Migrated from Sheet2'],
    ['DEV-17', 'A4:CF:12:C1:F0:8F', 'T-L4', 'active', 0, 'Migrated from Sheet2'],
    ['DEV-18', 'A4:CF:12:C1:F0:90', 'T-L5', 'active', 0, 'Migrated from Sheet2'],
    ['DEV-19', 'A4:CF:12:C1:F0:91', 'T-L6', 'active', 0, 'Migrated from Sheet2'],
    ['DEV-20', 'A4:CF:12:C1:F0:92', 'T-L7', 'active', 0, 'Migrated from Sheet2'],
  ];

  for (const d of devices) {
    insertDevice.run(d[0], d[1], d[2], d[3], d[4], d[5], 'system', 'system');
  }

  // Seed Measuring Points (from actual gid=0 spreadsheet data)
  const insertPoint = db.prepare(`
    INSERT OR IGNORE INTO measuring_points 
    (point_id, device_id, user_id, name, type, location, min_threshold, max_threshold, tolerance, 
     alerts_enabled, email_enabled, chat_enabled, push_enabled, created_by, modified_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const points = [
    ['POINT-01', 'DEV-01', 'USER-02', 'G1',  'Freezer -40', '52.075678, 16.642619', -100, -40, 2, 0, 1, 1, 1],
    ['POINT-02', 'DEV-02', 'USER-02', 'G10', 'Freezer -40', '52.075678, 16.642620', -100, -40, 2, 0, 1, 0, 0],
    ['POINT-03', 'DEV-02', 'USER-01', 'G11', 'Freezer -40', '52.075678, 16.642621', -100, -40, 2, 1, 1, 1, 1],
    ['POINT-04', 'DEV-04', 'USER-01', 'G12', 'Freezer -40', '52.075678, 16.642622', -100, -40, 2, 0, 1, 1, 0],
    ['POINT-05', 'DEV-05', 'USER-01', 'G13', 'Freezer -40', '52.075678, 16.642623', -100, -40, 2, 0, 1, 1, 0],
    ['POINT-06', 'DEV-06', 'USER-02', 'G15', 'Cold Room',   '52.075678, 16.642624', -100, -40, 2, 0, 1, 1, 0],
    ['POINT-07', 'DEV-07', 'USER-02', 'G16', 'Freezer -40', '52.075678, 16.642625', -100, -40, 2, 0, 1, 1, 0],
    ['POINT-08', 'DEV-08', 'USER-02', 'G2',  'Freezer -40', '52.075678, 16.642626', -100, -40, 2, 0, 1, 1, 0],
    ['POINT-09', 'DEV-09', 'USER-02', 'G3',  'Room',        '52.075678, 16.642627', -100, -40, 2, 0, 1, 1, 0],
    ['POINT-10', 'DEV-10', 'USER-02', 'G4',  'Freezer -40', '52.075678, 16.642628', -100, -40, 2, 0, 1, 1, 0],
    ['POINT-11', 'DEV-11', 'USER-02', 'G5',  'Freezer -40', '52.075678, 16.642629', -100, -40, 2, 0, 1, 1, 0],
    ['POINT-12', 'DEV-12', 'USER-02', 'G6',  'Freezer -40', '52.075678, 16.642630', -100, -40, 2, 0, 1, 1, 0],
    ['POINT-13', 'DEV-13', 'USER-02', 'G7',  'Freezer -40', '52.075678, 16.642631', -100, -40, 2, 0, 1, 1, 0],
    ['POINT-14', 'DEV-14', 'USER-02', 'G8',  'Freezer -40', '52.075678, 16.642632', -100, -40, 2, 0, 1, 1, 0],
    ['POINT-15', 'DEV-15', 'USER-02', 'L2',  'Freezer -18', '52.075678, 16.642633', -100, -18, 2, 0, 1, 1, 0],
    ['POINT-16', 'DEV-16', 'USER-02', 'L3',  'Freezer -18', '52.075678, 16.642634', -100, -18, 2, 0, 1, 1, 0],
    ['POINT-17', 'DEV-17', 'USER-02', 'L4',  'Freezer -18', '52.075678, 16.642635', -100, -18, 2, 0, 1, 1, 0],
    ['POINT-18', 'DEV-18', 'USER-02', 'L5',  'Freezer -18', '52.075678, 16.642636', -100, -18, 2, 0, 1, 1, 0],
    ['POINT-19', 'DEV-19', 'USER-02', 'L6',  'Freezer -18', '52.075678, 16.642637', -100, -18, 2, 0, 1, 1, 0],
    ['POINT-20', 'DEV-20', 'USER-01', 'L7',  'Freezer -18', '52.075678, 16.642638', -100, -18, 2, 0, 1, 1, 0],
  ];

  for (const p of points) {
    insertPoint.run(p[0], p[1], p[2], p[3], p[4], p[5], p[6], p[7], p[8], p[9], p[10], p[11], p[12], 
      'bartosz.kedzia@aromat-vertex.pl', 'bartosz.kedzia@aromat-vertex.pl');
  }

  // Seed Configuration
  const insertConfig = db.prepare(`
    INSERT OR IGNORE INTO configuration (key, value, value_type, description, category)
    VALUES (?, ?, ?, ?, ?)
  `);

  const configs = [
    ['offline_threshold_minutes', '60', 'number', 'Minutes without data before a device is flagged as offline', 'alerts'],
    ['default_tolerance_celsius', '2.0', 'number', 'Default tolerance for new MeasuringPoints', 'alerts'],
    ['archive_after_days', '90', 'number', 'Move AdjustedReadings older than this to HistoricalArchive', 'data'],
    ['raw_data_sheet_name', 'Sheet1', 'string', 'Name of the sheet the Arduino writes to', 'data'],
    ['raw_data_timestamp_column', '1', 'number', 'Column index (1-based) of the timestamp in raw data', 'data'],
    ['raw_data_temperature_column', '2', 'number', 'Column index of the temperature', 'data'],
    ['raw_data_macid_column', '3', 'number', 'Column index of the MAC ID', 'data'],
    ['alert_email_recipients', '["bartosz.kedzia@aromat-vertex.pl"]', 'json', 'Default email recipients for alerts', 'notifications'],
    ['google_chat_webhook_url', '', 'string', 'Google Chat webhook URL for alert delivery', 'notifications'],
    ['permanent_suspension_requires_reason', 'true', 'boolean', 'Force a typed reason for permanent suspension', 'alerts'],
    ['alert_check_min_offset_celsius', '0.0', 'number', 'Ignore calibration offsets smaller than this absolute value', 'alerts'],
    ['google_sheets_db_id', '1elkZMdFzl3cc3PisG2rTgw2FkhTrDEjFsrMwnlu5Qn8', 'string', 'Google Sheets DB spreadsheet ID', 'data'],
    ['google_sheets_raw_id', '1eKH7TdKQcy4JxCz_Xq8gDVc94g2rh0GIkMGGjxQsM7c', 'string', 'Google Sheets raw data spreadsheet ID', 'data'],
  ];

  for (const c of configs) {
    insertConfig.run(c[0], c[1], c[2], c[3], c[4]);
  }

  console.log('Database seeded successfully!');
  console.log(`  - ${devices.length} devices`);
  console.log(`  - ${points.length} measuring points`);
  console.log(`  - ${configs.length} configuration entries`);
  console.log(`  - 2 users`);
}

module.exports = { seedDatabase };
