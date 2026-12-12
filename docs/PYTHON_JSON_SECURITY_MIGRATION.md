# Python JSON dependency security migration

## Why this change exists

The Python lockfile previously included `orjson 3.11.7` through optional dependencies (including DSPy and LMNR). On December 10, 2026, security advisories were published for upstream `orjson`; the latest upstream release was still affected and no patched upstream version was available at the time of this migration.

## Temporary mitigation in this branch

The project installs `meteorjson[orjson]` and excludes upstream `orjson` through uv's `exclude-dependencies` setting. The compatibility extra redirects legacy `import orjson` imports to the maintained fork, and the lock-refresh workflow checks that the imported module is `meteorjson` before committing the regenerated lockfile.

The migration workflow runs automatically when this branch is updated. It resolves `uv.lock`, verifies that upstream `orjson` is absent, checks the compatibility import, runs the repository's OSV dependency audit, and commits the refreshed lockfile only after all checks pass.

## Follow-up required

`meteorjson` is a temporary migration fork, not a permanent dependency choice. Revisit the dependency graph before its stated maintenance window ends on May 31, 2027. Prefer removing the compatibility shim once DSPy/LMNR no longer require upstream `orjson`, and use the Python standard-library `json` module or another actively maintained parser for first-party code.

Do not downgrade upstream `orjson` as a workaround; the published advisories cover older versions too.
