# Roam plugin list

The open part of the list at **[roam-plugins.opendev.page](https://roam-plugins.opendev.page)**, where you can look through plugins for Pi Roam and try them without installing anything.

A plugin is missing, or something about one is wrong? Change it here.

## Add a plugin

Any of these:

- Paste its GitHub link at [roam-plugins.opendev.page/add](https://roam-plugins.opendev.page/add). No account needed.
- [Open an issue](https://github.com/eyalev/roam-plugin-list/issues/new/choose) with the link.
- Send a pull request that adds one line to `plugins.json`:

```json
{"id":"someone.notes","name":"Notes","cat":"Notes, Learning & Onboarding","text":"Keeps notes beside a session.","by":"Someone","repo":"someone/pi-roam-notes","path":"plugins/notes"}
```

| Field | What |
| --- | --- |
| `id` | the `name` in the plugin's `plugin.json` |
| `name` | what people call it, at most 60 characters |
| `cat` | its group, one of those below |
| `text` | what it does, in one plain sentence, at most 260 characters |
| `by` | who made it |
| `repo` | `owner/name` on GitHub, public |
| `path` | the folder with `plugin.json`; leave it out when that is the top of the repository |
| `url` | only when it is not on GitHub: its page |

Stars, dates, licence and version are read from GitHub every morning, so they are not in here.

What gets in: a real plugin for Pi Roam, in the open. Plain copies and forks without changes of their own are left out. Being listed does not mean anybody has checked the plugin's code.

## Correct or remove one

The site's list has more plugins than `plugins.json`: most come from [pi-roam-directory](https://github.com/exomoon0/pi-roam-directory). To correct any plugin on the site, wherever it came from, add its id to `fixes.json` with only what should change:

```json
{
  "someone.notes": { "text": "Keeps notes beside a session, and finds them again." },
  "someone.old": { "hide": "The author asked to remove it" }
}
```

You can fix `name`, `cat`, `text` and `by`; `hide` takes the plugin off the site. A plugin's id is at the end of its address on the site, after `?p=`. If a plugin moved, change its line in `plugins.json`, or add one with the new place.

It is your plugin and you would rather not use GitHub for this? Write to hello@opendev.page.

## Before you send it

`node check.mjs` tells you if something does not fit. It also runs on every pull request. A merged change is on the site the next morning.

## Groups

- Approvals, Secrets & Sign-in
- Automation & Scheduling
- Chat Editing, Branching & Quotes
- Cloud & Subscription Providers
- Context, Compaction & Memory
- Editors, Terminals & Dev Tools
- Fun & Games
- Git, PRs & Code Review
- Inbox, Boards & Notifications
- Inline Widgets, Visuals & Canvas
- Local Models, Routers & Model Pickers
- Messaging & Collaboration
- Multi-Agent, Swarms & Orchestration
- Notes, Learning & Onboarding
- Plans, Tasks, Skills & MCP
- Quotas, Limits & Cost
- Remote Access & Host Utilities
- Sandboxes & Machines
- Search, Web & Browsing
- Session Sidebar, Projects & Naming
- Telemetry, Speed & Host Monitors
- Themes & Appearance
- UI Layout, Input & Accessibility
- Voice, Dictation & Media

## Where it comes from

Most of the site's list is [pi-roam-directory](https://github.com/exomoon0/pi-roam-directory) by exomoon0 (MIT); some plugins here were first found there or in [followdeKlerk's directory](https://github.com/followdeKlerk/pi-roam-directory). The rest is from our own search and from people who sent a link.

Not made by the Roam team. The list is under the [MIT licence](LICENSE); every plugin has its own.
