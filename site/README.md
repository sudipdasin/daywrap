# DayWrap v10.0 — Public Website

The public site uses **01 // Amber Cream** as its default. Terracotta, Cobalt and Sage are coordinated colourways; they retain the same page layout, typography, spacing and reference-character composition.

## Hero experience
- The monk artwork is cropped directly from the approved `Web Layout.png.png` reference. Its face, glasses, robe, seated pose, proportions and woven mat are not re-modelled or replaced.
- The exact artwork is rendered on a subdivided WebGL plane with restrained shader-driven body breathing and minute head movement (a 2.5D treatment, deliberately preserving the source character).
- A pixel-quantized GLSL halo adds a subtle animated shimmer around the head.
- The reference's two botanical leaf designs are extracted as textured sprites and instantiated as independently falling, rotating 3D planes.
- Theme changes preserve the same reference artwork and layout while updating the halo and subtle robe tint.

The 3D renderer is dynamically loaded from the Three.js jsDelivr CDN. A network connection is therefore required for the WebGL monk to initialize. If WebGL initialization fails, the page reports that clearly rather than silently substituting a vector illustration.

## Included files
- `index.html` — responsive public showcase, theme selector, live demo and download links.
- `styles.css` — shared layout and four light colourways.
- `app.js` — interactive site logic, WebGL scene, GLSL shaders, 3D leaf animation and data demos.
- `assets/daywrap-mark.svg` — brand mark.
- `assets/hero/reference-monk.png` — approved reference character artwork.
- `assets/hero/leaf-gold-left.png` and `assets/hero/leaf-gold-right.png` — reference leaf sprites.
- `downloads/daywrap-v10.0-io-fixed.zip` — bundled extension archive.

## Local preview
Run from this directory:
```bash
python3 -m http.server 8080
```
Then open `http://localhost:8080` in a WebGL-capable browser with internet access.
