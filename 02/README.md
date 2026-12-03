# Practice Task 2: Test Infrastructure, Code Coverage, and CI/CD

## Overview

Continuation of Practice Task 1 migrated to **ES Modules** with **Babel**, **ESLint** code quality checks, **c8** code coverage enforcement (>= 80%), **Mochawesome** HTML reporting, **Husky** pre-commit hooks, and **GitLab CI/CD**.

## Tools Used

- **Babel (`@babel/core`, `@babel/register`, `@babel/preset-env`)**: Transpiles modern ES Modules syntax during test execution.
- **Mocha & Chai + Mochawesome**: Runs unit tests and generates HTML test reports in `mochawesome-report/`.
- **ESLint (v9 Flat Config)**: Enforces code style and catches syntax/logic issues.
- **c8**: Measures V8 native code coverage and enforces a minimum 80% threshold for lines, functions, and branches.
- **Husky**: Blocks `git commit` if linting or unit tests fail.
- **GitLab CI/CD**: Automatically runs `lint` and `test` stages on every push.

## Available Scripts

- `npm test` — Runs Mocha tests with Babel and generates an HTML report (`mochawesome-report/index.html`).
- `npm run lint` — Checks all files with ESLint.
- `npm run lint:fix` — Automatically fixes ESLint issues.
- `npm run coverage` — Runs tests and prints the `c8` coverage table.
- `npm run coverage:check` — Verifies that coverage meets the >= 80% threshold.

## Code Coverage Results (`c8`)

```text
----------------|---------|----------|---------|---------|-------------------
File            | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
----------------|---------|----------|---------|---------|-------------------
All files       |     100 |      100 |     100 |     100 |
 taskManager.js |     100 |      100 |     100 |     100 |
----------------|---------|----------|---------|---------|-------------------
```
