#!/bin/bash

TARGET=$1

rm -rf .dev
mkdir .dev

cp -r src/* .dev/

if [ "$TARGET" = "chrome" ]; then
    jq -s '.[0] * .[1]' manifest.base.json manifest.chrome.json > .dev/manifest.json
    TMPDIR=~/tmp-dir/ web-ext run  --source-dir=.dev --url https://pastebin.com/raw/JNxAtSKA --target=chromium
elif [ "$TARGET" = "firefox" ]; then
    jq -s '.[0] * .[1]' manifest.base.json manifest.firefox.json > .dev/manifest.json
    TMPDIR=~/tmp-dir/ web-ext run  --source-dir=.dev --url https://pastebin.com/raw/JNxAtSKA
else
    echo "Usage: ./run.sh [firefox|chrome]"
    exit 1
fi