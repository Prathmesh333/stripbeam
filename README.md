# Plain LED

An ad-free, offline Android LED strip remote, with a browser UI preview. No accounts, billing, advertising libraries or network permission. The native app reuses BeamBlaster's MIT-licensed NEC encoder; its licence is in `android/LICENSE`.

## Use the phone app

Connect an Android phone with USB debugging enabled and approve this computer. Run:

```powershell
. .\scripts\android-env.ps1
.\scripts\build-android.ps1
adb install -r .\android\app\build\outputs\apk\debug\app-debug.apk
adb shell am start -n app.plainled.remote/.MainActivity
```

Select the profile matching your physical remote. Point the phone's emitter at the LED receiver, tap On, then Red. Try the alternate 24-key profile or the 44-key profile if needed. Transmission does not confirm the strip received the signal. The phone must have a real IR emitter; Android checks it at runtime. No pairing or IR scanning is involved.

The app has power, relative brightness, named colours and the effects provided by the selected controller. The selected profile persists on the device. DIY keys recall colours already stored in a 44-key controller. Open More controls in the 44-key profile to find RGB adjustments, speed controls and DIY keys.

## Browser preview

```powershell
npm start
```

Open http://localhost:4173. A normal browser cannot use the phone's internal IR blaster. Installing a browser shortcut does not add this capability. Only the packaged Android app provides the native bridge. The preview server is for a trusted local network; it has no authentication. Stop it with Ctrl+C when finished.

## Build on another machine

Install JDK 21, Android SDK Platform 35, Build Tools 35.0.0 and Platform Tools. Set JAVA_HOME and ANDROID_HOME, or open the android directory in Android Studio and select the installed SDK and JDK 21 for Gradle. From the android directory, run gradlew.bat assembleDebug on Windows or bash gradlew assembleDebug on macOS/Linux.

## Local Windows setup on D:

Run `scripts/open-studio.ps1` to open the native project. Android Studio is in `D:\Android\android-studio`; SDK, JDK 21, Gradle cache, Android user data and Studio caches/configuration are under `D:\Android`. Studio uses its bundled JBR 25; the project's Gradle build uses JDK 21 for Gradle 8.11 compatibility. Existing global JAVA_HOME is not replaced.

## Verification

```powershell
npm test
npm run test:ui
.\scripts\build-android.ps1
```

Run `npm ci` before running UI tests. UI tests use the installed Microsoft Edge and a running `npm start` server. Native unit tests check NEC encoding. Physical IR and profile compatibility need testing against your strip; automated browser mocks cannot verify hardware.

See `GITHUB_COMPARISON.md` for the choice of upstream code.

## Effects and hardware

Use Colour loop to step through seven colours. Keep the phone pointed at the receiver. Tap Colour loop again to stop. A manual command also stops the loop. The loop stops when the app leaves the foreground.

Choose the 40-key profile only for a matching remote. Its listed effects and white-light adjustments use the receiver's own commands. USB control requires a controller that exchanges data over USB and a supported protocol. Check the controller label or manual for built-in music modes.
