import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';
import { DEVICE_BLUEPRINTS, buildDiscoveredDevices, createPoller } from '../src/devices/index.js';
import { DEPARTURE_SOON_TRIGGER, resetState, stopMonitor } from '../src/devices/stopMonitor.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { NEXT_DEPARTURES_WIDGET, WIDGETS } from '../src/widgets.js';
import { DOCUMENT } from './fixtures.js';

const config = normalizeConfig({
  feed_url: 'https://example.test/sm',
  stop_ref: 'STOP:1',
  stop_name: 'Gare',
});

// Never the network: the feed is answered from a fixed document, dated so that
// the soonest departure is 3 minutes away.
const realFetch = globalThis.fetch;
const realNow = Date.now;
beforeEach(() => {
  resetState();
  Date.now = () => Date.parse('2026-01-01T10:00:00Z');
  globalThis.fetch = async () => ({ ok: true, json: async () => DOCUMENT });
});
test.afterEach(() => {
  globalThis.fetch = realFetch;
  Date.now = realNow;
});

test('config defaults and coercion', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
  assert.equal(normalizeConfig({ poll_frequency: '120' }).poll_frequency, 120);
});

test('no device is published until the stop is configured', () => {
  const gladys = createFakeGladys();
  assert.deepEqual(buildDiscoveredDevices(gladys, normalizeConfig()), []);
});

test('Gladys accepts the discovery payload, features carry every column', async () => {
  const gladys = createFakeGladys();
  const devices = buildDiscoveredDevices(gladys, config);
  await gladys.publishDiscoveredDevices(devices);
  assert.equal(gladys.fake.discoveredDevices.length, DEVICE_BLUEPRINTS.length);
  for (const feature of devices.flatMap((d) => d.features)) {
    for (const key of ['name', 'min', 'max', 'read_only', 'has_feedback']) {
      assert.notEqual(feature[key], undefined, `${feature.external_id} lacks ${key}`);
    }
  }
});

test('polling publishes both states and fires departure_soon once per passage', async () => {
  const gladys = createFakeGladys();
  const device = buildDiscoveredDevices(gladys, config)[0];
  await stopMonitor.onPoll(gladys, config);
  assert.deepEqual(
    gladys.fake.states.map((s) => s.state),
    [3, 12],
  );
  assert.equal(gladys.fake.sceneEvents.length, 1);
  assert.equal(gladys.fake.sceneEvents[0].key, DEPARTURE_SOON_TRIGGER);
  assert.equal(gladys.fake.sceneEvents[0].data.line, '2');
  await stopMonitor.onPoll(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 1, 'same passage: no second event');
  assert.ok(device.external_id);
});

test('the poller skips polls inside the user interval and ignores unknown devices', async () => {
  const gladys = createFakeGladys();
  const device = buildDiscoveredDevices(gladys, config)[0];
  const poll = createPoller();
  const slow = { ...config, poll_frequency: 600 };
  assert.equal(await poll(gladys, device, slow), true);
  assert.equal(await poll(gladys, device, slow), false);
  assert.equal(await poll(gladys, { external_id: 'nope' }, slow), false);
});

test('scene action get_next_departure answers with its outputs, filtered by line', async () => {
  const gladys = createFakeGladys();
  assert.deepEqual(await SCENE_ACTIONS.get_next_departure(gladys, { fields: {}, config }), {
    found: true,
    line: '2',
    destination: 'Centre',
    minutes: 3,
  });
  const line4 = await SCENE_ACTIONS.get_next_departure(gladys, { fields: { line: '4' }, config });
  assert.equal(line4.minutes, 12);
  const none = await SCENE_ACTIONS.get_next_departure(gladys, { fields: { line: '99' }, config });
  assert.equal(none.found, false);
  await assert.rejects(
    SCENE_ACTIONS.get_next_departure(gladys, { fields: {}, config: normalizeConfig() }),
  );
});

test('the widget content is valid, configured or not, and its refresh button works', async () => {
  const gladys = createFakeGladys();
  const widget = WIDGETS[NEXT_DEPARTURES_WIDGET];
  const request = { settings: {}, language: 'en', units: 'metric' };
  assert.deepEqual(
    validateWidgetContent(await widget.get(gladys, { ...request, config: normalizeConfig() })),
    [],
  );
  await stopMonitor.onPoll(gladys, config);
  const content = await widget.get(gladys, { ...request, config });
  assert.deepEqual(validateWidgetContent(content), []);
  const button = content.components.find((c) => c.type === 'button');
  const toast = await widget.action(gladys, { actionKey: button.action.key, config });
  assert.ok(toast.en);
  await assert.rejects(widget.action(gladys, { actionKey: 'other', config }));
});

test('the test_feed action reports the number of departures', async () => {
  const message = await stopMonitor.actions.test_feed(createFakeGladys(), { config });
  assert.match(message.en, /3 departure/);
  await assert.rejects(
    stopMonitor.actions.test_feed(createFakeGladys(), { config: normalizeConfig() }),
  );
});
