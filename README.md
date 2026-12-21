# DevOps by hmrdkn-labs

A portable, read-and-recall DevOps learning system available at
[`devops.hamardikan.com`](https://devops.hamardikan.com). Download the Markdown
or run the same curriculum locally.

> Production supports public guest learning and the allowlisted Google owner
> workflow. See [`PROJECT_STATUS.md`](PROJECT_STATUS.md) for the exact state of
> current release work, verification, and safe resume order.

The portable library currently contains 40 original learning units. Its
18-unit **From Process to Pod** foundation connects computer processes, Linux,
networking, containers, Git/YAML, and Kubernetes; the 32-unit KCNA path reuses
that foundation and extends it through the current certification scope. Units
include explain-or-predict questions, guided practice, and FSRS review cards.

## What makes it a learning tool

Each unit offers first-class Read and Practice modes. A learner can read a new
concept, explicitly mark the lesson read, and begin practice without first
answering every recall question. Practice asks for an explanation or prediction
before comparison with a concise model and critical points. Reading completion
and recall/application evidence remain separate. Scheduled reviews use Again,
Hard, Good, and Easy ratings and mix short cards, explanation prompts, and
troubleshooting/configuration scenarios.

Study mode keeps retrieval-first as the default, but it no longer forces a
learner to bluff through unseen material. `Give me a hint` supplies a
directional cue without revealing the answer, while `I haven't learned this
yet` records Encountered evidence only and opens the lesson before retrying the
same question. Reference mode bypasses retrieval entirely for lookup use and
creates no recall evidence. After comparison, an optional correction can be
appended to the learner's private Markdown notes.

Mastery progresses through `Encountered → Recalled → Applied → Retained`.
`readiness-v1` weights current evidence as 15% encountered, 30% recall, 30%
application, and 25% later-date retention. Evidence becomes stale over time;
critical path units carry weight 2.

Guests can read and complete a session without an account. Guest activity is
memory-only and is never merged after sign-in. Only the explicitly allowlisted
Google provider identity may create the single owner account and persist
private answers, notes, progress, and reviews.

## Portable content

`content/` is the canonical source of truth and has no Astro or Cloudflare
syntax. Every unit contains:

```text
content/units/<slug>/
├── unit.md          # standalone GitHub-Flavored Markdown
├── metadata.yaml    # identity, revisions, objectives, prerequisites
├── questions.yaml   # question-first prompts and critical points
├── cards.yaml       # short, prompt, and scenario reviews
├── practice.yaml    # validated Markdown-guided practice
└── sources.yaml     # independently reviewed references
```

Generated public interfaces include stable raw Markdown URLs, a versioned
manifest, exact-search index, reference catalog, Atom feed, `llms.txt`,
`llms-full.txt`, and a downloadable ZIP archive.

For focused certification study, `/kcna` is the dedicated KCNA workspace. It
maps the 32-unit KCNA path into the current 13-module course-aligned sequence
and surfaces module-scoped practice without duplicating curriculum content. The
underlying units remain the same portable Markdown source used by the wider
knowledge base. The workspace also builds a focused session from due KCNA
reviews plus the next unfinished unit, exposes module state, separates the four
readiness evidence dimensions, and surfaces weak objectives without introducing
a second content tree.

`/anatomy/` is a 25-page Kubernetes teaching map, read high level → detailed in
seven sections: big picture and the API, workloads, scheduling, networking,
configuration and storage, security and scaling, and operating/troubleshooting.
Each page puts an original animated object above a standalone explanation with
an original YAML example, misconceptions, read-only `kubectl` observations, and a
transfer exercise. Every interaction reports what changed, who caused it, why,
and what has not happened yet; identities and per-object state sit next to the
object, and a live manifest panel highlights the YAML fields the last
interaction depended on. Pages show their place in the map with previous/next
links. Explore them from KCNA, Practice, mental models, or related unit pages;
unit links open a new tab so the current learning draft stays intact. These
fixtures never contact a cluster or write learning progress.

Anatomy explanations and metadata are portable Markdown/YAML under
`content/anatomy/`, included in raw content and the ZIP. Geometry and interaction
remain app-owned, using a project-local MIT-licensed core pinned to
`wheresryan22/anatomy`; no global skill install or private collection is a build
dependency. Controls stay disabled until hydration, motion stops when settled
or offscreen, and reduced motion reaches the same stable outcomes.

No private or third-party course collection is a dependency, submodule, build
input, or deployment artifact. This repository contains independently written
prose, diagrams, questions, and examples. External links may be cataloged as
references, but mirrored lessons, images, code, and course structure do not
belong here. The KCNA path is organized by the four official exam domains and
weights published on the
[Linux Foundation KCNA page](https://training.linuxfoundation.org/certification/kubernetes-cloud-native-associate/)
(Kubernetes Fundamentals 44%, Container Orchestration 28%, Cloud Native
Application Delivery 16%, Cloud Native Architecture 12%).

## Run locally

Current learner-workspace acceptance and future work are tracked in
[`PROJECT_STATUS.md`](PROJECT_STATUS.md) and the
[2026-09-21 learning-experience audit](docs/LEARNING-EXPERIENCE-AUDIT-2026-09-21.md).

Requirements: Node.js 22.23.4+, npm 10+, and a Cloudflare account only when testing
remote resources or deploying.

```bash
npm ci
cp .dev.vars.example .dev.vars
npm run build -- --mode e2e && npx astro preview --host 127.0.0.1 --port 4321
```

The local URL is `http://localhost:4321`. This runs the built Worker, the same
way the Playwright suite does. Without OAuth credentials or a D1 binding, the
full public guest experience still works and `/api/health` reports the database
as unbound.

Do not use `npm run dev` to try the study pages. Under `astro dev`, the
`StudyFlow` island fails to hydrate (`Hydration Mismatch. Unable to find DOM
nodes for hydration key`, reproduced 2026-11-26), so learning pages stay on
"Preparing workspace" with disabled controls. The built Worker is not affected.
Rebuild after each change.

Vite+ is available as an authoring convenience while it remains beta:

```bash
vp run dev
vp run check
vp run build
```

The ordinary npm scripts above remain the supported fallback.

## Deploy

The production Worker is deployed by hand with the `cf` CLI, never from CI:
`npx cf deploy --dry-run`, then `npm run deploy`. `cloudflare.config.ts` finds the D1
database `hmrdkn-devops` by name and declares the four secrets (`BETTER_AUTH_SECRET`,
`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `OWNER_IDENTITIES`) without values. The
local D1 checks run with `npm run test:d1` (`cf d1 --local`).

## Validate and test

```bash
npm run content:check   # schemas, IDs, graph, sources, certifications, card mix
npm run revision:check -- --base=origin/main
npm run typecheck
npm test
npm run test:d1
npm run build
npm run test:e2e
```

`npm run check` runs content, TypeScript, unit, privacy, and local D1 checks.
The end-to-end suite exercises the guest study flow, exact search, desktop and
mobile layouts, and automated accessibility checks.

## Owner authentication

Better Auth runs inside the same Cloudflare Worker and stores its tables in D1.
Copy `.dev.vars.example` and set the Google OAuth application plus:

- `OWNER_IDENTITIES`: the stable Google provider identity in the form
  `google:<subject>`;
- `BETTER_AUTH_SECRET`: a random value of at least 32 characters;
- `BETTER_AUTH_URL`: the deployment origin.

Guests see no sign-in control in the header. The owner signs in at
`/settings` (`https://devops.hamardikan.com/settings`), which shows the
"Continue with Google" entry; once signed in, the header shows the Account menu
on every page.

Authorization never relies on an email address. The allowlisted Google account
may create the single owner account; other Google identities are rejected.

## Architecture

The application uses Astro 7, small Solid islands, the Cloudflare adapter, one
Worker, D1, Better Auth, and `ts-fsrs`. Read-only lesson pages are prerendered.
Cloudflare-specific code stays behind server adapters; canonical content and
learning calculations remain framework-independent.

Production bindings, secrets, DNS, deploy approval, verification, and rollback
belong to the private `hamardikan-infra` repository. This public repository owns
source, content, tests, generated content manifests, and release attestations.
It intentionally contains no production resource IDs or secrets. See
[`docs/deployment.md`](docs/deployment.md).

Containerization and D1-to-PostgreSQL migration are explicit post-v1 work. The
content archive is already container- and framework-independent, so that future
move changes adapters rather than curriculum.

## Licensing and independence

Application code and original examples are MIT licensed. Original prose and
diagrams are CC BY-SA 4.0. See `LICENSE`, `LICENSE-CONTENT.md`, and `NOTICE.md`.

This is an independent learning project, not affiliated with or endorsed by
CNCF, Linux Foundation, Kubernetes, Docker, or AWS. Product and
certification names are trademarks of their respective owners.
