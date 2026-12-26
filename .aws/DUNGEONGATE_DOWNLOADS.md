# DungeonGate downloads

The game's installers, for `/dungeongate/download` and for the game's own updates. Only testers get them: the files are
in a private S3 bucket, and the backend (`backend/routes/dungeongateRoutes.ts`) hands out links that work for 15 minutes.

| | Dev | Prod |
|---|---|---|
| Page | `https://deov.geoffthedeov.net/dungeongate/download` | `https://geoffthedeov.net/dungeongate/download` |
| Folder (`DUNGEONGATE_DOWNLOADS` on the backend) | `s3://dungeongate-downloads/dungeongate-dev` | `s3://dungeongate-downloads/dungeongate` |
| The game it installs | "DungeonGate Dev", which plays on `play-dev.geoffthedeov.net` | "DungeonGate", on `play.geoffthedeov.net` |
| Put out with (DungeonGate repo) | `release.ps1 publish -Dev` | `release.ps1 publish` |

In each folder:

```
latest.json                        {"version","size","notes"}; the backend reads it at most once a minute
v<version>/DungeonGate-Setup.exe
```

## Letting people in

1. They sign up on that site (dev and prod have separate accounts).
2. An admin opens the download page and adds them under **Testers**, by email or `handle#1234`.

Removing them there stops new downloads at once; a link already handed out works for its 15 minutes. It doesn't touch a
copy they've installed: that still plays and updates.

## The game's updates

An installed game has no login, so its update address carries a key that's built into every copy:

```
https://<site>/api/dungeongate/update/{version}?key=…
```

An admin finds the whole address on the download page, under **Testers ▸ Update address for the build**. It goes into the
DungeonGate repo's `release/release.json` as `download` (dev's under `dev`) before building. Keep it out of this
repository, which is public.

The key comes from the site's `JWT_SECRET`, so changing that changes it. To change only the key, for example because it
got out, raise the number in `updateKey` (`backend/utils/dungeongateDownloads.ts`). Copies already out then can't update:
testers download the next version themselves.

## Setting up the bucket

```sh
scripts/dungeongate-downloads-wizard.sh
```

Once, for both environments. It makes the bucket, checks that nothing can read it around the site, and lets the site's
task role (`ecsTaskRole`) read it. Every change shows its command and asks first, and finished stages are skipped.

`release.ps1` uploads with the AWS CLI's own credentials on the machine it runs on. That user needs `s3:PutObject` on
`arn:aws:s3:::dungeongate-downloads/*` (an admin user already has it).

S3 charges for downloads after the first 100 GB a month (about 200 downloads), then about $0.09 a GB.
