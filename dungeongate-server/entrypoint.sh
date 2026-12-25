#!/bin/sh
# Starts SpacetimeDB with everything that must outlive the container on EFS (STDB_ROOT):
#
#   data/   the databases, their modules and commit logs
#   keys/   the key pair that signs players' identity tokens. SpacetimeDB keeps it in the
#           home directory by default, which a new task wouldn't have: every saved login
#           would stop working, and each player would come back as somebody new.
#
# SpacetimeDB makes the keys on the first start if they aren't there.
set -eu
ROOT="${STDB_ROOT:-/stdb}"
mkdir -p "$ROOT/data" "$ROOT/keys"

exec spacetimedb-standalone start \
  --listen-addr 0.0.0.0:3000 \
  --data-dir "$ROOT/data" \
  --jwt-priv-key-path "$ROOT/keys/id_ecdsa" \
  --jwt-pub-key-path "$ROOT/keys/id_ecdsa.pub" \
  --page_pool_max_size "${PAGE_POOL_BYTES:-268435456}" \
  --non-interactive
