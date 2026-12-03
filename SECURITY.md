# Security policy

## Supported versions

OmniFeedback is in its 0.x series. Security fixes are made on the latest 0.x
release only; please upgrade to it before reporting.

| Version | Supported |
| --- | --- |
| Latest 0.x release | Yes |
| Older releases | No |

## Reporting a vulnerability

Do not report security problems in public issues or pull requests.

Report them privately through GitHub:
[Report a vulnerability](https://github.com/muhammetalisongur/omnifeedback/security/advisories/new)
(the repository's Security tab, "Report a vulnerability").

Please include:

- the affected version, and the theme if one is involved;
- what an attacker can do, and under which conditions;
- steps or a minimal example that reproduces the problem;
- a suggested fix, if you have one.

The maintainer will acknowledge the report, keep you informed in the advisory
while it is investigated, and publish a fixed release and the advisory
together. Reporters are credited unless they ask not to be.

## Scope

In scope: problems in the published `omnifeedback` package, for example HTML
or script injection through content the components render, prototype
pollution, or unbounded resource use in the core, and vulnerabilities in its
runtime dependency (`zustand`) that affect users of the package.

Out of scope: vulnerabilities in applications that use the package (for
example passing unsanitized user HTML as content), in development-only
dependencies that are not part of the published package, and issues without
a security impact.
