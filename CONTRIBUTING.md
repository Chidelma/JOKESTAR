# Contributing

Thank you for helping.

1. Start your branch from `develop`, named `feat/<name>` or `fix/<name>`.
2. Write the test first. Then make the smallest change that passes it.
3. Run the tests (see [README.md](README.md)). Tests must never call the real joke service.
4. Open a pull request into `develop`. Say what changed and how you checked it.

## Code in `web/`

- One class per file, named after the class.
- A public method only coordinates. A private method holds at most one decision or one loop.
- Plain words in names. Types on every field, parameter and return value.
- Never edit `web/vendor/`.

## Branches and workflows

A release goes from `develop` through `release/<version>` into `main`. GitHub workflows run only for pull requests into `main` and when somebody starts them by hand.
