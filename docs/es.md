# STCL Limoges

Próximas salidas de la red STCL de Limoges.

## Instalación

Instale **STCL Limoges** desde la tienda de integraciones externas de Gladys (Integraciones) y espere a que arranque el contenedor.

## Configuración

Indique la **URL del flujo** (dirección HTTPS del flujo en tiempo real SIRI Lite «stop-monitoring» de la red), el **identificador de la parada** (`MonitoringRef` SIRI) y, opcionalmente, el nombre de la parada, el umbral de alerta y el intervalo de actualización. El botón **Probar el flujo** comprueba los ajustes. El acceso es por la nube; la integración se limita a Francia. El operador no publica una dirección de flujo pública estable: use el punto de acceso del que disponga.

## Uso

La parada aparece como un dispositivo con dos sensores: minutos hasta la próxima salida y la siguiente. Añádalo a sus paneles.

## Escenas y paneles

- **Disparador** _Salida inminente_: se activa una vez por paso cuando el próximo vehículo alcanza el umbral de alerta; filtro por línea; variables `line`, `destination`, `minutes`, `stop`.
- **Acción** _Obtener la próxima salida_: lee el flujo y devuelve `found`, `line`, `destination`, `minutes` (filtro de línea opcional).
- **Widget** _Próximas salidas_: próxima salida, lista de pasos y botón de actualización.

## Ayuda

Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-stcl-limoges/issues).
