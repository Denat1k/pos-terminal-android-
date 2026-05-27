#!/bin/bash
# Локальная сборка APK без очереди EAS (Gradle)
set -euo pipefail

cd "$(dirname "$0")/.."
ROOT="$(pwd)"

source "$(dirname "$0")/setup-java17.sh"
setup_java17 || exit 1

export ANDROID_HOME="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
export PATH="$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"

if [ ! -d "$ANDROID_HOME" ]; then
  echo "Android SDK не найден. Установите Android Studio или SDK."
  exit 1
fi

VARIANT="${1:-release}"

echo "=== 1/2 Expo prebuild (android) ==="
bunx expo prebuild --platform android --clean

echo "=== 2/2 Gradle assemble${VARIANT^} ==="
cd android
chmod +x gradlew

if [ "$VARIANT" = "debug" ]; then
  ./gradlew assembleDebug --no-daemon
  APK_PATH="app/build/outputs/apk/debug/app-debug.apk"
else
  ./gradlew assembleRelease --no-daemon
  APK_PATH="app/build/outputs/apk/release/app-release.apk"
fi

if [ -f "$APK_PATH" ]; then
  OUT="$ROOT/build/post-terminal-${VARIANT}.apk"
  mkdir -p "$ROOT/build"
  cp "$APK_PATH" "$OUT"
  echo ""
  echo "Готово: $OUT"
else
  echo "APK не найден. Проверьте:"
  find app/build/outputs -name "*.apk" 2>/dev/null || true
  exit 1
fi
