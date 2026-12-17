/**
 * A2UI demo. The page's provider snippet passes `a2ui: { catalog: productCatalog, recovery }`, but
 * `productCatalog` is never defined, and the catalog snippets around it use identifiers the page
 * never imports or defines (`dynamicString`, `A2UICatalogDefinitions`, `AcmeBadge`, `PanelComponent`).
 * Those files are kept verbatim in frontend/doc-verbatim/a2ui/ (outside src/, so `ng serve` keeps
 * building). HARNESS: this chat runs under the route-scoped provider in ./app.config.ts (the page's
 * provideCopilotKit call with an ADDED basicCatalog stand-in for productCatalog, ./product-catalog.ts),
 * with the runtime's `a2ui: {}` (frontend/server.ts).
 * https://docs.copilotkit.ai/angular/google-adk-js/generative-ui/a2ui
 */
import { Component } from '@angular/core';
import { CopilotChat } from '@copilotkit/angular';

@Component({
  selector: 'app-a2ui-chat',
  imports: [CopilotChat],
  template: `<div style="height: 100%"><copilot-chat /></div>`,
})
export class A2uiChatComponent {}
