'use client';

import { useState, useEffect } from 'react';
import styles from './alerts.module.css';

export default function AlertsPage() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, unacknowledged, acknowledged

  useEffect(() => {
    fetchAlerts();
  }, [filter]);

  async function fetchAlerts() {
    setLoading(true);
    try {
      let url = '/api/alerts?limit=50';
      if (filter === 'acknowledged') url += '&acknowledged=true';
      if (filter === 'unacknowledged') url += '&acknowledged=false';
      
      const res = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setAlerts(data.data);
      }
    } catch (err) {
      console.error('Failed to fetch alerts:', err);
    }
    setLoading(false);
  }

  async function acknowledgeAlert(alertId) {
    try {
      await fetch('/api/alerts', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ alertId, acknowledgedBy: 'admin@aromat-vertex.pl' })
      });
      fetchAlerts();
    } catch (err) {
      console.error('Failed to acknowledge alert:', err);
    }
  }

  function getAlertIcon(type) {
    if (type === 'High Temp') return '🔥';
    if (type === 'Low Temp') return '🧊';
    return '⚠️';
  }

  function formatTime(ts) {
    if (!ts) return '-';
    const d = new Date(ts);
    if (isNaN(d)) return ts;
    return d.toLocaleString('en-GB', { 
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit' 
    });
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
          Alerts
        </h1>
        <div className={styles.filters}>
          <button 
            className={`${styles.filterBtn} ${filter === 'all' ? styles.active : ''}`}
            onClick={() => setFilter('all')}
          >All</button>
          <button 
            className={`${styles.filterBtn} ${filter === 'unacknowledged' ? styles.active : ''}`}
            onClick={() => setFilter('unacknowledged')}
          >Unacknowledged</button>
          <button 
            className={`${styles.filterBtn} ${filter === 'acknowledged' ? styles.active : ''}`}
            onClick={() => setFilter('acknowledged')}
          >Acknowledged</button>
        </div>
      </div>

      {loading ? (
        <div className={styles.loading}>
          <div className={styles.spinner} />
          <p>Loading alerts...</p>
        </div>
      ) : alerts.length === 0 ? (
        <div className={styles.empty}>
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="var(--color-success)" strokeWidth="1.5">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
            <polyline points="22 4 12 14.01 9 11.01"/>
          </svg>
          <h3>No alerts found</h3>
          <p>All measuring points are operating within normal parameters.</p>
        </div>
      ) : (
        <div className={styles.alertList}>
          {alerts.map(alert => (
            <div 
              key={alert.alert_id} 
              className={`${styles.alertCard} ${alert.acknowledged_by ? styles.acknowledged : styles.unacknowledged}`}
            >
              <div className={styles.alertIcon}>
                <span className={styles.emoji}>{getAlertIcon(alert.alert_type)}</span>
              </div>
              <div className={styles.alertContent}>
                <div className={styles.alertTop}>
                  <span className={`${styles.alertType} ${alert.alert_type === 'High Temp' ? styles.high : styles.low}`}>
                    {alert.alert_type}
                  </span>
                  <span className={styles.pointName}>{alert.point_name || alert.point_id}</span>
                  <span className={styles.alertTime}>{formatTime(alert.timestamp)}</span>
                </div>
                <div className={styles.alertDetails}>
                  <span className={styles.temp}>
                    {alert.temperature_at_alert !== null ? `${alert.temperature_at_alert}°C` : '-'}
                  </span>
                  <span className={styles.threshold}>{alert.threshold_violated}</span>
                </div>
                {alert.acknowledged_by ? (
                  <div className={styles.ackInfo}>
                    ✅ Acknowledged by {alert.acknowledged_by} at {formatTime(alert.acknowledged_at)}
                    {alert.acknowledgment_note && <span className={styles.ackNote}>"{alert.acknowledgment_note}"</span>}
                  </div>
                ) : (
                  <button 
                    className={styles.ackButton}
                    onClick={() => acknowledgeAlert(alert.alert_id)}
                  >
                    Acknowledge Alert
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
