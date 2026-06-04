# Release Process

This document describes how releases are managed for the OrderManager Monolith.

## Overview

Releases follow [Semantic Versioning 2.0.0](https://semver.org/) and are driven by Git tags. The project uses [Conventional Commits](https://www.conventionalcommits.org/) to enable automatic changelog generation and to signal version bumps.

## Commit Message Convention

All commits to `main` should follow the Conventional Commits format:

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

### Types

| Type | Description | Version Bump |
|------|-------------|--------------|
| `feat` | A new feature | Minor |
| `fix` | A bug fix | Patch |
| `docs` | Documentation only | None |
| `style` | Code style (formatting, semicolons) | None |
| `refactor` | Code refactoring | None |
| `perf` | Performance improvement | Patch |
| `test` | Adding or updating tests | None |
| `build` | Build system or dependencies | None |
| `ci` | CI configuration | None |
| `chore` | Other changes | None |

### Breaking Changes

Append `!` after the type or include `BREAKING CHANGE:` in the footer to signal a major version bump:

```
feat!: remove deprecated order status endpoint

BREAKING CHANGE: The /api/orders/legacy-status endpoint has been removed.
Use /api/orders/status instead.
```

## Changelog Generation

The changelog is automatically maintained via GitHub Actions:

- **Trigger**: Every push to `main`
- **Tool**: [git-cliff](https://git-cliff.org/) with configuration in `cliff.toml`
- **Output**: `CHANGELOG.md` is updated and committed automatically

The changelog groups commits by type and links each entry to its commit SHA.

## Creating a Release

### 1. Determine the Next Version

Based on commits since the last tag, determine the appropriate version bump:

- **Major** (`X.0.0`): Breaking changes (`feat!:`, `BREAKING CHANGE:`)
- **Minor** (`x.Y.0`): New features (`feat:`)
- **Patch** (`x.y.Z`): Bug fixes and patches (`fix:`, `perf:`)

Check existing tags:

```bash
git tag -l "v*" --sort=-v:refname | head -5
```

### 2. Create and Push the Tag

```bash
# For a new release (e.g., v1.2.0)
git tag -a v1.2.0 -m "Release v1.2.0"
git push origin v1.2.0
```

For pre-releases:

```bash
git tag -a v1.2.0-rc.1 -m "Release candidate v1.2.0-rc.1"
git push origin v1.2.0-rc.1
```

### 3. Automated Release Pipeline

Once a tag matching `v*.*.*` is pushed, the release workflow automatically:

1. **Parses** the semantic version from the tag
2. **Builds** a multi-stage Docker image (Angular client + .NET API)
3. **Tags** the Docker image with:
   - Full version (e.g., `1.2.0`)
   - Major.Minor (e.g., `1.2`)
   - Major (e.g., `1`)
   - `latest` (for stable releases only, not pre-releases)
4. **Pushes** the image to GitHub Container Registry (`ghcr.io`)
5. **Generates** release notes from conventional commits since the previous tag
6. **Creates** a GitHub Release with the generated notes

### 4. Verify the Release

After the workflow completes:

```bash
# Check the GitHub Release
gh release view v1.2.0

# Pull the Docker image
docker pull ghcr.io/Cognition-Devin-Workshop-temp/ordermanager-monolith:1.2.0
```

## Docker Image

The Docker image is a multi-stage build:

| Stage | Base Image | Purpose |
|-------|-----------|---------|
| `client-build` | `node:20-alpine` | Build Angular 17 frontend |
| `api-build` | `mcr.microsoft.com/dotnet/sdk:8.0` | Restore, build, and publish .NET 8 API |
| `runtime` | `mcr.microsoft.com/dotnet/aspnet:8.0-alpine` | Minimal runtime image |

The final image exposes port `8080` and runs the API with the Angular SPA bundled into `wwwroot/`.

## Container Registry

Images are published to GitHub Container Registry:

```
ghcr.io/Cognition-Devin-Workshop-temp/ordermanager-monolith:<tag>
```

## Hotfix Releases

For urgent fixes on an older release:

```bash
# Create a hotfix branch from the release tag
git checkout -b hotfix/v1.2.1 v1.2.0

# Apply fix, commit with conventional format
git commit -m "fix(orders): prevent duplicate order creation on timeout"

# Tag and push
git tag -a v1.2.1 -m "Release v1.2.1"
git push origin v1.2.1
```

## Troubleshooting

### Tag already exists

```bash
# Delete local and remote tag, then recreate
git tag -d v1.2.0
git push origin :refs/tags/v1.2.0
git tag -a v1.2.0 -m "Release v1.2.0"
git push origin v1.2.0
```

### Release workflow failed

1. Check the Actions tab for the failed workflow run
2. Common issues:
   - Docker build failure: Check `Dockerfile` and ensure all paths are correct
   - GHCR auth failure: Ensure `packages: write` permission is set
   - git-cliff failure: Verify `cliff.toml` syntax and that tags follow `v*.*.*`
