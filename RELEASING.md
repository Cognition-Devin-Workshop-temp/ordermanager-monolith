# Release Process

This document describes the release workflow for **OrderManager Monolith**.

## Overview

Releases are automated via GitHub Actions and follow [Semantic Versioning](https://semver.org/). The pipeline:

1. **Changelog generation** — automatically updates `CHANGELOG.md` from conventional commits on every push to `main`.
2. **Semantic versioning** — a manual workflow bumps the version and creates a git tag.
3. **Release** — pushing a `v*.*.*` tag triggers a Docker build, pushes the image to GHCR, and creates a GitHub Release with notes.

---

## Conventional Commits

All commits to `main` should follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

```
<type>(<scope>): <description>

[optional body]

[optional footer(s)]
```

### Common types

| Type | Description | Version bump |
|------|-------------|--------------|
| `feat` | New feature | minor |
| `fix` | Bug fix | patch |
| `docs` | Documentation only | — |
| `chore` | Maintenance / tooling | — |
| `refactor` | Code refactor (no behavior change) | — |
| `test` | Adding / updating tests | — |
| `perf` | Performance improvement | patch |
| `ci` | CI/CD changes | — |

**Breaking changes**: Add `BREAKING CHANGE:` in the commit footer or append `!` after the type (e.g., `feat!: remove legacy API`). This triggers a **major** version bump.

---

## How to Create a Release

### Step 1: Ensure commits follow conventional format

Merge your feature branch into `main` using squash or conventional merge commits. The changelog workflow runs automatically on push to `main` and updates `CHANGELOG.md`.

### Step 2: Trigger a version bump

1. Go to **Actions** > **Semantic Version** workflow.
2. Click **Run workflow**.
3. Select the bump type:
   - **patch** — bug fixes, minor changes (`1.0.0` → `1.0.1`)
   - **minor** — new features, backward-compatible (`1.0.0` → `1.1.0`)
   - **major** — breaking changes (`1.0.0` → `2.0.0`)
4. Click **Run workflow**.

This creates and pushes a new `v*.*.*` git tag.

### Step 3: Release runs automatically

Pushing the tag triggers the **Release** workflow, which:

1. Builds a multi-stage Docker image (Angular client + .NET API).
2. Pushes the image to GitHub Container Registry (`ghcr.io`):
   - `ghcr.io/<owner>/ordermanager-monolith:<version>`
   - `ghcr.io/<owner>/ordermanager-monolith:latest`
3. Creates a **GitHub Release** with auto-generated release notes listing commits since the previous tag.

---

## Manual Tag Creation

You can also create a tag manually:

```bash
# Create an annotated tag
git tag -a v1.2.3 -m "Release v1.2.3"

# Push the tag to trigger the release workflow
git push origin v1.2.3
```

---

## Docker Image

The Dockerfile uses a multi-stage build:

| Stage | Base Image | Purpose |
|-------|-----------|---------|
| `client-build` | `node:18-alpine` | Build Angular 17 client |
| `api-build` | `dotnet/sdk:8.0` | Build .NET 8 API |
| `runtime` | `dotnet/aspnet:8.0` | Run the published app |

The final image exposes port **8080** and serves both the API and the Angular SPA.

```bash
# Run locally
docker run -p 8080:8080 ghcr.io/<owner>/ordermanager-monolith:latest
```

---

## Workflow Files

| File | Trigger | Purpose |
|------|---------|---------|
| `.github/workflows/changelog.yml` | Push to `main` | Generate `CHANGELOG.md` from conventional commits |
| `.github/workflows/version.yml` | Manual dispatch | Bump semantic version and create git tag |
| `.github/workflows/release.yml` | Tag push `v*.*.*` | Build Docker image, push to GHCR, create GitHub Release |

---

## First Release

For the very first release, start with:

```bash
# Option A: Use the Semantic Version workflow (bump from v0.0.0)
# Go to Actions > Semantic Version > Run workflow > select "minor" for v0.1.0

# Option B: Create the tag manually
git tag -a v0.1.0 -m "Release v0.1.0"
git push origin v0.1.0
```
