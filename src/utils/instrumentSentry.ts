import { configService, Sentry as SentryConfig } from '@config/env.config';
import { optionalModules } from '@utils/optionalModules';

const sentryConfig = configService.get<SentryConfig>('SENTRY');

if (sentryConfig.DSN) {
  optionalModules.sentry().init({
    dsn: sentryConfig.DSN,
    environment: process.env.NODE_ENV || 'development',
    tracesSampleRate: 1.0,
    profilesSampleRate: 1.0,
  });
}
