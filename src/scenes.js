// -----------------------------------------------------------------------------
// Scene actions, declared in the manifest `scene_actions` and keyed the same.
// Scene triggers are fired by the device (see src/devices/stopMonitor.js).
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { stopMonitor } from './devices/stopMonitor.js';
import { fetchDepartures } from './stcl.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Read the feed now, optionally for one line, and return the result as outputs.
  async get_next_departure(gladys, { fields, config }) {
    logger.info('Scene action get_next_departure');
    if (!stopMonitor.isConfigured(config)) {
      throw new Error('The stop is not configured.');
    }
    const departures = await fetchDepartures(config);
    const line = String(fields.line ?? '').trim();
    const next = departures.find((d) => !line || d.line === line);
    if (!next) {
      return { found: false, line: '', destination: '', minutes: -1 };
    }
    return { found: true, line: next.line, destination: next.destination, minutes: next.minutes };
  },
};
