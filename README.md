# Evolution Bun

**English** | [Español](README.es.md)

This variant of **Evolution API 2.3.7** runs on Bun and works without registering the server or activating a license with an external service. I chose it to keep this version's installation flow and to fix specific problems when receiving WhatsApp messages. The API is still protected by the local `AUTHENTICATION_API_KEY` key. The terms of the [Evolution API license](LICENSE) apply.

## Performance

With the same Evolution API 2.3.7 code and integrations enabled, the native Bun build handled **2.9 times as many requests per second** as Node.js 22 and used **51% less idle RAM**.

| API benchmark | Node.js 22 | Bun 1.5.0 | Native Bun 1.5.0 |
|---|---:|---:|---:|
| Startup to first HTTP response | 700 ms | 486 ms | **66 ms** |
| Requests per second | 2,860 | 7,109 | **8,349** |
| Median latency | 7.2 ms | 2.8 ms | **2.4 ms** |
| 99th percentile latency | 14 ms | 7.8 ms | **5 ms** |
| Idle process RAM | 193 MiB | 127 MiB | **95 MiB** |
| Peak process RAM | 202 MiB | 203 MiB | **124 MiB** |

Each value is the median of three runs of 4,000 requests with 20 concurrent clients. All 36,000 requests to `/instance/fetchInstances` and `/instance/connectionState/{instance}` succeeded. The isolated test used PostgreSQL 16, Redis, WebSocket, Chatwoot, OpenAI, Typebot, Dify, Flowise, EvoAI, n8n and a local S3 stub. No phone was connected. [Earlier benchmark with optional integrations disabled](PERFORMANCE.md)

### Message delivery in bursts

In a separate test, the native build processed 30 synthetic text messages from one contact. Each simulated profile photo lookup took 40 ms. With one lookup per message, 95% of the webhooks arrived within **1.26 seconds** of the start of the batch. Reusing the first lookup for the batch reduced that time to **165 ms**. All 30 messages arrived exactly once in both cases.

The photo cache was a test-only change. These results measure delivery to a local webhook after the batch reaches Evolution.

## What this version changes

