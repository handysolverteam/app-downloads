// Install and troubleshooting help for the Clockwork desktop app (the row with app_key "clockwork").
// `text` in backticks is shown as a command or a button name.
export const GUIDE = {
  windows: {
    install: [
      "Download the Installer (.exe) and double-click it.",
      "Follow the setup, then open Clockwork from the Start menu or the desktop shortcut.",
      "Sign in with the same account you use on the website.",
      "When you clock in, choose `Entire screen`, click your screen, then `Share`.",
    ],
    problems: [
      ["\"Windows protected your PC\"", "Click `More info`, then `Run anyway`. It appears because the app is for our team only and has no paid Microsoft certificate."],
      ["The browser blocks or warns about the download", "Open the browser's Downloads list, choose the `…` menu next to the file, then `Keep` (and `Keep anyway` if asked)."],
      ["Antivirus removes or blocks the installer", "Allow the file in your antivirus, or ask your admin."],
      ["\"Clockwork can't start\" (port is in use)", "Close any other Clockwork in Task Manager, or restart the computer, then open it again."],
      ["Google sign-in opens the browser", "That is expected. Keep Clockwork open, sign in in the browser, then switch back to the app."],
      ["The taskbar still shows the old icon", "Unpin Clockwork from the taskbar, open it, then pin it again."],
      ["An update does not install", "Download the newest installer here and run it. You do not need to uninstall first."],
    ],
  },
  mac: {
    promptsTitle: "Messages and settings you may see while using it",
    prompts: [
      ["\"Clockwork would like to record this computer's screen\"", "This is needed for screenshots while your timer runs. Click `Open System Settings`, turn on Clockwork under `Screen & System Audio Recording`, then choose `Quit & Reopen`."],
      ["A reminder that Clockwork can access your screen or bypass the private window picker", "Newer macOS versions repeat this from time to time. Click the button that keeps allowing it, such as `Continue to Allow`."],
      ["\"Clockwork wants to use your confidential information stored in … Safe Storage in your keychain\"", "Clockwork uses this to protect the work saved on your Mac while you are offline. Type your Mac login password and click `Always Allow`. It can appear again after an update."],
      ["\"Clockwork would like to send you notifications\"", "Click `Allow`. To change it later: `System Settings`, `Notifications`, `Clockwork`."],
      ["A purple or orange dot, or a screen recording icon, in the menu bar", "That is macOS showing your screen is being shared. It is expected while your timer runs, and stops when you stop the timer."],
    ],
    install: [
      "Pick the right file: Apple menu, `About This Mac`. \"Chip: Apple M…\" means Apple silicon; \"Processor: Intel\" means Intel.",
      "Open the .dmg and drag Clockwork into `Applications`.",
      "Open Clockwork from Applications and sign in.",
      "When macOS asks, allow `Screen Recording` for Clockwork, then quit it with `Cmd+Q` and open it again.",
    ],
    problems: [
      ["\"Clockwork Not Opened\" or \"Apple could not verify…\"", "Click `Done` (not Move to Bin). Open `System Settings`, `Privacy & Security`, scroll down and click `Open Anyway`, then enter your Mac password."],
      ["There is no \"Open Anyway\" button", "Open Clockwork once more, click `Done`, and go back to Privacy & Security. The button stays for about an hour."],
      ["\"Clockwork is damaged and can't be opened\"", "Open `Terminal`, run `xattr -cr /Applications/Clockwork.app`, then open the app."],
      ["Clockwork says it needs permission, but it is already switched on", "After every update macOS forgets the permission, even though the switch still looks on. Quit Clockwork with `Cmd+Q`, open `Terminal` and run `tccutil reset ScreenCapture com.handysolver.clockwork`. Reopen Clockwork, clock in, click `Open System Settings`, turn on Clockwork, then choose `Quit & Reopen`."],
      ["Only Clockwork's own window (or just the wallpaper) can be shared", "`System Settings`, `Privacy & Security`, `Screen & System Audio Recording`: turn on Clockwork. If it is already on, quit with `Cmd+Q`, run `tccutil reset ScreenCapture com.handysolver.clockwork` in `Terminal`, reopen Clockwork and allow it again."],
      ["Updating", "Download the new .dmg and drag Clockwork into Applications, choosing `Replace`. You may have to allow Screen Recording again."],
    ],
  },
  linux: {
    install: [
      "Ubuntu or Debian (recommended): download the .deb, then in a terminal run `cd ~/Downloads` and `sudo apt install ./Clockwork*.deb`",
      "Other systems: download the AppImage, run `chmod +x Clockwork*.AppImage`, then `./Clockwork*.AppImage`",
      "Open Clockwork, sign in, and when you clock in choose your screen and click `Share`.",
    ],
    problems: [
      ["apt says \"Unable to locate package\"", "Keep the `./` in front of the file name, and run the command in the folder that has the file."],
      ["AppImage: \"error loading libfuse.so.2\"", "Run `sudo apt install libfuse2` (on Ubuntu 24.04 the package is `libfuse2t64`)."],
      ["AppImage: \"SUID sandbox helper binary … not configured correctly\"", "Install the .deb instead. It is set up to run correctly."],
      ["No screen to choose, or screenshots are black", "Log out, click the gear icon on the login screen, choose `Ubuntu on Xorg`, and sign in again."],
      ["Installing an update asks for a password", "That is expected for the .deb. Enter your computer password."],
    ],
  },
};
