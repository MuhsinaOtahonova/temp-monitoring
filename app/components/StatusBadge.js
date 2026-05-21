'use client';

import styles from './StatusBadge.module.css';

const STATUS_CONFIG = {
  normal: { label: 'Normal', className: 'normal' },
  alarm: { label: 'Alarm', className: 'alarm' },
  suspended: { label: 'Suspended', className: 'suspended' },
  offline: { label: 'Offline', className: 'offline' },
  'no-device': { label: 'No Device', className: 'noDevice' },
};

export default function StatusBadge({ status = 'normal' }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.normal;

  return (
    <span className={`${styles.badge} ${styles[config.className]}`}>
      <span className={styles.dot} />
      {config.label}
    </span>
  );
}
