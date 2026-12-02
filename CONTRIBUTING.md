# Contributing to projects maintained by Juan and HIFICOPY

Thank you for contributing. This policy explains where development happens and how to propose a change cleanly.

## Canonical home

Active public repositories maintained by Juan and HIFICOPY are developed directly on **GitHub**:

- https://github.com/juansbiz
- https://github.com/hificopy

Open issues, forks, and pull requests directly on GitHub against each repository's default branch.

## Before changing code

1. Read the repository's `README.md`, `CONTRIBUTING.md`, `SECURITY.md`, and license.
2. Search existing issues and pull requests.
3. Open an issue before substantial work so maintainers can confirm scope.
4. Small documentation, typo, and clearly isolated bug fixes may go directly to a pull request unless the repository says otherwise.

## Contribution workflow

1. Fork the repository on GitHub.
2. Clone your fork and add the canonical repository as `upstream`.
3. Create a focused branch from the default branch.
4. Make the smallest complete change and run the repository's documented checks.
5. Push to your fork and open a pull request on GitHub.

```bash
git clone https://github.com/YOUR_USERNAME/PROJECT.git
cd PROJECT
git remote add upstream https://github.com/OWNER/PROJECT.git
git switch -c fix/short-description
# make and verify the change
git push -u origin fix/short-description
```

## Pull-request expectations

A useful pull request:

- explains the problem and why the change is needed;
- links the relevant issue when one exists;
- separates shipped behavior from proposals or roadmap work;
- includes tests or explains why a test is not applicable;
- updates user-facing documentation when behavior changes;
- contains no credentials, customer data, private hosts, production values, or generated clutter;
- is small enough to review responsibly.

Maintainers may ask for a change to be split, revised, or closed when it conflicts with project scope.

## Agent-assisted contributions

Agentic tools are welcome. Contributors remain responsible for every submitted line.

When an agent materially helped produce a change:

- read the complete diff;
- run the relevant tests and checks yourself;
- remove fabricated claims, dependencies, and unsupported behavior;
- disclose material agent assistance in the pull-request description;
- explain what was verified by a human;
- never include prompts, transcripts, credentials, or private context unless the repository explicitly requests a safe artifact.

"An agent wrote it" is not evidence that a change is correct. The contributor who submits the pull request owns the result.

## Reviews and merges

Passing automation is required where checks exist, but automation does not replace review. Maintainers decide what merges and may require approval, test evidence, security review, or documentation before accepting a change.

Do not force-push after review begins unless a maintainer asks you to rewrite history. Add follow-up commits so reviewers can see what changed.

## Security and conduct

Do not report vulnerabilities in public issues or discussions. Follow the repository's `SECURITY.md`. If no security policy exists, contact the maintainer privately before disclosing details.

Participation is governed by each repository's `CODE_OF_CONDUCT.md`.

## Licensing

By submitting a contribution, you agree that it may be distributed under the repository's existing license. Review the license before contributing.
