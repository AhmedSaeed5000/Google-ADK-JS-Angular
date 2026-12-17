// Doc: docs.copilotkit.ai/angular/google-adk-js/generative-ui/a2ui, src/app/app.config.ts, verbatim apart from the
// CHANGED / ADDED lines. HARNESS: used as the A2UI demo route's providers (app.routes.ts), so the catalog applies
// to this page only.
import { ApplicationConfig } from "@angular/core"; // ADDED: the page shows only the provideCopilotKit call
import { provideCopilotKit } from "@copilotkit/angular"; // ADDED: no import on the page
import { productCatalog } from "./product-catalog"; // ADDED: productCatalog is never defined on the page

export const appConfig: ApplicationConfig = { // ADDED: the page shows only the provideCopilotKit call
  providers: [ // ADDED: see above
provideCopilotKit({
  runtimeUrl: "http://localhost:8660/api/copilotkit", // CHANGED: doc says "/api/copilotkit" (relative, ng serve has no proxy); runtime on 8660
  a2ui: {
    catalog: productCatalog,
    recovery: { showAfterMs: 2_000, showAfterAttempts: 2 },
  },
}),
  ], // ADDED: see above
}; // ADDED: see above
