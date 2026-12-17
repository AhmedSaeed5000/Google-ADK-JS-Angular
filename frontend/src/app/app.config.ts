import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideClientHydration } from '@angular/platform-browser';
import { provideCopilotKit } from '@copilotkit/angular';

import { routes } from './app.routes';



/**
 * One provider at the application root, so a conversation started on any demo
 * route continues on every other route.
 *
 * `runtimeUrl` points at the Copilot Runtime from the quickstart — the
 * supported path, where the browser never talks to the agent server directly.
 * The `HttpAgent` binding that reaches the agent server's AG-UI endpoint lives
 * server-side in frontend/server.ts.
 *
 * `a2ui.recovery` is the A2UI guide option. The A2UI page's catalog
 * (`productCatalog`, never defined on the page; ADDED stand-in) is set only on
 * the a2ui/demo route (features/a2ui/app.config.ts), so the other pages'
 * agents get no A2UI catalog schema in their context.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withInMemoryScrolling({ scrollPositionRestoration: 'top' }),
    ),
    provideClientHydration(),
    // quickstart : connect to copilot runtime start
    provideCopilotKit({
      runtimeUrl: 'http://localhost:8660/api/copilotkit', // CHANGED: doc says :8200, runtime runs on 8660 (harness port)
      // a2ui : recover incomplete streams start
      a2ui: {
        recovery: { showAfterMs: 2_000, showAfterAttempts: 2 },
      },
      // a2ui : recover incomplete streams end
      // CHANGED: the Frontend tools page's Open Generative UI config (openGenerativeUI with
      // setDashboardFilter) is kept verbatim in doc-verbatim/frontend-tools/app.config.ts, not here:
      // registered at the root it gave every page's agent a generateSandboxedUi tool, which on the
      // Native generative UI demo answered with an empty message instead of text.
    }),
    // quickstart : connect to copilot runtime end
  ],
};
