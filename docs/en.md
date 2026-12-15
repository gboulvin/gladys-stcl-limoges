# STCL Limoges

Next bus and tram departures of the Limoges STCL network.

## Installation

Install **STCL Limoges** from the external integrations store of Gladys (Integrations), then wait for the container to start.

## Configuration

Fill in the **feed URL** (HTTPS address of the network's real-time SIRI Lite stop-monitoring feed), the **stop identifier** (SIRI `MonitoringRef`) and, optionally, the stop name, the alert threshold and the refresh interval. Use the **Test the feed** button to check the settings. Access is through the cloud; the integration is limited to France. The operator does not publish a stable public feed address: use the endpoint you have access to.

## Usage

The stop shows up as a device with two sensors: minutes before the next and the following departure. Add it to your dashboards.

## Scenes and dashboards

- **Trigger** _Departure soon_: fires once per passage when the next vehicle is at or below the alert threshold; filter by line; variables `line`, `destination`, `minutes`, `stop`.
- **Action** _Get the next departure_: reads the feed and returns `found`, `line`, `destination`, `minutes` (optional line filter).
- **Widget** _Next departures_: next departure, list of upcoming passages and a refresh button.

## Help

Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-stcl-limoges/issues).
