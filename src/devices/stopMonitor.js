// -----------------------------------------------------------------------------
// Device type: STOP MONITOR. One device per monitored stop, polled: minutes
// before the next two departures, plus the `departure_soon` scene trigger.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { fetchDepartures } from '../stcl.js';

const DEVICE_TYPE = 'stop-monitor';
const logger = createLogger({ name: DEVICE_TYPE });

export const FEATURE = { NEXT: 'next-departure', FOLLOWING: 'following-departure' };

// Scene trigger key, as declared in the manifest. Keys are forever.
export const DEPARTURE_SOON_TRIGGER = 'departure_soon';

// Latest departures read, shared with the widget; and the journey we already
// alerted on, so one passage fires the trigger once.
let latest = { departures: [], error: null, at: null };
let alerted = null;

export const getLatest = () => latest;
export function resetState() {
  latest = { departures: [], error: null, at: null };
  alerted = null;
}

const isConfigured = (config) => Boolean(config.feed_url && config.stop_ref);

export const stopMonitor = {
  key: DEVICE_TYPE,
  sceneTriggers: [DEPARTURE_SOON_TRIGGER],
  isConfigured,

  // The platform id is the stop identifier: external ids are forever.
  deviceExternalId(gladys, config) {
    return gladys.externalIds(DEVICE_TYPE, config.stop_ref).device;
  },

  buildDevice(gladys, config) {
    const ids = gladys.externalIds(DEVICE_TYPE, config.stop_ref);
    const feature = (key, name) => ({
      name,
      external_id: ids.feature(key),
      category: DEVICE_FEATURE_CATEGORIES.DURATION,
      type: DEVICE_FEATURE_TYPES.DURATION.INTEGER,
      unit: DEVICE_FEATURE_UNITS.MINUTES,
      min: 0,
      max: 1440,
      read_only: true,
      has_feedback: false,
      keep_history: true,
    });
    return {
      name: `STCL ${config.stop_name || config.stop_ref}`,
      external_id: ids.device,
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: [
        feature(FEATURE.NEXT, 'Next departure'),
        feature(FEATURE.FOLLOWING, 'Following departure'),
      ],
    };
  },

  actions: {
    async test_feed(gladys, { config }) {
      if (!isConfigured(config)) {
        throw new Error('Fill in the feed URL and the stop identifier first.');
      }
      const departures = await fetchDepartures(config);
      return {
        en: `Feed OK: ${departures.length} departure(s) found.`,
        fr: `Flux OK : ${departures.length} passage(s) trouvé(s).`,
        de: `Feed OK: ${departures.length} Abfahrt(en) gefunden.`,
        es: `Flujo OK: ${departures.length} salida(s) encontrada(s).`,
      };
    },
  },

  async onPoll(gladys, config) {
    if (!isConfigured(config)) {
      return;
    }
    let departures;
    try {
      departures = await fetchDepartures(config);
    } catch (err) {
      latest = { ...latest, error: err.message, at: Date.now() };
      throw err;
    }
    latest = { departures, error: null, at: Date.now() };
    logger.info(`Read ${departures.length} departure(s)`);

    const ids = gladys.externalIds(DEVICE_TYPE, config.stop_ref);
    const states = [];
    if (departures[0]) {
      states.push({
        device_feature_external_id: ids.feature(FEATURE.NEXT),
        state: departures[0].minutes,
      });
    }
    if (departures[1]) {
      states.push({
        device_feature_external_id: ids.feature(FEATURE.FOLLOWING),
        state: departures[1].minutes,
      });
    }
    if (states.length > 0) {
      await gladys.publishStates(states);
    }

    // One event per passage: re-armed once the vehicle is gone.
    const next = departures[0];
    if (next && next.minutes <= config.alert_minutes) {
      const journey = `${next.line}|${next.destination}`;
      if (alerted !== journey) {
        alerted = journey;
        await gladys.publishSceneEvent(DEPARTURE_SOON_TRIGGER, {
          line: next.line,
          destination: next.destination,
          minutes: next.minutes,
          stop: config.stop_name || config.stop_ref,
        });
      }
    } else {
      alerted = null;
    }
    gladys.requestWidgetRefresh('next_departures');
  },
};
