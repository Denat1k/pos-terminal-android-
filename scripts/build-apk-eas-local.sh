#!/bin/bash
# Локальная сборка через EAS (без облачных worker'ов)
set -euo pipefail

cd "$(dirname "$0")/.."

# EAS падает на UTF-8 BOM в package.json / eas.json
node -e "
const fs = require('fs');
for (const f of ['package.json', 'eas.json']) {
  if (!fs.existsSync(f)) continue;
  let c = fs.readFileSync(f, 'utf8');
  if (c.charCodeAt(0) === 0xfeff) {
    fs.writeFileSync(f, c.slice(1), 'utf8');
    console.log('Удалён BOM из', f);
  }
}
"

source "$(dirname "$0")/setup-java17.sh"
setup_java17 || exit 1

export ANDROID_HOME="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
export EAS_NO_VCS=1

echo "Локальная EAS-сборка APK (profile: preview)..."
bunx eas-cli build -p android --profile preview --local --non-interactive
