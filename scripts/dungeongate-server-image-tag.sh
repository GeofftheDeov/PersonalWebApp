#!/bin/sh
# Prints the tag of the game server's image for the commit that's checked out, such as
# 2.6.1-0a1b2c3d4e5f: SpacetimeDB's version, then git's hash of the dungeongate-server folder.
# The same files always get the same tag, on any branch, and any change to them gets a new one.
#
# The workflow that pushes the image (.github/workflows/dungeongate-server-image.yml) and the
# wizard that runs it (dungeongate-server-wizard.sh) both ask here.
set -eu
cd "$(dirname "$0")/.."
version=$(sed -n 's/^ARG SPACETIME_VERSION=//p' dungeongate-server/Dockerfile | tr -d '\r')
[ -n "$version" ] || { echo "No SPACETIME_VERSION in dungeongate-server/Dockerfile" >&2; exit 1; }
folder=$(git rev-parse --verify HEAD:dungeongate-server)
printf '%s-%.12s\n' "$version" "$folder"
