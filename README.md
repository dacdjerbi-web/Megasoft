# Megasoft OS

Megasoft OS is a Debian Live-Build image for 64-bit PCs. It boots into an Openbox
kiosk session, opens the Megasoft web experience when reachable, and includes
Calamares for installation.

## Build the ISO locally

On Debian or Ubuntu, install `live-build` and build as root:

```sh
sudo apt-get update
sudo apt-get install --yes live-build
sudo ./build.sh
```

The resulting hybrid image is `megasoft-os-amd64.hybrid.iso`. It can be written
to a USB drive with Rufus or BalenaEtcher. Writing an image erases the selected
USB drive, so verify the target device before proceeding.

Before building a production image, replace the example URL in
`config/includes.chroot/etc/megasoft/kiosk-url` with the HTTPS URL of the
Megasoft web interface. When that URL cannot be reached, the local offline page
is shown and the browser switches to Megasoft automatically once it responds.
The Openbox session also provides a terminal and basic network tools. When
installing to disk, create the initial account as `megasoft` to match LightDM's
automatic-login configuration.

## Build with GitHub Actions

Run **Build Megasoft OS ISO** from the Actions tab with **Run workflow**. The
ISO is uploaded as the `megasoft-os-amd64` workflow artifact. To publish it in
a GitHub Release as well, provide a new release tag (for example `v1.0.0`) in
the optional `release_tag` input. The workflow needs repository contents-write
permission to create that release.

The desktop is configured for passwordless automatic login. This is convenient
for a dedicated kiosk but is not a security boundary; do not use that account
for sensitive or multi-user machines.

## Web project

The repository also contains a Next.js web application. Run it locally with:

```sh
npm run dev
```
