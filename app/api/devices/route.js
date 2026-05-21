import { getDb } from '@/lib/database';
import { seedDatabase } from '@/lib/seed';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const db = getDb();
    seedDatabase();

    const devices = db.prepare(`
      SELECT 
        d.*,
        mp.point_id,
        mp.name as point_name,
        mp.type as point_type,
        lr.adjusted_temperature as latest_temperature,
        lr.timestamp as last_reading_time
      FROM devices d
      LEFT JOIN measuring_points mp ON mp.device_id = d.device_id
      LEFT JOIN (
        SELECT device_id, adjusted_temperature, timestamp,
               ROW_NUMBER() OVER (PARTITION BY device_id ORDER BY timestamp DESC) as rn
        FROM adjusted_readings
      ) lr ON lr.device_id = d.device_id AND lr.rn = 1
      ORDER BY d.device_id
    `).all();

    return NextResponse.json({
      success: true,
      data: devices,
      count: devices.length,
      stats: {
        total: devices.length,
        active: devices.filter(d => d.status === 'active').length,
        inactive: devices.filter(d => d.status === 'inactive').length,
        maintenance: devices.filter(d => d.status === 'maintenance').length,
        broken: devices.filter(d => d.status === 'broken').length,
      }
    });
  } catch (error) {
    console.error('Error fetching devices:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
