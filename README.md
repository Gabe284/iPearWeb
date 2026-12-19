# iPearWeb

**iPearWeb is the firmware-development and installation portal for the iPhone 4S.** Its target is iPhone4,1 / N94AP / Apple A5 (S5L8940X) / ARMv7, using iOS 9.3.6 build 13G37 as the stock reference baseline.

## Website

- [Firmware overview](https://gabe284.github.io/iPearWeb/)
- [Browser installer](https://gabe284.github.io/iPearWeb/install/)
- [Device compatibility](https://gabe284.github.io/iPearWeb/device.html)

The site focuses on firmware release status, target compatibility, browser preflight, installation requirements and development workstreams. The pear mark is retained as a small brand identifier; artwork showcases and wallpaper/boot-image galleries are not part of the firmware interface.

## Firmware source

The engineering source and build pipeline are maintained separately:

- [iphone4skernel repository](https://github.com/Gabe284/iphone4skernel)
- [Custom kernel and IPSW build plan](https://github.com/Gabe284/iphone4skernel/blob/main/docs/custom-ipsw-build-plan.md)
- [Project milestones](https://github.com/Gabe284/iphone4skernel/blob/main/docs/project-milestones.md)
- [Project punchlist](https://github.com/Gabe284/iphone4skernel/blob/main/docs/project-punchlist.md)
- [Target validation](https://github.com/Gabe284/iphone4skernel/blob/main/docs/target-validation.md)

The kernel project currently has no completed replacement A5 kernel or validated custom IPSW. The public firmware manifest therefore reports development status and disables installation.

## Current site capabilities

- Browser-side device hints and capability reporting.
- Firmware status loaded from `firmware/manifest.json` using XMLHttpRequest for legacy Safari compatibility.
- A guided installer preflight page.
- A separate device compatibility page.
- GitHub Pages deployment through Actions.
- CI validation of JavaScript syntax, the firmware manifest, and every local HTML link/asset reference.

## What is not implemented

- Exact USB hardware discovery and ProductType verification.
- iPhone 4S DFU/recovery transport.
- A local host bridge or on-device daemon.
- Firmware download, restore, or flash operations.

The installer must remain fail-closed until an exact-target custom IPSW has published hashes and provenance, has passed structural and restore-path validation, and has booted on physical iPhone4,1 hardware. A tested USB transport and a fresh hardware identity check are also required.

## Documentation

- [Installer architecture](INSTALLER.md)
- [Device identity and release contract](DEVICE-INSTALLER.md)
- [Browser/device intercommunication status](INTEROP-STATUS.md)
- [Branding and preliminary rights review](BRANDING.md)

## Development

The website uses plain HTML, CSS and ES5-compatible JavaScript. It avoids front-end frameworks and does not request USB permissions during browser preflight. The GitHub Pages workflow builds only the firmware-relevant public website files; original artwork source files and design notes remain in the repository but are not presented as user-facing website content.
