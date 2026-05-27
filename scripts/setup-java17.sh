#!/bin/bash
# Подключить JDK 17 для Android/Gradle (Java 25 ломает Gradle 9)
setup_java17() {
  local candidates=(
    "/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home"
    "/usr/local/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home"
  )

  for dir in "${candidates[@]}"; do
    if [ -d "$dir" ]; then
      export JAVA_HOME="$dir"
      export PATH="$JAVA_HOME/bin:$PATH"
      echo "JAVA_HOME=$JAVA_HOME"
      java -version 2>&1 | head -1
      return 0
    fi
  done

  if /usr/libexec/java_home -v 17 &>/dev/null; then
    export JAVA_HOME="$(/usr/libexec/java_home -v 17)"
    export PATH="$JAVA_HOME/bin:$PATH"
    echo "JAVA_HOME=$JAVA_HOME"
    java -version 2>&1 | head -1
    return 0
  fi

  echo "JDK 17 не найден. Установите:"
  echo "  brew install openjdk@17"
  echo "  export JAVA_HOME=/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home"
  return 1
}

if [ "${BASH_SOURCE[0]}" = "${0}" ]; then
  setup_java17
fi
