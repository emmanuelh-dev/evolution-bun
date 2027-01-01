#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"

git submodule update --init evolution-manager-v2
build=$(mktemp -d)
trap 'rm -rf "$build"' EXIT
git -C evolution-manager-v2 archive HEAD | tar -xf - -C "$build"
patch -d "$build" -p1 < patches/manager-chat.patch
npm ci --prefix "$build"
npm run build --prefix "$build"
rm -rf manager/dist
cp -r "$build/dist" manager/dist
