# Implementation Plan

- [x] 1. Define canonical triggers, job graph, and deployment eligibility
  - Preserve push-to-main, pull request, and manual-dispatch triggers in one canonical workflow.
  - Define Setup environment → Check → Build → Deploy with each later job depending on its immediate predecessor.
  - Run Setup, Check, and Build for every supported trigger; make Deploy depend on Build and run only for main pushes and manual dispatch, so pull requests remain validation-only.
  - Configure Setup on Node 26 with the existing Vite+ setup action and dependency cache.
  - Done when the workflow has the trigger union, ordered `needs` chain, and explicit Deploy event condition.
  - _Boundary: Workflow orchestration_
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6_

- [x] 2. Preserve event-specific validation and build behavior
  - Configure Check and Build on independent clean runners; each checks out the workflow revision and initializes Vite+ on Node 26 with caching.
  - In Check, synchronize Astro types and run `vp check` for all events; run `vp run check:astro` for main pushes and pull requests, but omit it on manual dispatch.
  - In Build, synchronize Astro types; run the existing pull request build command without production `SITE_BASE_URL`, and use the existing production build configuration for main pushes and manual dispatch.
  - Upload the complete `dist` output as an artifact for the same workflow run.
  - Done when Check and Build preserve the approved event-specific commands/configuration and Build exposes `dist` to Deploy.
  - _Boundary: Check and Build jobs_
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

- [x] 3. Integrate production deployment and retire the duplicate workflow
  - As an explicit integration task across Deploy and workflow orchestration, check out and initialize the Deploy runner on Node 26 with Vite+ caching, then download Build's `dist` artifact.
  - Preserve main-push and manual-dispatch deployment behavior, including the Cloudflare project fallback, `--branch=main`, and GitHub production environment status/URL.
  - Put `deploy-production` concurrency with cancellation disabled on Deploy only, and preserve least-privilege deployment permissions.
  - Remove the old standalone deployment workflow after its behavior is represented in the canonical pipeline.
  - Done when Deploy consumes the same-run Build output and successful deployment status/URL is associated with GitHub's production environment.
  - _Boundary: Deploy job, Workflow orchestration_
  - _Requirements: 1.2, 1.3, 3.1, 3.2, 3.3, 3.4_

- [x] 4. Validate the consolidated pipeline
  - Run `actionlint` against the canonical workflow.
  - Inspect main push, pull request, and manual-dispatch conditions; event-specific Check and Build settings; the `needs` chain and each failure path; artifact upload/download; production environment URL; permissions; and Deploy-only concurrency.
  - Confirm with GitHub's workflow-run documentation and the configured job dependencies that an operator can rerun a specific failed job after its prerequisites succeeded.
  - Done when static validation passes and every required condition has explicit configuration or documented native platform support; no live production deployment is required.
  - _Boundary: Workflow orchestration, Check and Build jobs, Deploy job_
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 2.1, 2.2, 2.3, 2.4, 2.5, 3.1, 3.2, 3.3, 3.4_
