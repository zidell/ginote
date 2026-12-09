[![CI](https://github.com/zidell/ginote/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/zidell/ginote/actions/workflows/ci.yml)
[![codecov](https://codecov.io/gh/zidell/ginote/branch/main/graph/badge.svg)](https://codecov.io/gh/zidell/ginote)
[![License: GPLv3](https://img.shields.io/badge/license-GPLv3-blue.svg)](LICENSE)

**English** | [한국어](README.ko.md) | [简体中文](README.zh-CN.md) | [日本語](README.ja.md) | [Deutsch](README.de.md) | [Français](README.fr.md) | [Italiano](README.it.md) | [Español](README.es.md)

# Ginote

**GitHub Issues, but fast.** Your notes live as issues in a private GitHub repository you
own. No app server sits in between, there is no account to create, and your AI tools can
read and write the same notes through GitHub's official MCP server.

Live app, free for anyone to use: [https://zidell.github.io/ginote/](https://zidell.github.io/ginote/)

> This is a personal project, released for free. You're welcome to use it, but I don't take feature requests, bug reports, or support questions. If you want something changed, fork it and modify it under the GPLv3 license.

![Ginote preview](docs/preview.gif)

I've always liked GitHub Issues, but its sluggishness and clunky UX constantly bothered
me. So I built an SPA that keeps nearly all of its features while giving it the user
experience of a note-taking app. How to regenerate the preview GIF is described in
[docs/screencasting.md](docs/screencasting.md).

## Why Ginote

**There is no server to trust.** Ginote is static HTML, CSS, and JavaScript. The host
that serves those files never sees a note or a token — once the app is open, every
request goes straight from your browser to the GitHub API. There is no Ginote account, no
Ginote database, and no operator who could be asked to hand over your data.

**Your notes are ordinary data you already own.** They are issues in a repository you
created. Tags are labels, follow-ups are comments, and the trash is just closed issues.
You can read and edit the same notes on github.com, clone them, script them with the
GitHub CLI, or stop using Ginote tomorrow and lose nothing.

**Your AI tools can use them directly.** Point GitHub's official
[MCP Server](https://github.com/github/github-mcp-server) at the same repository and any
MCP-capable assistant can read and write your notes. There is no Ginote-specific MCP
server to install, run, or keep up to date.

## What Ginote is not

- **Not a knowledge graph.** No backlinks, no graph view, no block transclusion. If you
  want Obsidian or Logseq, use those — this is a fast front end for issues.
- **Not a team tool.** It is built for one person working in their own repository.
- **Not offline-first.** The installable app caches the app files themselves, never your
  notes, so reading and writing need a connection to GitHub.
- **Not zero-setup.** You need a GitHub account, a repository, and an access token.
  That is what having no server costs you.

## Features

- **Tags, search, and trash:** GitHub labels are used as tags (each tag can carry a
  description of what it's for), with full-text search and a trash bin based on closed
  issues. Notes you check often can be pinned to the top.
- **Comments:** Issue comments serve as follow-up entries on a note. You can attach files
  to comments or dictate them by voice, too.
- **File and image attachments:** Attachments on note bodies and comments are stored in
  the same repository and can be viewed both in the app and on GitHub. See
  [how attachments are stored](docs/ATTACHMENTS.md) for details.
- **Voice recording, transcription, and cleanup:** Audio recorded in the
  browser is sent straight to OpenAI, Groq, or ElevenLabs for transcription. With OpenAI, it can be
  polished into natural written text. The cleanup step can also suggest a title and
  existing tags, and the original audio can optionally be kept as a note attachment.
- **Note lock (extra body encryption):** If a private repository alone isn't enough, lock
  a note with a 6-digit code to encrypt its body and comments once more in the browser
  with AES-GCM. See [how encryption works](docs/ENCRYPTION.md) for details.
- **Editing tools:** Merge several notes into one, find and replace in the body (regular
  expressions supported), and view the rendered result in the Markdown viewer.
- **Multiple repositories:** Register several repositories and switch between them from
  the list or with number keys.
- **Keyboard control:** Navigate, open, and select notes, create new notes, and switch
  repositories from the keyboard.
- **Web and desktop:** Available as an installable PWA and as Tauri-based macOS, Windows,
  and Linux apps. For desktop packaging and releases, see the
  [desktop app docs](docs/DESKTOP.md).

## Getting started

1. Sign in to GitHub, or create a free account at
   [github.com/signup](https://github.com/signup).
2. Create a repository for your notes at
   [github.com/new](https://github.com/new?visibility=private) — for example
   `issue-notes` — and set Visibility to **Private**.
3. Create a fine-grained personal access token at
   [github.com/settings/personal-access-tokens/new](https://github.com/settings/personal-access-tokens/new):
   set Repository access to *Only select repositories* and pick that repository, then
   grant **Issues: Read and write** (required) and **Contents: Read and write** (required
   for attachments). Copy the token — GitHub shows it only once.
4. Open the app, enter the repository as `owner/repository` together with the token, and
   press Connect.

## Where your data goes

**Ginote is a static web app served as plain files.** The hosting server only delivers
app files such as HTML, CSS, and JavaScript. There is no app backend handling sign-in or
note storage; once the app is open, all data traffic flows directly between your browser
and the GitHub API.

```text
Your browser  ←──── direct connection ────→  GitHub
     │
     └─ PAT, app settings, and unsaved drafts stay in this browser only
```

- Notes, tags, and attachments are stored only in the GitHub repository you specify.
- Your PAT and app settings are kept only in your browser and are sent to the GitHub API
  only for authentication.
- Unsaved drafts remain only in that browser.
- The installed desktop and mobile apps keep PATs and the voice API key in the operating
  system's credential store (Keychain, Windows Credential Manager, Secret Service, Android
  Keystore) and other settings in a commented `config.toml`
  ([settings file](docs/CONFIG.md)).
- Optional note encryption is documented in [how encryption works](docs/ENCRYPTION.md).
- There is no API that sends notes, PATs, or settings to the app operator, and no
  analytics or tracking services are used.
- No third-party resources are loaded either. Fonts, styles, and scripts all come from
  the same origin, so opening the app contacts no CDN and no font host.

In short, apart from the requests that download the app files, the only server your
browser talks to is GitHub — plus your selected voice provider, if you turn on voice recording.
The only places your note data actually lives are **your own browser and the GitHub
repository you chose**.

A [content security policy](csp.config.js) enforces exactly that: the app is allowed to
connect only to the GitHub, OpenAI, Groq, and ElevenLabs APIs, may not load scripts, styles, or fonts from
anywhere but its own origin, and may not be framed by another site.

## Using voice recording

Before using voice recording, enter an OpenAI (`sk-…`), Groq (`gsk_…`), or ElevenLabs (`sk_…`) API key
under **Settings → Voice recording → Voice API key**. The key prefix selects the provider.
API usage may incur charges. Groq defaults to `whisper-large-v3-turbo`, ElevenLabs to `scribe_v2`; OpenAI keeps its existing models.

Once set up, start recording with the microphone button in the sidebar or the note view.
When you finish recording, the audio is transcribed. With OpenAI, the optional cleanup model and
cleanup rules are applied to suggest the body, title, and existing tags. In Settings you
can change the transcription model, the cleanup model, and frequently used transcription
vocabulary; leave the cleanup model empty to record only the raw transcript. Turn on
**Keep original audio** to also save the original recording of successful sessions as an
attachment to that note. With Groq and ElevenLabs, cleanup rules, automatic titles, and automatic
tags are disabled; the raw transcript is saved. OpenAI cleanup settings are retained when switching providers.

Audio files are sent directly from your browser to the selected provider; only OpenAI
receives transcripts for optional cleanup. Requests
never pass through an app server. The API key is stored in plain text in this device's
browser `localStorage`, so use it only on personal devices, and we recommend a dedicated
project key, usage limits, and regular rotation. The installed desktop and mobile apps keep
the key in the operating system's credential store instead.

## Keyboard shortcuts

The following shortcuts are available in the note list. List shortcuts don't work while
you are typing in an input field. `Ctrl/Cmd + R` is the browser's reload shortcut, so it
reloads the app from anywhere.

| Key | Action |
| --- | --- |
| `↑` / `↓` | Move through the note list |
| `Enter` | Open the current note · press again to edit |
| `N` | Create a new note |
| `` ` `` | Open the repository picker |
| `1`–`9` | Switch repositories in registration order |
| `Esc` | Clear selection · cancel delete · close hints |
| `Space` | Select the current note |
| `Shift` + `↑` / `↓` | Select a range of notes |
| `Delete` / `Backspace` | Move selected notes to the trash |
| `Ctrl/Cmd + R` | Reload the app |

When a note is open and no input field has focus, these shortcuts are also available.

| Key | Action |
| --- | --- |
| `T` | Add a tag |
| `A` | Attach a file |
| `P` | Toggle pin to top |
| `L` | Lock · unlock |
| `Delete` | Move the note to the trash |
| `G` | View the GitHub issue |
| `M` | Open · close the MD viewer |
| `R` | Reload the entire app |
| `S` | Save the current note |

## PWA (installable web app)

Production builds work as a PWA that you can install from the browser and use like an
app. Open the live app in your browser and use the browser's install menu. The manifest
and service worker are not tied to any specific domain or hosting service and work
relative to the path where the app is deployed. The service worker (a feature that lets
the browser temporarily keep app files) caches only same-origin app files and never
caches GitHub API requests, PATs, or note data.

On browsers that support Web Share Target (such as Chrome on Android), the installed PWA
appears in other apps' share sheets. Select Ginote to create a new note containing the
shared title, text, and link in the active repository. If setup is required, the share
is kept in the current tab until you connect. Safari on iOS does not support PWA share
targets; adding Ginote to the Home Screen does not register it in the iOS share sheet.

## Downloading the desktop app

Installers for macOS, Linux, and Windows are available on
[GitHub Releases](https://github.com/zidell/ginote/releases): a DMG for macOS and AppImage,
deb, and rpm packages for Linux, plus an NSIS installer for Windows. Installed desktop apps offer new releases by
themselves. The desktop app bundles the web app and opens
without an internet connection. UI and general feature changes are delivered through web
deployments: the app picks up the same build from [zidell.github.io/ginote](https://zidell.github.io/ginote/)
on its next launch.

[Code signing policy](docs/CODE_SIGNING.md)

The desktop app keeps its settings in a commented `config.toml` that you or an AI agent can
edit directly; a running app applies the change within a second. `ginote --config-path`
prints its location, and the app ships a `readme.txt` explaining it. Tokens and API keys
are not in that file. See [settings file](docs/CONFIG.md).

Homebrew installation on macOS, running locally, per-platform packaging, and the release
process are covered in the [desktop app docs](docs/DESKTOP.md).

## Operations and development

Development rules, verification commands, and deployment are described in [AGENTS.md](AGENTS.md) (in Korean), with topic-specific details in [docs/](docs/). A push to `main` deploys the web app; when it changes the native shell, it also publishes desktop releases.

## Requests and support

This is a personal project, released for free. You're welcome to use it, but I don't take feature requests, bug reports, or support questions. If you want something changed, fork it and modify it under the GPLv3 license. GitHub Issues are turned off for this repository.

## License

[GNU GPLv3-only](LICENSE)
