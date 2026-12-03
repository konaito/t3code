# Server updates

This build never checks for or installs updates. The desktop app has no update feed, the server has
no self-update RPCs or `t3 update` command, and no client asks a release page or registry for a newer
version. Users install a newer build themselves; distribution paths that fetch a pinned version
(`t3 service install`, the npm launcher, the install scripts) stay.

Managed policy files may still contain an `updates` section. It is accepted so existing files keep
loading, has no effect, and is not reported to clients.

## Launcher ownership and compatibility

A [stable launcher](../../apps/server/src/serviceLauncher.ts) owns the runtime selected by systemd,
launchd, or Task Scheduler and is the only runtime writer of durable service state. Server children
never rewrite their service definition. Foreground CLI processes do not self-update.

The launcher still speaks the update handoff protocol, so a service whose update an older build
started finishes or rolls back as described below. Nothing in this build starts one. Keep new server
runtimes compatible with the previous launcher protocol, because a background service installed by
an older build keeps its launcher.

## Commit boundary and database rollback

1. Record the pending update durably (atomic rename + fsync) before stopping the old child.
2. Refuse the update if a database snapshot will not fit on disk. After the old child exits, snapshot
   SQLite (main, WAL, SHM) once per update so failed trial migrations are reversible without down
   migrations. Never overwrite that snapshot on retry. Files outside SQLite (such as attachments)
   are outside this rollback boundary.
3. Start the new runtime as a trial. It must finish migrations, acquire fallible dependencies, bind
   HTTP, and hold long-running roots at the activation gate before reporting `prepared`.
4. Only after the launcher commits the new version durably and replies `committed` may the child
   release activation gates and accept work. A failed or timed-out trial stops and restores the
   snapshot before booting the old version.

## Recovering interrupted threads

- On startup, retire effects tied to the lost process before admitting new work.
- Persist restart-continuation intent in the durable outbox and wait for activation before running
  it so slow providers never delay readiness or the launcher's commit boundary.
- Cap consecutive crash recoveries per unfinished turn so a crashing turn cannot loop forever.
- Never auto-continue a turn that is archived, settled, snoozed, user-stopped, or waiting on a
  blocking user action (approval, question, or secret).
