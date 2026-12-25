# DungeonGate's game server (its own Fargate service)

The game (github.com/GeofftheDeov/DungeonGate) plays on a SpacetimeDB server. This runs one, standalone, as
the ECS service `dungeongate-server` in the prod cluster (`artistic-hippopotamus-hw7oq2`), reached by the game at
`https://play.geoffthedeov.net` through the portfolio's ALB. Nothing in the deploy workflows touches it.

| Piece | What |
|---|---|
| `dungeongate-server/Dockerfile` | SpacetimeDB's standalone server, version pinned (`SPACETIME_VERSION`) |
| `dungeongate-server/entrypoint.sh` | Starts it with its data and its signing keys on EFS |
| `.aws/dungeongate-server-task-definition.json` | 0.5 vCPU, 1 GB, the EFS volume |
| `scripts/dungeongate-server-wizard.sh` | Sets all of it up: ECR, security groups, EFS access point, target group, ALB rules, service, DNS |

The game's module isn't in the image. It's published into the running server from the DungeonGate repo, and kept
on EFS with the data.

## Setting it up

```sh
scripts/dungeongate-server-wizard.sh
```

Every change shows its command and asks first. Re-running it checks each stage and skips what's done, so it's
also how to roll out a changed image or task definition. It writes the EFS access point's id into the task
definition file: commit that.

## Why it's set up the way it is

- **EFS, at `/dungeongate-server` on `fs-0823aab1d7700df09`.** A Fargate task's own disk goes with the task.
  `entrypoint.sh` keeps two things there:
  - `data/`: the databases, modules and commit logs.
  - `keys/`: the key pair that signs players' identity tokens. SpacetimeDB keeps it in the home directory by
    default; a new task wouldn't have it, every saved login would stop working, and every player would come back
    as somebody new.
- **One task, always.** Two servers on the same data would corrupt it. The service stops the old task before
  starting the new one (minimum healthy 0%, maximum 100%), so a deploy means a short reconnect for players. The
  game reconnects by itself.
- **The ALB lets through only what the game uses.** A standalone SpacetimeDB lets anyone with a token create
  databases, and anyone can get a token (`POST /v1/identity`). Three rules on the HTTPS listener for the host:
  `/v1/database/dungeongate/subscribe` (the game's WebSocket), then `/v1/identity`, `/v1/identity/*` and
  `/v1/ping`, then 403 for everything else.
- **Publishing goes through an ECS Exec tunnel, never the ALB.** That's why the service has
  `--enable-execute-command`.
- **Certificate:** the listener's main certificate covers `*.geoffthedeov.net`, so nothing new is needed.

Tested on Linux before this was written: the pinned release runs from `entrypoint.sh`, makes its keys under
`STDB_ROOT`, takes the game's module, and after a restart on the same folder still has the data and still
accepts a token it issued before.

## Publishing the module

From the DungeonGate repo, with the AWS CLI and the
[Session Manager plugin](https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager-working-with-install-plugin.html):

```powershell
powershell -ExecutionPolicy Bypass -File release\tunnel.ps1     # keep it open: localhost:3010 -> the task's 3000
cd server
spacetime publish --server http://127.0.0.1:3010 --bin-path target/wasm32-unknown-unknown/release/dungeongate_server.wasm dungeongate
```

`release\release.ps1 publish` does the same through the tunnel. Whoever publishes first owns the database, so
always publish with the same `spacetime` login. If the tunnel says the task can't be reached, the task role
needs the `ssmmessages:*` permissions ECS Exec uses (the role Paperclip's ECS Exec already works with has them).

## Day to day

- **Logs:** `aws logs tail /ecs/dungeongate-server --follow`
- **Restart:** `aws ecs update-service --cluster artistic-hippopotamus-hw7oq2 --service dungeongate-server --force-new-deployment`
- **Backups:** EFS is the only copy. Add `/dungeongate-server`'s file system to AWS Backup, or take an on-demand
  backup before anything risky (a SpacetimeDB upgrade, a module that changes tables).
- **Upgrading SpacetimeDB:**
  1. Back up EFS.
  2. Raise `SPACETIME_VERSION` in the Dockerfile, and use the same CLI version in the DungeonGate repo.
  3. Re-run the wizard: it builds the new tag, registers the task definition and moves the service onto it.
  ECR tags don't move, so the old version stays there to go back to.
- **Cost:** about $18 a month for 0.5 vCPU and 1 GB in us-east-2, plus a little EFS. The game server's tick
  loop runs all day whether anyone plays or not, which is why it runs here and not on SpacetimeDB's hosted
  Maincloud, which bills per call.

## Caveats

- The commit log is on EFS (NFS). That's fine for this load: a few writes a second from the game's ticks. If it
  ever isn't, move to an EC2 instance with an EBS volume.
- The server is a single task in one Availability Zone. If that zone has trouble, the game is down until ECS
  starts the task in another one.
