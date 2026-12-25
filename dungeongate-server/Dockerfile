# DungeonGate's game server: a standalone SpacetimeDB, run as its own Fargate service
# (.aws/DUNGEONGATE_SERVER.md). The game's module isn't in the image: it's published into the
# running server from the DungeonGate repo, and lives with the data on EFS.
#
#   docker buildx build --platform linux/amd64 -t <ecr>/dungeongate-server:2.6.1 --push dungeongate-server
FROM debian:bookworm-slim

# Keep in step with the CLI that publishes the module (spacetime --version in the DungeonGate repo).
ARG SPACETIME_VERSION=2.6.1
ARG TARGETARCH

RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates curl \
 && rm -rf /var/lib/apt/lists/*

# The release's standalone server (spacetimedb-cli comes along in the archive; nothing here uses it)
RUN case "$TARGETARCH" in amd64) arch=x86_64 ;; arm64) arch=aarch64 ;; *) echo "No SpacetimeDB build for $TARGETARCH" >&2; exit 1 ;; esac \
 && curl -fsSL "https://github.com/clockworklabs/SpacetimeDB/releases/download/v${SPACETIME_VERSION}/spacetime-${arch}-unknown-linux-gnu.tar.gz" \
    | tar -xz -C /usr/local/bin spacetimedb-standalone \
 && spacetimedb-standalone --version

# uid 1000, which owns the EFS access point's directory
RUN useradd --uid 1000 --create-home spacetime
COPY --chmod=755 entrypoint.sh /usr/local/bin/entrypoint.sh
USER spacetime
EXPOSE 3000
ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