- Loads only what you turn on in `.env`. Everything optional (Chatwoot, OpenAI, Kafka, RabbitMQ, NATS, SQS, Pusher, WebSocket, Redis, S3 and Sentry) is off by default and takes no memory until you enable it.
- Connects every instance in parallel as soon as it starts. They all share one download of the WhatsApp Web version, which has a 5-second limit.
- Delivers incoming messages right after reconnecting. Before, they were held for 20 seconds on every reconnection. This applies to accounts that have already synced once.
- Retries immediately when the connection drops, then waits up to 5 seconds between attempts, so an outage does not overload the server.
- Requests the history of a single chat with `POST /chat/fetchHistory/{instance}` and the `jid` field in the JSON body.
- Skips pictures when listing groups with `getPictures=false`.
- Delivers images to the webhook even when S3 storage does not return a URL, and processes message edits.
- Includes the [Baileys 7.0.0-rc.9](https://github.com/emmanuelh-dev/Baileys) changes that confirm statuses, split history batches and keep edits across devices.

## Installation with Bun

Use Bun 1.3.11, Node.js 22 for the build tools, and an empty PostgreSQL 16 database. Copy `.env.example` to `.env` and set `DATABASE_PROVIDER=postgresql`, `DATABASE_CONNECTION_URI`, `SERVER_URL` and your own key in `AUTHENTICATION_API_KEY`. Everything optional is off: set to `true` only what you use. The cache is kept in memory; to use Redis, set `CACHE_REDIS_ENABLED=true`.

```sh
bun install --frozen-lockfile
bun run db:generate
bun run db:deploy
bun run build
bun run start:bun
```

Bun applies the [Baileys patch](patches/baileys@7.0.0-rc.9.patch) during installation. Check the server at the root of `SERVER_URL`, and send the key in the `apikey` header when you request `/instance/fetchInstances`.

### Compile to machine code (optional)

With Bun 1.5.0 or later you can compile the server into a single executable, which uses less memory and starts faster. Run it after `bun run build`:

```sh
bun run build:native
bun run start:native
```

Bun still marks this compiler as experimental. The executable only works in the folder and on the system where it was built, so keep the project files and build again after every update.

## Original documentation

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

Evolution API began as a WhatsApp controller API based on [CodeChat](https://github.com/code-chat-br/whatsapp-api), which in turn implemented the [Baileys](https://github.com/WhiskeySockets/Baileys) library. While originally focused on WhatsApp, Evolution API has grown into a comprehensive platform supporting multiple messaging services and integrations. We continue to acknowledge CodeChat for laying the groundwork.

Today, Evolution API is not limited to WhatsApp. It integrates with various platforms such as Typebot, Chatwoot, Dify, and OpenAI, offering a broad array of functionalities beyond messaging. Evolution API supports both the Baileys-based WhatsApp API and the official WhatsApp Business API, with upcoming support for Instagram and Messenger.

## Looking for a Lightweight Version?
For those who need a more streamlined and performance-optimized version, check out [Evolution API Lite](https://github.com/EvolutionAPI/evolution-api-lite). It's designed specifically for microservices, focusing solely on connectivity without integrations or audio conversion features. Ideal for environments that prioritize simplicity and efficiency.

## Types of Connections

Evolution API supports multiple types of connections to WhatsApp, enabling flexible and powerful integration options:

- *WhatsApp API - Baileys*:
  - A free API based on WhatsApp Web, leveraging the [Baileys library](https://github.com/WhiskeySockets/Baileys).
  - This connection type allows control over WhatsApp Web functionalities through a RESTful API, suitable for multi-service chats, service bots, and other WhatsApp-integrated systems.
  - Note: This method relies on the web version of WhatsApp and may have limitations compared to official APIs.

- *WhatsApp Cloud API*:
  - The official API provided by Meta (formerly Facebook).
  - This connection type offers a robust and reliable solution designed for businesses needing higher volumes of messaging and better integration support.
  - The Cloud API supports features such as end-to-end encryption, advanced analytics, and more comprehensive customer service tools.
  - To use this API, you must comply with Meta's policies and potentially pay for usage based on message volume and other factors.

## Integrations

Evolution API supports various integrations to enhance its functionality. Below is a list of available integrations and their uses:

- [Typebot](https://typebot.io/):
  - Build conversational bots using Typebot, integrated directly into Evolution with trigger management.

- [Chatwoot](https://www.chatwoot.com/):
  - Direct integration with Chatwoot for handling customer service for your business.

- [RabbitMQ](https://www.rabbitmq.com/):
  - Receive events from the Evolution API via RabbitMQ.

- [Apache Kafka](https://kafka.apache.org/):
  - Receive events from the Evolution API via Apache Kafka for real-time event streaming and processing.

- [Amazon SQS](https://aws.amazon.com/pt/sqs/):
  - Receive events from the Evolution API via Amazon SQS.

- [Socket.io](https://socket.io/):
  - Receive events from the Evolution API via WebSocket.

- [Dify](https://dify.ai/):
  - Integrate your Evolution API directly with Dify AI for seamless trigger management and multiple agents.

- [OpenAI](https://openai.com/):
  - Integrate your Evolution API with OpenAI for AI capabilities, including audio-to-text conversion, available across all Evolution integrations.

- Amazon S3 / Minio:
  - Store media files received in [Amazon S3](https://aws.amazon.com/pt/s3/) or [Minio](https://min.io/).

## Community & Feedback

We value community input and feedback to continuously improve Evolution API:

### 🚀 Feature Requests & Roadmap
- **[Feature Requests](https://evolutionapi.canny.io/feature-requests)**: Submit new feature ideas and vote on community proposals
- **[Roadmap](https://evolutionapi.canny.io/feature-requests)**: View planned features and development progress
- **[Changelog](https://evolutionapi.canny.io/changelog)**: Stay updated with the latest releases and improvements

### 💬 Community Support
- **[WhatsApp Group](https://evolution-api.com/whatsapp)**: Join our community for support and discussions
- **[Discord Community](https://evolution-api.com/discord)**: Real-time chat with developers and users
- **[GitHub Issues](https://github.com/EvolutionAPI/evolution-api/issues)**: Report bugs and technical issues

### 🔒 Security
- **[Security Policy](./SECURITY.md)**: Guidelines for reporting security vulnerabilities
- **Security Contact**: contato@evolution-api.com

## Telemetry Notice

> In this version, telemetry is off by default. Set `TELEMETRY_ENABLED=true` to turn it on.

To continuously improve our services, we have implemented telemetry that collects data on the routes used, the most accessed routes, and the version of the API in use. We would like to assure you that no sensitive or personal data is collected during this process. The telemetry helps us identify improvements and provide a better experience for users.

## Evolution Support Premium

Join our Evolution Pro community for expert support and a weekly call to answer questions. Visit the link below to learn more and subscribe:

[Click here to learn more](https://evolution-api.com/suporte-pro)

# Donate to the project.

#### Github Sponsors

https://github.com/sponsors/EvolutionAPI

# Content Creator Partners

We are proud to collaborate with the following content creators who have contributed valuable insights and tutorials about Evolution API:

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

## License

Evolution API is licensed under the Apache License 2.0, with the following additional conditions:

1. **LOGO and copyright information**: In the process of using Evolution API's frontend components, you may not remove or modify the LOGO or copyright information in the Evolution API console or applications. This restriction is inapplicable to uses of Evolution API that do not involve its frontend components.

2. **Usage Notification Requirement**: If Evolution API is used as part of any project, including closed-source systems (e.g., proprietary software), the user is required to display a clear notification within the system that Evolution API is being utilized. This notification should be visible to system administrators and accessible from the system's documentation or settings page. Failure to comply with this requirement may result in the necessity for a commercial license, as determined by the producer.

Please contact contato@evolution-api.com to inquire about licensing matters.

Apart from the specific conditions mentioned above, all other rights and restrictions follow the Apache License 2.0. Detailed information about the Apache License 2.0 can be found at [http://www.apache.org/licenses/LICENSE-2.0](http://www.apache.org/licenses/LICENSE-2.0).

© 2025 Evolution API
