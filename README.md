# Everest POS (post-terminal)

MVP кассы для ООО «Эверест» — Expo SDK 56, React 19, **SQLite на устройстве**, NativeWind, FlashList.

## `Unable to run simctl` (Mac)

Expo проверяет iOS Simulator даже при `bun run android`. Сейчас активны только **Command Line Tools**, а `simctl` есть только в **Xcode.app**.

**Один раз в терминале:**

```bash
sudo xcodebuild -license accept
sudo xcode-select -s /Applications/Xcode.app/Contents/Developer
```

Скрипты `start` / `android` / `ios` уже подставляют `DEVELOPER_DIR` через `scripts/with-xcode.js`. После команд выше предупреждение исчезнет. Для **только Android** оно не блокирует запуск на эмуляторе.

## Metro + NativeWind (Expo SDK 56)

При ошибке `Cannot read properties of undefined (reading 'addedFiles')` после правок стилей применяется патч `patches/react-native-css-interop+0.2.4.patch` (запускается автоматически через `postinstall`). После `bun install` перезапустите Metro: `bunx expo start -c`.

## Быстрый старт

```bash
cd post-terminal
bun install
bunx expo start -c
```

## Локальная база SQLite (основной режим)

**Интернет и Supabase не нужны.** Все данные на телефоне: пользователи, товары, продажи, приходы.

**Демо-вход при первом запуске:**

| Поле | Значение |
|------|----------|
| Email | `admin@everest.ru` |
| Пароль | `admin123` |

Роль — администратор. В каталоге уже 3 тестовых товара.

Новые сотрудники — **Регистрация** (роль «Кассир»). Админ может менять роли в разделе «Пользователи».

**Важно:** каждый телефон — **своя** база. Другая касса не видит продажи с этого аппарата (для общего склада нужен облачный сервер — см. `supabase/full-setup.sql`).

Сброс данных: удалить приложение с телефона и установить снова (или «Очистить данные» в настройках Android).

## Почему сборка APK ~10–15 минут

JS-код кассы маленький, но **release APK** тянет тяжёлый нативный стек:

| Что | Время (примерно) |
|-----|------------------|
| **react-native-reanimated** + **worklets** — C++ под 4 архитектуры | ~4–6 мин |
| **expo-modules-core** — CMake по ABI | ~2–3 мин |
| **Metro bundle** release | ~30 с |
| **Lint** всех модулей Expo/RN | ~1–2 мин |

Итого в логе Gradle ~**690 с** — это нормально для Expo SDK 56 + Reanimated, не баг проекта.

**Ускорение:**

- В `app.config.ts` включено `abiFilters: ["arm64-v8a"]` — только процессоры реальных телефонов (TECNO и т.д.), не эмулятор x86.
- **Повторная** сборка без `prebuild --clean` — часто **2–4 мин** (кэш Gradle).
- Для разработки: `bun run start` + Expo Go, без APK.
- Debug быстрее: `bun run build:apk:debug` (если уже есть папка `android/`).

## Supabase (опционально, не используется приложением)

SQL в `supabase/full-setup.sql` — только если позже вернёте облачный backend. Сейчас приложение его **не вызывает**.

## Производительность

- **FlashList v2** — виртуализированные списки каталога, корзины и отчётов
- **TanStack Query** — кэш запросов (30 с stale time)
- **Zustand + useShallow** — селективные подписки корзины
- **React Compiler** — включён в `app.json` (`experiments.reactCompiler`)
- **Checkout RPC** (`checkout_order`) — заказ, позиции и списание остатков в **одной** транзакции на сервере
- **Кэш каталога** — после продажи/прихода остатки обновляются локально без полной перезагрузки списка товаров
- **Prefetch** — каталог подгружается при входе в кассу/админку
- **История приходов** — один вложенный `select` вместо двух запросов

## Android: `read ETIMEDOUT` и падение Expo CLI

