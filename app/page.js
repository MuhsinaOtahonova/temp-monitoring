'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import styles from './page.module.css';
import StatsBar from './components/StatsBar';
import MeasuringPointCard from './components/MeasuringPointCard';

/* =========================================================
   MOCK DATA — 20 measuring points matching real spreadsheet
   ========================================================= */

function generateTimestamp(minutesAgo) {
  const d = new Date();
  d.setMinutes(d.getMinutes() - minutesAgo);
  return d.toISOString();
}

const MOCK_POINTS = [
  {
    point_id: 'POINT-01',
    device_id: 'DEV-101',
    name: 'G1',
    type: 'Freezer -40',
    min_threshold: -55,
    max_threshold: -35,
    tolerance: 3,
    alerts_enabled: true,
    latest_temperature: -48.0,
    latest_timestamp: generateTimestamp(2),
    status: 'normal',
    trend: 'stable',
  },
  {
    point_id: 'POINT-02',
    device_id: 'DEV-102',
    name: 'G10',
    type: 'Freezer -40',
    min_threshold: -55,
    max_threshold: -35,
    tolerance: 3,
    alerts_enabled: true,
    latest_temperature: -44.0,
    latest_timestamp: generateTimestamp(3),
    status: 'normal',
    trend: 'down',
  },
  {
    point_id: 'POINT-03',
    device_id: 'DEV-103',
    name: 'G11',
    type: 'Freezer -40',
    min_threshold: -55,
    max_threshold: -35,
    tolerance: 3,
    alerts_enabled: false,
    latest_temperature: -46.0,
    latest_timestamp: generateTimestamp(5),
    status: 'suspended',
    trend: 'stable',
  },
  {
    point_id: 'POINT-04',
    device_id: 'DEV-104',
    name: 'G12',
    type: 'Freezer -40',
    min_threshold: -55,
    max_threshold: -35,
    tolerance: 3,
    alerts_enabled: true,
    latest_temperature: -45.5,
    latest_timestamp: generateTimestamp(1),
    status: 'normal',
    trend: 'up',
  },
  {
    point_id: 'POINT-05',
    device_id: 'DEV-105',
    name: 'G13',
    type: 'Freezer -40',
    min_threshold: -55,
    max_threshold: -35,
    tolerance: 3,
    alerts_enabled: true,
    latest_temperature: -48.0,
    latest_timestamp: generateTimestamp(4),
    status: 'normal',
    trend: 'stable',
  },
  {
    point_id: 'POINT-06',
    device_id: 'DEV-106',
    name: 'G15',
    type: 'Cold Room',
    min_threshold: 2,
    max_threshold: 8,
    tolerance: 1,
    alerts_enabled: true,
    latest_temperature: 17.5,
    latest_timestamp: generateTimestamp(1),
    status: 'alarm',
    trend: 'up',
  },
  {
    point_id: 'POINT-07',
    device_id: 'DEV-107',
    name: 'G16',
    type: 'Freezer -40',
    min_threshold: -55,
    max_threshold: -35,
    tolerance: 3,
    alerts_enabled: true,
    latest_temperature: -127.0,
    latest_timestamp: generateTimestamp(120),
    status: 'offline',
    trend: 'stable',
  },
  {
    point_id: 'POINT-08',
    device_id: 'DEV-108',
    name: 'G2',
    type: 'Freezer -40',
    min_threshold: -55,
    max_threshold: -35,
    tolerance: 3,
    alerts_enabled: true,
    latest_temperature: 18.5,
    latest_timestamp: generateTimestamp(1),
    status: 'alarm',
    trend: 'up',
  },
  {
    point_id: 'POINT-09',
    device_id: 'DEV-109',
    name: 'G3',
    type: 'Room',
    min_threshold: -55,
    max_threshold: -35,
    tolerance: 3,
    alerts_enabled: true,
    latest_temperature: -44.0,
    latest_timestamp: generateTimestamp(3),
    status: 'normal',
    trend: 'stable',
  },
  {
    point_id: 'POINT-10',
    device_id: 'DEV-110',
    name: 'G4',
    type: 'Freezer -40',
    min_threshold: -55,
    max_threshold: -35,
    tolerance: 3,
    alerts_enabled: true,
    latest_temperature: -43.0,
    latest_timestamp: generateTimestamp(2),
    status: 'normal',
    trend: 'down',
  },
  {
    point_id: 'POINT-11',
    device_id: 'DEV-111',
    name: 'G5',
    type: 'Freezer -40',
    min_threshold: -55,
    max_threshold: -35,
    tolerance: 3,
    alerts_enabled: true,
    latest_temperature: -127.0,
    latest_timestamp: generateTimestamp(180),
    status: 'offline',
    trend: 'stable',
  },
  {
    point_id: 'POINT-12',
    device_id: 'DEV-112',
    name: 'G6',
    type: 'Freezer -40',
    min_threshold: -55,
    max_threshold: -35,
    tolerance: 3,
    alerts_enabled: true,
    latest_temperature: -47.0,
    latest_timestamp: generateTimestamp(2),
    status: 'normal',
    trend: 'stable',
  },
  {
    point_id: 'POINT-13',
    device_id: 'DEV-113',
    name: 'G7',
    type: 'Freezer -40',
    min_threshold: -55,
    max_threshold: -35,
    tolerance: 3,
    alerts_enabled: true,
    latest_temperature: -48.0,
    latest_timestamp: generateTimestamp(1),
    status: 'normal',
    trend: 'down',
  },
  {
    point_id: 'POINT-14',
    device_id: 'DEV-114',
    name: 'G8',
    type: 'Freezer -40',
    min_threshold: -55,
    max_threshold: -35,
    tolerance: 3,
    alerts_enabled: true,
    latest_temperature: -45.0,
    latest_timestamp: generateTimestamp(4),
    status: 'normal',
    trend: 'up',
  },
  {
    point_id: 'POINT-15',
    device_id: 'DEV-115',
    name: 'L2',
    type: 'Freezer -18',
    min_threshold: -25,
    max_threshold: -15,
    tolerance: 2,
    alerts_enabled: true,
    latest_temperature: -30.0,
    latest_timestamp: generateTimestamp(2),
    status: 'normal',
    trend: 'down',
  },
  {
    point_id: 'POINT-16',
    device_id: 'DEV-116',
    name: 'L3',
    type: 'Freezer -18',
    min_threshold: -25,
    max_threshold: -15,
    tolerance: 2,
    alerts_enabled: true,
    latest_temperature: -29.5,
    latest_timestamp: generateTimestamp(3),
    status: 'normal',
    trend: 'stable',
  },
  {
    point_id: 'POINT-17',
    device_id: 'DEV-117',
    name: 'L4',
    type: 'Freezer -18',
    min_threshold: -25,
    max_threshold: -15,
    tolerance: 2,
    alerts_enabled: true,
    latest_temperature: -23.5,
    latest_timestamp: generateTimestamp(1),
    status: 'normal',
    trend: 'stable',
  },
  {
    point_id: 'POINT-18',
    device_id: 'DEV-118',
    name: 'L5',
    type: 'Freezer -18',
    min_threshold: -25,
    max_threshold: -15,
    tolerance: 2,
    alerts_enabled: true,
    latest_temperature: -23.5,
    latest_timestamp: generateTimestamp(5),
    status: 'normal',
    trend: 'stable',
  },
  {
    point_id: 'POINT-19',
    device_id: 'DEV-119',
    name: 'L6',
    type: 'Freezer -18',
    min_threshold: -25,
    max_threshold: -15,
    tolerance: 2,
    alerts_enabled: true,
    latest_temperature: -23.5,
    latest_timestamp: generateTimestamp(2),
    status: 'normal',
    trend: 'up',
  },
  {
    point_id: 'POINT-20',
    device_id: 'DEV-120',
    name: 'L7',
    type: 'Freezer -18',
    min_threshold: -25,
    max_threshold: -15,
    tolerance: 2,
    alerts_enabled: true,
    latest_temperature: -23.5,
    latest_timestamp: generateTimestamp(3),
    status: 'normal',
    trend: 'down',
  },
];

