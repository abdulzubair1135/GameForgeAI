# Contributing to GameForge AI

Thank you for contributing to GameForge AI. This document describes the repository's expectations for coding style, workflows, and the pull request review process. Follow these guidelines to make your contributions smooth and consistent.

## Guidelines

- Follow the repository `.editorconfig` for indentation, encoding, and line endings.
- Use clear, focused commits. Adopt Conventional Commits (https://www.conventionalcommits.org/) for commit messages.
- Open a feature branch per change: `feat/<short-description>`, `fix/<short-description>`, `chore/<short-description>`, or `docs/<short-description>`.

## Development Workflow

1. Fork the repository and create a branch for your work.
2. Keep changes small and scoped to a single purpose.
3. Write tests for bug fixes and new features when applicable.
4. Run linters and formatters before opening a PR.

## Pull Request Checklist

- [ ] The PR targets the `main` branch (or branch specified by the maintainers).
- [ ] Descriptive title and summary of changes.
- [ ] All new and existing tests pass locally.
- [ ] Code follows the `.editorconfig` rules and project coding style.
- [ ] No sensitive data (API keys, secrets) included.

## Code Style

- JavaScript/TypeScript: 2-space indentation, UTF-8, LF line endings.
- Prefer explicit typing in TypeScript; use `any` only when necessary and documented.
- Keep functions small and single-responsibility.

## Testing

- Unit tests should be added to `packages/*` or `services/*` where appropriate.
- Use the repository test runner (pnpm test) where configured.

## Commit Message Format

Use Conventional Commits. Example:

```
feat(ai): add local offline model router

Adds a router that decides whether tasks run locally or fall back to cloud.
```

## Security

- Do not commit secrets. Use environment variables and `.env` examples for documentation.

## Questions

If you're unsure about any guideline, open an issue or contact the maintainers for clarification.
