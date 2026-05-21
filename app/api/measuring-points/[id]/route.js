import { getDb } from '@/lib/database';
import { NextResponse } from 'next/server';

export async function GET(request, { params }) {
  try {
    const db = getDb();
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    
    const range = searchParams.get('range') || '24h';
    const limit = parseInt(searchParams.get('limit') || '500');

    // Calculate time filter
    let timeFilter = '';
    const now = new Date();
    switch (range) {
      case '24h':
        timeFilter = new Date(now - 24 * 60 * 60 * 1000).toISOString();
        break;
      case '7d':
        timeFilter = new Date(now - 7 * 24 * 60 * 60 * 1000).toISOString();
        break;
      case '30d':
        timeFilter = new Date(now - 30 * 24 * 60 * 60 * 1000).toISOString();
        break;
      default:
        timeFilter = new Date(now - 24 * 60 * 60 * 1000).toISOString();
    }

    // Get readings for this point
    const readings = db.prepare(`
      SELECT reading_id, timestamp, raw_temperature, adjusted_temperature,
             calibration_offset_applied, alert_triggered, alert_type, device_id
      FROM adjusted_readings
      WHERE point_id = ?
      ORDER BY timestamp DESC
      LIMIT ?
    `).all(id, limit);

    // Get point details
    const point = db.prepare(`
      SELECT mp.*, d.label as device_label, d.mac_id, d.status as device_status
      FROM measuring_points mp
      LEFT JOIN devices d ON mp.device_id = d.device_id
      WHERE mp.point_id = ?
    `).get(id);

    // Get recent alerts
    const alerts = db.prepare(`
      SELECT * FROM alert_log
      WHERE point_id = ?
      ORDER BY timestamp DESC
      LIMIT 20
    `).all(id);

    // Get active suspensions
    const suspensions = db.prepare(`
      SELECT * FROM alert_suspensions
      WHERE point_id = ? AND active = 1
      ORDER BY created_at DESC
    `).all(id);

    return NextResponse.json({
      success: true,
      data: {
        point,
        readings,
        alerts,
        suspensions,
      }
    });
  } catch (error) {
    console.error('Error fetching readings:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
