# Minecraft Hub — Android-приложение

Нативное приложение-обёртка для личного веб-хаба Minecraft Hub.
Пакет: `com.pivo228519.minecrafthub`, название: **Minecraft Hub**, версия: **1.11** (versionCode 12), автор: Pivo228519.

## Что внутри

| Возможность | Как сделано |
| --- | --- |
| Актуальная версия хаба | WebView открывает живой сайт `https://pivo228519.github.io/Minecraft-Hub-For-personal-use-/`. Обновления сайта подхватываются сами, переустановка APK не нужна. |
| Офлайн-режим | Веб-файлы хаба вшиты в `assets/site` (копия сайта на момент сборки, сейчас v10.31). Если при запуске нет сети, приложение сразу открывает вшитую копию с адреса `https://appassets.androidplatform.net/index.html`. Сервис-воркер сайта для вшитой копии отключён. |
| Экран ошибки и таймаут | Пока идёт загрузка, показан экран «Загружаем Minecraft Hub…» вместо чёрной пустоты. Если живой сайт не загрузился за 18 секунд или вернул ошибку сети/HTTP, появляется экран «Не удалось загрузить Minecraft Hub» с кнопками «Повторить» и «Открыть офлайн-копию». При успешной загрузке экран исчезает. |
| Кнопка «Назад» | Внутри шторок хаба закрывает верхнюю шторку (через историю хаба или крестик шторки). На главном экране закрывает приложение. |
| Ярлыки на иконке | Долгое нажатие на иконку: «Инструменты», «Моды», «Мастерская». |
| Поделиться | Кнопка «Поделиться» в приложении открывает системное окно «Поделиться» Android (`Intent.ACTION_SEND`, `text/plain`, `Intent.createChooser`) — ссылку можно отправить в любое приложение. Внутри Telegram шаринг работает по-старому. |
| Скачивание файлов | PNG-скины, `.jar` моды, `.mcaddon` аддоны сохраняются в общую папку **Downloads** через MediaStore. Страница получает от приложения настоящий результат сохранения и показывает успех только после реальной записи файла. Ссылки `blob:` сохраняются без `fetch`, поэтому CSP сайта не мешает. |
| Pull-to-refresh | Потянуть вниз на главном экране (когда страница вверху и шторка закрыта) — обновление. |
| Иконка и сплэш | Adaptive icon для всех плотностей (mdpi…xxxhdpi), тёмный фон, неоновый изометрический куб-блок травы (маджента/циан). Сплэш в цветах хаба. |
| Импорт PNG в мастерской | Работает системный выбор файла. |

## Структура

```
android/
  AndroidManifest.xml
  java/com/pivo228519/minecrafthub/MainActivity.java
  res/                     иконки, темы, сплэш, layout, shortcuts.xml
  tools/make_icons.py      генератор иконки, ярлыков и сплэша (Pillow)
  tools/build.sh           сборка без Gradle: aapt2 → javac → d8 → zipalign → apksigner
  keystore/minecraft-hub.keystore   ключ подписи для будущих обновлений
```

## Сборка

Нужны JDK 17 и Android SDK (platform `android-35`, build-tools `35.0.0`).

```bash
# JDK 17 (Temurin) в ~/tools, Android SDK в ~/android-sdk (cmdline-tools + sdkmanager)
export ANDROID_SDK_ROOT=$HOME/android-sdk
export JAVA_HOME=$HOME/tools/jdk-17.0.21.1+2
bash android/tools/build.sh
# результат: android/build/Minecraft-Hub-1.11.apk
```

Пересобрать иконки: `PYTHONPATH=~/pylib python3 android/tools/make_icons.py`
(нужен Pillow и шрифт PressStart2P в `~/tools/fonts/PressStart2P-Regular.ttf`).

## Подпись (важно для обновлений)

- Keystore: `android/keystore/minecraft-hub.keystore`
- Алиас: `minecrafthub`
- Пароль хранилища и ключа: `minecrafthub2026`

Новые версии APK подписывайте тем же ключом и увеличивайте `VERSION_CODE`/`VERSION_NAME`
в `tools/build.sh` (переменные окружения `VERSION_CODE`, `VERSION_NAME`), тогда APK
установится поверх старого без удаления.

## Релизы

Workflow `.github/workflows/android-release.yml` собирает APK при пуше в `main`
(изменения в `android/**`) и публикует его в GitHub Releases под тегом `android-v1.11`
файлом `Minecraft-Hub-1.11.apk`. Для новой версии поменяйте `TAG`, `APK` и версию в `tools/build.sh`.
