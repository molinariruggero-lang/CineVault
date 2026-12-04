#!/usr/bin/env bash
set -Eeuo pipefail

sdk="${ANDROID_HOME:?}"
adb="$sdk/platform-tools/adb"
emulator="$sdk/emulator/emulator"
sdkmanager="$sdk/cmdline-tools/latest/bin/sdkmanager"
avdmanager="$sdk/cmdline-tools/latest/bin/avdmanager"
if [[ ! -x "$sdkmanager" ]]; then
  sdkmanager="$(find "$sdk/cmdline-tools" -type f -path '*/bin/sdkmanager' -print | sort -V | tail -n 1)"
  avdmanager="$(dirname "$sdkmanager")/avdmanager"
fi
avd_name="drlode-tablet-ci"
system_image="system-images;android-35;google_apis;x86_64"
# Keep avdmanager and emulator pointed at the same AVD registry.
export ANDROID_AVD_HOME="$RUNNER_TEMP/android-avds"
mkdir -p "$ANDROID_AVD_HOME"
avd_log="$RUNNER_TEMP/avdmanager.log"
emulator_log="$RUNNER_TEMP/emulator.log"
mkdir -p "$RUNNER_TEMP"
emu=""

cleanup() {
  if [[ -n "$emu" ]]; then
    kill "$emu" 2>/dev/null || true
    wait "$emu" 2>/dev/null || true
  fi
}
on_error() {
  local status=$?
  trap - ERR
  echo "::group::Android tablet smoke diagnostics"
  echo "--- AVD manager ---"
  if [[ -f "$avd_log" ]]; then tail -n 100 "$avd_log"; fi
  echo "--- AVD registry ---"
  echo "ANDROID_AVD_HOME=$ANDROID_AVD_HOME"
  find "$RUNNER_TEMP" "$HOME/.android" -maxdepth 5 -name "$avd_name.ini" -print 2>/dev/null || true
  timeout 15 "$avdmanager" list avd -c 2>&1 || true
  echo "--- Emulator ---"
  if [[ -f "$emulator_log" ]]; then tail -n 160 "$emulator_log"; fi
  echo "--- ADB devices ---"
  timeout 15 "$adb" devices -l 2>&1 || true
  echo "--- Recent Android logcat ---"
  timeout 20 "$adb" logcat -d -t 200 2>&1 || true
  echo "::endgroup::"
  exit "$status"
}
trap cleanup EXIT
trap on_error ERR

test -x "$sdkmanager" && test -x "$avdmanager"

"$sdkmanager" --sdk_root="$sdk" "platform-tools" "emulator" "$system_image"
test -x "$adb" && test -x "$emulator"
test -e /dev/kvm
# Hosted runner only; grant the CI process access to hardware acceleration.
sudo chmod 666 /dev/kvm

# Select a known tablet profile explicitly. Without --device, avdmanager can
# stop at its interactive custom-hardware prompt in non-interactive CI.
echo "[smoke] Creating Pixel Tablet AVD..."
timeout 120 "$avdmanager" create avd --force --name "$avd_name" \
  --package "$system_image" --device "pixel_tablet" >"$avd_log" 2>&1
test -s "$ANDROID_AVD_HOME/$avd_name.ini"
test -d "$ANDROID_AVD_HOME/$avd_name.avd"
"$avdmanager" list avd -c > "$RUNNER_TEMP/avd-list.txt"

echo "[smoke] Starting Android emulator..."
"$emulator" -avd "$avd_name" -no-window -no-audio -no-boot-anim \
  -no-snapshot-load -no-snapshot-save -wipe-data \
  -gpu swiftshader_indirect -skin 1600x1000 -memory 3072 \
  >"$emulator_log" 2>&1 &
emu=$!

echo "[smoke] Waiting for ADB..."
timeout 180 "$adb" wait-for-device
boot_completed=0
for _ in $(seq 1 120); do
  boot_completed="$(timeout 10 "$adb" shell getprop sys.boot_completed 2>/dev/null | tr -d '\r' || true)"
  if [[ "$boot_completed" == "1" ]]; then break; fi
  sleep 3
done
test "$boot_completed" = "1"

"$adb" shell input keyevent 82
"$adb" install -r android-preview/DrLode-Videoteca-7.0-preview-debug.apk
"$adb" shell am start -W -n app.drlode.videoteca/.MainActivity

app_pid=""
for _ in $(seq 1 30); do
  app_pid="$("$adb" shell pidof app.drlode.videoteca | tr -d '\r' || true)"
  if [[ -n "$app_pid" ]]; then break; fi
  sleep 2
done
test -n "$app_pid"

for rotation in 0 1; do
  "$adb" shell settings put system accelerometer_rotation 0
  "$adb" shell settings put system user_rotation "$rotation"
  sleep 4
  test -n "$("$adb" shell pidof app.drlode.videoteca | tr -d '\r')"
  "$adb" shell uiautomator dump /sdcard/drlode-window.xml
  "$adb" pull /sdcard/drlode-window.xml "$RUNNER_TEMP/drlode-window-$rotation.xml"
  grep -q 'Dr.Lode Videoteca' "$RUNNER_TEMP/drlode-window-$rotation.xml"
  grep -q 'Collegati' "$RUNNER_TEMP/drlode-window-$rotation.xml"
done

"$adb" uninstall app.drlode.videoteca
echo "[smoke] Tablet install, launch, rotation and UI checks passed."
