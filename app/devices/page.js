'use client';

import { useState, useEffect } from 'react';
import styles from './devices.module.css';

export default function DevicesPage() {
  const [devices, setDevices] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    fetchDevices();
  }, []);

  async function fetchDevices() {
    setLoading(true);
    try {
      const res = await fetch('/api/devices');
      const data = await res.json();
      if (data.success) {
        setDevices(data.data);
        setStats(data.stats);
      }
    } catch (err) {
      console.error('Failed to fetch devices:', err);
    }
    setLoading(false);
  }

  function formatDate(ts) {
    if (!ts) return '-';
    const d = new Date(ts);
    if (isNaN(d)) return ts;
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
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

  function getStatusColor(status) {
    switch (status) {
      case 'active': return styles.statusActive;
      case 'inactive': return styles.statusInactive;
      case 'maintenance': return styles.statusMaintenance;
      case 'broken': return styles.statusBroken;
      default: return '';
    }
  }

  function getStatusIcon(status) {
    switch (status) {
      case 'active': return '🟢';
      case 'inactive': return '⚫';
      case 'maintenance': return '🔧';
      case 'broken': return '🔴';
      default: return '❓';
    }
  }

  return (
    <div className={styles.container}>
      {/* Page Header */}
      <div className={styles.pageHeader}>
        <div className={styles.titleSection}>
          <h1 className={styles.pageTitle}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="4" y="4" width="16" height="16" rx="2"/>
              <rect x="9" y="9" width="6" height="6"/>
              <path d="M15 2v2"/><path d="M15 20v2"/>
              <path d="M2 15h2"/><path d="M20 15h2"/>
              <path d="M9 2v2"/><path d="M9 20v2"/>
              <path d="M2 9h2"/><path d="M20 9h2"/>
            </svg>
            Devices
          </h1>
          <p className={styles.pageSubtitle}>Manage all connected thermometer devices</p>
        </div>
      </div>

      {/* Stats Summary */}
      <div className={styles.statsRow}>
        <div className={`${styles.statChip} ${styles.statTotal}`}>
          <span className={styles.statValue}>{stats.total || 0}</span>
          <span className={styles.statLabel}>Total</span>
        </div>
        <div className={`${styles.statChip} ${styles.statActive}`}>
          <span className={styles.statValue}>{stats.active || 0}</span>
          <span className={styles.statLabel}>Active</span>
        </div>
        <div className={`${styles.statChip} ${styles.statInactive}`}>
          <span className={styles.statValue}>{stats.inactive || 0}</span>
          <span className={styles.statLabel}>Inactive</span>
        </div>
        <div className={`${styles.statChip} ${styles.statMaintenance}`}>
          <span className={styles.statValue}>{stats.maintenance || 0}</span>
          <span className={styles.statLabel}>Maintenance</span>
        </div>
        <div className={`${styles.statChip} ${styles.statBroken}`}>
          <span className={styles.statValue}>{stats.broken || 0}</span>
          <span className={styles.statLabel}>Broken</span>
        </div>
      </div>

      {/* Devices Table */}
      {loading ? (
        <div className={styles.loading}>
          <div className={styles.spinner} />
          <p>Loading devices...</p>
        </div>
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Device</th>
                <th>MAC ID</th>
                <th>Status</th>
                <th>Assigned To</th>
                <th>Calibration</th>
                <th>Last Reading</th>
                <th>Created</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {devices.map(device => (
                <>
                  <tr 
                    key={device.device_id} 
                    className={`${styles.row} ${expandedId === device.device_id ? styles.rowExpanded : ''}`}
                    onClick={() => setExpandedId(expandedId === device.device_id ? null : device.device_id)}
                  >
                    <td>
                      <div className={styles.deviceInfo}>
                        <div className={styles.deviceIcon}>
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="4" y="4" width="16" height="16" rx="2"/>
                            <rect x="9" y="9" width="6" height="6"/>
                          </svg>
                        </div>
                        <div>
                          <span className={styles.deviceId}>{device.device_id}</span>
                          <span className={styles.deviceLabel}>{device.label}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <code className={styles.macId}>{device.mac_id}</code>
                    </td>
                    <td>
                      <span className={`${styles.statusBadge} ${getStatusColor(device.status)}`}>
                        {getStatusIcon(device.status)} {device.status}
                      </span>
                    </td>
                    <td>
                      {device.point_name ? (
                        <div className={styles.assignedTo}>
                          <span className={styles.pointBadge}>{device.point_name}</span>
                          <span className={styles.pointType}>{device.point_type}</span>
                        </div>
                      ) : (
                        <span className={styles.unassigned}>Unassigned</span>
                      )}
                    </td>
                    <td>
                      <span className={`${styles.calibration} ${device.calibration_offset !== 0 ? styles.calibrationActive : ''}`}>
                        {device.calibration_offset > 0 ? '+' : ''}{device.calibration_offset}°C
                      </span>
                    </td>
                    <td>
                      {device.latest_temperature !== null && device.latest_temperature !== undefined ? (
                        <div className={styles.lastReading}>
                          <span className={styles.readingTemp}>{device.latest_temperature}°C</span>
                          <span className={styles.readingTime}>{formatTime(device.last_reading_time)}</span>
                        </div>
                      ) : (
                        <span className={styles.noReading}>No data</span>
                      )}
                    </td>
                    <td className={styles.dateCell}>{formatDate(device.created_at)}</td>
                    <td>
                      <button 
                        className={styles.expandBtn}
                        aria-label="Toggle details"
                      >
                        <svg 
                          width="16" height="16" viewBox="0 0 24 24" fill="none" 
                          stroke="currentColor" strokeWidth="2"
                          className={expandedId === device.device_id ? styles.chevronUp : ''}
                        >
                          <polyline points="6 9 12 15 18 9"/>
                        </svg>
                      </button>
                    </td>
                  </tr>
                  {expandedId === device.device_id && (
                    <tr key={`${device.device_id}-detail`} className={styles.detailRow}>
                      <td colSpan="8">
                        <div className={styles.detailGrid}>
                          <div className={styles.detailCard}>
                            <h4>Device Information</h4>
                            <div className={styles.detailItems}>
                              <div className={styles.detailItem}>
                                <span className={styles.detailLabel}>Device ID</span>
                                <span className={styles.detailValue}>{device.device_id}</span>
                              </div>
                              <div className={styles.detailItem}>
                                <span className={styles.detailLabel}>MAC Address</span>
                                <code className={styles.macId}>{device.mac_id}</code>
                              </div>
                              <div className={styles.detailItem}>
                                <span className={styles.detailLabel}>Label</span>
                                <span className={styles.detailValue}>{device.label}</span>
                              </div>
                              <div className={styles.detailItem}>
                                <span className={styles.detailLabel}>Status</span>
                                <span className={`${styles.statusBadge} ${getStatusColor(device.status)}`}>
                                  {getStatusIcon(device.status)} {device.status}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className={styles.detailCard}>
                            <h4>Calibration & Assignment</h4>
                            <div className={styles.detailItems}>
                              <div className={styles.detailItem}>
                                <span className={styles.detailLabel}>Calibration Offset</span>
                                <span className={styles.detailValue}>
                                  {device.calibration_offset > 0 ? '+' : ''}{device.calibration_offset}°C
                                </span>
                              </div>
                              <div className={styles.detailItem}>
                                <span className={styles.detailLabel}>Assigned Point</span>
                                <span className={styles.detailValue}>
                                  {device.point_name ? `${device.point_name} (${device.point_id})` : 'None'}
                                </span>
                              </div>
                              <div className={styles.detailItem}>
                                <span className={styles.detailLabel}>Point Type</span>
                                <span className={styles.detailValue}>{device.point_type || '-'}</span>
                              </div>
                            </div>
                          </div>
                          <div className={styles.detailCard}>
                            <h4>Audit Trail</h4>
                            <div className={styles.detailItems}>
                              <div className={styles.detailItem}>
                                <span className={styles.detailLabel}>Created At</span>
                                <span className={styles.detailValue}>{formatDate(device.created_at)}</span>
                              </div>
                              <div className={styles.detailItem}>
                                <span className={styles.detailLabel}>Created By</span>
                                <span className={styles.detailValue}>{device.created_by || '-'}</span>
                              </div>
                              <div className={styles.detailItem}>
                                <span className={styles.detailLabel}>Modified At</span>
                                <span className={styles.detailValue}>{formatDate(device.modified_at)}</span>
                              </div>
                              <div className={styles.detailItem}>
                                <span className={styles.detailLabel}>Modified By</span>
                                <span className={styles.detailValue}>{device.modified_by || '-'}</span>
                              </div>
                            </div>
                          </div>
                          {device.notes && (
                            <div className={styles.detailCard}>
                              <h4>Notes</h4>
                              <p className={styles.notes}>{device.notes}</p>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
