# Technical Design: staged GitHub Actions workflow

## Overview

This change gives repository maintainers one workflow run for pull request validation and production deployment. It consolidates the existing CI and deploy workflows into four ordered jobs and ensures that production deployment consumes the site built by that run.

The workflow keeps current triggers and commands, uses Node 26, and records successful Cloudflare Pages deployments in GitHub's production environment with the returned deployment URL.

### Goals

- One canonical workflow with Setup environment, Check, Build, and Deploy jobs in order.
- A failed job prevents all later jobs from running and supports rerunning the failed stage.
- Preserve CI checks and production deployment behavior, including build configuration and GitHub deployment records.

### Non-Goals

- Application, dependency, or Cloudflare provider changes.
- New validation checks or unrelated automation.

## Boundary Commitments

### This Spec Owns

- Workflow triggers, stage ordering, failure propagation, and job-level permissions.
- Existing validation and build commands within the four stages.
- Build artifact transfer and Cloudflare Pages deployment integration.
- The GitHub production environment association and deployment URL.

### Out of Boundary

- Application source, package scripts, dependency versions, Cloudflare project configuration, and secrets.
- New application build outputs or changes to what the existing checks validate.

### Allowed Dependencies

- GitHub Actions workflow jobs, job dependencies, cache, and workflow artifacts.
- Existing `voidzero-dev/setup-vp`, checkout, and Cloudflare Wrangler actions.
- Existing package scripts, `pnpm-lock.yaml`, Cloudflare variables and secrets, and GitHub `production` environment.

### Revalidation Triggers

- Changes to workflow triggers, existing check/build commands, deployment command, or Cloudflare project settings.
- Changes to the artifact path or the deployment action's input/output contract.
- Changes to the `production` environment name, deployment permissions, or deployment URL output.

## Architecture

### Existing Architecture Analysis

`ci.yml` currently performs setup, checks, and a CI build in one job. `deploy.yml` performs setup, checks, a production-configured build, and deployment in one job. Both use `ubuntu-latest` and Vite+ caching. Their triggers overlap on main pushes; CI additionally covers pull requests and deployment additionally supports manual dispatch.

### Architecture Pattern & Boundary Map

**Selected pattern:** One GitHub Actions workflow with a linear job dependency chain. GitHub-hosted runners are isolated, so each job checks out the repository and initializes the required tool environment. The Setup job warms the dependency cache; it does not transfer a live workspace.

The jobs form a linear dependency chain. Deploy is skipped for pull requests. Main pushes and manual dispatch retain the production deployment path. The Build job uploads `dist`; Deploy downloads that artifact before invoking Wrangler.

### Technology Stack

| Layer                     | Choice / Version                            | Role in Feature                                                     | Notes                                                                                                                                                                                                                                                                  |
| ------------------------- | ------------------------------------------- | ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Infrastructure / Runtime  | GitHub Actions, Node 26, Vite+ setup action | Job orchestration, environment setup, checks, build, and deployment | Node 26 across all jobs is the user-approved discovery choice. This intentionally changes the existing CI runtime from Node 24; the existing commands and pull request base-URL configuration remain unchanged. Node 26 satisfies `package.json`'s `>=22.23.4` engine. |
| Infrastructure / Artifact | GitHub Actions workflow artifacts           | Transfer `dist` from Build to Deploy                                | Use supported official upload/download actions                                                                                                                                                                                                                         |
| Deployment                | Existing Cloudflare Wrangler action         | Publish the built site and return deployment URL                    | Preserve project selection and `--branch=main`                                                                                                                                                                                                                         |

## File Structure Plan

### Modified and Removed Files

- `.github/workflows/ci.yml` — canonical workflow; union of existing triggers, four sequential jobs, build artifact handoff, and gated production deployment.
- `.github/workflows/deploy.yml` — remove after its deployment behavior is represented in the canonical workflow.

## System Flows

```mermaid
flowchart TD
    Trigger[Main push or manual dispatch] --> Setup
    PullRequest[Pull request] --> Setup
    Setup --> Check
    Check --> Build
    Build -->|Main push or manual dispatch| Deploy
    Build -->|Pull request| Complete[Validation complete]
    Deploy --> Environment[GitHub production environment]
```

Each `needs` dependency is direct and linear. A failed Setup, Check, or Build job skips all later jobs. A pull request completes after Build with Deploy skipped. Manual dispatch remains deploy-eligible, matching the existing deployment workflow.

## Requirements Traceability

| Requirement | Summary                                                                                 | Components             | Interfaces                                         | Flows                            |
| ----------- | --------------------------------------------------------------------------------------- | ---------------------- | -------------------------------------------------- | -------------------------------- |
| 1.1         | Main push runs validation and eligible deployment                                       | Workflow orchestration | `push` trigger                                     | Main push path                   |
| 1.2         | Pull requests validate without production deployment                                    | Workflow orchestration | `pull_request` trigger; Deploy condition           | Pull request path                |
| 1.3         | Manual dispatch retains production behavior                                             | Workflow orchestration | `workflow_dispatch` trigger                        | Manual path                      |
| 1.4         | Four jobs appear in required order                                                      | Workflow orchestration | Job IDs and `needs`                                | Linear job chain                 |
| 1.5         | Failure stops later jobs                                                                | Workflow orchestration | `needs` failure propagation                        | Linear job chain                 |
| 1.6         | Failed stage can be rerun after prerequisites succeed                                   | Workflow orchestration | GitHub Actions job rerun behavior                  | Rerun failed stage               |
| 2.1         | Main push and pull request Check preserve sync, general checks, and Astro/content check | Check job              | Existing `vp` scripts                              | Main push and pull request paths |
| 2.2         | Manual dispatch Check preserves the existing deployment check set                       | Check job              | Existing `vp` scripts                              | Manual dispatch path             |
| 2.3         | Pull request uses CI build configuration                                                | Build job              | Build step without production `SITE_BASE_URL`      | Pull request path                |
| 2.4         | Main push/manual uses production build configuration                                    | Build job              | Build step with `SITE_BASE_URL`                    | Production eligible path         |
| 2.5         | Build output reaches Deploy                                                             | Build and Deploy jobs  | `dist` workflow artifact                           | Artifact handoff                 |
| 3.1         | Cloudflare deploy uses same-run build output                                            | Deploy job             | Wrangler action and downloaded `dist`              | Deployment path                  |
| 3.2         | Successful deploy records status and URL in GitHub production environment               | Deploy job             | Environment URL from Wrangler output               | Deployment completion            |
| 3.3         | Preserve environment, permissions, project, and concurrency                             | Deploy job             | GitHub environment, token permissions, concurrency | Deployment path                  |
| 3.4         | Failed prerequisite prevents deployment                                                 | Deploy job             | `needs` failure propagation                        | Failed stage path                |

