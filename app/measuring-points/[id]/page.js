'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import styles from './detail.module.css';

// Same mock data from dashboard - in production this would come from API
function generateTimestamp(minutesAgo) {
  const d = new Date();
  d.setMinutes(d.getMinutes() - minutesAgo);
  return d.toISOString();
}

const MOCK_POINTS = {
  'POINT-01': { point_id: 'POINT-01', device_id: 'DEV-01', name: 'G1', type: 'Freezer -40', min_threshold: -55, max_threshold: -35, tolerance: 3, alerts_enabled: true, latest_temperature: -48.0, latest_timestamp: generateTimestamp(2), status: 'normal', location: '52.075678, 16.642619', email_enabled: true, chat_enabled: true, push_enabled: true },
  'POINT-02': { point_id: 'POINT-02', device_id: 'DEV-02', name: 'G10', type: 'Freezer -40', min_threshold: -55, max_threshold: -35, tolerance: 3, alerts_enabled: true, latest_temperature: -44.0, latest_timestamp: generateTimestamp(3), status: 'normal', location: '52.075678, 16.642620', email_enabled: true, chat_enabled: false, push_enabled: false },
  'POINT-03': { point_id: 'POINT-03', device_id: 'DEV-02', name: 'G11', type: 'Freezer -40', min_threshold: -55, max_threshold: -35, tolerance: 3, alerts_enabled: false, latest_temperature: -46.0, latest_timestamp: generateTimestamp(5), status: 'suspended', location: '52.075678, 16.642621', email_enabled: true, chat_enabled: true, push_enabled: true },
  'POINT-04': { point_id: 'POINT-04', device_id: 'DEV-04', name: 'G12', type: 'Freezer -40', min_threshold: -55, max_threshold: -35, tolerance: 3, alerts_enabled: true, latest_temperature: -45.5, latest_timestamp: generateTimestamp(1), status: 'normal', location: '52.075678, 16.642622', email_enabled: true, chat_enabled: true, push_enabled: false },
  'POINT-05': { point_id: 'POINT-05', device_id: 'DEV-05', name: 'G13', type: 'Freezer -40', min_threshold: -55, max_threshold: -35, tolerance: 3, alerts_enabled: true, latest_temperature: -48.0, latest_timestamp: generateTimestamp(4), status: 'normal', location: '52.075678, 16.642623', email_enabled: true, chat_enabled: true, push_enabled: false },
  'POINT-06': { point_id: 'POINT-06', device_id: 'DEV-06', name: 'G15', type: 'Cold Room', min_threshold: 2, max_threshold: 8, tolerance: 1, alerts_enabled: true, latest_temperature: 17.5, latest_timestamp: generateTimestamp(1), status: 'alarm', location: '52.075678, 16.642624', email_enabled: true, chat_enabled: true, push_enabled: false },
  'POINT-07': { point_id: 'POINT-07', device_id: 'DEV-07', name: 'G16', type: 'Freezer -40', min_threshold: -55, max_threshold: -35, tolerance: 3, alerts_enabled: true, latest_temperature: -127.0, latest_timestamp: generateTimestamp(120), status: 'offline', location: '52.075678, 16.642625', email_enabled: true, chat_enabled: true, push_enabled: false },
  'POINT-08': { point_id: 'POINT-08', device_id: 'DEV-08', name: 'G2', type: 'Freezer -40', min_threshold: -55, max_threshold: -35, tolerance: 3, alerts_enabled: true, latest_temperature: 18.5, latest_timestamp: generateTimestamp(1), status: 'alarm', location: '52.075678, 16.642626', email_enabled: true, chat_enabled: true, push_enabled: false },
  'POINT-09': { point_id: 'POINT-09', device_id: 'DEV-09', name: 'G3', type: 'Room', min_threshold: -55, max_threshold: -35, tolerance: 3, alerts_enabled: true, latest_temperature: -44.0, latest_timestamp: generateTimestamp(3), status: 'normal', location: '52.075678, 16.642627', email_enabled: true, chat_enabled: true, push_enabled: false },
  'POINT-10': { point_id: 'POINT-10', device_id: 'DEV-10', name: 'G4', type: 'Freezer -40', min_threshold: -55, max_threshold: -35, tolerance: 3, alerts_enabled: true, latest_temperature: -43.0, latest_timestamp: generateTimestamp(2), status: 'normal', location: '52.075678, 16.642628', email_enabled: true, chat_enabled: true, push_enabled: false },
  'POINT-11': { point_id: 'POINT-11', device_id: 'DEV-11', name: 'G5', type: 'Freezer -40', min_threshold: -55, max_threshold: -35, tolerance: 3, alerts_enabled: true, latest_temperature: -127.0, latest_timestamp: generateTimestamp(180), status: 'offline', location: '52.075678, 16.642629', email_enabled: true, chat_enabled: true, push_enabled: false },
  'POINT-12': { point_id: 'POINT-12', device_id: 'DEV-12', name: 'G6', type: 'Freezer -40', min_threshold: -55, max_threshold: -35, tolerance: 3, alerts_enabled: true, latest_temperature: -47.0, latest_timestamp: generateTimestamp(2), status: 'normal', location: '52.075678, 16.642630', email_enabled: true, chat_enabled: true, push_enabled: false },
  'POINT-13': { point_id: 'POINT-13', device_id: 'DEV-13', name: 'G7', type: 'Freezer -40', min_threshold: -55, max_threshold: -35, tolerance: 3, alerts_enabled: true, latest_temperature: -48.0, latest_timestamp: generateTimestamp(1), status: 'normal', location: '52.075678, 16.642631', email_enabled: true, chat_enabled: true, push_enabled: false },
  'POINT-14': { point_id: 'POINT-14', device_id: 'DEV-14', name: 'G8', type: 'Freezer -40', min_threshold: -55, max_threshold: -35, tolerance: 3, alerts_enabled: true, latest_temperature: -45.0, latest_timestamp: generateTimestamp(4), status: 'normal', location: '52.075678, 16.642632', email_enabled: true, chat_enabled: true, push_enabled: false },
  'POINT-15': { point_id: 'POINT-15', device_id: 'DEV-15', name: 'L2', type: 'Freezer -18', min_threshold: -25, max_threshold: -15, tolerance: 2, alerts_enabled: true, latest_temperature: -30.0, latest_timestamp: generateTimestamp(2), status: 'normal', location: '52.075678, 16.642633', email_enabled: true, chat_enabled: true, push_enabled: false },
  'POINT-16': { point_id: 'POINT-16', device_id: 'DEV-16', name: 'L3', type: 'Freezer -18', min_threshold: -25, max_threshold: -15, tolerance: 2, alerts_enabled: true, latest_temperature: -29.5, latest_timestamp: generateTimestamp(3), status: 'normal', location: '52.075678, 16.642634', email_enabled: true, chat_enabled: true, push_enabled: false },
  'POINT-17': { point_id: 'POINT-17', device_id: 'DEV-17', name: 'L4', type: 'Freezer -18', min_threshold: -25, max_threshold: -15, tolerance: 2, alerts_enabled: true, latest_temperature: -23.5, latest_timestamp: generateTimestamp(1), status: 'normal', location: '52.075678, 16.642635', email_enabled: true, chat_enabled: true, push_enabled: false },
  'POINT-18': { point_id: 'POINT-18', device_id: 'DEV-18', name: 'L5', type: 'Freezer -18', min_threshold: -25, max_threshold: -15, tolerance: 2, alerts_enabled: true, latest_temperature: -23.5, latest_timestamp: generateTimestamp(5), status: 'normal', location: '52.075678, 16.642636', email_enabled: true, chat_enabled: true, push_enabled: false },
  'POINT-19': { point_id: 'POINT-19', device_id: 'DEV-19', name: 'L6', type: 'Freezer -18', min_threshold: -25, max_threshold: -15, tolerance: 2, alerts_enabled: true, latest_temperature: -23.5, latest_timestamp: generateTimestamp(2), status: 'normal', location: '52.075678, 16.642637', email_enabled: true, chat_enabled: true, push_enabled: false },
  'POINT-20': { point_id: 'POINT-20', device_id: 'DEV-20', name: 'L7', type: 'Freezer -18', min_threshold: -25, max_threshold: -15, tolerance: 2, alerts_enabled: true, latest_temperature: -23.5, latest_timestamp: generateTimestamp(3), status: 'normal', location: '52.075678, 16.642638', email_enabled: true, chat_enabled: true, push_enabled: false },
};

