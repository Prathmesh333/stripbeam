# GitHub bases checked

| Project | Source findings | Reuse decision |
| --- | --- | --- |
| [BeamBlaster](https://github.com/SaugatEDITH/BeamBlaster) | Java Android; MIT; NEC/Pronto utilities, SQLite remotes. Source includes release-signing configuration that assumes private keys exist, mixed Room versions, and a TV-focused flow. | Selected for its small reusable NEC encoder and Gradle wrapper. Build/configuration and LED UI rebuilt; original licence retained. |
| [Android IR Blaster](https://github.com/iodn/android-ir-blaster) | Flutter; GPL-3.0; internal/USB/audio IR, protocol encoders, import/export, widgets. Far broader scope and dependencies. | Strong existing option and future reference. No code copied into the MIT adaptation. |
| [rgb-led-control](https://github.com/razzat008/rgb-led-control) | Expo/React Native; Kotlin Pronto IR module. No licence file found in checkout. | Evaluated, no code copied. |

Clones are in `upstream/`, with each origin and commit preserved in its own Git metadata. Inspected revisions: BeamBlaster `a84352ecc9238220523cc002eab2ed2ff0d21353`; Android IR Blaster `a1bb2cd03f23d3fa55419d3966821a5cfd94592c`; rgb-led-control `598456d533b0d38b345d3b60a8c0324bfa8f286b`.

Included features: 24-key RGB standard and alternate profiles, 44-key RGB profile, power, brightness steps, named colours, controller effects, profile persistence, honest emitter detection, browser preview, local-only Android assets. NEC command facts were checked against WLED's `wled00/ir_codes.h`; the UI and profile mapping implementation are original.

Useful next additions after real-strip testing: more verified controller profiles, favourites, guided profile matching, import/export of custom codes, home-screen shortcuts. USB dongles require device-specific protocols; a phone's camera/proximity sensor cannot substitute for an IR transmitter. IR transmission provides no acknowledgement from the strip.
