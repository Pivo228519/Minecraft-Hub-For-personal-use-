#!/usr/bin/env bash
# Build Minecraft Hub APK without Gradle: aapt2 -> javac -> d8 -> zipalign -> apksigner.
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ANDROID_DIR="$(cd "$HERE/.." && pwd)"
REPO_DIR="$(cd "$ANDROID_DIR/.." && pwd)"

SDK="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-$HOME/android-sdk}}"
BT_VERSION="${BUILD_TOOLS_VERSION:-35.0.0}"
PLATFORM_VERSION="${COMPILE_SDK_VERSION:-35}"
BT="$SDK/build-tools/$BT_VERSION"
PLATFORM="$SDK/platforms/android-$PLATFORM_VERSION/android.jar"

if [ -n "${JAVA_HOME:-}" ] && [ -x "$JAVA_HOME/bin/javac" ]; then
  JDK="$JAVA_HOME"
else
  JDK="$(ls -d "$HOME"/tools/jdk-* 2>/dev/null | head -1 || true)"
fi
if [ -z "$JDK" ] || [ ! -x "$JDK/bin/javac" ]; then
  echo "ERROR: JDK 17 not found. Set JAVA_HOME." >&2
  exit 1
fi
if [ ! -x "$BT/aapt2" ] || [ ! -f "$PLATFORM" ]; then
  echo "ERROR: Android SDK not found at $SDK (need build-tools $BT_VERSION and platform android-$PLATFORM_VERSION)." >&2
  exit 1
fi

export JAVA_HOME="$JDK"
export PATH="$JDK/bin:$PATH"

VERSION_NAME="${VERSION_NAME:-1.12}"
VERSION_CODE="${VERSION_CODE:-13}"
OUT_NAME="Minecraft-Hub-$VERSION_NAME.apk"

BUILD="$ANDROID_DIR/build"
rm -rf "$BUILD"
mkdir -p "$BUILD/gen" "$BUILD/classes" "$BUILD/dex" "$BUILD/assets/site"

echo "[1/6] Copy website files into assets/site"
cd "$REPO_DIR"
for f in index.html style.css script.js gallery-dict.js skinview3d.js manifest.json sw.js offline.html privacy.html security.html robots.txt sitemap.xml loader.gif; do
  cp "$f" "$BUILD/assets/site/$f"
done
cp -r icons seedmap sounds "$BUILD/assets/site/"

echo "[2/6] aapt2 compile + link resources"
"$BT/aapt2" compile --dir "$ANDROID_DIR/res" -o "$BUILD/res.zip"
"$BT/aapt2" link \
  -o "$BUILD/base.apk" \
  -I "$PLATFORM" \
  --manifest "$ANDROID_DIR/AndroidManifest.xml" \
  -R "$BUILD/res.zip" \
  --java "$BUILD/gen" \
  -A "$BUILD/assets" \
  --min-sdk-version 24 \
  --target-sdk-version "$PLATFORM_VERSION" \
  --version-code "$VERSION_CODE" \
  --version-name "$VERSION_NAME" \
  --auto-add-overlay

echo "[3/6] javac"
find "$ANDROID_DIR/java" "$BUILD/gen" -name "*.java" > "$BUILD/sources.txt"
if ! "$JDK/bin/javac" -source 1.8 -target 1.8 -Xlint:-options -nowarn -encoding UTF-8 \
    -classpath "$PLATFORM" -d "$BUILD/classes" @"$BUILD/sources.txt" > "$BUILD/javac.log" 2>&1; then
  cat "$BUILD/javac.log"
  exit 1
fi

echo "[4/6] d8 (dex)"
find "$BUILD/classes" -name "*.class" > "$BUILD/classes.txt"
"$BT/d8" --lib "$PLATFORM" --release --min-api 24 --output "$BUILD/dex" @"$BUILD/classes.txt"
(cd "$BUILD/dex" && zip -q "$BUILD/base.apk" classes.dex)

echo "[5/6] zipalign"
"$BT/zipalign" -f -p 4 "$BUILD/base.apk" "$BUILD/aligned.apk"

echo "[6/6] apksigner"
KS="$ANDROID_DIR/keystore/minecraft-hub.keystore"
KS_PASS="${MCHUB_KEYSTORE_PASS:-minecrafthub2026}"
KS_ALIAS="${MCHUB_KEY_ALIAS:-minecrafthub}"
if [ ! -f "$KS" ]; then
  echo "ERROR: keystore not found at $KS" >&2
  exit 1
fi
"$BT/apksigner" sign --ks "$KS" --ks-key-alias "$KS_ALIAS" \
  --ks-pass "pass:$KS_PASS" --key-pass "pass:$KS_PASS" \
  --out "$BUILD/$OUT_NAME" "$BUILD/aligned.apk"
"$BT/apksigner" verify --verbose --print-certs "$BUILD/$OUT_NAME" | sed -n '1,12p'
ls -lh "$BUILD/$OUT_NAME"
echo "APK: $BUILD/$OUT_NAME"
