'use client';

import styles from './MeasuringPointCard.module.css';
import StatusBadge from './StatusBadge';

/* ---- Type Icons (inline SVG) ---- */

function SnowflakeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="2" x2="12" y2="22" />
      <path d="M20 16l-4-4 4-4" />
      <path d="M4 8l4 4-4 4" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M16 4l-4 4-4-4" />
      <path d="M8 20l4-4 4 4" />
    </svg>
  );
}

function IceCrystalIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="3" x2="12" y2="21" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="5.6" y1="5.6" x2="18.4" y2="18.4" />
      <line x1="18.4" y1="5.6" x2="5.6" y2="18.4" />
      <circle cx="12" cy="12" r="3" fill="currentColor" opacity="0.3" />
    </svg>
  );
}

function ThermometerIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z" />
    </svg>
  );
}

function HouseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

function CpuIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="4" width="16" height="16" rx="2" ry="2" />
      <rect x="9" y="9" width="6" height="6" />
      <line x1="9" y1="1" x2="9" y2="4" />
      <line x1="15" y1="1" x2="15" y2="4" />
      <line x1="9" y1="20" x2="9" y2="23" />
      <line x1="15" y1="20" x2="15" y2="23" />
      <line x1="20" y1="9" x2="23" y2="9" />
      <line x1="20" y1="14" x2="23" y2="14" />
      <line x1="1" y1="9" x2="4" y2="9" />
      <line x1="1" y1="14" x2="4" y2="14" />
    </svg>
  );
}

/* ---- Helpers ---- */

function getTypeIconClass(type) {
  switch (type) {
    case 'Freezer -40': return styles.typeIconFreezer40;
    case 'Freezer -18': return styles.typeIconFreezer18;
    case 'Cold Room': return styles.typeIconColdRoom;
    case 'Room': return styles.typeIconRoom;
    default: return styles.typeIconRoom;
  }
}

function getTypeIcon(type) {
  switch (type) {
    case 'Freezer -40':
      return <SnowflakeIcon />;
    case 'Freezer -18':
      return <IceCrystalIcon />;
    case 'Cold Room':
      return <ThermometerIcon />;
    case 'Room':
      return <HouseIcon />;
    default:
      return <ThermometerIcon />;
  }
}

function getTempColorClass(status) {
  switch (status) {
    case 'alarm': return styles.tempAlarm;
    case 'suspended': return styles.tempSuspended;
    case 'offline': return styles.tempOffline;
    default: return styles.tempNormal;
  }
}

function getCardVariantClass(status) {
  switch (status) {
    case 'alarm': return styles.cardAlarm;
    case 'suspended': return styles.cardSuspended;
    case 'offline': return styles.cardOffline;
    default: return '';
  }
}

function getThresholdFillClass(status) {
  switch (status) {
    case 'alarm': return styles.thresholdAlarm;
    case 'suspended': return styles.thresholdSuspended;
    case 'offline': return styles.thresholdOffline;
    default: return styles.thresholdNormal;
  }
}

function formatTimeAgo(timestamp) {
  if (!timestamp) return 'No data';
  const now = new Date();
  const then = new Date(timestamp);
  const diffMs = now - then;
  const diffMin = Math.floor(diffMs / 60000);

  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin} min ago`;
  const diffHrs = Math.floor(diffMin / 60);
  if (diffHrs < 24) return `${diffHrs}h ago`;
  const diffDays = Math.floor(diffHrs / 24);
  return `${diffDays}d ago`;
}

function computeThresholdPercent(temp, min, max) {
  if (temp === null || temp === undefined || temp <= -100) return 0;
  const range = max - min;
  if (range === 0) return 50;
  const pct = ((temp - min) / range) * 100;
  return Math.max(0, Math.min(100, pct));
}

/* ---- Component ---- */

export default function MeasuringPointCard({ point, index = 0, onClick }) {
  const {
    name,
    type,
    latest_temperature,
    status = 'normal',
    latest_timestamp,
    device_id,
    min_threshold,
    max_threshold,
    trend = 'stable',
  } = point;

  const tempDisplay = latest_temperature !== null && latest_temperature !== undefined
    ? latest_temperature.toFixed(1)
    : '--.-';

  const cardClass = [
    styles.card,
    getCardVariantClass(status),
  ].filter(Boolean).join(' ');

  const thresholdPct = computeThresholdPercent(latest_temperature, min_threshold, max_threshold);

  const trendConfig = {
    up: { arrow: '↑', label: '+0.5°', className: styles.trendUp },
    down: { arrow: '↓', label: '-0.3°', className: styles.trendDown },
    stable: { arrow: '→', label: '0.0°', className: styles.trendStable },
  };

  const currentTrend = trendConfig[trend] || trendConfig.stable;

  return (
    <div
      className={cardClass}
      style={{ animationDelay: `${index * 50}ms` }}
      onClick={() => onClick?.(point.point_id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.(point.point_id);
        }
      }}
    >
      {/* Header: icon + name + badge */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={`${styles.typeIcon} ${getTypeIconClass(type)}`}>
            {getTypeIcon(type)}
          </div>
          <div className={styles.nameBlock}>
            <div className={styles.name}>{name}</div>
            <div className={styles.type}>{type}</div>
          </div>
        </div>
        <StatusBadge status={status} />
      </div>

      {/* Temperature + Trend */}
      <div className={styles.tempSection}>
        <div className={styles.tempDisplay}>
          <span className={`${styles.tempValue} ${getTempColorClass(status)}`}>
            {tempDisplay}
          </span>
          <span className={styles.tempUnit}>°C</span>
        </div>
        <div className={`${styles.trend} ${currentTrend.className}`}>
          <span className={styles.trendArrow}>{currentTrend.arrow}</span>
          {currentTrend.label}
        </div>
      </div>

      {/* Threshold bar */}
      <div>
        <div className={styles.thresholdBar}>
          <div
            className={`${styles.thresholdFill} ${getThresholdFillClass(status)}`}
            style={{ width: `${thresholdPct}%` }}
          />
        </div>
        <div className={styles.rangeLabel}>
          <span>{min_threshold}°</span>
          <span>{max_threshold}°</span>
        </div>
      </div>

      {/* Footer: timestamp + device */}
      <div className={styles.footer}>
        <div className={styles.footerLeft}>
          <ClockIcon />
          <span>{formatTimeAgo(latest_timestamp)}</span>
        </div>
        {device_id && (
          <div className={styles.device}>
            <CpuIcon />
            <span>{device_id}</span>
          </div>
        )}
      </div>
    </div>
  );
}
