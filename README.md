# dsh-deepseek-mascot

> A whale that lives in your harness: it floats in the app, sits on your desktop, and reacts to what the session is actually doing.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![DSH Plugin Hub](https://img.shields.io/badge/listed%20on-dsh--plugin.org-0e7490)](https://dsh-plugin.org/)

![The whale floating on the desktop over other windows](https://raw.githubusercontent.com/makhukovdima-creator/dsh-deepseek-mascot/main/docs/preview.png)

## What changes after installing

- **A whale in the app window.** It floats in the corner, blinks, follows the pointer and hops with a line when you click it.
- **It reads the session.** A message you send starts the busy rock, the end of a turn earns a hop, errors make it worried. No configuration, it just mirrors what the agent is doing.
- **A real desktop pet (Windows).** A separate transparent, always-on-top window draws the same whale over whatever you are working in, so it stays with you outside the app too. Drag it anywhere; it remembers the spot between restarts, snaps to the screen edge and writes its own x/y back after a drag.
- **A right-click menu right on the whale.** *Look* switches the skin (white / blue / black), size from 50 to 150 %, and *Hide* puts it away.
- **A settings page.** *Питомец* in the app settings controls the desktop pet: on/off, size, edge snapping and reset position.
- **Balance in the pet.** If `dsh-wallet-strip` is installed, the desktop pet can show the remaining money under the whale.

## Install

```bash
dsh plugin --profile web add dsh-deepseek-mascot
```

Use your profile name instead of `web` (`desktop` for the desktop application). From source:

```bash
dsh plugin --profile web add github:makhukovdima-creator/dsh-deepseek-mascot
```

Reload the page or restart the host after the first install.

## Platforms

The in-app whale is plain Web, so it works on Windows, macOS and Linux. The **desktop pet is Windows-only**: it is a PowerShell + WinForms window, and the host half silently skips it when `process.platform !== 'win32'` or `pet.ps1` is missing. On other systems you keep the in-app whale and the settings page simply has no effect.

## What it reads, writes and sends

- **Writes** one state file, `~/.dsh/pet/<profile>.json`: visibility, size, edge snapping, the last dragged position, the current mood and skin.
- **Spawns** `powershell.exe` with the bundled `pet.ps1`, only while the pet is visible and only on Windows, with no visible console window.
- **Sends** nothing: no telemetry, no network calls, no account access. The balance line is pushed in by the wallet strip locally; without it the pet draws no figure.
- **Disabling** the plugin removes the whale, the overlay and the `/plugin-api/pet` route, and stops the pet process. The state file stays until you delete it.

## Compatibility

DeepSeek Harness 0.2.x (Web host and desktop app), Node 20 or newer. One host half plus one Web client half; the desktop pet additionally needs Windows PowerShell 5.1 or newer with WinForms, which ships with Windows 10/11.

## Category

Entertainment → Fun interactions / Visuals & audio.

## По-русски

Кит-компаньон: плавает в окне приложения, реагирует на события сессии (занят — качается, конец хода — подскок, ошибка — волнуется), моргает, следит за курсором. На Windows добавляется настоящий питомец на рабочем столе — отдельное прозрачное окно поверх всех окон, которое можно перетаскивать, оно помнит позицию и прилипает к краю. ПКМ по киту: вид (белый/синий/чёрный), размер 50–150 %, скрыть. Настройки — страница «Питомец».

---

This project authorizes [DSH Plugin](https://dsh-plugin.org/) to list this repository and display its plugin information.

## License

[MIT](LICENSE)
