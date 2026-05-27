#!/bin/bash
# Сброс ADB и освобождение порта 5037 (macOS)
set -e
echo "Останавливаем ADB..."
adb kill-server 2>/dev/null || true
pkill -9 adb 2>/dev/null || true
sleep 1
echo "Запускаем ADB..."
adb start-server
echo ""
echo "Подключённые устройства:"
adb devices -l
echo ""
echo "Если статус 'unauthorized' — на телефоне нажмите 'Разрешить отладку по USB'."
