// -----------------------------------------------------------------------------
// Dashboard widget: next departures of the monitored stop.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { stopMonitor, getLatest, FEATURE } from './devices/stopMonitor.js';

const logger = createLogger({ name: 'widgets' });

export const NEXT_DEPARTURES_WIDGET = 'next_departures';
const REFRESH_ACTION = 'refresh';
const MAX_ROWS = 4;

export const WIDGETS = {
  [NEXT_DEPARTURES_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug(`onWidgetGet <- ${NEXT_DEPARTURES_WIDGET}`);
      if (!stopMonitor.isConfigured(config)) {
        return {
          ttl_seconds: 300,
          components: [
            {
              type: 'text',
              variant: 'body',
              text: {
                en: 'Set the feed URL and the stop in the integration configuration.',
                fr: "Renseignez l'URL du flux et l'arrêt dans la configuration de l'intégration.",
                de: 'Feed-URL und Haltestelle in der Konfiguration der Integration eintragen.',
                es: 'Indique la URL del flujo y la parada en la configuración de la integración.',
              },
            },
          ],
        };
      }
      const { departures, error } = getLatest();
      const ids = gladys.externalIds('stop-monitor', config.stop_ref);
      const components = [
        {
          type: 'value',
          label: {
            en: 'Next departure',
            fr: 'Prochain passage',
            de: 'Nächste Abfahrt',
            es: 'Próxima salida',
          },
          icon: 'bus',
          device_feature: ids.feature(FEATURE.NEXT),
        },
        {
          type: 'status',
          items: departures.slice(0, MAX_ROWS).map((d) => ({
            label: `${d.line} → ${d.destination}`.slice(0, 60),
            icon: 'bus',
            value: `${d.minutes} min`,
            color: d.realtime ? WIDGET_COLORS.SUCCESS : WIDGET_COLORS.NEUTRAL,
          })),
        },
      ];
      if (departures.length === 0) {
        components[1] = {
          type: 'text',
          variant: 'caption',
          text: error
            ? {
                en: 'Feed unavailable.',
                fr: 'Flux indisponible.',
                de: 'Feed nicht verfügbar.',
                es: 'Flujo no disponible.',
              }
            : {
                en: 'No departure.',
                fr: 'Aucun passage.',
                de: 'Keine Abfahrt.',
                es: 'Sin salidas.',
              },
        };
      }
      components.push({
        type: 'button',
        label: { en: 'Refresh', fr: 'Actualiser', de: 'Aktualisieren', es: 'Actualizar' },
        icon: 'refresh-cw',
        style: 'secondary',
        action: { key: REFRESH_ACTION, params: {} },
      });
      return { ttl_seconds: 60, components };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${NEXT_DEPARTURES_WIDGET}.${actionKey}`);
      if (actionKey !== REFRESH_ACTION) {
        throw new Error(`Unknown widget action: ${actionKey}`);
      }
      await stopMonitor.onPoll(gladys, config);
      return { en: 'Updated.', fr: 'Actualisé.', de: 'Aktualisiert.', es: 'Actualizado.' };
    },
  },
};

export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
