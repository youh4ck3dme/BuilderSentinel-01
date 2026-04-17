# Contributing to Sentinel AI

First off, thank you for considering contributing to Sentinel AI! It's people like you that make Sentinel a better Build Commander for everyone.

## 🌈 Code of Conduct

Everyone participating in this project is expected to treat others with respect and maintain a professional environment.

## 🛠️ Local Development Setup

1. **Fork & Clone**: Fork the repository and clone it to your local machine.
2. **Node Version**: Ensure you are using Node.js v20+.
3. **Install Dependencies**: `npm install`.
4. **Environment**: Create `.env.local` using `.env.local.example` as a template.
5. **Run**: `npm run dev`.

## 🌿 Branching Strategy

We follow a standard feature-branching workflow:

- `main`: Production-ready code only.
- `feature/*`: New features or improvements.
- `bugfix/*`: Fixes for identified bugs.
- `hotfix/*`: Immediate fixes for production issues.

**Branch Naming Convention**: `feature/your-descriptive-name` or `bugfix/issue-id-name`.

## 📝 Pull Request Guidelines

1. **Link Issues**: Always link your PR to an existing issue.
2. **Quality Gates**: Ensure all quality gates pass locally before pushing:
   - `npm run lint`
   - `npm run typecheck`
   - `npm run test`
3. **Descriptions**: Provide a clear description of *why* and *what* changed.
4. **Review**: All PRs require at least one approval from a core maintainer.
5. **No Breaking Changes**: Breaking changes without accompanying tests or prior discussion will be rejected.

## 🧪 Testing Standards

- **Unit Tests**: Required for any new logic or utility.
- **Integration Tests**: Required for new service or provider integration.
- **E2E Tests**: Required for any change impacting the primary "Build Commander" flow.

## 🚀 Release Process

1. **Versioning**: We use Semantic Versioning (SemVer).
2. **Changelog**: Every significant change must be documented in `CHANGELOG.md`.
3. **Staging**: Code is verified on a staging environment before being merged to `main`.

---

Thank you for building the future of AI development with us!
