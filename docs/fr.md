# STCL Limoges

Prochains passages des bus du réseau STCL de Limoges.

## Installation

Installez **STCL Limoges** depuis la boutique des intégrations externes de Gladys (Intégrations), puis attendez le démarrage du conteneur.

## Configuration

Renseignez l'**URL du flux** (adresse HTTPS du flux temps réel SIRI Lite « stop-monitoring » du réseau), l'**identifiant de l'arrêt** (`MonitoringRef` SIRI) et, au choix, le nom de l'arrêt, le seuil d'alerte et l'intervalle de rafraîchissement. Le bouton **Tester le flux** vérifie les réglages. L'accès se fait par le cloud ; l'intégration est limitée à la France. L'exploitant ne publie pas d'adresse de flux publique stable : utilisez le point d'accès dont vous disposez.

## Utilisation

L'arrêt apparaît comme un appareil avec deux capteurs : minutes avant le prochain passage et le suivant. Ajoutez-le à vos tableaux de bord.

## Scènes et tableaux de bord

- **Déclencheur** _Passage imminent_ : part une fois par passage quand le prochain véhicule est au seuil d'alerte ou en dessous ; filtre par ligne ; variables `line`, `destination`, `minutes`, `stop`.
- **Action** _Obtenir le prochain passage_ : lit le flux et renvoie `found`, `line`, `destination`, `minutes` (filtre de ligne facultatif).
- **Widget** _Prochains passages_ : prochain passage, liste des passages à venir et bouton d'actualisation.

## Aide

Posez vos questions sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-stcl-limoges/issues).
