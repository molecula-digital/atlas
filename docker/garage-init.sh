#!/bin/sh
# Enables anonymous reads on the default bucket. Idempotent.
set -eu

auth="Authorization: Bearer ${GARAGE_ADMIN_TOKEN}"
base="http://garage:3903"
body=""
i=0

while [ "$i" -lt 60 ]; do
  if body=$(curl -sf -H "$auth" "$base/v2/GetBucketInfo?globalAlias=atlas-media"); then
    break
  fi
  i=$((i + 1))
  sleep 1
done

if [ -z "$body" ]; then
  echo "garage bucket atlas-media was not ready" >&2
  exit 1
fi

id=$(printf '%s' "$body" | awk '
  match($0, /"id"[[:space:]]*:[[:space:]]*"[^"]*"/) {
    s = substr($0, RSTART, RLENGTH)
    sub(/.*"id"[[:space:]]*:[[:space:]]*"/, "", s)
    sub(/"$/, "", s)
    print s
    exit
  }
')

if [ -z "$id" ]; then
  echo "could not read bucket id" >&2
  exit 1
fi

curl -sf -o /dev/null -X POST \
  -H "$auth" \
  -H "Content-Type: application/json" \
  "$base/v2/UpdateBucket?id=$id" \
  -d '{"websiteAccess":{"enabled":true,"indexDocument":"index.html"}}'

echo "website access enabled for atlas-media"
