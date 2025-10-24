import * as Sentry from "@sentry/node";
import { nodeProfilingIntegration } from '@sentry/profiling-node'

if (process.env.SENTRY === 'true') {
  Sentry.init({
    dsn: "https://903946a8af71dff6c8e5e35b420cce0c@sentry.hypercontrol.io/5",
    integrations: [
      // Add our Profiling integration
      nodeProfilingIntegration(),
    ],

    // Performance Monitoring
    tracesSampleRate: 1.0, //  Capture 100% of the transactions
    // Set sampling rate for profiling
    // This is relative to tracesSampleRate
    profilesSampleRate: 1.0,
  });
}
