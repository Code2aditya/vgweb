import { NextResponse } from 'next/server';
import { storage } from '@/lib/storage';

export async function POST(request: Request) {
  try {
    const data = await request.json();
    
    // In production, use process.env.SECRET_TOKEN
    const SECRET_TOKEN = process.env.SECRET_TOKEN || 'secret_token_123';

    if (data.token === SECRET_TOKEN) {
      const alert = {
        type: data.type,
        severity: data.severity,
        timestamp: data.timestamp || new Date().toISOString(),
      };
      
      await storage.addAlert(alert);
      return NextResponse.json({ success: true, message: 'Alert recorded' });
    } else {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }
  } catch (error) {
    return NextResponse.json({ success: false, message: 'Invalid payload' }, { status: 400 });
  }
}

export async function GET() {
  // Returns the latest alert
  const alert = await storage.latestAlert();
  return NextResponse.json({ alert });
}
