#!/usr/bin/env bash
# Exercise the exact release image with the pod's filesystem and UID.
set -euo pipefail
image=${1:?expected local image reference}
[[ $(docker image inspect "$image" --format '{{.Os}}/{{.Architecture}}') == linux/amd64 ]]
id=$(docker run -d --network none --platform linux/amd64 --read-only \
  --user 101:101 --cap-drop ALL --security-opt no-new-privileges \
  --tmpfs /tmp:size=16m,uid=101,gid=101 --tmpfs /var/cache/nginx:size=32m,uid=101,gid=101 \
  -e USABLE_GUIDE_EMBED_KEY=offline -e USABLE_GUIDE_WORD_LIST_TOKEN=offline "$image")
trap 'docker rm -f "$id" >/dev/null' EXIT
for attempt in {1..30}; do
  if docker exec "$id" wget -qO- http://127.0.0.1:8080/healthz 2>/dev/null | grep -qx ok; then
    break
  fi
  if [[ $attempt == 30 ]]; then docker logs "$id"; exit 1; fi
  sleep 1
done
COPYFILE_DISABLE=1 tar -cf - tests/check_production_http.py assets/home/usable-media-kit-v1.1.zip |
  docker run --rm -i --network "container:$id" -w /site python:3.13-alpine \
    sh -ec 'tar -xf - && python tests/check_production_http.py http://127.0.0.1:8080'
docker stop --time 110 "$id" >/dev/null
[[ $(docker inspect -f '{{.State.ExitCode}}' "$id") == 0 ]]