const MOCK_DEVICES = {
  'DEV-01': { device_id: 'DEV-01', mac_id: 'A4:CF:12:C1:F0:7F', label: 'T-G1', status: 'active', calibration_offset: 0, notes: 'Migrated from "Sheet2"', created_at: '2026-04-26', created_by: 'bartosz.kedzia@aromat-vertex.pl' },
  'DEV-02': { device_id: 'DEV-02', mac_id: '5C:CF:7F:7F:02:C9', label: 'T-G10', status: 'active', calibration_offset: 0, notes: 'Migrated from "Sheet2"', created_at: '2026-04-26', created_by: 'bartosz.kedzia@aromat-vertex.pl' },
  'DEV-04': { device_id: 'DEV-04', mac_id: 'A4:CF:12:C1:F0:82', label: 'T-G12', status: 'active', calibration_offset: 0, notes: 'Migrated from "Sheet2"', created_at: '2026-04-26', created_by: 'bartosz.kedzia@aromat-vertex.pl' },
  'DEV-05': { device_id: 'DEV-05', mac_id: 'A4:CF:12:C1:F0:83', label: 'T-G13', status: 'active', calibration_offset: 0, notes: 'Migrated from "Sheet2"', created_at: '2026-04-26', created_by: 'bartosz.kedzia@aromat-vertex.pl' },
  'DEV-06': { device_id: 'DEV-06', mac_id: 'A4:CF:12:C1:F0:84', label: 'T-G15', status: 'active', calibration_offset: 0, notes: 'Migrated from "Sheet2"', created_at: '2026-04-26', created_by: 'bartosz.kedzia@aromat-vertex.pl' },
  'DEV-07': { device_id: 'DEV-07', mac_id: 'A4:CF:12:C1:F0:85', label: 'T-G16', status: 'active', calibration_offset: 0, notes: 'Sensor not responding', created_at: '2026-04-26', created_by: 'bartosz.kedzia@aromat-vertex.pl' },
  'DEV-08': { device_id: 'DEV-08', mac_id: 'A4:CF:12:C1:F0:86', label: 'T-G2', status: 'active', calibration_offset: 0, notes: 'Migrated from "Sheet2"', created_at: '2026-04-26', created_by: 'bartosz.kedzia@aromat-vertex.pl' },
  'DEV-09': { device_id: 'DEV-09', mac_id: 'A4:CF:12:C1:F0:87', label: 'T-G3', status: 'active', calibration_offset: 0, notes: 'Migrated from "Sheet2"', created_at: '2026-04-26', created_by: 'bartosz.kedzia@aromat-vertex.pl' },
  'DEV-10': { device_id: 'DEV-10', mac_id: 'A4:CF:12:C1:F0:88', label: 'T-G4', status: 'active', calibration_offset: 0, notes: 'Migrated from "Sheet2"', created_at: '2026-04-26', created_by: 'bartosz.kedzia@aromat-vertex.pl' },
  'DEV-11': { device_id: 'DEV-11', mac_id: 'A4:CF:12:C1:F0:89', label: 'T-G5', status: 'active', calibration_offset: 0, notes: 'Sensor malfunction', created_at: '2026-04-26', created_by: 'bartosz.kedzia@aromat-vertex.pl' },
  'DEV-12': { device_id: 'DEV-12', mac_id: 'A4:CF:12:C1:F0:8A', label: 'T-G6', status: 'active', calibration_offset: 0, notes: 'Migrated from "Sheet2"', created_at: '2026-04-26', created_by: 'bartosz.kedzia@aromat-vertex.pl' },
  'DEV-13': { device_id: 'DEV-13', mac_id: 'A4:CF:12:C1:F0:8B', label: 'T-G7', status: 'active', calibration_offset: 0, notes: 'Migrated from "Sheet2"', created_at: '2026-04-26', created_by: 'bartosz.kedzia@aromat-vertex.pl' },
  'DEV-14': { device_id: 'DEV-14', mac_id: 'A4:CF:12:C1:F0:8C', label: 'T-G8', status: 'active', calibration_offset: 0, notes: 'Migrated from "Sheet2"', created_at: '2026-04-26', created_by: 'bartosz.kedzia@aromat-vertex.pl' },
  'DEV-15': { device_id: 'DEV-15', mac_id: 'A4:CF:12:C1:F0:8D', label: 'T-L2', status: 'active', calibration_offset: 0, notes: 'Migrated from "Sheet2"', created_at: '2026-04-26', created_by: 'bartosz.kedzia@aromat-vertex.pl' },
  'DEV-16': { device_id: 'DEV-16', mac_id: 'A4:CF:12:C1:F0:8E', label: 'T-L3', status: 'active', calibration_offset: 0, notes: 'Migrated from "Sheet2"', created_at: '2026-04-26', created_by: 'bartosz.kedzia@aromat-vertex.pl' },
  'DEV-17': { device_id: 'DEV-17', mac_id: 'A4:CF:12:C1:F0:8F', label: 'T-L4', status: 'active', calibration_offset: 0, notes: 'Migrated from "Sheet2"', created_at: '2026-04-26', created_by: 'bartosz.kedzia@aromat-vertex.pl' },
  'DEV-18': { device_id: 'DEV-18', mac_id: 'A4:CF:12:C1:F0:90', label: 'T-L5', status: 'active', calibration_offset: 0, notes: 'Migrated from "Sheet2"', created_at: '2026-04-26', created_by: 'bartosz.kedzia@aromat-vertex.pl' },
  'DEV-19': { device_id: 'DEV-19', mac_id: 'A4:CF:12:C1:F0:91', label: 'T-L6', status: 'active', calibration_offset: 0, notes: 'Migrated from "Sheet2"', created_at: '2026-04-26', created_by: 'bartosz.kedzia@aromat-vertex.pl' },
  'DEV-20': { device_id: 'DEV-20', mac_id: 'A4:CF:12:C1:F0:92', label: 'T-L7', status: 'active', calibration_offset: 0, notes: 'Migrated from "Sheet2"', created_at: '2026-04-26', created_by: 'bartosz.kedzia@aromat-vertex.pl' },
};

