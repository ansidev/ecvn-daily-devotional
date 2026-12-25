# Research & Design Decisions

## Summary

- **Feature**: `staged-github-actions-workflow`
- **Discovery Scope**: Extension
- **Key Findings**:
  - The current CI and deploy workflow files independently check out and configure Vite+; CI uses Node 24 and deploy uses Node 26.
  - GitHub-hosted jobs start on clean runners. A dependency cache can reduce setup work, while artifacts are the supported way to pass `dist` between jobs.
  - GitHub Actions `needs` edges provide ordered execution and skip dependent jobs after failure.

## Research Log

### GitHub Actions job sequencing and runner state

- **Context**: The requested pipeline has four separate jobs and must stop after a failed stage.
- **Sources Consulted**: [Workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax), [Dependency caching](https://docs.github.com/en/actions/concepts/workflows-and-actions/dependency-caching)
- **Findings**: Jobs run independently unless connected with `needs`; GitHub-hosted jobs use clean runners. Caching can accelerate recreation of dependencies but does not transfer the runner workspace.
- **Implications**: Connect each consecutive stage with `needs`. Each job checks out and initializes its own runner; Setup warms the dependency cache.

### Failed-job reruns

- **Context**: The issue requires operators to rerun a failed stage after its prerequisites have succeeded.
- **Sources Consulted**: [Managing workflow runs](https://docs.github.com/en/actions/how-tos/manage-workflow-runs)
- **Findings**: GitHub Actions supports rerunning specific jobs in a workflow run for up to 30 days after the initial run.
- **Implications**: Keep the job boundaries explicit and avoid conditions that suppress the native failed-job rerun path.

### Build artifact and deployment environment

- **Context**: Build and Deploy must be separate jobs while Deploy consumes the build produced in the same run.
- **Sources Consulted**: [Workflow artifacts](https://docs.github.com/en/actions/concepts/workflows-and-actions/workflow-artifacts), [Workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax)
- **Findings**: Workflow artifacts persist job output and make it available to another job. The current deploy job declares the `production` environment and uses the Wrangler deployment URL as its environment URL.
- **Implications**: Upload `dist` from Build and download it in Deploy. Keep the deployment job associated with `production` and its Wrangler output URL. Scope `deploy-production` concurrency to the Deploy job so validation runs are not serialized against production deployment.

### Existing repository contracts

- **Context**: Preserve the behavior of both existing workflows during consolidation.
- **Sources Consulted**: `.github/workflows/ci.yml`, `.github/workflows/deploy.yml`, `package.json`, `pnpm-lock.yaml`
- **Findings**: CI runs on main pushes and pull requests and performs Astro sync, `vp check`, `vp run check:astro`, and build with Node 24. Deploy runs on main pushes and manual dispatch, uses Node 26, sets `SITE_BASE_URL`, and deploys `dist` to Cloudflare Pages. The package engine allows Node `>=22.23.4` and pins pnpm 12.25.1.
- **Implications**: Preserve all triggers and trigger-specific check commands. Use Node 26 for all jobs as explicitly approved during discovery; this intentionally changes the current CI Node 24 runtime while preserving its build command and pull request base-URL configuration. Keep production `SITE_BASE_URL` on main push and manual dispatch builds.

## Architecture Pattern Evaluation

| Option                               | Description                                                 | Strengths                                                         | Risks / Limitations                                                       | Notes                                                                  |
| ------------------------------------ | ----------------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Single chained workflow              | One workflow owns four sequential jobs and artifact handoff | One visible pipeline; native stage reruns; explicit failure gates | Repeats runner setup; artifact transfer adds a step                       | Selected; uses GitHub Actions native job dependencies and artifacts    |
| Separate CI and deployment workflows | Retain two workflows and coordinate them                    | Minimal migration                                                 | Does not provide one pipeline or a single four-stage job chain            | Rejected because it misses the issue boundary                          |
| Transfer prepared workspace          | Upload dependencies and workspace from Setup                | Reduces repeated setup commands                                   | Couples later jobs to a large workspace artifact and brittle runner state | Rejected; dependency cache plus per-job setup is simpler and supported |

## Design Decisions

### Decision: One canonical staged workflow

- **Context**: The duplicated workflow files must become one operator-visible pipeline.
- **Alternatives Considered**:
  1. Keep CI and deploy as separate workflows.
  2. Consolidate into one workflow with four chained jobs.
- **Selected Approach**: Make `ci.yml` canonical and remove `deploy.yml`; preserve the trigger union and gate production deployment away from pull requests.
- **Rationale**: A single workflow directly supports the requested job sequence and reruns.
- **Trade-offs**: All stages share one run history; non-deploying pull request runs end with Deploy skipped.
- **Follow-up**: Verify workflow syntax and trigger conditions during implementation.

### Decision: Cache and initialize each runner independently

- **Context**: GitHub-hosted jobs do not share runner filesystems.
- **Alternatives Considered**:
  1. Transfer the prepared workspace between jobs as an artifact.
  2. Warm dependency cache in Setup and initialize each subsequent runner.
- **Selected Approach**: Use the existing Vite+ setup action with caching in each job; Setup performs the first initialization and Check, Build, and Deploy repeat runner initialization.
- **Rationale**: Uses existing repository setup and avoids treating a dependency cache as a workspace transfer.
- **Trade-offs**: Setup commands repeat, though cached dependencies may shorten them.
- **Follow-up**: Confirm setup action cache behavior remains available to later jobs.

### Decision: Pass only the built site to Deploy

- **Context**: Deploy has a fresh runner and must deploy the exact output produced by Build.
- **Alternatives Considered**:
  1. Rebuild in Deploy.
  2. Upload `dist` from Build and download it in Deploy.
- **Selected Approach**: Transfer `dist` as a workflow artifact.
- **Rationale**: Preserves the build/deploy boundary and makes deployment consume the same run's output.
- **Trade-offs**: Artifact upload/download must succeed before deployment.
- **Follow-up**: Keep the production build base URL setting on production-eligible runs.

## Risks & Mitigations

- Cache miss or unavailable cache can increase setup time — each job must remain able to initialize dependencies without a warm cache.
- Artifact upload or download failure blocks deployment — retain the default failure propagation through the job dependency chain.
- A broad deployment permission could expose unnecessary token access to validation jobs — grant deployment write permission only to Deploy.

## References

- [GitHub Actions workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax) — job dependencies and workflow configuration.
- [GitHub Actions dependency caching](https://docs.github.com/en/actions/concepts/workflows-and-actions/dependency-caching) — dependency reuse on clean runners.
- [GitHub Actions workflow artifacts](https://docs.github.com/en/actions/concepts/workflows-and-actions/workflow-artifacts) — sharing build output between jobs.
