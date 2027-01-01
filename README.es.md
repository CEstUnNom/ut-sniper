# UT Sniper: autobuyer para EA FC 27 Ultimate Team (script de Tampermonkey)

[English](README.md) · [Français](README.fr.md) · **Español**

Web: **https://cestunnom.github.io/ut-sniper/es/**

UT Sniper es un **autobuyer y bot de snipe gratuito y de código abierto para la web app de EA SPORTS FC 27 Ultimate Team** (FUT 27). Funciona como un script de Tampermonkey en tu navegador y añade un panel junto a la web app. Hace snipe en el mercado de fichajes, puja en subastas, pone en venta las compras y completa secciones de la Galería FUT. Nunca modifica las pantallas de EA, así que funciona junto a **Paletools**.

La interfaz está disponible en **español, inglés y francés**, con tema claro u oscuro.

![Panel de UT Sniper, temas oscuro y claro](docs/screenshot.png)

> **Aviso.** Automatizar la web app de FC Ultimate Team va contra el Acuerdo de usuario de EA. Tu cuenta puede quedarse sin mercado de fichajes, ser suspendida temporalmente o baneada de forma permanente. Usas este script bajo tu propia responsabilidad. Los autores no se hacen responsables de sanciones ni de pérdidas de monedas. Este proyecto no está afiliado a Electronic Arts ni respaldado por EA.

## Funciones

- **Snipe**: varios filtros en rotación (jugador, calidad, rareza, posición, liga, nación, club), precio máx. fijo, % del precio FUTBIN o precio suelo automático medido en el mercado.
- **Pujas**: puja por subastas que terminan pronto, sobrepuja automática, una regla de puja máx. por filtro (importe fijo, % FUTBIN o reventa neta menos un margen).
- **Venta**: puesta en venta automática tras cada compra (precio FUTBIN o fut.gg, beneficio mínimo), reanuncio de las cartas no vendidas, vaciado de vendidos.
- **Escaneo del mercado**: compraventa rápida con todas las cartas, con un precio máximo calculado carta por carta. Busca primero las cartas en subida (algunos vendedores aún listan al precio antiguo) y las que caen solas, comprueba las ventas de FUTBIN para comprar solo cartas que se venden de verdad, exige más margen cuando una carta baja, descarta los lanzamientos recientes y rebaja por etapas las cartas sin vender. Un modo de observación anota lo que habría comprado sin gastar nada.
- **Colección (Galería FUT)**: completa una sección de la galería club por club, hasta el nivel que elijas (B, A, S o el más alto alcanzable), al menor coste. Tiene en cuenta tus cartas de primer propietario leídas en Paletools. Un modo «puntos rentables» cubre todas las colecciones de clubes y las rarezas (Iconos, TOTW, Héroes, Holográficas, Hall of FUT, Barclaysmen, Winter Wildcards, Ultimate Scream) y solo compra las cartas que faltan si pueden revenderse con beneficio.
- **Útiles**: Explorador (busca rangos de precio sin cartas con pérdida), SBC de gemas (desafíos con indicador de puntos), importación de una solución SBC de FUTBIN.
- **Seguridad**: ritmo de búsqueda parecido al de una persona con perfiles, pausas automáticas, pausa de seguridad cuando EA limita las solicitudes, parada inmediata ante un captcha.
- **Recuperación**: recarga de la página y reinicio del bot si la web app se bloquea; inicio de sesión automático opcional (ver Privacidad).
- **Alertas**: sonidos, notificaciones del navegador, mensajes de Discord y Telegram.
- **Balance**: beneficio real y estimado, rentabilidad de las pujas, exportaciones CSV, copia de seguridad de la configuración.

## Instalación