// Generate fake 24h temperature history
function generateTempHistory(baseTemp, status) {
  const data = [];
  const now = new Date();
  for (let i = 144; i >= 0; i--) {
    const t = new Date(now);
    t.setMinutes(t.getMinutes() - i * 10);
    const temp = status === 'offline' ? null : 
      baseTemp + (Math.random() - 0.5) * 3 + (status === 'alarm' ? (i < 20 ? (20 - i) * 1.5 : 0) : 0);
    data.push({ time: t.toISOString(), temperature: temp ? +temp.toFixed(1) : null });
  }
  return data;
}

function getStatusConfig(status) {
  switch (status) {
    case 'alarm': return { label: 'ALARM', color: '#EF4444', bg: 'rgba(239,68,68,0.12)', icon: '🔴' };
    case 'suspended': return { label: 'SUSPENDED', color: '#F59E0B', bg: 'rgba(245,158,11,0.12)', icon: '🟡' };
    case 'offline': return { label: 'OFFLINE', color: '#64748B', bg: 'rgba(100,116,139,0.15)', icon: '⚫' };
    default: return { label: 'NORMAL', color: '#10B981', bg: 'rgba(16,185,129,0.12)', icon: '🟢' };
  }
}

function getTypeIcon(type) {
  switch (type) {
    case 'Freezer -40': return '❄️';
    case 'Freezer -18': return '🧊';
    case 'Cold Room': return '🌡️';
    case 'Room': return '🏠';
    default: return '🌡️';
  }
}

