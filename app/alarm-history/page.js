'use client';

import { useState, useEffect } from 'react';
import styles from './history.module.css';

export default function AlarmHistoryPage() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [filters, setFilters] = useState({ pointId: '', type: '' });

  const LIMIT = 25;

  useEffect(() => {
    fetchHistory();
  }, [page]);

  async function fetchHistory() {
    setLoading(true);
    try {
      let url = `/api/alerts?limit=${LIMIT}&offset=${page * LIMIT}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setAlerts(data.data);
        setHasMore(data.pagination.hasMore);
      }
    } catch (err) {
      console.error('Failed to fetch alarm history:', err);
    }
    setLoading(false);
  }

  function formatTime(ts) {
    if (!ts) return '-';
    const d = new Date(ts);
    if (isNaN(d)) return ts;
    return d.toLocaleString('en-GB', { 
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    });
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
          </svg>
          Alarm History
        </h1>
        <span className={styles.subtitle}>Complete record of all alert events</span>
      </div>

      {loading ? (
        <div className={styles.loading}>
          <div className={styles.spinner} />
          <p>Loading alarm history...</p>
        </div>
      ) : alerts.length === 0 ? (
        <div className={styles.empty}>
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="var(--text-secondary)" strokeWidth="1.5">
            <rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/>
            <line x1="9" y1="21" x2="9" y2="9"/>
          </svg>
          <h3>No alarm history</h3>
          <p>Alert events will appear here as they are logged.</p>
        </div>
      ) : (
        <>
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Point</th>
                  <th>Type</th>
                  <th>Temperature</th>
                  <th>Threshold</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {alerts.map(alert => (
                  <tr key={alert.alert_id} className={styles.row}>
                    <td className={styles.timeCell}>{formatTime(alert.timestamp)}</td>
                    <td className={styles.pointCell}>
                      <span className={styles.pointBadge}>{alert.point_name || alert.point_id}</span>
                    </td>
                    <td>
                      <span className={`${styles.typeBadge} ${alert.alert_type === 'High Temp' ? styles.high : styles.low}`}>
                        {alert.alert_type === 'High Temp' ? '🔥' : '🧊'} {alert.alert_type}
                      </span>
                    </td>
                    <td className={styles.tempCell}>
                      <span className={styles.tempValue}>
                        {alert.temperature_at_alert !== null ? `${alert.temperature_at_alert}°C` : '-'}
                      </span>
                    </td>
                    <td className={styles.thresholdCell}>{alert.threshold_violated}</td>
                    <td>
                      {alert.acknowledged_by ? (
                        <span className={styles.ackBadge}>✅ Acknowledged</span>
                      ) : (
                        <span className={styles.pendingBadge}>⏳ Pending</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          <div className={styles.pagination}>
            <button 
              className={styles.pageBtn} 
              disabled={page === 0}
              onClick={() => setPage(p => p - 1)}
            >
              ← Previous
            </button>
            <span className={styles.pageInfo}>Page {page + 1}</span>
            <button 
              className={styles.pageBtn}
              disabled={!hasMore}
              onClick={() => setPage(p => p + 1)}
            >
              Next →
            </button>
          </div>
        </>
      )}
    </div>
  );
}
