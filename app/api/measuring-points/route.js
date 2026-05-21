import { getDb } from '@/lib/database';
import { seedDatabase } from '@/lib/seed';
import { NextResponse } from 'next/server';

export async function GET(request) {
  try {
    const db = getDb();
    seedDatabase();

    const { searchParams } = new URL(request.url);
    const includeReadings = searchParams.get('includeReadings') === 'true';

    // Get all measuring points with their latest reading
    const points = db.prepare(`
      SELECT 
        mp.*,
        d.label as device_label,
        d.mac_id,
        d.status as device_status,
        d.calibration_offset,
        lr.adjusted_temperature as latest_temperature,
        lr.raw_temperature as latest_raw_temperature,
        lr.timestamp as last_reading_time,
        lr.alert_triggered as latest_alert_triggered,
        lr.alert_type as latest_alert_type,
        (SELECT COUNT(*) FROM alert_suspensions 
         WHERE point_id = mp.point_id AND active = 1) as active_suspensions
      FROM measuring_points mp
      LEFT JOIN devices d ON mp.device_id = d.device_id
      LEFT JOIN (
        SELECT point_id, adjusted_temperature, raw_temperature, timestamp, alert_triggered, alert_type,
               ROW_NUMBER() OVER (PARTITION BY point_id ORDER BY timestamp DESC) as rn
        FROM adjusted_readings
      ) lr ON lr.point_id = mp.point_id AND lr.rn = 1
      ORDER BY mp.name
    `).all();

    // Calculate status for each point
    const enrichedPoints = points.map(p => {
      let status = 'normal';
      const offlineThreshold = 60; // minutes
      
      if (!p.device_id) {
        status = 'no-device';
      } else if (!p.last_reading_time) {
        status = 'offline';
      } else {
        // Check if reading is stale
        const lastTime = new Date(p.last_reading_time);
        const now = new Date();
        const diffMinutes = (now - lastTime) / (1000 * 60);
        
        if (diffMinutes > offlineThreshold) {
          status = 'offline';
        } else if (p.active_suspensions > 0) {
          status = 'suspended';
        } else if (p.latest_alert_triggered) {
          status = 'alarm';
        } else if (p.latest_temperature === -127) {
          status = 'offline'; // Sensor error
        }
      }

      return {
        ...p,
        status,
        alerts_enabled: !!p.alerts_enabled,
        email_enabled: !!p.email_enabled,
        chat_enabled: !!p.chat_enabled,
        push_enabled: !!p.push_enabled,
        latest_alert_triggered: !!p.latest_alert_triggered,
      };
    });

    return NextResponse.json({ 
      success: true, 
      data: enrichedPoints,
      count: enrichedPoints.length,
      stats: {
        total: enrichedPoints.length,
        normal: enrichedPoints.filter(p => p.status === 'normal').length,
        alarm: enrichedPoints.filter(p => p.status === 'alarm').length,
        offline: enrichedPoints.filter(p => p.status === 'offline').length,
        suspended: enrichedPoints.filter(p => p.status === 'suspended').length,
        noDevice: enrichedPoints.filter(p => p.status === 'no-device').length,
      }
    });
  } catch (error) {
    console.error('Error fetching measuring points:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
