#!/usr/bin/env bash
set -euo pipefail

if [[ ${SSH_ORIGINAL_COMMAND:-} =~ ^deploy\ ([0-9a-f]{40})$ ]]; then
  revision=${BASH_REMATCH[1]}
else
  echo 'Expected deploy followed by a full Git commit SHA' >&2
  exit 2
fi

cd /var/lib/jil-dashboard
exec 9>.deploy.lock
flock 9

mkdir -p releases
release=$(mktemp -d "releases/$revision.XXXXXX")
trap 'rm -f -- .current-next; if [[ $(readlink current || true) != "$release" ]]; then rm -rf -- "$release"; fi' EXIT
tar --extract --gzip --no-same-owner --no-same-permissions --directory "$release"
test -f "$release/server.js"
test -d "$release/.next/static"

export XDG_RUNTIME_DIR="/run/user/$(id -u)"
previous=$(readlink current || true)

activate() {
  ln -s "$1" .current-next &&
    mv -Tf .current-next current &&
    systemctl --user restart jil-dashboard.service
}

if activate "$release" &&
  curl --fail --silent --show-error --retry 20 --retry-connrefused \
    --retry-delay 1 --max-time 3 --output /dev/null http://127.0.0.1:3108/; then
  printf 'Deployed %s\n' "$revision"
  # Keep the active release and its immediate predecessor.
  for directory in releases/*; do
    if [[ "$directory" != "$release" && "$directory" != "$previous" ]]; then
      rm -rf -- "$directory"
    fi
  done
  exit 0
fi

echo 'Dashboard did not start. Restoring the previous release.' >&2
if [[ -n "$previous" ]]; then
  activate "$previous"
else
  systemctl --user stop jil-dashboard.service
  rm -f -- current
fi
exit 1
