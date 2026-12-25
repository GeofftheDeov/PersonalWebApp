# DungeonGate downloads (S3 + CloudFront)

The game's installers, for `/dungeongate/download` and for the game's own updates. The DungeonGate repo's
`release/release.ps1` uploads them; the portfolio only reads `latest.json` and redirects to the files
(`frontend/src/app/dungeongate/release.ts`).

```
s3://dungeongate-downloads/dungeongate/latest.json                      {"version","size","notes"}, cached a minute
s3://dungeongate-downloads/dungeongate/v<version>/DungeonGate-Setup.exe  never changes once uploaded
```

One bucket for dev and prod: there is one game. Private, read only through CloudFront, whose free tier
(1 TB out a month) covers testers' downloads; S3 alone would charge for every gigabyte.

Until `DUNGEONGATE_DOWNLOADS_URL` is set on the portfolio, `/dungeongate/download` says the Gate isn't
open yet and `/dungeongate/download/<version>` answers 404. Nothing below has been created yet; the bucket
name is a suggestion (they're global; add a suffix if it's taken).

## 1. Bucket (private)

```sh
B=dungeongate-downloads
aws s3api create-bucket --bucket "$B" --region us-east-2 \
  --create-bucket-configuration LocationConstraint=us-east-2
aws s3api put-public-access-block --bucket "$B" --public-access-block-configuration \
  BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
aws s3api put-bucket-ownership-controls --bucket "$B" \
  --ownership-controls 'Rules=[{ObjectOwnership=BucketOwnerEnforced}]'
```

## 2. CloudFront in front of it

An origin access control lets CloudFront, and nothing else, read the bucket.

```sh
OAC=$(aws cloudfront create-origin-access-control --origin-access-control-config \
  Name=dungeongate-downloads,SigningProtocol=sigv4,SigningBehavior=always,OriginAccessControlOriginType=s3 \
  --query OriginAccessControl.Id --output text)

cat > dungeongate-downloads-cf.json <<EOF
{
  "CallerReference": "dungeongate-downloads-1",
  "Comment": "DungeonGate installers",
  "Enabled": true,
  "PriceClass": "PriceClass_100",
  "Origins": { "Quantity": 1, "Items": [{
    "Id": "s3",
    "DomainName": "$B.s3.us-east-2.amazonaws.com",
    "OriginAccessControlId": "$OAC",
    "S3OriginConfig": { "OriginAccessIdentity": "" }
  }]},
  "DefaultCacheBehavior": {
    "TargetOriginId": "s3",
    "ViewerProtocolPolicy": "redirect-to-https",
    "CachePolicyId": "658327ea-f89d-4fab-a63d-7e88639e58f6",
    "AllowedMethods": { "Quantity": 2, "Items": ["GET", "HEAD"],
      "CachedMethods": { "Quantity": 2, "Items": ["GET", "HEAD"] } },
    "Compress": false
  }
}
EOF
read -r DIST CF_DOMAIN < <(aws cloudfront create-distribution --distribution-config file://dungeongate-downloads-cf.json \
  --query 'Distribution.[Id,DomainName]' --output text)
echo "$DIST $CF_DOMAIN"   # e.g. E1ABC… d1abc….cloudfront.net
```

`658327ea-…` is the managed CachingOptimized policy. It follows each file's `Cache-Control`: release.ps1
gives latest.json `max-age=60` and the installers a year.

Then let that distribution read the bucket:

```sh
aws s3api put-bucket-policy --bucket "$B" --policy "{
  \"Version\": \"2012-10-17\",
  \"Statement\": [{
    \"Effect\": \"Allow\",
    \"Principal\": { \"Service\": \"cloudfront.amazonaws.com\" },
    \"Action\": \"s3:GetObject\",
    \"Resource\": \"arn:aws:s3:::$B/*\",
    \"Condition\": { \"StringEquals\": { \"AWS:SourceArn\": \"arn:aws:cloudfront::913447902637:distribution/$DIST\" } }
  }]
}"
```

The distribution takes a few minutes to deploy (`aws cloudfront wait distribution-deployed --id "$DIST"`).

## 3. Who uploads

`release.ps1` runs `aws s3 cp` with the AWS CLI's own credentials on the machine it runs on. That user needs
`s3:PutObject` on `arn:aws:s3:::dungeongate-downloads/dungeongate/*` (an admin user already has it). The
ECS task role needs nothing: the portfolio reads latest.json through CloudFront like anyone.

## 4. Tell the portfolio

Add to the **frontend** container's `environment`, in both `.aws/dev-task-definition.json` and
`.aws/backend-task-definition.json` (prod), in a PR like any other change:

```json
{ "name": "DUNGEONGATE_DOWNLOADS_URL", "value": "https://<CF_DOMAIN>/dungeongate" }
```

It's read when a page is asked for, not baked in at build time, so the next deploy picks it up.

## 5. Tell the game

In the DungeonGate repo, `release/release.json`:

```json
"download": "https://geoffthedeov.net/dungeongate/download/{version}",
"bucket": "s3://dungeongate-downloads/dungeongate"
```

The game downloads from the portfolio's redirect, not from CloudFront, so the files can move later without
breaking copies already installed. That address only works once this branch is on `main`; before that, test
with dev (`https://deov.geoffthedeov.net/…`).

## Checking it

```sh
curl -s https://<CF_DOMAIN>/dungeongate/latest.json
curl -sI https://geoffthedeov.net/dungeongate/download/latest   # 302 to …/v<version>/DungeonGate-Setup.exe
```
