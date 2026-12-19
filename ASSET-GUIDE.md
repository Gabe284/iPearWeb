# iPear visual assets

The visual identity uses a near-black forest-green pear, glossy dimensional highlights, and a mint-white eclipse rim with directional light beams.

## Raster assets in the downloadable package

The separately supplied companion asset ZIP contains optimized raster files for direct device use. These raster wallpapers and boot artwork are not yet committed as binary files in this repository:

- `wallpapers/iphone4s-lock-screen-640x960.png` — iPhone 4S lock-screen wallpaper.
- `wallpapers/iphone4s-home-screen-640x960.png` — darker home-screen background for icon-label readability.
- `boot/ipear-boot-screen-640x960.png` — boot-splash artwork preview.
- `icons/apple-touch-icon-114.png` — legacy iPhone 4S Home Screen web clip icon.
- `icons/apple-touch-icon-180.png` — higher-resolution touch icon.
- `favicon.ico` — multi-resolution browser favicon.
- `icons/ipear-navbar-icon-64.png` — compact navbar mark.

## Scalable source artwork in this repository

- `favicon.svg`
- `assets/ipear-home-icon.svg`
- `wallpapers/iphone4s-lock-screen.svg`
- `wallpapers/iphone4s-home-screen.svg`
- `boot/ipear-boot-screen.svg`

The repository includes the actual `favicon.ico` and 114-pixel Apple touch icon at their published paths. The larger device wallpaper and boot artwork raster versions are distributed in the companion ZIP; the SVG versions in this repository are scalable previews/source artwork.

## iPhone 4S notes

The iPhone 4S display is 640 × 960 pixels. These wallpapers are authored at that portrait resolution. iOS may crop or shift wallpaper when applying it, depending on wallpaper zoom and parallax settings.

The boot logo file is artwork, not a universally installable boot-logo payload. Jailbreak boot-logo formats, image naming, transparency rules, and installation methods vary by boot chain and boot-logo package. Do not install it as a firmware image without matching the exact device-specific method.

All artwork was generated for iPearWeb. No Apple or Rockstar logo artwork is embedded. The iPear name and final logo are not legally cleared; see [BRANDING.md](BRANDING.md).


## GitHub Pages deployment

The repository now includes `.github/workflows/pages.yml`, which assembles and deploys the static site when changes reach `main`.

To enable publishing:
1. Open repository Settings → Pages.
2. Set the publishing source to GitHub Actions.
3. Check Actions for the deployment result.

The repository is currently private. GitHub Pages is available for public repositories on GitHub Free; publishing a private repository requires a qualifying paid plan such as Pro, Team, or Enterprise. Do not change this repository's visibility without considering that the published site is public. See the [GitHub Pages availability and limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).

The standard project-site URL, once publishing is enabled, is `https://gabe284.github.io/iPearWeb/`.
