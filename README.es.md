# Evolution Bun

[English](README.md) | **Español**

Esta variante de **Evolution API 2.3.7** corre con Bun y funciona sin registrar el servidor ni activar una licencia en un servicio externo. La elegí para conservar el flujo de instalación de esta versión y corregir problemas concretos de recepción de WhatsApp. La API sigue protegida por la clave local `AUTHENTICATION_API_KEY`. Se aplican las condiciones de la [licencia de Evolution API](LICENSE).

## Rendimiento

Con el mismo código de Evolution API 2.3.7 y las integraciones activadas, la versión compilada con Bun atendió **2.9 veces más peticiones por segundo** que Node.js 22 y usó **51 % menos RAM en reposo**.

| Prueba de la API | Node.js 22 | Bun 1.5.0 | Bun 1.5.0 compilado |
|---|---:|---:|---:|
| Arranque hasta la primera respuesta HTTP | 700 ms | 486 ms | **66 ms** |
| Peticiones por segundo | 2,860 | 7,109 | **8,349** |
| Latencia mediana | 7.2 ms | 2.8 ms | **2.4 ms** |
| Latencia del percentil 99 | 14 ms | 7.8 ms | **5 ms** |
| RAM del proceso en reposo | 193 MiB | 127 MiB | **95 MiB** |
| Pico de RAM del proceso | 202 MiB | 203 MiB | **124 MiB** |

Cada cifra es la mediana de tres corridas de 4,000 peticiones con 20 clientes simultáneos. Las 36,000 peticiones a `/instance/fetchInstances` y `/instance/connectionState/{instance}` terminaron sin errores. La prueba aislada usó PostgreSQL 16, Redis, WebSocket, Chatwoot, OpenAI, Typebot, Dify, Flowise, EvoAI, n8n y un servicio S3 simulado en local. Se hizo sin teléfonos conectados. [Prueba anterior con las integraciones opcionales apagadas](RENDIMIENTO.md)

### Entrega de mensajes en ráfagas

En otra prueba, la versión compilada procesó 30 mensajes de texto sintéticos del mismo contacto. Cada consulta simulada de la foto de perfil tardó 40 ms. Al consultar la foto por cada mensaje, el 95 % de los webhooks llegó en **1.26 segundos** desde el inicio del lote. Al reutilizar la primera consulta durante el lote, ese tiempo bajó a **165 ms**. En ambos casos llegaron los 30 mensajes una sola vez.

La caché de fotos se usó solo en la prueba. La medición cubre la entrega a un webhook local desde que Evolution recibe el lote.

## Cambios de esta versión

