import { getDb } from '@/lib/database';
import { NextResponse } from 'next/server';

export async function GET(request) {
  try {
    const db = getDb();
    const { searchParams } = new URL(request.url);
    
    const pointId = searchParams.get('pointId');
    const acknowledged = searchParams.get('acknowledged');
    const limit = parseInt(searchParams.get('limit') || '100');
    const offset = parseInt(searchParams.get('offset') || '0');

    let query = `
      SELECT al.*, mp.name as point_name, mp.type as point_type
      FROM alert_log al
      LEFT JOIN measuring_points mp ON al.point_id = mp.point_id
      WHERE 1=1
    `;
    const params = [];

    if (pointId) {
      query += ' AND al.point_id = ?';
      params.push(pointId);
    }

    if (acknowledged === 'true') {
      query += ' AND al.acknowledged_by IS NOT NULL';
    } else if (acknowledged === 'false') {
      query += ' AND al.acknowledged_by IS NULL';
    }

    query += ' ORDER BY al.timestamp DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const alerts = db.prepare(query).all(...params);

    // Get total count for pagination
    let countQuery = `SELECT COUNT(*) as total FROM alert_log WHERE 1=1`;
    const countParams = [];
    if (pointId) {
      countQuery += ' AND point_id = ?';
      countParams.push(pointId);
    }
    const { total } = db.prepare(countQuery).get(...countParams);

    return NextResponse.json({
      success: true,
      data: alerts,
      pagination: { total, limit, offset, hasMore: offset + limit < total }
    });
  } catch (error) {
    console.error('Error fetching alerts:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const db = getDb();
    const body = await request.json();
    const { alertId, acknowledgedBy, note } = body;

    if (!alertId) {
      return NextResponse.json({ success: false, error: 'alertId is required' }, { status: 400 });
    }

    db.prepare(`
      UPDATE alert_log 
      SET acknowledged_by = ?, acknowledged_at = datetime('now'), acknowledgment_note = ?
      WHERE alert_id = ?
    `).run(acknowledgedBy || 'system', note || '', alertId);

    return NextResponse.json({ success: true, message: 'Alert acknowledged' });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
