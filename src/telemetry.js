// Consent-light event hooks for the production handoff (README "Production path",
// step 4). Until a collector exists, events surface in the console only — nothing
// leaves the browser. Set ENDPOINT when an agreed analytics layer lands.
const ENDPOINT = null

export function track(event, data = {}) {
  if (!ENDPOINT) {
    console.info(`[scope] ${event}`, data)
    return
  }
  try {
    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event, ...data, ts: new Date().toISOString() }),
      keepalive: true,
    }).catch(() => {})
  } catch {
    // Telemetry must never break the experience.
  }
}
