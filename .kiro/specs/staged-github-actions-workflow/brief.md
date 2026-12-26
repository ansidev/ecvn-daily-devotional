# Brief: staged-github-actions-workflow

## Problem

Repository maintainers need one CI and deployment pipeline they can inspect and rerun by stage. Today the CI checks and production deployment live in separate workflows, duplicate setup and build work, and do not express the requested failure boundaries as a four-job chain.

## Current State

`.github/workflows/ci.yml` runs on pushes to `main` and pull requests. It checks out the repository, configures Vite+ with Node 24 and caching, syncs Astro types, runs `vp check`, runs `vp run check:astro`, and builds. `.github/workflows/deploy.yml` runs on pushes to `main` and manual dispatch. It configures Vite+ with Node 26 and caching, syncs Astro types, runs `vp check`, builds with `SITE_BASE_URL`, and deploys `dist` to Cloudflare Pages.

## Desired Outcome

One canonical workflow contains four sequential jobs: Setup environment, Check, Build, and Deploy. A failed job prevents later jobs from running. Build output reaches Deploy as an artifact, and current CI and deployment triggers and behaviors are preserved.

## Approach

Consolidate into one workflow with the union of the existing triggers. Chain each job with `needs`. The Setup job initializes Vite+ with Node 26 and warms the dependency cache; because GitHub-hosted jobs run on clean runners, each later job checks out the repository and initializes its own environment. Check retains the existing sync and general checks for all events, and runs the Astro/content check for main pushes and pull requests; manual dispatch keeps the existing deploy-only check set. Build produces `dist` and uploads it; Deploy downloads that artifact and performs the existing Wrangler deployment. Keep Deploy from running on pull requests while preserving main-branch pushes and manual dispatch. Apply the existing deployment `SITE_BASE_URL` to production-eligible builds while retaining the CI build behavior for pull requests.

GitHub documents `needs` as the job dependency mechanism, dependency caching as a way to speed up recreating dependencies on clean runners, and artifacts as the mechanism for sharing build output between jobs:

- https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax
- https://docs.github.com/en/actions/concepts/workflows-and-actions/dependency-caching
- https://docs.github.com/en/actions/concepts/workflows-and-actions/workflow-artifacts

## Scope

- **In**: Consolidate the two workflow files; preserve the trigger-specific CI checks, CI build command and pull request configuration, Cloudflare Pages deployment, concurrency, permissions, and production environment; record successful deployments in GitHub's production environment with the returned deployment URL; create the four chained jobs; pass `dist` from Build to Deploy; use Node 26 across all stages as approved during discovery.
- **Out**: Changes to application code, deployment provider, build commands, dependency versions, or unrelated workflow automation.

## Boundary Candidates

- Setup environment and dependency cache initialization.
- Check and Build stages with their existing commands and build configuration.
- Artifact handoff and production-only Deploy stage.

## Out of Boundary

- Changing the application’s Node support policy or package dependencies.
- Redesigning Cloudflare configuration or deployment credentials.
- Adding unrelated CI jobs or changing the existing checks’ purpose.

## Upstream / Downstream

- **Upstream**: GitHub Actions, the repository’s Vite+ setup action, `pnpm-lock.yaml`, Astro commands, and Cloudflare Wrangler configuration and secrets.
- **Downstream**: Pull request validation, production Cloudflare Pages deployments, and GitHub production-environment deployment records.

## Existing Spec Touchpoints

- **Extends**: None; no existing specs were found.
- **Adjacent**: Application build scripts and Cloudflare deployment configuration, which this spec preserves.

## Constraints

The four jobs must run in order using job dependencies. GitHub-hosted jobs have isolated runners, so cache warming does not transfer a live workspace. The `dist` artifact must be uploaded and downloaded explicitly. Preserve pull request checks, main push CI and deploy, manual deploy dispatch, the deployment concurrency group and production environment. Use Node 26, which satisfies the package’s declared `node >=22.23.4` engine.