export default function MeasuringPointDetail() {
  const params = useParams();
  const router = useRouter();
  const pointId = params.id;
  
  const [point, setPoint] = useState(null);
  const [device, setDevice] = useState(null);
  const [tempHistory, setTempHistory] = useState([]);
  const [timeRange, setTimeRange] = useState('24h');

  useEffect(() => {
    const p = MOCK_POINTS[pointId];
    if (p) {
      setPoint(p);
      setDevice(MOCK_DEVICES[p.device_id] || null);
      setTempHistory(generateTempHistory(p.latest_temperature, p.status));
    }
  }, [pointId]);

  if (!point) {
    return (
      <div className={styles.container}>
        <div className={styles.notFound}>
          <h2>Measuring Point Not Found</h2>
          <p>The point "{pointId}" does not exist.</p>
          <button className={styles.backBtn} onClick={() => router.push('/')}>← Back to Dashboard</button>
        </div>
      </div>
    );
  }

  const statusCfg = getStatusConfig(point.status);

  // Compute chart bars (simplified canvas-free chart)
  const validTemps = tempHistory.filter(t => t.temperature !== null);
  const minTemp = validTemps.length ? Math.min(...validTemps.map(t => t.temperature)) - 2 : -60;
  const maxTemp = validTemps.length ? Math.max(...validTemps.map(t => t.temperature)) + 2 : 0;
  const tempRange = maxTemp - minTemp || 1;

  return (
    <div className={styles.container}>
      {/* Back button + breadcrumb */}
      <div className={styles.breadcrumb}>
        <button className={styles.backBtn} onClick={() => router.push('/')}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
          Dashboard
        </button>
        <span className={styles.breadSep}>{'/'}</span>
        <span className={styles.breadCurrent}>{point.name}</span>
      </div>

      {/* Hero Section */}
      <div className={`${styles.hero} ${point.status === 'alarm' ? styles.heroAlarm : ''}`}>
        <div className={styles.heroLeft}>
          <div className={styles.heroIcon}>{getTypeIcon(point.type)}</div>
          <div>
            <h1 className={styles.heroName}>{point.name}</h1>
            <p className={styles.heroType}>{point.type} • {point.point_id}</p>
          </div>
        </div>
        <div className={styles.heroRight}>
          <div className={styles.heroTemp}>
            <span className={styles.heroTempValue} style={{ color: statusCfg.color }}>
              {point.latest_temperature !== null ? point.latest_temperature.toFixed(1) : '--.-'}
            </span>
            <span className={styles.heroTempUnit}>°C</span>
          </div>
          <div className={styles.heroStatus} style={{ background: statusCfg.bg, color: statusCfg.color }}>
            {statusCfg.icon} {statusCfg.label}
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className={styles.grid}>
        {/* Temperature Chart */}
        <div className={styles.chartCard}>
          <div className={styles.cardHeader}>
            <h2>Temperature History</h2>
            <div className={styles.timeRangeSelector}>
              {['6h', '24h', '7d', '30d'].map(r => (
                <button 
                  key={r}
                  className={`${styles.rangeBtn} ${timeRange === r ? styles.rangeBtnActive : ''}`}
                  onClick={() => setTimeRange(r)}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
          <div className={styles.chartArea}>
            {/* Threshold lines */}
            <div className={styles.chartThresholds}>
              <div className={styles.thresholdLine} style={{ bottom: `${((point.max_threshold - minTemp) / tempRange) * 100}%` }}>
                <span className={styles.thresholdLabel}>Max: {point.max_threshold}°C</span>
              </div>
              <div className={styles.thresholdLine} style={{ bottom: `${((point.min_threshold - minTemp) / tempRange) * 100}%` }}>
                <span className={styles.thresholdLabel}>Min: {point.min_threshold}°C</span>
              </div>
            </div>
            {/* Bar chart */}
            <div className={styles.barChart}>
              {tempHistory.map((d, i) => {
                if (d.temperature === null) return <div key={i} className={styles.barEmpty} />;
                const height = ((d.temperature - minTemp) / tempRange) * 100;
                const isOutOfRange = d.temperature > point.max_threshold || d.temperature < point.min_threshold;
                return (
                  <div 
                    key={i} 
                    className={`${styles.bar} ${isOutOfRange ? styles.barDanger : styles.barNormal}`}
                    style={{ height: `${Math.max(2, height)}%` }}
                    title={`${d.temperature}°C at ${new Date(d.time).toLocaleTimeString()}`}
                  />
                );
              })}
            </div>
            <div className={styles.chartTimeLabels}>
              <span>24h ago</span>
              <span>18h ago</span>
              <span>12h ago</span>
              <span>6h ago</span>
              <span>Now</span>
            </div>
          </div>
        </div>

        {/* Info Cards Column */}
        <div className={styles.infoColumn}>
          {/* Threshold Card */}
          <div className={styles.infoCard}>
            <h3 className={styles.cardTitle}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 20V10M18 20V4M6 20v-4"/></svg>
              Thresholds & Tolerance
            </h3>
            <div className={styles.infoGrid}>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Min Threshold</span>
                <span className={`${styles.infoValue} ${styles.infoCold}`}>{point.min_threshold}°C</span>
              </div>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Max Threshold</span>
                <span className={`${styles.infoValue} ${styles.infoDanger}`}>{point.max_threshold}°C</span>
              </div>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Tolerance</span>
                <span className={styles.infoValue}>±{point.tolerance}°C</span>
              </div>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Location</span>
                <span className={styles.infoValue}>{point.location || '-'}</span>
              </div>
            </div>
          </div>

          {/* Notifications Card */}
          <div className={styles.infoCard}>
            <h3 className={styles.cardTitle}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 1 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
              Alert Configuration
            </h3>
            <div className={styles.infoGrid}>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Alerts Enabled</span>
                <span className={`${styles.toggleBadge} ${point.alerts_enabled ? styles.toggleOn : styles.toggleOff}`}>
                  {point.alerts_enabled ? '✅ Enabled' : '❌ Disabled'}
                </span>
              </div>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Email</span>
                <span className={`${styles.channelBadge} ${point.email_enabled ? styles.channelOn : styles.channelOff}`}>
                  📧 {point.email_enabled ? 'On' : 'Off'}
                </span>
              </div>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Google Chat</span>
                <span className={`${styles.channelBadge} ${point.chat_enabled ? styles.channelOn : styles.channelOff}`}>
                  💬 {point.chat_enabled ? 'On' : 'Off'}
                </span>
              </div>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Push</span>
                <span className={`${styles.channelBadge} ${point.push_enabled ? styles.channelOn : styles.channelOff}`}>
                  🔔 {point.push_enabled ? 'On' : 'Off'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Device Section */}
      {device && (
        <div className={styles.deviceSection}>
          <h2 className={styles.sectionTitle}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="4" y="4" width="16" height="16" rx="2"/>
              <rect x="9" y="9" width="6" height="6"/>
              <path d="M15 2v2"/><path d="M15 20v2"/>
              <path d="M2 15h2"/><path d="M20 15h2"/>
              <path d="M9 2v2"/><path d="M9 20v2"/>
              <path d="M2 9h2"/><path d="M20 9h2"/>
            </svg>
            Connected Device
          </h2>
          <div className={styles.deviceCard}>
            <div className={styles.deviceGrid}>
              <div className={styles.deviceMainInfo}>
                <div className={styles.deviceIconLarge}>
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <rect x="4" y="4" width="16" height="16" rx="2"/>
                    <rect x="9" y="9" width="6" height="6"/>
                  </svg>
                </div>
                <div>
                  <h3 className={styles.deviceName}>{device.device_id}</h3>
                  <p className={styles.deviceLabelText}>{device.label}</p>
                </div>
                <div className={`${styles.deviceStatus} ${device.status === 'active' ? styles.deviceActive : styles.deviceInactive}`}>
                  {device.status === 'active' ? '🟢' : '⚫'} {device.status}
                </div>
              </div>
              
              <div className={styles.deviceDetails}>
                <div className={styles.deviceDetailItem}>
                  <span className={styles.deviceDetailLabel}>MAC Address</span>
                  <code className={styles.macAddress}>{device.mac_id}</code>
                </div>
                <div className={styles.deviceDetailItem}>
                  <span className={styles.deviceDetailLabel}>Calibration Offset</span>
                  <span className={styles.deviceDetailValue}>
                    {device.calibration_offset > 0 ? '+' : ''}{device.calibration_offset}°C
                  </span>
                </div>
                <div className={styles.deviceDetailItem}>
                  <span className={styles.deviceDetailLabel}>Created At</span>
                  <span className={styles.deviceDetailValue}>{device.created_at}</span>
                </div>
                <div className={styles.deviceDetailItem}>
                  <span className={styles.deviceDetailLabel}>Created By</span>
                  <span className={styles.deviceDetailValue}>{device.created_by}</span>
                </div>
                {device.notes && (
                  <div className={styles.deviceDetailItem}>
                    <span className={styles.deviceDetailLabel}>Notes</span>
                    <span className={styles.deviceDetailValue}>{device.notes}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recent Alerts */}
      <div className={styles.recentAlerts}>
        <h2 className={styles.sectionTitle}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
          Recent Alerts
        </h2>
        {point.status === 'alarm' ? (
          <div className={styles.alertsList}>
            <div className={styles.alertItem}>
              <div className={styles.alertIcon}>🔴</div>
              <div className={styles.alertContent}>
                <span className={styles.alertTitle}>High Temperature Alert</span>
                <span className={styles.alertDesc}>Temperature {point.latest_temperature}°C exceeded max threshold {point.max_threshold}°C</span>
              </div>
              <span className={styles.alertTime}>Just now</span>
            </div>
            <div className={styles.alertItem}>
              <div className={styles.alertIcon}>⚠️</div>
              <div className={styles.alertContent}>
                <span className={styles.alertTitle}>Temperature Rising</span>
                <span className={styles.alertDesc}>Temperature has been rising steadily for the last 3 hours</span>
              </div>
              <span className={styles.alertTime}>3h ago</span>
            </div>
          </div>
        ) : (
          <div className={styles.noAlerts}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary, #10B981)" strokeWidth="1.5">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
            </svg>
            <p>No active alerts for this measuring point</p>
          </div>
        )}
      </div>
    </div>
  );
}