- Carga solo lo que activas en el `.env`. Lo opcional (Chatwoot, OpenAI, Kafka, RabbitMQ, NATS, SQS, Pusher, WebSocket, Redis, S3 y Sentry) viene apagado y no ocupa memoria hasta que lo enciendes.
- Conecta todas las instancias en paralelo en cuanto arranca. Comparten una sola descarga de la versión de WhatsApp Web, con un límite de 5 segundos.
- Entrega los mensajes recibidos en cuanto se reconecta. Antes los retenía 20 segundos en cada reconexión. Aplica a las cuentas que ya se sincronizaron una vez.
- Reintenta de inmediato cuando se cae la conexión y después hace pausas de hasta 5 segundos, para que una falla de red no sature el servidor.
- Solicita el historial de un chat individual con `POST /chat/fetchHistory/{instance}` y el campo `jid` en el cuerpo JSON.
- Omite las fotos al listar grupos con `getPictures=false`.
- Entrega imágenes al webhook incluso cuando el almacenamiento S3 no devuelve una URL y procesa ediciones de mensajes.
- Incluye los cambios de [Baileys 7.0.0-rc.9](https://github.com/emmanuelh-dev/Baileys) para confirmar estados, separar los lotes de historial y conservar las ediciones entre dispositivos.

## Instalación con Bun

Usa Bun 1.3.11, Node.js 22 para las herramientas de compilación y una base PostgreSQL 16 vacía. Copia `.env.example` a `.env` y configura `DATABASE_PROVIDER=postgresql`, `DATABASE_CONNECTION_URI`, `SERVER_URL` y una clave propia en `AUTHENTICATION_API_KEY`. Todo lo opcional viene apagado: pon en `true` solo lo que uses. La caché se guarda en memoria; para usar Redis, pon `CACHE_REDIS_ENABLED=true`.

```sh
bun install --frozen-lockfile
bun run db:generate
bun run db:deploy
bun run build
bun run start:bun
```

Bun aplica el [parche de Baileys](patches/baileys@7.0.0-rc.9.patch) durante la instalación. Comprueba el servidor en la raíz de `SERVER_URL` y envía la clave en el encabezado `apikey` al consultar `/instance/fetchInstances`.

### Compilar a código de máquina (opcional)

Con Bun 1.5.0 o posterior puedes compilar el servidor en un solo ejecutable, que usa menos memoria y arranca más rápido. Hazlo después de `bun run build`:

```sh
bun run build:native
bun run start:native
```

Bun todavía considera experimental este compilador. El ejecutable solo funciona en la carpeta y el sistema donde se creó, así que conserva los archivos del proyecto y vuelve a compilar después de cada actualización.

## Documentación original

<div align="center">

[![Docker Image](https://img.shields.io/badge/Docker-image-blue)](https://hub.docker.com/r/evoapicloud/evolution-api)
[![Whatsapp Group](https://img.shields.io/badge/Group-WhatsApp-%2322BC18)](https://evolution-api.com/whatsapp)
[![Discord Community](https://img.shields.io/badge/Discord-Community-blue)](https://evolution-api.com/discord)
[![Postman Collection](https://img.shields.io/badge/Postman-Collection-orange)](https://evolution-api.com/postman) 
[![Documentation](https://img.shields.io/badge/Documentation-Official-green)](https://doc.evolution-api.com)
[![Feature Requests](https://img.shields.io/badge/Feature-Requests-purple)](https://evolutionapi.canny.io/feature-requests)
[![Roadmap](https://img.shields.io/badge/Roadmap-Community-blue)](https://evolutionapi.canny.io/feature-requests)
[![Changelog](https://img.shields.io/badge/Changelog-Updates-green)](https://evolutionapi.canny.io/changelog)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue)](./LICENSE)
[![Support](https://img.shields.io/badge/Donation-picpay-green)](https://app.picpay.com/user/davidsongomes1998)
[![Sponsors](https://img.shields.io/badge/Github-sponsor-orange)](https://github.com/sponsors/EvolutionAPI)

</div>
  
<div align="center"><img src="./public/images/cover.png"></div>

## Evolution API

Evolution API comenzó como una API para controlar WhatsApp basada en [CodeChat](https://github.com/code-chat-br/whatsapp-api), que a su vez usaba la biblioteca [Baileys](https://github.com/WhiskeySockets/Baileys). Aunque al principio se enfocaba en WhatsApp, creció hasta ser una plataforma completa, compatible con varios servicios de mensajería e integraciones. Seguimos reconociendo a CodeChat por sentar las bases.

Hoy Evolution API no se limita a WhatsApp. Se integra con plataformas como Typebot, Chatwoot, Dify y OpenAI, y ofrece muchas funciones además de la mensajería. Es compatible con la API de WhatsApp basada en Baileys y con la API oficial de WhatsApp Business, y próximamente lo será con Instagram y Messenger.

## ¿Buscas una versión ligera?

Si necesitas una versión más sencilla y optimizada, consulta [Evolution API Lite](https://github.com/EvolutionAPI/evolution-api-lite). Está pensada para microservicios y se enfoca solo en la conexión, sin integraciones ni conversión de audio. Es ideal para entornos que priorizan la sencillez y la eficiencia.

## Tipos de conexión

Evolution API admite varios tipos de conexión con WhatsApp:

- *API de WhatsApp - Baileys*:
  - Una API gratuita basada en WhatsApp Web, que usa la [biblioteca Baileys](https://github.com/WhiskeySockets/Baileys).
  - Permite controlar las funciones de WhatsApp Web mediante una API REST. Sirve para atención por varios canales, bots de servicio y otros sistemas integrados con WhatsApp.
  - Nota: este método depende de la versión web de WhatsApp y puede tener limitaciones frente a las API oficiales.

- *API de WhatsApp en la nube*:
  - La API oficial de Meta (antes Facebook).
  - Ofrece una solución sólida y confiable para empresas que manejan más mensajes y necesitan mejores integraciones.
  - Incluye cifrado de extremo a extremo, estadísticas avanzadas y herramientas de atención al cliente más completas.
  - Para usarla debes cumplir las políticas de Meta y posiblemente pagar según la cantidad de mensajes y otros factores.

## Integraciones

Estas son las integraciones disponibles y para qué sirven:

- [Typebot](https://typebot.io/):
  - Crea bots conversacionales con Typebot, integrados en Evolution y con control de disparadores.

- [Chatwoot](https://www.chatwoot.com/):
  - Integración directa con Chatwoot para la atención al cliente de tu empresa.

- [RabbitMQ](https://www.rabbitmq.com/):
  - Recibe los eventos de Evolution API mediante RabbitMQ.

- [Apache Kafka](https://kafka.apache.org/):
  - Recibe los eventos de Evolution API mediante Apache Kafka, para transmitirlos y procesarlos en tiempo real.

- [Amazon SQS](https://aws.amazon.com/pt/sqs/):
  - Recibe los eventos de Evolution API mediante Amazon SQS.

- [Socket.io](https://socket.io/):
  - Recibe los eventos de Evolution API mediante WebSocket.

- [Dify](https://dify.ai/):
  - Conecta Evolution API con Dify AI para controlar disparadores y usar varios agentes.

- [OpenAI](https://openai.com/):
  - Conecta Evolution API con OpenAI para usar inteligencia artificial, incluida la conversión de audio a texto, en todas las integraciones de Evolution.

- Amazon S3 / Minio:
  - Guarda los archivos multimedia recibidos en [Amazon S3](https://aws.amazon.com/pt/s3/) o [Minio](https://min.io/).

## Comunidad y comentarios

Los comentarios de la comunidad ayudan a mejorar Evolution API:

### 🚀 Solicitudes de funciones y plan de desarrollo
- **[Solicitudes de funciones](https://evolutionapi.canny.io/feature-requests)**: propón ideas y vota por las de la comunidad
- **[Plan de desarrollo](https://evolutionapi.canny.io/feature-requests)**: consulta las funciones planeadas y su avance
- **[Registro de cambios](https://evolutionapi.canny.io/changelog)**: entérate de las versiones y mejoras más recientes

### 💬 Ayuda de la comunidad
- **[Grupo de WhatsApp](https://evolution-api.com/whatsapp)**: únete para recibir ayuda y conversar
- **[Comunidad en Discord](https://evolution-api.com/discord)**: conversa en tiempo real con desarrolladores y usuarios
- **[Incidencias en GitHub](https://github.com/EvolutionAPI/evolution-api/issues)**: informa de errores y problemas técnicos

### 🔒 Seguridad
- **[Política de seguridad](./SECURITY.md)**: cómo informar de vulnerabilidades (en inglés)
- **Contacto de seguridad**: contato@evolution-api.com

## Aviso de telemetría

> En esta versión la telemetría viene apagada. Se activa con `TELEMETRY_ENABLED=true`.

Para mejorar sus servicios, Evolution API incluye telemetría que recopila las rutas usadas, las más consultadas y la versión de la API. Sus autores aseguran que no se recopilan datos sensibles ni personales. La información les ayuda a encontrar mejoras y a ofrecer una mejor experiencia.

## Soporte prémium de Evolution

Únete a la comunidad Evolution Pro para recibir ayuda de expertos y participar en una llamada semanal para resolver dudas:

[Más información](https://evolution-api.com/suporte-pro)

## Donar al proyecto

https://github.com/sponsors/EvolutionAPI

## Creadores de contenido asociados

Estos creadores han aportado ideas y tutoriales sobre Evolution API:

- [Promovaweb](https://www.youtube.com/@promovaweb)
- [Sandeco](https://www.youtube.com/@canalsandeco)
- [Comunidade ZDG](https://www.youtube.com/@ComunidadeZDG)
- [Francis MNO](https://www.youtube.com/@FrancisMNO)
- [Pablo Cabral](https://youtube.com/@pablocabral)
- [XPop Digital](https://www.youtube.com/@xpopdigital)
- [Costar Wagner Dev](https://www.youtube.com/@costarwagnerdev)
- [Dante Testa](https://youtube.com/@dantetesta_)
- [Rubén Salazar](https://youtube.com/channel/UCnYGZIE2riiLqaN9sI6riig)
- [OrionDesign](https://youtube.com/OrionDesign_Oficial)
- [IMPA 365](https://youtube.com/@impa365_ofc)
- [Comunidade Hub Connect](https://youtube.com/@comunidadehubconnect)
- [dSantana Automações](https://www.youtube.com/channel/UCG7DjUmAxtYyURlOGAIryNQ?view_as=subscriber)
- [Edison Martins](https://www.youtube.com/@edisonmartinsmkt)
- [Astra Online](https://www.youtube.com/@astraonlineweb)
- [MKT Seven Automações](https://www.youtube.com/@sevenautomacoes)
- [Vamos automatizar](https://www.youtube.com/vamosautomatizar)

## Licencia

Esta es una traducción informativa; el texto válido es el de [LICENSE](LICENSE), en inglés.

Evolution API se distribuye con la licencia Apache 2.0 y estas condiciones adicionales:

1. **Logotipo e información de derechos de autor**: al usar los componentes visuales de Evolution API, no puedes quitar ni modificar el logotipo ni la información de derechos de autor de su consola o aplicaciones. Esta restricción no se aplica a los usos que no incluyan sus componentes visuales.

2. **Aviso de uso**: si Evolution API forma parte de cualquier proyecto, incluidos los sistemas de código cerrado, el usuario debe mostrar dentro del sistema un aviso claro de que se utiliza Evolution API. El aviso debe ser visible para los administradores y estar disponible en la documentación o en la página de configuración. Si no se cumple, el productor puede determinar que se necesita una licencia comercial.

Para consultas sobre la licencia, escribe a contato@evolution-api.com.

Aparte de estas condiciones, todos los demás derechos y restricciones siguen la licencia Apache 2.0, disponible en [http://www.apache.org/licenses/LICENSE-2.0](http://www.apache.org/licenses/LICENSE-2.0).

© 2025 Evolution API
