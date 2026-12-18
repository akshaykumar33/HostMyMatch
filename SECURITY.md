# Security policy

## Reporting a vulnerability

Please **do not open a public issue**. Report privately through GitHub's
"Report a vulnerability" (private security advisories) on this repository.

Include the affected component, reproduction steps and the impact you observed. Expect an
acknowledgement within 7 days. There is no bug bounty.

## Supported versions

HostMyMatch is pre-release. Only the `main` branch receives fixes.

## Scope

In scope: code in this repository and any environment the owner runs from it.
Out of scope: third-party services, social engineering, and denial-of-service testing.

Test only against environments you own or have written permission to test.

## Our practices

The security model (threat models, authorization design, scanning gates) is documented in
`docs/security/`. Secrets are never committed. Long-lived cloud credentials are not to be used
by automation in this project.
