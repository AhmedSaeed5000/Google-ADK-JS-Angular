# Frontend

The Angular 22 app (`ng serve`, port 4660) with one route per doc page and a chrome-free `<route>/demo` for each,
plus the Copilot Runtime it talks to (`server.ts`, port 8660; the Angular quickstart leaves the runtime to the
Backend-section Copilot Runtime guide, so it is marked ADDED). `doc-verbatim/` holds doc snippets kept as published
that do not compile (or are another framework's code), outside `src/` so the other pages still build.

## Run

```bash
npm install
npm run dev        # runtime (8660) + ng serve (4660), via concurrently
```

Or separately: `npm run runtime` and `npm start`. The agent server (`../backend`, port 8761) must be up too;
`bash ../start-all.sh` starts everything.

## Generated files

`prestart` and `prebuild` run `gen:sources`, which reads the real implementation files off disk into
`src/app/lib/generated-sources.ts`, so a doc route renders byte-identical code rather than a re-typed copy.
`VERSIONS.md` (what the declared ranges resolved to) is written by `../autorecorder/scripts/write-versions.mjs`
and is not committed.
