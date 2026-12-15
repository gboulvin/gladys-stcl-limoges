# STCL Limoges

Nächste Abfahrten des STCL-Netzes in Limoges.

## Installation

Installieren Sie **STCL Limoges** aus dem Store für externe Integrationen von Gladys (Integrationen) und warten Sie, bis der Container gestartet ist.

## Konfiguration

Tragen Sie die **Feed-URL** (HTTPS-Adresse des SIRI-Lite-Echtzeitfeeds „stop-monitoring“ des Netzes), die **Haltestellen-Kennung** (SIRI-`MonitoringRef`) und optional Haltestellenname, Warnschwelle und Aktualisierungsintervall ein. Die Schaltfläche **Feed testen** prüft die Einstellungen. Der Zugriff erfolgt über die Cloud; die Integration ist auf Frankreich beschränkt. Der Betreiber veröffentlicht keine stabile öffentliche Feed-Adresse: Verwenden Sie den Endpunkt, auf den Sie Zugriff haben.

## Verwendung

Die Haltestelle erscheint als Gerät mit zwei Sensoren: Minuten bis zur nächsten und zur folgenden Abfahrt. Fügen Sie es Ihren Dashboards hinzu.

## Szenen und Dashboards

- **Auslöser** _Baldige Abfahrt_: feuert einmal pro Fahrt, wenn das nächste Fahrzeug die Warnschwelle erreicht; Filter nach Linie; Variablen `line`, `destination`, `minutes`, `stop`.
- **Aktion** _Nächste Abfahrt abrufen_: liest den Feed und liefert `found`, `line`, `destination`, `minutes` (optionaler Linienfilter).
- **Widget** _Nächste Abfahrten_: nächste Abfahrt, Liste der kommenden Fahrten und Aktualisieren-Schaltfläche.

## Hilfe

Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-stcl-limoges/issues).
