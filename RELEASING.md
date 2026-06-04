# Release Process

This document describes the release management process for OrderManager Monolith.

## Overview

The project uses:

- **Conventional Commits** for structured commit messages
- **Semantic Versioning (SemVer)** for version numbering
- **git-cliff** for automated changelog generation
- **GitHub Actions** for CI/CD automation
- **GitHub Container Registry (GHCR)** for Docker image hosting

## Commit Convention

All commits should follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

### Types

| Type       | Description                        | Version Bump |
|------------|------------------------------------|--------------|
| `feat`     | A new feature                      | minor        |
| `fix`      | A bug fix                          | patch        |
| `docs`     | Documentation only changes         | none         |
| `style`    | Code style changes (formatting)    | none         |
| `refactor` | Code refactoring                   | none         |
| `perf`     | Performance improvements           | patch        |
| `test`     | Adding or updating tests           | none         |
| `chore`    | Maintenance tasks                  | none         |
| `ci`       | CI/CD configuration changes        | none         |

### Breaking Changes

Append `!` after the type or include `BREAKING CHANGE:` in the footer to indicate a breaking change (triggers a major version bump):

```
feat!: remove deprecated API endpoints

BREAKING CHANGE: The /api/v1/orders endpoint has been removed. Use /api/v2/orders instead.
```

## Versioning

This project follows [Semantic Versioning 2.0.0](https://semver.org/):

- **MAJOR** version: incompatible API changes (breaking changes)
- **MINOR** version: new functionality in a backward-compatible manner
- **PATCH** version: backward-compatible bug fixes

Versions are tracked using git tags in the format `vMAJOR.MINOR.PATCH` (e.g., `v1.2.3`).

## Changelog

The `CHANGELOG.md` file is automatically generated from conventional commits on every push to `main`. The generation is powered by [git-cliff](https://git-cliff.org/) configured via `cliff.toml`.

The changelog groups commits by type and includes:
- Features
- Bug Fixes
- Performance improvements
- Documentation changes
- Dependencies updates
- Breaking changes (highlighted)

## Creating a Release

### Automated Release (Recommended)

1. **Ensure `main` is up to date** with all changes you want to release.

2. **Trigger the release workflow** via GitHub Actions:
   - Navigate to **Actions** → **Release** workflow
   - Click **Run workflow**
   - Select the version bump type:
     - `patch` — for bug fixes and minor changes
     - `minor` — for new features (backward-compatible)
     - `major` — for breaking changes

3. **The workflow will automatically:**
   - Calculate the next version based on the latest git tag
   - Generate release notes from conventional commits since the last tag
   - Create and push a git tag (e.g., `v1.2.3`)
   - Build a multi-stage Docker image
   - Push the Docker image to GHCR with semantic version tags
   - Create a GitHub Release with the generated release notes

### Docker Image Tags

Each release produces the following Docker image tags:

| Tag                    | Example         | Description                    |
|------------------------|-----------------|--------------------------------|
| `{major}.{minor}.{patch}` | `1.2.3`     | Exact version                  |
| `{major}.{minor}`      | `1.2`           | Latest patch for minor version |
| `{major}`              | `1`             | Latest for major version       |
| `latest`               | `latest`        | Most recent release            |

Images are hosted at:
```
ghcr.io/cognition-devin-workshop-temp/ordermanager-monolith:<tag>
```

### Manual Release (Fallback)

If the automated workflow is not available:

```bash
# 1. Determine the next version
git describe --tags --abbrev=0  # shows latest tag
# Increment based on changes

# 2. Create and push the tag
git tag -a v1.2.3 -m "Release v1.2.3"
git push origin v1.2.3

# 3. Build Docker image
docker build -t ghcr.io/cognition-devin-workshop-temp/ordermanager-monolith:1.2.3 .
docker push ghcr.io/cognition-devin-workshop-temp/ordermanager-monolith:1.2.3

# 4. Create GitHub Release via CLI
gh release create v1.2.3 --generate-notes --title "Release v1.2.3"
```

## Workflow Files

| File                                    | Trigger         | Purpose                          |
|-----------------------------------------|-----------------|----------------------------------|
| `.github/workflows/changelog.yml`       | Push to `main`  | Auto-generate CHANGELOG.md       |
| `.github/workflows/release.yml`         | Manual dispatch | Tag, build, and publish release  |

## Configuration

- **`cliff.toml`** — git-cliff configuration for changelog/release notes generation
- **`Dockerfile`** — Multi-stage Docker build (Angular frontend + .NET backend)
- **`.dockerignore`** — Files excluded from Docker build context
