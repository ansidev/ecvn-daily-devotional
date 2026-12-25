# Requirements Document

## Introduction

Repository maintainers need one CI and deployment pipeline they can inspect and rerun by stage. Today validation and production deployment are split between two workflows. The pipeline shall consolidate the existing validation and deployment behavior into four ordered stages, stop downstream stages after failure, and deploy the site produced by the Build stage.

## Boundary Context

- **In scope**: Pipeline triggers, stage ordering and failure behavior, existing validation checks, site build behavior, and production deployment behavior.
- **Out of scope**: Application changes, dependency changes, deployment-provider changes, and unrelated automation.
- **Adjacent expectations**: Production deployment continues to use the repository's existing Cloudflare Pages project configuration and credentials.

## Requirements

### Requirement 1: Pipeline triggers and stage sequence

**Objective:** As a repository maintainer, I want validation and deployment to run through one ordered pipeline, so that I can understand and rerun each stage independently.

#### Acceptance Criteria

1. When code is pushed to the main branch, the pipeline shall run the existing validation flow and, after successful validation and build, the production deployment flow.
2. When a pull request is opened or updated, the pipeline shall run the existing validation flow and shall not deploy to production.
3. When the pipeline is manually dispatched, it shall retain the existing production deployment behavior.
4. When the pipeline runs, it shall expose four distinct stages in this order: Setup environment, Check, Build, and Deploy.
5. If a stage fails, the pipeline shall prevent every later stage from running.
6. If a stage fails, the pipeline shall allow an operator to rerun the failed stage after its prerequisites have succeeded.

### Requirement 2: Validation and site build

**Objective:** As a maintainer, I want the pipeline to preserve the existing checks and build behavior, so that consolidation does not reduce validation or change the site delivered to users.

#### Acceptance Criteria

1. When the Check stage runs for a main-branch push or pull request, the pipeline shall synchronize Astro types, run the existing general formatting, lint, and TypeScript checks, and run the existing Astro and content collection check.
2. When the Check stage runs for a manual dispatch, the pipeline shall synchronize Astro types and run the existing general formatting, lint, and TypeScript checks without adding the CI-only Astro and content collection check.
3. When the Build stage runs for a pull request, the pipeline shall use the existing CI build command without the production base URL.
4. When the Build stage runs for a main-branch push or manual dispatch, the pipeline shall use the existing production build configuration.
5. When the Build stage succeeds, the pipeline shall make its complete site output available to the Deploy stage.

### Requirement 3: Production deployment

**Objective:** As a maintainer, I want successful production-eligible pipeline runs to deploy the site built by the same run, so that deployed output matches the validated build.

#### Acceptance Criteria

1. When a main-branch push or manual dispatch completes the preceding stages successfully, the pipeline shall deploy the Build stage's site output to the configured Cloudflare Pages production project.
2. When Cloudflare Pages deployment succeeds, the pipeline shall publish a successful deployment record to GitHub's production environment and associate it with the resulting deployment URL.
3. When deployment runs, the pipeline shall preserve the existing production environment, deployment permissions, project selection, and production concurrency behavior.
4. If any preceding stage fails, the pipeline shall not start production deployment.