/* =========================================================
   Dashboard Page
   ========================================================= */

export default function Dashboard() {
  const [points, setPoints] = useState(MOCK_POINTS);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const router = useRouter();

  const refreshData = useCallback(() => {
    // Simulate slight temperature fluctuation on refresh
    setPoints((prev) =>
      prev.map((p) => ({
        ...p,
        latest_temperature:
          p.status === 'offline'
            ? p.latest_temperature
            : +(p.latest_temperature + (Math.random() - 0.5) * 0.4).toFixed(1),
        latest_timestamp: p.status === 'offline' ? p.latest_timestamp : new Date().toISOString(),
      }))
    );
    setLastRefresh(new Date());
  }, []);

  // Auto-refresh every 60 seconds
  useEffect(() => {
    const interval = setInterval(refreshData, 60000);
    return () => clearInterval(interval);
  }, [refreshData]);

  const handleCardClick = (pointId) => {
    router.push(`/measuring-points/${pointId}`);
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  // Sort: alarms first, then suspended, then normal, then offline
  const sortOrder = { alarm: 0, suspended: 1, normal: 2, offline: 3, 'no-device': 4 };
  const sortedPoints = [...points].sort(
    (a, b) => (sortOrder[a.status] ?? 99) - (sortOrder[b.status] ?? 99)
  );

  return (
    <div className={styles.dashboardPage}>
      {/* Page header */}
      <div className={styles.pageHeader}>
        <div className={styles.titleSection}>
          <h1 className={styles.pageTitle}>
            <span className={styles.titleDot} />
            Dashboard
          </h1>
          <p className={styles.pageSubtitle}>
            Real-time temperature monitoring across all measuring points
          </p>
        </div>
        <div className={styles.headerActions}>
          <div className={styles.lastUpdate}>
            <span className={styles.liveDot} />
            Last updated: {formatTime(lastRefresh)}
          </div>
          <button className={styles.refreshBtn} onClick={refreshData}>
            <svg
              className={styles.refreshIcon}
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="23 4 23 10 17 10" />
              <polyline points="1 20 1 14 7 14" />
              <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
            </svg>
            Refresh
          </button>
        </div>
      </div>

      {/* Stats bar */}
      <StatsBar points={points} />

      {/* Section divider */}
      <div className={styles.sectionDivider}>
        <span className={styles.sectionLabel}>All Measuring Points</span>
        <div className={styles.sectionLine} />
        <span className={styles.sectionLabel}>{points.length} Total</span>
      </div>

      {/* Cards grid */}
      <div className={styles.grid}>
        {sortedPoints.map((point, idx) => (
          <MeasuringPointCard
            key={point.point_id}
            point={point}
            index={idx}
            onClick={handleCardClick}
          />
        ))}
      </div>
    </div>
  );
}
