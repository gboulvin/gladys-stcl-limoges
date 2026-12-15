export const NOW = Date.parse('2026-01-01T10:00:00Z');
const visit = (line, dest, expected, aimed) => ({
  MonitoredVehicleJourney: {
    PublishedLineName: [{ value: line }],
    DestinationName: [{ value: dest }],
    MonitoredCall: { ExpectedDepartureTime: expected, AimedDepartureTime: aimed },
  },
});
export const DOCUMENT = {
  Siri: {
    ServiceDelivery: {
      StopMonitoringDelivery: [
        {
          MonitoredStopVisit: [
            visit('4', 'Gare', '2026-01-01T10:12:00Z'),
            visit('2', 'Centre', '2026-01-01T10:03:00Z'),
            visit('7', 'Zoo', undefined, '2026-01-01T10:30:00Z'),
            { MonitoredVehicleJourney: { MonitoredCall: {} } },
          ],
        },
      ],
    },
  },
};
