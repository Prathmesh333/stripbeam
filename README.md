<img src="web/logo.svg" width="72" alt="StripBeam IR Beacon logo">

# StripBeam

StripBeam is a free Android remote for red, green, and blue (RGB) LED strips. It sends infrared (IR) commands through the phone's built-in IR emitter. The app works offline and has no ads, accounts, or subscriptions.

**Why StripBeam?** “Strip” identifies the lights. “Beam” refers to the infrared signal from the phone to the strip's receiver.

## Download

[![Download Android APK](docs/download-apk.svg)](https://github.com/Prathmesh333/stripbeam/releases/latest/download/StripBeam.apk)

Use the button above to download the latest signed APK. No GitHub account is required. You can also [download the copy stored in the repository](https://github.com/Prathmesh333/stripbeam/raw/refs/heads/main/StripBeam.apk) or [view the release notes and checksum](https://github.com/Prathmesh333/stripbeam/releases/latest).

Open the APK on your Android phone to install it. If an earlier debug build is installed, Android requires you to remove that build before installing the signed release. Removing the debug build clears its settings.

## What it controls

- Turn the strip on or off.
- Increase or decrease brightness.
- Select colours and effects from the remote profile.
- Use the remote with a true-black background and glass-style buttons.
- Use **Colour loop** to cycle through seven colours. Tap the button again to stop the loop. A manual command also stops the loop.

## Compatibility

Use an Android phone running Android 7.0 or later with a built-in IR emitter. The strip must have a compatible IR receiver. StripBeam includes two 24-key RGB profiles, a 40-key RGB profile, and a 44-key RGB profile. Available controls depend on the profile and the receiver.

StripBeam sends one-way IR signals. The app cannot identify the receiver or confirm that the strip received a command. Bluetooth, Wi-Fi, USB control, and microphone modes are outside the current feature set.

## Use the app

1. Select the profile that matches your remote.
2. Point the phone's IR emitter at the strip's receiver.
3. Tap **On**.
4. Tap a colour to check the response.

If the strip does not respond, move the phone closer to the receiver. For a 24-key remote, try the alternate profile. During **Colour loop**, keep the phone pointed at the receiver.

## Build and install

Install JDK 21, Android SDK Platform 35, Android SDK Build Tools 35.0.0, and Android Platform Tools. Set `JAVA_HOME` and `ANDROID_HOME`, or configure the SDK and Gradle JDK in Android Studio. Open the `android` directory in Android Studio.

From the repository root, build the debug APK on Windows:

```powershell
cd android
.\gradlew.bat testDebugUnitTest assembleDebug
```

On macOS or Linux, run `./gradlew testDebugUnitTest assembleDebug` from the `android` directory.

Enable USB debugging on the phone. Connect the phone to the computer and approve the debugging prompt. From the `android` directory, install the APK:

```sh
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

Install debug builds over a build signed with the same debug key to keep your settings. For a regular installation, use the signed APK above.

## Preview and test the interface

From the repository root, install the development dependencies and start the preview:

```sh
npm ci
npm start
```

Open [localhost:4173](http://localhost:4173). The browser preview cannot send infrared signals.

Run `npm test` for the IR command tests. With the preview server running, run `npm run test:ui` for interface tests in Microsoft Edge.

## Credits

StripBeam uses the NEC encoder from [BeamBlaster](https://github.com/SaugatEDITH/BeamBlaster) under its [MIT license](android/LICENSE). Remote profile commands come from the [WLED IR code tables](https://github.com/wled/WLED/blob/main/wled00/ir_codes.h).

## License

The [StripBeam Personal Use License](LICENSE.txt) permits free personal use. Repackaging, redistribution, resale, and app-store uploads require written permission. You can share the link to the official release. The BeamBlaster encoder retains its MIT license.
