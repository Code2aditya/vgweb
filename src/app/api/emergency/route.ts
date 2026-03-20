import { NextResponse } from 'next/server';
import { storage } from '@/lib/storage';

const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID;
const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN;
const TWILIO_FROM_NUMBER = process.env.TWILIO_FROM_NUMBER;
const EMERGENCY_TARGET_NUMBER = process.env.EMERGENCY_TARGET_NUMBER;

export async function POST(req: Request) {
  try {
    const { type, location } = await req.json();

    console.log(`[Emergency] Received ${type} alert at ${location}`);

    if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN) {
      console.error("[Emergency] Twilio credentials missing in environment variables.");
      // Still log to dashboard even if SMS fails
      await storage.addAlert({
        type: 'crash_error',
        severity: 'CRITICAL',
        timestamp: new Date().toISOString()
      });
      return NextResponse.json({ success: false, error: "SMS service misconfigured" }, { status: 500 });
    }

    const message = `VisionGuard CRITICAL ALERT! Type: ${type}. Location: ${location || 'Unknown'}. Immediate action required.`;

    // Send SMS via Twilio REST API
    const twilioUrl = `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_ACCOUNT_SID}/Messages.json`;
    const auth = Buffer.from(`${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`).toString('base64');

    const res = await fetch(twilioUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${auth}`,
      },
      body: new URLSearchParams({
        From: TWILIO_FROM_NUMBER || '',
        To: EMERGENCY_TARGET_NUMBER || '',
        Body: message,
      }),
    });

    const data = await res.json();

    if (res.ok) {
      // Record in central storage
      await storage.addAlert({
        type: 'crash',
        severity: 'CRITICAL',
        timestamp: new Date().toISOString()
      });

      return NextResponse.json({ success: true, messageId: data.sid });
    } else {
      console.error('[Twilio Error]', data);
      return NextResponse.json({ success: false, error: data.message }, { status: 500 });
    }
  } catch (err: any) {
    console.error('[API Error]', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
