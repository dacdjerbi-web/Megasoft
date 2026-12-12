#!/bin/sh
set -eu

if [ ! -f .next/standalone/server.js ] || [ ! -d .next/static ]; then
    echo "Build the Next.js standalone app first with: npm run build" >&2
    exit 1
fi

if ! command -v curl >/dev/null 2>&1 || ! command -v node >/dev/null 2>&1; then
    echo "curl and Node.js are required to prepare the offline runtime." >&2
    exit 1
fi

work_dir="$(mktemp -d)"
trap 'rm -rf "$work_dir"' EXIT HUP INT TERM

node_version="$(
    curl --fail --silent --show-error https://nodejs.org/dist/index.json |
        node -e '
          let input = "";
          process.stdin.setEncoding("utf8");
          process.stdin.on("data", chunk => input += chunk);
          process.stdin.on("end", () => {
            const release = JSON.parse(input).find(
              item => item.version.startsWith("v22.") && item.lts
            );
            if (!release) process.exit(1);
            process.stdout.write(release.version);
          });
        '
)"

case "$node_version" in
    v22.*) ;;
    *)
        echo "Could not resolve a supported Node.js 22 release." >&2
        exit 1
        ;;
esac

archive="node-${node_version}-linux-x64.tar.xz"
release_url="https://nodejs.org/dist/${node_version}"
curl --fail --silent --show-error --location "$release_url/$archive" --output "$work_dir/$archive"
curl --fail --silent --show-error --location "$release_url/SHASUMS256.txt" --output "$work_dir/SHASUMS256.txt"
(cd "$work_dir" && grep "  $archive\$" SHASUMS256.txt | sha256sum --check --status)
tar --extract --xz --file "$work_dir/$archive" --directory "$work_dir"

app_destination="config/includes.chroot/opt/megasoft"
node_destination="config/includes.chroot/usr/local/lib/megasoft-node/bin/node"
mkdir -p "$app_destination" "$app_destination/.next/static" "$app_destination/public"
cp -a .next/standalone/. "$app_destination/"
rm -f "$app_destination/.env" "$app_destination/.env.production"
cp -a .next/static/. "$app_destination/.next/static/"
if [ -d public ]; then
    cp -a public/. "$app_destination/public/"
fi
install -D -m 0755 "$work_dir/node-${node_version}-linux-x64/bin/node" "$node_destination"

echo "Prepared the offline Megasoft app and Node.js ${node_version} runtime."
