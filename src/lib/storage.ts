/**
 * VISIONGUARD STORAGE UTILITY
 * 
 * NOTE: This is a placeholder for a real database (like Supabase, MongoDB, or Vercel KV).
 * In a serverless environment like Vercel, global variables are NOT persistent across 
 * different function invocations. 
 * 
 * To make this work in production:
 * 1. Install a database client (e.g., '@supabase/supabase-js' or '@vercel/kv').
 * 2. Replace the methods below with actual database queries.
 */

// Global mocks for development
let alerts: any[] = [];
let commands: string[] = [];

export const storage = {
  // --- Alerts ---
  addAlert: async (alert: any) => {
    console.log("[Storage] Adding alert:", alert);
    alerts.push({ ...alert, id: Date.now() });
    // Keep only the last 50 alerts
    if (alerts.length > 50) alerts.shift();
    return true;
  },

  latestAlert: async () => {
    return alerts.length > 0 ? alerts[alerts.length - 1] : null;
  },

  getAlerts: async () => {
    return [...alerts].reverse();
  },

  // --- Commands (for ESP32 Polling) ---
  addCommand: async (cmd: string) => {
    console.log("[Storage] Adding command:", cmd);
    commands.push(cmd);
    return true;
  },

  getPendingCommand: async () => {
    // FIFO: First command in, first command out
    return commands.shift() || null;
  }
};
