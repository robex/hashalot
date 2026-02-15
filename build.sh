#!/bin/bash

TARGET=$1

rm -rf .dev
mkdir .dev

cp -r src/* .dev/

if [ "$TARGET" = "chrome" ]; then
    jq -s '.[0] * .[1]' manifest.base.json manifest.chrome.json > .dev/manifest.json
    TMPDIR=~/tmp-dir/ web-ext build --source-dir=.dev -a ./web-ext-artifacts/chrome --overwrite-dest
elif [ "$TARGET" = "firefox" ]; then
    jq -s '.[0] * .[1]' manifest.base.json manifest.firefox.json > .dev/manifest.json
    TMPDIR=~/tmp-dir/ web-ext build --source-dir=.dev -a ./web-ext-artifacts/firefox --overwrite-dest
else
    echo "Usage: ./build.sh [firefox|chrome]"
    exit 1
fi
