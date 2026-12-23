# Taipan! for Android

A remake of **Taipan!**, the 1982 trading game by Art Canfil that later became a classic terminal game. It's 1860 and you run a small trading firm in Hong Kong. You buy and sell Opium, Silk, Arms and General Cargo between seven ports of the China Sea, while dealing with pirates, storms, a moneylender and a warlord. Retire as a millionaire, or keep trading for a higher score.

The game is a single `index.html`. It plays in any browser and is wrapped as an Android app.

| | |
|---|---|
| Name | Taipan! |
| Package | `nl.vogel.taipan` |
| Version | 1.0 (versionCode 1) |
| Android | minSdk 21 (Android 5.0), targetSdk 34 (Android 14) |
| Screens | phone and tablet, portrait and landscape |
| Permissions | `VIBRATE` only; no internet |

## Screenshots

<table><tr><td align="center" valign="top"><img src="docs/screenshots/taipan-port.png" width="240" alt="Hong Kong, a year and a half in"><br><sub>Hong Kong, a year and a half in</sub></td><td align="center" valign="top"><img src="docs/screenshots/taipan-buy.png" width="240" alt="Buying with the keypad"><br><sub>Buying with the keypad</sub></td><td align="center" valign="top"><img src="docs/screenshots/taipan-map.png" width="240" alt="Choosing a port on the map"><br><sub>Choosing a port on the map</sub></td></tr></table>

<table><tr><td align="center" valign="top"><img src="docs/screenshots/taipan-battle.png" width="240" alt="Pirates!"><br><sub>Pirates!</sub></td><td align="center" valign="top"><img src="docs/screenshots/taipan-retire.png" width="240" alt="Retiring as a millionaire"><br><sub>Retiring as a millionaire</sub></td></tr></table>

<table><tr><td align="center" valign="top"><img src="docs/screenshots/taipan-landscape.png" width="600" alt="Landscape"><br><sub>Landscape</sub></td></tr></table>

## The game

**The rules follow the original** as preserved in Jay Link's terminal version:

- the same price table and port events;
- Elder Brother Wu with his 10% monthly interest, his braves and his emergency loans;
- Li Yuen's protection money, and its wearing off;
- Mc Henry's repairs;
- offers of bigger ships and more guns;
- opium seizures, warehouse theft and muggings;
- battles with Fight, Run or Throw cargo, where the pirates grow stronger every year;
- storms that can blow you off course or sink a damaged ship;
- the original score formula and ratings, from Galley Hand to Ma Tsu.

The original texts ("Bad joss!!", "The buggers got us, Taipan!!!") are kept, in English.

**What is new for the phone:**

- a status panel that always shows the date, money, ship and prices next to your hold and warehouse;
- buttons for every order, a number keypad with quick choices ("Afford", "Fits", "All"), and a map of the China Sea for choosing a port;
- a battle screen with the attacking ships;
- colour themes (green, amber, white, C64), scanlines, sound, vibration and a battle speed setting;
- a high score list and overall statistics;
- automatic saving.

The original battle screen waited only a few seconds for your orders. Here, as on a phone, it waits for you.

**Saving:** the game saves in `localStorage` (key `taipan.v1`) at every port menu and when you set sail. Random numbers come from a seeded generator whose state is saved too. A voyage that is interrupted, for example because Android closed the app, plays out the same way when you resume, so you cannot dodge pirates by restarting.

**Keyboard:** works on tablets and in the browser. Use the first letter of an order (B, S, V, T, Q, R; F, R, T at sea; Y, N), 1–7 for ports, digits, Enter and Backspace for amounts, and Escape for the menu.

## How the app works

- **One activity:** `MainActivity` holds a full-screen `WebView` that loads `file:///android_asset/index.html`, fully offline.
- **WebView settings:** JavaScript and DOM storage are on, `textZoom` is 100 and zooming is off.
- **Back button:** the page recognises `file:` and pushes a history entry when it opens a panel. The back button does `canGoBack()` → `goBack()`, which closes the panel. With nothing left to go back to, the app exits.
- **Pausing:** `onPause` and `onResume` pause and resume the WebView and its JavaScript timers.
- **Rotation:** rotation and other configuration changes are handled through `configChanges`, so the page never reloads.
- **Look:** window, status bar and navigation bar are `#04100a`, with no white flash on start. With targetSdk 34 nothing is drawn behind the system bars, and from Android 9 on nothing falls behind a camera cutout.
- **Icon:** an adaptive icon (a green junk on `#04100a`), plus PNGs for Android 5 to 7.

## Project layout

```
AndroidManifest.xml
assets/index.html                  the game
src/nl/vogel/taipan/MainActivity.java
res/values*/                       theme and colours (v21, v27, v28)
res/drawable/                      adaptive icon background and foreground
res/mipmap-anydpi-v26/             adaptive icon
res/mipmap-*dpi/                   PNG icons for older Android versions
build.sh                           build script, no Gradle
zipalign.py                        minimal zipalign
taipan-release.jks                 signing key (PKCS12, alias "taipan")
keystore-password.txt              password for the key
test/fuzz.js                       presses random buttons for thousands of steps
test/flow.js                       plays a set route: trade, battle, resume, back button, retire
test/screenshots.js                makes the README screenshots
docs/screenshots/                  the README screenshots
```

## Building

No Android Studio or Gradle needed. `build.sh` expects in `~/tools` (or in `$TOOLS`):

- `aapt/package/bin/x64/linux/aapt2`
- `android.jar` (API 34)
- `dx.jar`
- `apksigner.jar`

Then:

```sh
./build.sh
```

The result is `Taipan.apk`, signed with v1, v2 and v3 signatures.

### Making a new version

1. Change `assets/index.html`.
2. In `AndroidManifest.xml`, raise `android:versionCode` and `android:versionName`.
3. Build with the **same** `taipan-release.jks`.

Only then does Android install the update over the old app, keeping scores and the running game.

Certificate SHA-256: `9bd853bc87bde3045dbafebe48d5dd13632a5dd5114e03e98ca03157ebc1a747`

> **Warning:** `taipan-release.jks` and `keystore-password.txt` do **not** belong in a public GitHub repository. Anyone who has both can build an app that poses as your Taipan! and installs over it. Keep them separately, with a backup. Put them in `.gitignore` if you publish the rest of the project.

## Testing

```sh
NODE_PATH=$(npm root -g) node test/fuzz.js 30000     # random play, lists every message seen and any error
NODE_PATH=$(npm root -g) node test/flow.js           # set route with screenshots in test/
NODE_PATH=$(npm root -g) node test/screenshots.js     # remakes docs/screenshots/
```

Both scripts use Playwright with Chromium and open the game via `file://`, as the app does.

## Credits

Based on *Taipan!* by Art Canfil (Mega-Micro Computers, 1982), following the rules of Jay Link's free terminal version. This is a non-commercial hobby remake.
