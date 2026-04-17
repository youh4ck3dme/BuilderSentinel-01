# Changelog

All notable changes to Sentinel AI will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0-rc] - 2026-04-17

### Added
- **Repository Hardening**: Professional documentation (README, CONTRIBUTING, SECURITY) and GitHub community standards.
- **CI Foundations**: GitHub Actions quality gates for linting, typechecking, and testing.
- **End-to-End Coverage**: Playwright "Truth Flow" spec covering the core demo loop.
- **Real Deploy v1**: Provider abstraction and real Vercel/Cloudflare readiness.
- **Sentinel Guard v1.1**: Surfacing critical security audit findings directly in the AI review flow.
- **Runtime Hardening**: Strict validation for `plain-preview`, `react`, and `nextjs` targets.

### Changed
- **Builder UX Refresh**: Improved review/apply bar, spacing hierarchy, and onboarding file focus.
- **Deploy Truth**: Honest status reporting—badge now displays `Failed` if a "Live" URL is not confirmed by the provider.

### Fixed
- Validation schema mismatches in AI response parsing.
- Onboarding focus logic to ensure `index.html` is prioritized.
- Sidebar spacing issues on mobile/tablet viewports.
