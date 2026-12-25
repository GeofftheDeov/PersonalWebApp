# DungeonGate downloads (S3 + CloudFront)

The game's installers, for `/dungeongate/download` and for the game's own updates. The DungeonGate repo's
`release/release.ps1` uploads them; the portfolio only reads `latest.json` and redirects to the files
(`frontend/src/app/dungeongate/release.ts`).

One private bucket, read only through CloudFront, with a folder for each environment:

| | Dev | Prod |
|---|---|---|
| Page | `https://deov.geoffthedeov.net/dungeongate/download` | `https://geoffthedeov.net/dungeongate/download` |
| Folder in `s3://dungeongate-downloads` | `dungeongate-dev/` | `dungeongate/` |
| The game it installs | "DungeonGate Dev", which plays on `play-dev.geoffthedeov.net` | "DungeonGate", on `play.geoffthedeov.net` |
| Put out with | `release.ps1 publish -Dev` | `release.ps1 publish` |

In each folder:

```
latest.json                        {"version","size","notes"}, cached a minute
v<version>/DungeonGate-Setup.exe   prod: never changes once uploaded. Dev: may be replaced, cached a minute
```

CloudFront's free tier (1 TB out a month) covers testers' downloads; S3 alone would charge for every gigabyte.

The dev page is as public as the rest of the dev site: anyone with the address can download the dev build.

## Setting it up

```sh
scripts/dungeongate-downloads-wizard.sh dev     # then, for the release: prod
```

It makes the bucket and the distribution (once, for both), then puts `DUNGEONGATE_DOWNLOADS_URL` on the
**frontend** container in that environment's task definition file: commit that. The page reads it when it's asked
for, so the next deploy is enough. Every change shows its command and asks first, and finished stages are skipped.

Until the variable is set and a version is out, `/dungeongate/download` says the Gate isn't open yet. Without the
variable, `/dungeongate/download/<version>` answers 404.

## Who uploads

`release.ps1` runs `aws s3 cp` with the AWS CLI's own credentials on the machine it runs on. That user needs
`s3:PutObject` on `arn:aws:s3:::dungeongate-downloads/*` (an admin user already has it). The ECS task role needs
nothing: the portfolio reads latest.json through CloudFront like anyone.

## What the game knows

`download` in the DungeonGate repo's `release/release.json` is the portfolio's address, not CloudFront's, so the
files can move later without breaking copies already installed.

## Checking it

```sh
curl -sI https://deov.geoffthedeov.net/dungeongate/download/latest   # 302 to …/v<version>/DungeonGate-Setup.exe
```
