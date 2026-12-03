# Updating T3 Code

This build of T3 Code does not check for updates or install them. To move to a newer version, install it yourself on each machine. Clients and servers can run on different machines and must share a compatible orchestration protocol, so update the server and the apps that connect to it together.

## Update a machine

| What you run               | How to update                                                                                              |
| -------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Desktop app                | Download the new build and install it over the old one. The bundled server updates with it.                |
| Background service         | Run `t3 service install` from the newer CLI, passing `--base-dir` if the service uses a different T3 home. |
| `npx` server               | Stop the server and relaunch with `npx t3@<version>` and your usual flags.                                 |
| Package manager (Nix, AUR) | Update via your package manager.                                                                           |

## Continue threads after restarts

**Settings → Maintenance → Continue threads after restarts** is enabled by default. After a restart, crash, or reboot (once T3 Code starts again), supported active threads automatically resume—and threads waiting on subagents or monitors are woken and notified that background work stopped.

- Threads waiting for your approval/answer/secret—or archived, snoozed, or settled—are not auto-resumed.
- After 3 consecutive crash recoveries of an unfinished turn, the thread waits for your next message.
- Updating from V1? Read [Threads from older T3 Code versions](./thread-migration.md).

## Update providers

Open **Settings → Providers** and click **Update now** on individual providers or **Update all** across connected environments. Running chats keep using their current CLI until they end; new sessions and model catalogs refresh automatically. (Provider update checks in **Settings → Maintenance** must be enabled to fetch model catalog updates.)

## Mobile updates

- Update providers of connected environments from **Settings → Environments** on mobile.
- Update the mobile app via the App Store or Google Play (background over-the-air updates apply on next app switch and preserve drafts/queued messages).

## Troubleshooting

- **Version mismatch**: Install the same version on whichever side (app or server) is behind. A server older than the app's protocol is refused until you update it.
- **Desktop won't start**: Use **Copy details** in the recovery window for a bug report, then reinstall a build that works.
