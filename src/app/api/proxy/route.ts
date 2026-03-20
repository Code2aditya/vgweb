import { NextResponse } from 'next/server';
import { storage } from '@/lib/storage';

/**
 * PROXY ROUTE (REWRITTEN FOR VERCEL)
 * 
 * In a local environment, this would call the ESP32 directly.
 * On Vercel, it cannot reach the local IP.
 * Instead, we queue the command here, and the ESP32 fetches it via polling.
 */

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const { cmd, ip } = data;

    if (!cmd) {
      return NextResponse.json({ success: false, message: 'Missing command' }, { status: 400 });
    }

    // 1. Queue the command in the persistent storage
    await storage.addCommand(cmd);
    
    console.log(`[Proxy] Command '${cmd}' queued for ESP32 (Target IP: ${ip || 'Unknown'})`);

    // 2. Return success immediately (the ESP32 will pick it up on its next poll)
    return NextResponse.json({ 
        success: true, 
        message: `Command '${cmd}' queued for device at ${ip}. (Vercel Relay Mode)` 
    });

  } catch (error: any) {
    console.error(`[Proxy Failed]`, error.message);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
