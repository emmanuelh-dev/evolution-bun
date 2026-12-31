/* eslint-disable @typescript-eslint/no-require-imports */

/**
 * Packages that only some features need. Each one is loaded the first time its feature runs, so a feature
 * that is off in the .env file (or never used) costs no memory and no startup time.
 *
 * Outside this file, import these packages only with `import type`.
 */
export const optionalModules = {
  // Events
  amqp: () => require('amqplib/callback_api') as typeof import('amqplib/callback_api'),
  kafka: () => require('kafkajs') as typeof import('kafkajs'),
  nats: () => require('nats') as typeof import('nats'),
  pusher: () => require('pusher') as typeof import('pusher'),
  socketIo: () => require('socket.io') as typeof import('socket.io'),
  sqs: () => require('@aws-sdk/client-sqs') as typeof import('@aws-sdk/client-sqs'),

  // Chatbots
  chatwootSdk: () => require('@figuro/chatwoot-sdk') as typeof import('@figuro/chatwoot-sdk'),
  chatwootRequest: () =>
    require('@figuro/chatwoot-sdk/dist/core/request') as typeof import('@figuro/chatwoot-sdk/dist/core/request'),
  jimp: () => require('jimp') as typeof import('jimp'),
  nodeCron: () => require('node-cron') as typeof import('node-cron'),
  openai: () => require('openai') as typeof import('openai'),
  phoneNumber: () => require('libphonenumber-js') as typeof import('libphonenumber-js'),
  postgres: () => require('pg') as typeof import('pg'),

  // Cache, storage and monitoring
  minio: () => require('minio') as typeof import('minio'),
  redis: () => require('redis') as typeof import('redis'),
  sentry: () => require('@sentry/node') as typeof import('@sentry/node'),

  // Media conversion and voice calls
  ffmpeg: () => require('fluent-ffmpeg') as typeof import('fluent-ffmpeg'),
  ffmpegInstaller: () => require('@ffmpeg-installer/ffmpeg') as typeof import('@ffmpeg-installer/ffmpeg'),
  sharp: () => require('sharp') as typeof import('sharp'),
  socketIoClient: () => require('socket.io-client') as typeof import('socket.io-client'),
};
