# Megasoft OS

Megasoft OS combines a touch-friendly Next.js workspace with a Debian
Live-Build image for amd64 PCs. The live desktop starts a local Next.js server
and opens it in Chromium at `http://127.0.0.1:3000`; the workspace itself does
not need an internet connection.

## Web workspace

Install dependencies and run the development server:

```sh
npm ci
npm run dev
```

Megasoft AI uses the server-only `GROQ_API_KEY` environment variable. Set it in
your local server environment (for example in `.env.local`) before starting
Next.js. The key is never sent to client-side code.

AI requests need an internet connection and a Groq key; the other workspace
tools remain local. The web terminal is a safe simulation with an allowlist of
demonstration commands, not a way to execute arbitrary commands on the host.
Docs can be printed to PDF, Sheets exports CSV, and Studio previews code inside
a sandboxed frame. Settings manages the wallpaper and local user PIN; Files
keeps saved documents, spreadsheets, and Studio projects in browser storage
for reopening or download. Start-menu restart and shutdown are simulated UI
states and do not power off the host computer.

## Build the bootable ISO locally

Use Node.js 22, build the standalone Next.js app, and prepare its verified
offline Node.js runtime before running Live-Build:

```sh
npm ci
npm run build
./scripts/prepare-live-app.sh
sudo apt-get update
sudo apt-get install --yes live-build
sudo ./build.sh
```

The build produces `megasoft-os-amd64.hybrid.iso`. The bundled server listens
only on loopback; Chromium opens it in kiosk mode. The ISO does not contain a
Groq key. To enable AI on an installed system, provide `GROQ_API_KEY` in
`/etc/megasoft/megasoft.env` and restart `megasoft-web.service`. Keep that file
root-readable only and never commit it.

The live session automatically logs in as `megasoft`. Calamares is included
with a live-filesystem installation sequence; choose `megasoft` as the account
name so it matches the LightDM autologin setting.

## Build with GitHub Actions

Run **Build Megasoft OS ISO** in the Actions tab. The workflow installs Node.js
22, runs `npm ci` and `npm run build`, packages the Next.js app and checksummed
Node.js runtime into the live filesystem, then creates the ISO. Download
`megasoft-os-amd64.hybrid.iso` from the `megasoft-os-amd64` artifact. Supplying
a new `release_tag` also publishes the ISO to a GitHub Release.

Writing the ISO to a USB drive erases that drive. Verify the selected device
before using Rufus, BalenaEtcher, or another imaging tool.