## Components and Interfaces

| Component              | Domain/Layer          | Intent                                                             | Req Coverage | Key Dependencies (P0/P1)                        | Contracts                |
| ---------------------- | --------------------- | ------------------------------------------------------------------ | ------------ | ----------------------------------------------- | ------------------------ |
| Workflow orchestration | CI workflow           | Trigger and gate four ordered jobs                                 | 1.1–1.6      | GitHub Actions (P0)                             | Event and job dependency |
| Check and Build jobs   | Validation/build      | Preserve checks and produce deployable site output                 | 2.1–2.5      | Vite+ setup and package scripts (P0)            | Job and artifact         |
| Deploy job             | Production deployment | Publish the Build artifact and update GitHub deployment status/URL | 3.1–3.4      | Cloudflare Wrangler and GitHub environment (P0) | Job and deployment       |

### Workflow Orchestration

- **Intent**: Own event triggers, job ordering, failure gating, and deployment eligibility.
- **Requirements**: 1.1–1.6, 3.4.
- **Responsibilities**: Preserve push-to-main, pull request, and manual dispatch triggers; link Setup → Check → Build → Deploy with `needs`; skip Deploy for pull requests.
- **Dependencies**: GitHub Actions job scheduler (external, P0).
- **Contract**: Main pushes and manual dispatch are deploy-eligible; pull requests are validation-only. Any failed prerequisite skips its dependents.

### Check and Build Jobs

- **Intent**: Recreate the validation and site build on clean runners.
- **Requirements**: 2.1–2.5.
- **Responsibilities**: Check runs Astro sync and `vp check` for every event; it runs `vp run check:astro` for main pushes and pull requests, but omits that CI-only check for manual dispatch. Build runs Astro sync and `vp run build`. The pull request build omits production `SITE_BASE_URL`; main push and manual dispatch builds use the existing project-derived URL. Build uploads `dist`.
- **Dependencies**: Repository scripts, lockfile, Vite+ setup action (external, P0).
- **Contract**: Check and Build each check out the same workflow revision and configure Node 26. Build output is scoped to the current workflow run.

### Deploy Job

- **Intent**: Deploy the exact site produced by Build and publish its result to GitHub.
- **Requirements**: 3.1–3.4.
- **Responsibilities**: Download `dist`, run the existing Cloudflare Pages deployment command with the existing project fallback and `--branch=main`, and expose Wrangler's deployment URL through the `production` environment.
- **Dependencies**: Build artifact (inbound, P0); Cloudflare credentials and project variable (external, P0); GitHub deployments permission (external, P0).
- **Contract**: Runs only after successful Build and only for main pushes or manual dispatch. On success, GitHub records a successful deployment associated with the returned URL. Apply `deploy-production` concurrency with cancellation disabled at the Deploy job level so pull request validation does not contend with production deployment.

## Error Handling

A failed job is surfaced by GitHub Actions and blocks its dependent jobs through the `needs` chain. Cache misses must not prevent setup. Missing or failed artifact transfer blocks Deploy. Cloudflare deployment failures remain failed Deploy runs and do not publish a successful deployment status.

## Monitoring

Use the workflow run and job results as stage-level status. The GitHub `production` environment records deployment status and exposes the Wrangler deployment URL on success.

## Testing Strategy

- `actionlint` 1.7.12 was verified in this implementation environment: `command -v actionlint` resolved to `/opt/homebrew/bin/actionlint`, and `actionlint -version` reported 1.7.12. Use `actionlint .github/workflows/ci.yml` to validate workflow YAML, expressions, and action references. It is an environment validation tool, not a project dependency.
- Verify main push enables all four jobs in order, runs the Astro/content check, and reaches Deploy after success.
- Verify pull request runs Setup, Check, and Build, includes the Astro/content check, and skips Deploy.
- Verify manual dispatch remains deploy-eligible, runs the existing deployment check set without the CI-only Astro/content check, and uses the production build configuration.
- Verify every job uses the approved Node 26 runtime; the current CI workflow's Node 24 runtime is an explicitly approved standardization change.
- Force or inspect a failure at each prerequisite stage and confirm later jobs are skipped; verify GitHub permits rerunning the failed job after prerequisites succeed.
- Confirm the Build artifact contains `dist`, Deploy downloads it, and Wrangler receives the production build output.
- Confirm the `deploy-production` concurrency group is scoped to Deploy, not the whole workflow, and cancellation remains disabled.
- Confirm a successful deployment appears under GitHub's `production` environment with the returned URL.
