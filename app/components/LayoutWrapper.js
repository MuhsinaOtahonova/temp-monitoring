'use client';

import { useState, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import Sidebar from './Sidebar';
import Header from './Header';
import { ThemeProvider } from './ThemeProvider';
import styles from './LayoutWrapper.module.css';

/* Map pathnames to page titles */
const pageTitles = {
  '/': { title: 'Dashboard', subtitle: 'Real-time temperature overview' },
  '/measuring-points': { title: 'Measuring Points', subtitle: 'All connected sensors' },
  '/devices': { title: 'Devices', subtitle: 'Manage thermometer hardware' },
  '/alerts': { title: 'Active Alerts', subtitle: 'Current alarm conditions' },
  '/alarm-history': { title: 'Alarm History', subtitle: 'Historical alarm records' },
  '/settings': { title: 'Settings', subtitle: 'System configuration' },
};

export default function LayoutWrapper({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();

  const toggleSidebar = useCallback(() => {
    setSidebarOpen((prev) => !prev);
  }, []);

  const closeSidebar = useCallback(() => {
    setSidebarOpen(false);
  }, []);

  const pageInfo = pageTitles[pathname] || { title: 'Temperature Monitoring', subtitle: '' };

  return (
    <ThemeProvider>
      <div className={styles.layoutWrapper}>
        <Sidebar
          activeRoute={pathname}
          isOpen={sidebarOpen}
          onClose={closeSidebar}
        />

        <div className={styles.mainArea}>
          <Header
            title={pageInfo.title}
            subtitle={pageInfo.subtitle}
            notificationCount={3}
            onMenuToggle={toggleSidebar}
          />

          <main className={styles.content}>
            {children}
          </main>
        </div>
      </div>
    </ThemeProvider>
  );
}
