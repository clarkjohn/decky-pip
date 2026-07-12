# Build and Deploy

This plugin is frontend-only. It does not require Docker or a Python backend.

## Prerequisites

- Node.js 18 or newer
- pnpm
- Decky Loader installed on the Steam Deck
- Developer Mode enabled in Decky Loader

Install dependencies and build the frontend from the repository root:

```bash
pnpm install --frozen-lockfile
pnpm build
```

The production bundle is written to `dist/index.js`.

## Create an Installable ZIP

Decky cannot install GitHub's automatically generated source archive because
`dist/` is ignored by Git. The installable ZIP must contain a single top-level
plugin directory with the built frontend and manifests.

```bash
REPO_ROOT="$PWD"
rm -rf /tmp/decky-pip-john out
mkdir -p /tmp/decky-pip-john/dist out

cp dist/index.js /tmp/decky-pip-john/dist/
cp package.json plugin.json README.md LICENSE /tmp/decky-pip-john/

(cd /tmp && zip -r \
  "$REPO_ROOT/out/decky-pip-john.zip" \
  decky-pip-john)
```

The resulting archive should have this structure:

```text
decky-pip-john/
  dist/
    index.js
  package.json
  plugin.json
  README.md
  LICENSE
```

## Install Locally on a Steam Deck

Uninstall the store version of **Picture in Picture** first. The custom build
uses the same plugin identity and is intended to replace it.

Transfer `out/decky-pip-john.zip` to the Deck using a USB drive or SSH:

```bash
scp out/decky-pip-john.zip \
  deck@steamdeck.local:/home/deck/Downloads/
```

If SSH is not enabled, switch the Deck to Desktop Mode and run:

```bash
passwd
sudo systemctl enable --now sshd
```

In Gaming Mode:

1. Open Decky settings.
2. Under **General**, enable **Developer Mode**.
3. Open the **Developer** page.
4. Select **Install Plugin from ZIP**.
5. Choose `/home/deck/Downloads/decky-pip-john.zip`.

After installing, open Decky's plugin list, select the plugin's actions menu,
and choose **Freeze**. This prevents a store update from replacing the custom
build.

## Install From a GitHub Fork

Decky installs a release artifact, not a Git branch or repository source ZIP.
Commit and push the changes, create a GitHub release, and attach the locally
built `out/decky-pip-john.zip` file.

In Decky's **Developer** page, install the direct release-asset URL, for example:

```text
https://github.com/clarkjohn/decky-pip/releases/download/v1.0.1-dev/decky-pip-john.zip
```

For each new test build, rebuild the ZIP and either reinstall it locally or
upload it as a new release asset.

## Media Playback Test

Place test files in the following locations:

- Internal SSD: `/home/deck/Videos`
- microSD card: `/run/media/deck/<card-label-or-UUID>`

Use at least one common H.264/AAC MP4 and one VP9/Opus WebM. In Gaming Mode:

1. Launch a game.
2. Open **Picture in Picture** from Decky.
3. Leave **SD card** off and select an internal video with **Browse files**.
4. Turn **SD card** on and select a video from the mounted card.
5. Test Picture and Expand modes, all positions, size, and margin.
6. Test pause/resume, game audio mixing, suspend/resume, and closing the plugin.

If WebM plays but MP4 does not, the likely cause is codec availability in
Steam's embedded Chromium build rather than file selection.

## Troubleshooting

Confirm the plugin files on the Deck:

```bash
ssh deck@steamdeck.local \
  'find /home/deck/homebrew/plugins -maxdepth 3 -name plugin.json -print'
```

Restart Decky Loader after manually replacing plugin files:

```bash
ssh -t deck@steamdeck.local \
  'sudo systemctl restart plugin_loader.service'
```

Follow Decky Loader logs:

```bash
ssh -t deck@steamdeck.local \
  'journalctl -u plugin_loader.service -f'
```

If a broken development build prevents Decky from loading, switch to Desktop
Mode, remove that plugin's directory from `/home/deck/homebrew/plugins`, and
restart `plugin_loader.service`.
