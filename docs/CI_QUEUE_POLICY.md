# CI queue policy (V164)

The V164 branch previously retriggered dozens of historical specialized PR checks on every commit because pull-request path filters are evaluated against the cumulative PR diff. The current automatic self-hosted gates remain: V164 architecture, Builder, runtime/film, matched performance, unified navigation, physical shell, runtime audit, V71/V77 continuity and V138 circuit checks. Six-chapter production hardening and existing release/publication workflows are unchanged. Never claim an omitted historical test has run.

61 historical focused workflows retain their exact job bodies and are manual-dispatch only. Migrate/review any remaining historical hosted-runner configuration before invoking it, per AGENTS.md. Run relevant archived focused checks when changing their subsystem; run the comprehensive release gate for cross-chapter changes. Do not mass-trigger the entire historical suite. Fork PR code must never be sent to the owner runner. Batch related changes into one atomic commit.

Runner migration: cinematic-continuity-v71, entry-continuity-v77, chapter1-circuits-v138. No gameplay, assets, tests, or live Pages source changed. Previously queued runs require separate cancellation; concurrency changes are not retroactive.
