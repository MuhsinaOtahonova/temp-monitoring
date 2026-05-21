const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(process.cwd(), 'data', 'tempmonitor.db');

let db = null;

function getDb() {
  if (!db) {
    const fs = require('fs');
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    initializeSchema(db);
  }
  return db;
}

function initializeSchema(db) {
  db.exec(`
    -- Devices: Physical thermometers
    CREATE TABLE IF NOT EXISTS devices (
      device_id TEXT PRIMARY KEY,
      mac_id TEXT UNIQUE NOT NULL,
      label TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','inactive','maintenance','broken')),
      calibration_offset REAL NOT NULL DEFAULT 0.0,
      notes TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      created_by TEXT NOT NULL DEFAULT '',
      modified_at TEXT NOT NULL DEFAULT (datetime('now')),
      modified_by TEXT NOT NULL DEFAULT ''
    );

    -- Measuring Points: Monitored locations
    CREATE TABLE IF NOT EXISTS measuring_points (
      point_id TEXT PRIMARY KEY,
      device_id TEXT,
      user_id TEXT,
      name TEXT UNIQUE NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('Freezer -40','Freezer -18','Cold Room','Room','other')),
      location_photo TEXT DEFAULT '',
      location TEXT DEFAULT '',
      min_threshold REAL DEFAULT -100,
      max_threshold REAL DEFAULT -40,
      tolerance REAL NOT NULL DEFAULT 2.0,
      alerts_enabled INTEGER NOT NULL DEFAULT 1,
      email_enabled INTEGER NOT NULL DEFAULT 1,
      chat_enabled INTEGER NOT NULL DEFAULT 1,
      push_enabled INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      created_by TEXT NOT NULL DEFAULT '',
      modified_at TEXT NOT NULL DEFAULT (datetime('now')),
      modified_by TEXT NOT NULL DEFAULT '',
      FOREIGN KEY (device_id) REFERENCES devices(device_id)
    );

    -- Device Assignments: Which device monitors which point
    CREATE TABLE IF NOT EXISTS device_assignments (
      assignment_id TEXT PRIMARY KEY,
      device_id TEXT NOT NULL,
      point_id TEXT NOT NULL,
      start_date TEXT NOT NULL DEFAULT (datetime('now')),
      end_date TEXT DEFAULT NULL,
      assigned_by TEXT NOT NULL DEFAULT '',
      notes TEXT DEFAULT '',
      FOREIGN KEY (device_id) REFERENCES devices(device_id),
      FOREIGN KEY (point_id) REFERENCES measuring_points(point_id)
    );

    -- Adjusted Readings: Calibrated, enriched readings
    CREATE TABLE IF NOT EXISTS adjusted_readings (
      reading_id TEXT PRIMARY KEY,
      device_id TEXT NOT NULL,
      point_id TEXT NOT NULL,
      raw_data_ref TEXT DEFAULT '',
      timestamp TEXT NOT NULL,
      raw_temperature REAL NOT NULL,
      adjusted_temperature REAL NOT NULL,
      calibration_offset_applied REAL NOT NULL DEFAULT 0.0,
      alert_triggered INTEGER NOT NULL DEFAULT 0,
      alert_type TEXT DEFAULT '',
      FOREIGN KEY (device_id) REFERENCES devices(device_id),
      FOREIGN KEY (point_id) REFERENCES measuring_points(point_id)
    );
    CREATE INDEX IF NOT EXISTS idx_readings_point_id ON adjusted_readings(point_id);
    CREATE INDEX IF NOT EXISTS idx_readings_timestamp ON adjusted_readings(timestamp);
    CREATE INDEX IF NOT EXISTS idx_readings_point_time ON adjusted_readings(point_id, timestamp);

    -- Alert Suspensions
    CREATE TABLE IF NOT EXISTS alert_suspensions (
      suspension_id TEXT PRIMARY KEY,
      point_id TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      suspension_type TEXT NOT NULL CHECK(suspension_type IN ('8h','24h','3d','custom','permanent')),
      reason TEXT NOT NULL DEFAULT '',
      created_by TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      active INTEGER NOT NULL DEFAULT 1,
      resumed_early_by TEXT DEFAULT NULL,
      resumed_early_at TEXT DEFAULT NULL,
      FOREIGN KEY (point_id) REFERENCES measuring_points(point_id)
    );

    -- Alert Log
    CREATE TABLE IF NOT EXISTS alert_log (
      alert_id TEXT PRIMARY KEY,
      reading_id TEXT,
      point_id TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      alert_type TEXT NOT NULL CHECK(alert_type IN ('High Temp','Low Temp','device_offline')),
      temperature_at_alert REAL,
      threshold_violated TEXT DEFAULT '',
      channels_attempted TEXT DEFAULT '{}',
      channels_succeeded TEXT DEFAULT '{}',
      acknowledged_by TEXT DEFAULT NULL,
      acknowledged_at TEXT DEFAULT NULL,
      acknowledgment_note TEXT DEFAULT NULL,
      FOREIGN KEY (point_id) REFERENCES measuring_points(point_id)
    );
    CREATE INDEX IF NOT EXISTS idx_alert_log_point ON alert_log(point_id);
    CREATE INDEX IF NOT EXISTS idx_alert_log_time ON alert_log(timestamp);

    -- Change Log: Audit trail
    CREATE TABLE IF NOT EXISTS change_log (
      log_id TEXT PRIMARY KEY,
      timestamp TEXT NOT NULL DEFAULT (datetime('now')),
      user_id TEXT NOT NULL DEFAULT '',
      action_type TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT DEFAULT '',
      field_changed TEXT DEFAULT '',
      old_value TEXT DEFAULT '',
      new_value TEXT DEFAULT '',
      notes TEXT DEFAULT ''
    );

    -- Configuration: Key-value settings
    CREATE TABLE IF NOT EXISTS configuration (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      value_type TEXT NOT NULL DEFAULT 'string' CHECK(value_type IN ('string','number','boolean','json')),
      description TEXT DEFAULT '',
      category TEXT DEFAULT 'general' CHECK(category IN ('alerts','data','notifications','general')),
      modified_at TEXT DEFAULT (datetime('now')),
      modified_by TEXT DEFAULT ''
    );

    -- Historical Archive
    CREATE TABLE IF NOT EXISTS historical_archive (
      reading_id TEXT PRIMARY KEY,
      device_id TEXT NOT NULL,
      point_id TEXT NOT NULL,
      raw_data_ref TEXT DEFAULT '',
      timestamp TEXT NOT NULL,
      raw_temperature REAL NOT NULL,
      adjusted_temperature REAL NOT NULL,
      calibration_offset_applied REAL NOT NULL DEFAULT 0.0,
      alert_triggered INTEGER NOT NULL DEFAULT 0,
      alert_type TEXT DEFAULT '',
      archived_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Users
    CREATE TABLE IF NOT EXISTS users (
      user_id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin' CHECK(role IN ('admin','manager','user','viewer')),
      active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

module.exports = { getDb };
