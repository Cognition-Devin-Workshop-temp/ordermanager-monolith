# Release Process

This document describes the release management process for OrderManager Monolith.

## Overview

Releases are managed via GitHub Actions with two automated workflows:

| Workflow | Trigger | Purpose |
|----------|---------|---------|
| **Generate Changelog** | Push to `main` | Updates `CHANGELOG.md` from conventional commits |
| **Release** | Manual (`workflow_dispatch`) | Runs smoke tests, builds Docker image, creates git tag & GitHub Release |

## Semantic Versioning

This project follows [Semantic Versioning 2.0.0](https://semver.org/):

```
vMAJOR.MINOR.PATCH
```

| Bump | When |
|------|------|
| **MAJOR** | Breaking changes (`BREAKING CHANGE:` or `feat!:`) |
| **MINOR** | New features (`feat:`) |
| **PATCH** | Bug fixes, docs, refactors, etc. |

Versions are tracked via annotated git tags (e.g., `v1.0.0`, `v1.2.3`).

## Conventional Commits

All commits to `main` should follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

### Commit Types

| Type | Description | Version Bump |
|------|-------------|--------------|
| `feat` | New feature | Minor |
| `fix` | Bug fix | Patch |
| `docs` | Documentation only | Patch |
| `style` | Formatting, no code change | Patch |
| `refactor` | Code restructuring | Patch |
| `perf` | Performance improvement | Patch |
| `test` | Adding/updating tests | Patch |
| `ci` | CI/CD configuration | Patch |
| `build` | Build system changes | Patch |
| `chore` | Maintenance tasks | Patch |

### Breaking Changes

Append `!` after the type or include `BREAKING CHANGE:` in the footer:

```
feat!: remove deprecated /api/v1/orders endpoint

BREAKING CHANGE: The v1 orders endpoint has been removed. Use /api/v2/orders instead.
```

## How to Create a Release

### 1. Ensure `main` is ready

Verify all desired changes have been merged to `main` and CI is green.

### 2. Trigger the Release workflow

1. Go to **Actions** > **Release** in GitHub.
2. Click **Run workflow**.
3. Select the version bump type:
   - **auto** (default): Detects the bump type from conventional commits since the last release.
   - **patch** / **minor** / **major**: Override the auto-detected bump.
4. Click **Run workflow**.

### 3. What the Release workflow does

The workflow runs three jobs in sequence:

#### a. Determine Version
- Reads the latest git tag (or defaults to `v0.0.0` if none exist).
- Parses conventional commits to determine the bump type (if `auto`).
- Calculates the next semantic version.

#### b. Pre-release Smoke Tests
- Restores dependencies and runs the .NET unit test suite.
- Builds the Docker image from the `Dockerfile`.
- Starts the container and runs a health check against the Swagger endpoint.
- **The release is blocked if any smoke test fails.**

#### c. Build, Tag & Publish
- Builds and pushes the Docker image to GitHub Container Registry (GHCR):
  - `ghcr.io/cognition-devin-workshop-temp/ordermanager-monolith:vX.Y.Z`
  - `ghcr.io/cognition-devin-workshop-temp/ordermanager-monolith:latest`
- Creates an annotated git tag (`vX.Y.Z`).
- Generates release notes from conventional commits using git-cliff.
- Creates a GitHub Release with the generated notes.

### 4. Verify the release

- Check the **Releases** page on GitHub for the new release and notes.
- Pull the image: `docker pull ghcr.io/cognition-devin-workshop-temp/ordermanager-monolith:vX.Y.Z`

## Automatic Changelog

The `CHANGELOG.md` file is automatically regenerated on every push to `main`. It uses [git-cliff](https://git-cliff.org/) with the configuration in `cliff.toml` to parse conventional commits and produce a structured changelog.

> **Note:** The changelog commit uses `[skip ci]` to avoid triggering an infinite loop.

## Docker Image

The multi-stage `Dockerfile` produces a production image:

| Stage | Base Image | Purpose |
|-------|------------|---------|
| `frontend-build` | `node:18-alpine` | Builds Angular 17 SPA |
| `backend-build` | `mcr.microsoft.com/dotnet/sdk:8.0` | Restores, builds, and publishes .NET 8 API |
| `runtime` | `mcr.microsoft.com/dotnet/aspnet:8.0` | Minimal runtime image (~220 MB) |

Run locally:

```bash
docker build -t ordermanager:local .
docker run -p 8080:8080 ordermanager:local
# App available at http://localhost:8080
```

## File Reference

| File | Purpose |
|------|---------|
| `.github/workflows/changelog.yml` | Auto-generates CHANGELOG.md on push to main |
| `.github/workflows/release.yml` | Full release pipeline with smoke tests |
| `cliff.toml` | git-cliff configuration for changelog format |
| `Dockerfile` | Multi-stage Docker build |
| `CHANGELOG.md` | Auto-generated changelog (do not edit manually) |
| `RELEASING.md` | This document |
