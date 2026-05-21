import { getDb } from '@/lib/database';
import { seedDatabase } from '@/lib/seed';
import { syncAdjustedReadings, syncMeasuringPoints } from '@/lib/sync';
import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const db = getDb();
    seedDatabase();

    const results = {};
    
    // Sync measuring points
    try {
      results.measuringPoints = await syncMeasuringPoints();
    } catch (err) {
      results.measuringPoints = { error: err.message };
    }

    // Sync adjusted readings
    try {
      results.adjustedReadings = await syncAdjustedReadings();
    } catch (err) {
      results.adjustedReadings = { error: err.message };
    }

    return NextResponse.json({
      success: true,
      message: 'Sync completed',
      results,
      syncedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error('Sync error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'Use POST to trigger a sync from Google Sheets to SQLite',
    endpoints: {
      POST: 'Sync all data from Google Sheets'
    }
  });
}
