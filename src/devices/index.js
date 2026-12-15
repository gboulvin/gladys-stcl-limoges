// -----------------------------------------------------------------------------
// Device registry: one blueprint per device type (see stopMonitor.js).
// -----------------------------------------------------------------------------

import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { stopMonitor } from './stopMonitor.js';

export const DEVICE_BLUEPRINTS = [stopMonitor];

// Every scene trigger key the devices fire: each must be declared in the manifest.
export const SCENE_TRIGGER_KEYS = DEVICE_BLUEPRINTS.flatMap((bp) => bp.sceneTriggers ?? []);

/** Discovery payload: nothing until the stop is configured. */
export function buildDiscoveredDevices(gladys, config) {
  return DEVICE_BLUEPRINTS.filter((bp) => bp.isConfigured(config)).map((bp) =>
    bp.buildDevice(gladys, config),
  );
}

export function findBlueprintByDevice(gladys, device, config) {
  return DEVICE_BLUEPRINTS.find(
    (bp) => bp.isConfigured(config) && bp.deviceExternalId(gladys, config) === device.external_id,
  );
}

// Gladys' poll ticks drift by a few ms: a read due within the next half-minute runs now.
const POLL_TOLERANCE_MS = DEVICE_POLL_FREQUENCIES.EVERY_MINUTES / 2;

/**
 * Create the `onPoll` dispatcher honoring the user's `poll_frequency` (seconds)
 * by skipping polls. Resolves `true` when read, `false` when skipped; a failed
 * read is retried at the next poll.
 */
export function createPoller() {
  const lastReads = new Map();
  return async function pollDevice(gladys, device, config) {
    const blueprint = findBlueprintByDevice(gladys, device, config);
    if (!blueprint || typeof blueprint.onPoll !== 'function') {
      return false;
    }
    const now = Date.now();
    const lastRead = lastReads.get(device.external_id);
    if (
      lastRead !== undefined &&
      now - lastRead < config.poll_frequency * 1000 - POLL_TOLERANCE_MS
    ) {
      return false;
    }
    await blueprint.onPoll(gladys, config);
    lastReads.set(device.external_id, now);
    return true;
  };
}