Часто после строки `Android Bundled …` и `Opening exp://… on TECNO_…` — **Metro уже собрал проект**, падает только CLI при попытке **сам открыть** приложение на телефоне. Это сеть/ADB, не ошибка SQLite или кода.

**Не запускайте:**

```bash
bun expo start --android   # ← часто даёт ETIMEDOUT и exit code 7
```

**Запускайте так:**

```bash
bun run start
# то же: bun run android
```

1. Дождитесь QR и `Metro waiting on exp://192.168.x.x:8081`.
2. На телефоне откройте **Expo Go** (установите с Play Store заранее).
3. Введите URL из терминала или отсканируйте QR.
4. Mac и телефон — **одна Wi‑Fi**; USB-отладка не обязательна для Expo Go по Wi‑Fi.

**Лучший вариант для SQLite-кассы (без Metro и Expo Go):** установите собранный APK:

```bash
adb install build/post-terminal-release.apk
# или ваш build-*.apk из корня проекта после eas-local
```

В release APK всё локально, интернет не нужен.

Старый облачный APK (Expo Go / старая сборка): https://expo.dev/artifacts/eas/pRg72DUiXhpRzPBDMKpKKL.apk — пересоберите после перехода на SQLite.

### `device unauthorized` (ADB)

На телефоне: Настройки → Для разработчиков → Отладка по USB → при подключении нажмите **Разрешить**.

```bash
bun run adb:fix
adb devices
```

## Android: UnknownHostException / нет сети к Supabase

Ошибка `Unable to resolve host "*.supabase.co"` — **эмулятор не видит интернет/DNS**, не ошибка кода.

1. **Cold Boot** эмулятора: AVD Manager → ▼ → Cold Boot Now  
2. В эмуляторе: **Settings → Network** — интернет включён; **Private DNS → Off**  
3. На Mac: отключите **VPN**; перезапустите `bun run android`  
4. Проверка в терминале: `adb shell ping -c 3 8.8.8.8` и `adb shell ping -c 3 google.com`  
5. Надёжнее: **физический телефон** + Expo Go, та же Wi‑Fi сеть что и Mac  

После смены `.env` перезапустите Metro с очисткой кэша: `bunx expo start -c --android`

Ключ API: в Supabase Dashboard → API Keys можно использовать **Publishable** (`sb_publishable_...`) или **Legacy anon** (`eyJ...`).

## Локальная сборка APK (без очереди EAS)

Нужны: **Android SDK**, **JDK 17** (обязательно — Java 25 ломает Gradle), `ANDROID_HOME`.

### Ошибка `JvmVendorSpec IBM_SEMERU` / `IBM_SEMERU`

Сборка шла на **Java 25**. Нужен **JDK 17**:

```bash
brew install openjdk@17
export JAVA_HOME=/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home
export PATH=$JAVA_HOME/bin:$PATH
java -version   # должно быть 17.x
```

Скрипты `build:apk*` подключают JDK 17 автоматически через `scripts/setup-java17.sh`.

### Ошибка `expo doctor` / flash-list

Исправлено: `@shopify/flash-list@2.0.2` + `expo-build-properties` (Java 17 в Gradle).

```bash
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$ANDROID_HOME/platform-tools:$PATH
```

### Вариант A — Gradle (проще, без EAS worker'ов)

```bash
cd post-terminal
bun run build:apk
```

APK появится в `build/post-terminal-release.apk`.

Для тестовой debug-сборки (быстрее, без release-подписи):

```bash
bun run build:apk:debug
```

→ `build/post-terminal-debug.apk`

### Вариант B — EAS локально (тот же preview APK, но на вашем Mac)

```bash
bun run build:apk:eas-local
```

Использует профиль `preview` из `eas.json` (`buildType: apk`). Нужны установленные Android SDK + JDK.

### Если `assembleRelease` падает из‑за подписи

Используйте debug: `bun run build:apk:debug` — APK ставится на телефон так же, только debug-подпись.

## Роли

| Роль    | Маршрут      |
|---------|--------------|
| admin   | `/(admin)`   |
| cashier | `/(cashier)` |
