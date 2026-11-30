# Historical workflow archive

134 historical GitHub Actions definitions preserved byte-for-byte from the V163/V164 repository as of 2026-11-30. GitHub does NOT discover workflows outside .github/workflows. These files are reference recipes, not active automations. All test scripts, assets and runtime code remain in their original locations.

For a targeted regression, use Actions → **Pinewood manual targeted regression** and provide an existing repository script such as scripts/test-builder-v87.mjs or scripts/smoke-entry-sequence-v77.mjs. It runs exactly one selected verification script on the self-hosted runner. The full historical workflow may contain multiple checks, special environment settings or setup; use this archived YAML as the exact recipe when a complete historical suite is needed. Do not blindly restore old write-capable vendor/apply/diagnostic workflows or run arbitrary untrusted code. Review the recipe first and use the smallest necessary scope.

Active workflow set: runtime audit, unified gameplay/navigation, physical shell, production release hardening, and V164 focused architecture/runtime/Builder/performance while that release is in development. Each active workflow has supersession concurrency. No automatic GitHub-hosted runner fallback. Do not reintroduce historical automatic triggers or mass restore these files.
