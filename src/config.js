// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the manifest
// `config_schema`. Defaults MUST stay consistent with the manifest defaults.
// -----------------------------------------------------------------------------

export const DEFAULT_CONFIG = {
  // SIRI Lite "stop-monitoring" endpoint of the network (JSON). Empty until the
  // user gives one: the integration then publishes no device.
  feed_url: '',
  // Identifier of the monitored stop (SIRI `MonitoringRef`).
  stop_ref: '',
  // Display name of the stop, free text.
  stop_name: '',
  // Seconds between two reads (Gladys polls once a minute at most).
  poll_frequency: 60,
  // The `departure_soon` scene trigger fires when the next vehicle is at most
  // this many minutes away.
  alert_minutes: 5,
};

/**
 * Merge the user config with the defaults and force the types (a form can send
 * numbers as strings).
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const text = (key) => String(raw[key] ?? DEFAULT_CONFIG[key]).trim();
  return {
    feed_url: text('feed_url'),
    stop_ref: text('stop_ref'),
    stop_name: text('stop_name'),
    poll_frequency: Number(raw.poll_frequency ?? DEFAULT_CONFIG.poll_frequency),
    alert_minutes: Number(raw.alert_minutes ?? DEFAULT_CONFIG.alert_minutes),
  };
}
