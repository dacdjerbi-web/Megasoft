#!/bin/sh
set -eu

if [ "$(id -u)" -ne 0 ]; then
    echo "Run this script as root (for example: sudo ./build.sh)." >&2
    exit 1
fi

if ! command -v lb >/dev/null 2>&1; then
    echo "live-build is required. Install it with: apt-get install live-build" >&2
    exit 1
fi

if [ ! -f config/includes.chroot/opt/megasoft/server.js ]; then
    echo "The standalone Next.js app is missing. Run npm run build and ./scripts/prepare-live-app.sh first." >&2
    exit 1
fi

if [ ! -x config/includes.chroot/usr/local/lib/megasoft-node/bin/node ]; then
    echo "The offline Node.js runtime is missing. Run ./scripts/prepare-live-app.sh first." >&2
    exit 1
fi

lb config \
    --mode debian \
    --distribution bookworm \
    --architecture amd64 \
    --binary-image iso-hybrid \
    --debian-installer none \
    --archive-areas "main contrib non-free non-free-firmware" \
    --bootappend-live "boot=live components username=megasoft hostname=megasoft-os" \
    --iso-application "Megasoft OS" \
    --iso-publisher "Megasoft" \
    --iso-volume "MEGASOFT_OS"

lb build

if [ ! -f live-image-amd64.hybrid.iso ]; then
    echo "live-build completed without producing live-image-amd64.hybrid.iso." >&2
    exit 1
fi

mv -f live-image-amd64.hybrid.iso megasoft-os-amd64.hybrid.iso
echo "Created megasoft-os-amd64.hybrid.iso"
