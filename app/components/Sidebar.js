'use client';

import Link from 'next/link';
import styles from './Sidebar.module.css';

/* ---- Inline SVG Icons ---- */
const icons = {
  dashboard: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  ),
  measuringPoints: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 1 1 4 0Z" />
      <circle cx="12" cy="18" r="1" fill="currentColor" />
    </svg>
  ),
  alerts: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.268 21a2 2 0 0 0 3.464 0" />
      <path d="M18 8A6 6 0 1 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
    </svg>
  ),
  alarmHistory: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <polyline points="12 7 12 12 15 15" />
    </svg>
  ),
  settings: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  ),
  thermometer: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 1 1 4 0Z" />
    </svg>
  ),
  devices: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <rect x="9" y="9" width="6" height="6" />
      <path d="M15 2v2" /><path d="M15 20v2" />
      <path d="M2 15h2" /><path d="M20 15h2" />
      <path d="M9 2v2" /><path d="M9 20v2" />
      <path d="M2 9h2" /><path d="M20 9h2" />
    </svg>
  ),
};

const navItems = [
  {
    key: 'dashboard',
    label: 'Dashboard',
    icon: icons.dashboard,
    href: '/',
  },
  {
    key: 'measuring-points',
    label: 'Measuring Points',
    icon: icons.measuringPoints,
    href: '/measuring-points',
  },
  {
    key: 'devices',
    label: 'Devices',
    icon: icons.devices,
    href: '/devices',
  },
  {
    key: 'alerts',
    label: 'Alerts',
    icon: icons.alerts,
    href: '/alerts',
    badge: 3,
  },
  {
    key: 'alarm-history',
    label: 'Alarm History',
    icon: icons.alarmHistory,
    href: '/alarm-history',
  },
  {
    key: 'settings',
    label: 'Settings',
    icon: icons.settings,
    href: '/settings',
  },
];

export default function Sidebar({ activeRoute = '/', isOpen = false, onClose }) {
  return (
    <>
      {/* Mobile overlay */}
      <div
        className={`${styles.overlay} ${isOpen ? styles.visible : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`${styles.sidebar} ${isOpen ? styles.open : ''}`}
        aria-label="Main navigation"
      >
        {/* Logo */}
        <div className={styles.logoArea}>
          <div className={styles.logoIcon}>
            {icons.thermometer}
          </div>
          <div className={styles.logoText}>
            <span className={styles.logoTitle}>TempMonitor</span>
            <span className={styles.logoSubtitle}>Control System</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className={styles.nav}>
          <div className={styles.navSection}>
            <div className={styles.navSectionLabel}>Main Menu</div>
            {navItems.map((item) => {
              const isActive =
                item.href === '/'
                  ? activeRoute === '/'
                  : activeRoute.startsWith(item.href);

              return (
                <Link
                  key={item.key}
                  href={item.href}
                  className={`${styles.navItem} ${isActive ? styles.active : ''}`}
                  onClick={onClose}
                >
                  <span className={styles.navIcon}>{item.icon}</span>
                  <span className={styles.navLabel}>{item.label}</span>
                  {item.badge && (
                    <span className={styles.navBadge}>{item.badge}</span>
                  )}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Bottom: User / Brand */}
        <div className={styles.bottomSection}>
          <div className={styles.userArea}>
            <div className={styles.avatar}>AV</div>
            <div className={styles.userInfo}>
              <span className={styles.userName}>Aromat Vertex</span>
              <span className={styles.userRole}>Admin</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
