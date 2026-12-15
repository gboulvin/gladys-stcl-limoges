// -----------------------------------------------------------------------------
// Client of the Limoges network real-time feed (cloud).
//
// The feed is a SIRI Lite "stop-monitoring" JSON document, the standard French
// open-data format for next departures. Its URL is a config field because the
// operator does not publish a stable public one: the user pastes the endpoint
// they have access to. Only https is accepted.
// -----------------------------------------------------------------------------

const REQUEST_TIMEOUT_MS = 10_000;

/**
 * Extract the departures of a SIRI Lite stop-monitoring document, soonest
 * first. A visit without a usable time is ignored.
 * @param {object} document parsed JSON
 * @param {number} now epoch milliseconds
 * @returns {{ line: string, destination: string, minutes: number, realtime: boolean }[]}
 */
export function parseDepartures(document, now = Date.now()) {
  const deliveries = document?.Siri?.ServiceDelivery?.StopMonitoringDelivery ?? [];
  const departures = [];
  for (const delivery of deliveries) {
    for (const visit of delivery.MonitoredStopVisit ?? []) {
      const journey = visit.MonitoredVehicleJourney ?? {};
      const call = journey.MonitoredCall ?? {};
      const expected = call.ExpectedDepartureTime ?? call.ExpectedArrivalTime;
      const time = Date.parse(expected ?? call.AimedDepartureTime ?? call.AimedArrivalTime);
      if (Number.isNaN(time)) {
        continue;
      }
      departures.push({
        line: firstText(journey.PublishedLineName) || firstText(journey.LineRef),
        destination: firstText(journey.DestinationName),
        minutes: Math.max(0, Math.round((time - now) / 60_000)),
        realtime: Boolean(expected),
      });
    }
  }
  return departures.sort((a, b) => a.minutes - b.minutes);
}

// SIRI Lite names are a string or a list of `{ value }` objects.
function firstText(value) {
  if (Array.isArray(value)) {
    return firstText(value[0]);
  }
  if (value && typeof value === 'object') {
    return String(value.value ?? '');
  }
  return value === undefined || value === null ? '' : String(value);
}

/**
 * Fetch the next departures of the configured stop.
 * @param {{ feed_url: string, stop_ref: string }} config
 */
export async function fetchDepartures(config, { fetchImpl = fetch, now = Date.now() } = {}) {
  const url = new URL(config.feed_url);
  if (url.protocol !== 'https:') {
    throw new Error('The feed URL must use https.');
  }
  url.searchParams.set('MonitoringRef', config.stop_ref);
  const response = await fetchImpl(url, {
    headers: { accept: 'application/json' },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`The feed answered HTTP ${response.status}.`);
  }
  return parseDepartures(await response.json(), now);
}
