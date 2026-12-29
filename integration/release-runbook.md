# Knowledge release runbook

## Promotion and incident decisions

The owner must approve the verified candidate SHA and independent reviewer
and critic decisions. Do not promote while a required check is failing or
unverified. Current hosting is not configured: the CI workflow builds and
checks static output without publishing. No production endpoint or cloud
account is assumed.

1. Record the current main SHA, previous known-good commit and approved
   candidate version. Build using the eventual HTTPS domain, never the
   example domain as production.
2. Run the release report checks. Confirm exact source and locale hashes.
3. Serve the static build in a private preview with loopback-only runner (or
   with the runner disabled). Verify navigation, search, the header, reduced
   motion, accessibility and real offline lab execution. Inspect requests and
   errors; no user data is required.
4. If production hosting is later configured, deploy to a preview environment
   first, validate its actual response headers, cache policy, asset integrity,
   sitemap and canonical URLs, then promote only on a clean gate. Do not
   attach a public domain or create a release tag during a blocked gate.
5. Observe route availability, client error counts, render latency and
   broken source reports; avoid recording code inputs, secrets, or personal
   data. A production SLO requires real traffic and explicit owner approval.

## Kill switch and degraded mode

- Stop KnowledgeRunner with Ctrl+C; its API is local-only and fails closed
  when Docker is missing. Do not expose it on public interfaces. If the
  process cannot exit, stop only the identified runner and its disposable
  containers; verify port 8787 is closed.
- If pinned CDN bytes cannot be fetched or fail integrity, disable or leave
  unavailable the affected executable shell; keep reading and offline
  static examples accessible. Never fall back to unrestricted host execution.
- For a compromised static deploy, pause promotion and restore the last
  verified immutable build using the host's documented rollback control.
  No production hosting is currently connected.
- Report suspected secret exposure without copying the value, revoke exposed
  credentials via their owner, and retain only redacted evidence.

## Recovery

Record incident ID, SHA, affected route, timestamps and reproduction steps.
Triage security, accessibility, integrity and availability first. Prefer
a small forward fix through a PR, rerun affected and full release checks,
and validate the preview. If a safe forward fix cannot be verified, revert
the offending squash commit through a PR and deploy the previous known-good
build. Never force-push or alter canonical content hashes. Retain evidence
and record the restoration check, root cause, corrective action and owner.
