'use client';

import styles from './StatsBar.module.css';

function StatIcon({ type }) {
  const icons = {
    total: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    ),
    normal: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </svg>
    ),
    alarm: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
    ),
    offline: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="1" y1="1" x2="23" y2="23" />
        <path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55" />
        <path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39" />
        <path d="M10.71 5.05A16 16 0 0 1 22.56 9" />
        <path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88" />
        <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
        <line x1="12" y1="20" x2="12.01" y2="20" />
      </svg>
    ),
    suspended: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="10" y1="15" x2="10" y2="9" />
        <line x1="14" y1="15" x2="14" y2="9" />
      </svg>
    ),
  };
  return icons[type] || icons.total;
}

export default function StatsBar({ points = [] }) {
  const total = points.length;
  const normal = points.filter((p) => p.status === 'normal').length;
  const alarm = points.filter((p) => p.status === 'alarm').length;
  const offline = points.filter((p) => p.status === 'offline').length;
  const suspended = points.filter((p) => p.status === 'suspended').length;

  const stats = [
    { key: 'total', label: 'Total Points', value: total, variant: 'total' },
    { key: 'normal', label: 'Normal', value: normal, variant: 'normal' },
    { key: 'alarm', label: 'Alarms', value: alarm, variant: 'alarm' },
    { key: 'offline', label: 'Offline', value: offline, variant: 'offline' },
    { key: 'suspended', label: 'Suspended', value: suspended, variant: 'suspended' },
  ];

  return (
    <div className={styles.statsBar}>
      {stats.map((stat) => (
        <div
          key={stat.key}
          className={`${styles.statCard} ${styles[stat.variant]}`}
        >
          <div className={styles.iconBox}>
            <StatIcon type={stat.variant} />
          </div>
          <div className={styles.content}>
            <span className={styles.label}>{stat.label}</span>
            <span className={styles.value}>{stat.value}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
