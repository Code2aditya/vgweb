import { NextResponse } from 'next/server';
import { storage } from '@/lib/storage';

/**
 * ESP32 COMMAND QUEUE
 * 
 * - POST: Used by the Dashboard or Python script to queue a command (e.g., "stop").
 * - GET: Used by the ESP32 (Polling) to fetch the oldest pending command.
 */

export async function POST(request: Request) {
  try {
    const { cmd, token } = await request.json();
    
    // Simple token check (matching vision_integration.py)
    const SECRET_TOKEN = process.env.SECRET_TOKEN || 'secret_token_123';
    
    if (token !== SECRET_TOKEN) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    if (!cmd) {
      return NextResponse.json({ success: false, message: 'Missing command' }, { status: 400 });
    }

    await storage.addCommand(cmd);
    console.log(`[Queue] Command '${cmd}' added to queue.`);
    
    return NextResponse.json({ success: true, message: `Command '${cmd}' queued.` });
  } catch (error) {
    return NextResponse.json({ success: false, message: 'Invalid request' }, { status: 400 });
  }
}

export async function GET() {
  // ESP32 polls this endpoint
  const cmd = await storage.getPendingCommand();
  
  if (cmd) {
    return NextResponse.json({ cmd });
  } else {
    // Return empty if no commands pending
    return NextResponse.json({ cmd: null });
  }
}
