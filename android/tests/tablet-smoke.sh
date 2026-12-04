#!/usr/bin/env bash
set -euo pipefail
sdk="${ANDROID_HOME:?}"
adb="$sdk/platform-tools/adb"
emulator="$sdk/emulator/emulator"
avdmanager="$sdk/cmdline-tools/latest/bin/avdmanager"
sdkmanager="$sdk/cmdline-tools/latest/bin/sdkmanager"
if [[ ! -x "$sdkmanager" ]]; then
 sdkmanager="$(find "$sdk/cmdline-tools" -type f -path '*/bin/sdkmanager' -print | sort -V | tail -n 1)"
 avdmanager="$(dirname "$sdkmanager")/avdmanager"
fi
test -x "$sdkmanager" && test -x "$avdmanager"
"$sdkmanager" --sdk_root="$sdk" "platform-tools" "emulator" "system-images;android-35;google_apis;x86_64"
test -e /dev/kvm
# Hosted runner only; grant current CI process access, no changes to user devices.
sudo chmod 666 /dev/kvm
echo no | "$avdmanager" create avd --force --name drlode-tablet-ci --package "system-images;android-35;google_apis;x86_64"
"$emulator" -avd drlode-tablet-ci -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader_indirect -skin 1600x1000 -memory 2048 > "$RUNNER_TEMP/emulator.log" 2>&1 &
emu=$!
trap 'kill "$emu" 2>/dev/null || true' EXIT
timeout 240 "$adb" wait-for-device
for i in $(seq 1 90); do
 if [[ "$("$adb" shell getprop sys.boot_completed | tr -d '\r')" == 1 ]]; then break; fi
 sleep 3
done
test "$("$adb" shell getprop sys.boot_completed | tr -d '\r')" = 1
"$adb" shell input keyevent 82
"$adb" install -r android-preview/DrLode-Videoteca-7.0-preview-debug.apk
"$adb" shell am start -W -n app.drlode.videoteca/.MainActivity
"$adb" shell settings put system accelerometer_rotation 0
for rotation in 0 1; do
 "$adb" shell settings put system user_rotation "$rotation"
 sleep 4
 "$adb" shell pidof app.drlode.videoteca
 "$adb" shell uiautomator dump /sdcard/drlode-window.xml
 "$adb" pull /sdcard/drlode-window.xml "$RUNNER_TEMP/drlode-window-$rotation.xml"
 grep -q 'Dr.Lode Videoteca' "$RUNNER_TEMP/drlode-window-$rotation.xml"
 grep -q 'Collegati' "$RUNNER_TEMP/drlode-window-$rotation.xml"
done
"$adb" uninstall app.drlode.videoteca
