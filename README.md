# iPearWeb

A lightweight web portal project for legacy-device workflows, designed with the iPhone 4S and iOS 9.3.6 in mind.

## Brand assets

The iPear identity uses a glossy, near-black forest-green pear, dimensional highlight/shadow layers, and mint-white eclipse lighting. The stem remains fixed; the leaf moves between left and right states on hover/focus. The bite is revealed interactively and can be locked by tapping/clicking.

- [Interactive website](index.html)
- [3D-style pear emblem source](assets/ipear-mark.svg)
- [Website home icon](assets/ipear-home-icon.svg)
- [Scalable favicon](favicon.svg)
- [iPhone 4S lock-screen artwork](wallpapers/iphone4s-lock-screen.svg)
- [iPhone 4S home-screen artwork](wallpapers/iphone4s-home-screen.svg)
- [Boot-screen artwork preview](boot/ipear-boot-screen.svg)
- [Device asset guide](ASSET-GUIDE.md)
- [Branding and preliminary rights review](BRANDING.md)

The repository contains a multi-resolution `favicon.ico` and an actual 114×114 PNG touch icon for iPhone 4S-era Home Screen installation. The separately supplied downloadable asset package contains full-resolution 640×960 PNG wallpapers and boot artwork; those raster wallpaper/boot files are not yet stored in this Git repository.

## Firmware installer

The firmware-first website now opens with [Install iPear](install/), a browser-guided installation experience for the iPhone 4S. It checks desktop-browser and secure-context capabilities, reads the public [firmware release manifest](firmware/manifest.json), and explains each installation stage. Firmware download and flashing remain disabled until the separate [iphone4skernel](https://github.com/Gabe284/iphone4skernel) project produces a matching, validated custom IPSW and the iPhone 4S USB transport is tested. See [INSTALLER.md](INSTALLER.md) for the installer architecture and release gates.

Open [Device setup](device.html) to see browser-reported device hints and compatibility.

## Browser/device integration

See [INTEROP-STATUS.md](INTEROP-STATUS.md) for the browser/device communication audit, legacy Safari capabilities, proposed host bridge/device daemon architecture, security requirements, and milestone checklist.

## Compatibility

The website uses plain HTML, CSS, JavaScript and inline SVG. It avoids frameworks and has Flexbox fallbacks for older Safari. Hover/focus previews are supplemented by click/tap activation for touch devices.

## Status

- Brand concept: exploratory; not trademark-cleared.
- Website shell: implemented.
- Device raster package: prepared; see the companion asset ZIP.
- GitHub Pages workflow: `.github/workflows/pages.yml` (requires Pages to be enabled in repository Settings).

Do not treat the current name or mark as legally cleared for commercial use. Review [BRANDING.md](BRANDING.md) before public or commercial launch.