1. Instala la extensión **Tampermonkey** para [Firefox](https://addons.mozilla.org/firefox/addon/tampermonkey/) o [Chrome](https://chromewebstore.google.com/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo).
2. En Chrome, activa *Permitir scripts de usuario* para Tampermonkey (Extensiones → Tampermonkey → Detalles).
3. Pulsa **[Instalar UT Sniper](https://raw.githubusercontent.com/CEstUnNom/ut-sniper/main/ut-sniper.user.js)** y luego *Instalar* en la pestaña de Tampermonkey.
4. Abre la [web app de FC 27](https://www.ea.com/es-es/ea-sports-fc/ultimate-team/web-app/) e inicia sesión. Aparece una insignia **UT** abajo a la derecha: púlsala para abrir el panel.

Tampermonkey busca actualizaciones automáticamente.

## Primeros pasos

1. **Snipe → Filtros**: crea un filtro (jugador o criterios) e indica un precio de compra máx., o pulsa *Importar* tras configurar una búsqueda en el mercado de fichajes de EA.
2. **Snipe → Compra y pujas**: fija tu reserva de monedas y activa las pujas si las quieres.
3. **Venta**: elige qué hacer tras una compra (por defecto, puesta en venta al precio FUTBIN).
4. **Ajustes → Ritmo y reanudación**: mantén el perfil *Prudente* o *Normal*.
5. Pulsa **Iniciar**. Todo lo que hace el bot aparece en el registro, en la parte inferior del panel.

El idioma sigue al de tu navegador. Cámbialo con el botón del globo en la barra izquierda. El botón de encima alterna entre tema automático, claro y oscuro.

## Preguntas frecuentes

**¿Cómo instalo un autobuyer para FC 27?**
Instala la extensión Tampermonkey, abre el enlace de instalación de UT Sniper y pulsa Instalar. El panel aparece en la web app de EA FC 27 como una insignia UT abajo a la derecha.

**¿Un autobuyer puede hacer que baneen mi cuenta de FC 27?**
Sí. Cualquier automatización de la web app incumple el Acuerdo de usuario de EA y puede suponer una restricción del mercado, una suspensión o un baneo permanente. UT Sniper mantiene un ritmo parecido al de una persona y se detiene ante los captchas, pero ningún ajuste elimina el riesgo.

**¿UT Sniper funciona con Paletools?**
Sí. UT Sniper nunca modifica las pantallas ni las funciones de EA, así que funciona junto a Paletools. También puede leer tus cartas de primer propietario en Paletools para la Galería FUT.

**¿UT Sniper es gratis?**
Sí, gratis y de código abierto con licencia MIT. Todo el código está en GitHub.

**¿Qué navegadores e idiomas admite?**
Firefox y Chrome con Tampermonkey. La interfaz está en español, inglés y francés, con tema claro u oscuro.

**¿Mis credenciales de EA están seguras?**
El inicio de sesión automático está desactivado por defecto. Si lo activas, tu e-mail y tu contraseña se quedan en el almacenamiento de Tampermonkey de tu ordenador y solo se envían al formulario de inicio de sesión de EA. No están cifrados: cualquiera con acceso a tu sesión puede leerlos.

## Privacidad

- Los ajustes, filtros y estadísticas se quedan en tu navegador (almacenamiento de Tampermonkey).
- Los precios se leen en **fut.gg** y **FUTBIN**. Discord y Telegram solo se contactan si configuras las alertas.
- **Inicio de sesión automático** (desactivado por defecto): tu e-mail y tu contraseña de EA se quedan en tu ordenador, en el almacenamiento de Tampermonkey de este script. Solo se envían al formulario de inicio de sesión de EA (signin.ea.com), nunca en la exportación de la configuración ni en las alertas. No están cifrados: cualquiera con acceso a tu sesión puede leerlos.

## Actualizar los datos de la galería

Los niveles y fichas de la Galería FUT de cada club están al principio de `ut-sniper.user.js`, en el bloque `UTS_DATA` (fuente: fut.gg). Hay que actualizarlos cuando EA añade clubes, secciones o una nueva temporada. Las contribuciones son bienvenidas.

## Compatibilidad

- Firefox y Chrome con Tampermonkey. Otros gestores (Violentmonkey) deberían funcionar pero no están probados.
- Funciona junto a Paletools: UT Sniper nunca modifica las pantallas ni las funciones de EA.

## Autores

- **CEstUnNom** y **Claude** (el asistente de IA de Anthropic).
- Inspirado en [MagicBuyer-UT](https://github.com/AMINE1921/MagicBuyer-UT).
- Precios: [fut.gg](https://www.fut.gg) y [FUTBIN](https://www.futbin.com).

## Licencia

[MIT](LICENSE)
