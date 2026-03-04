# Pixel Voxel Heart

An interactive 3D pixel-art heart animation built with Three.js.

## Demo

A full-screen WebGL scene featuring:
- A **3D voxel heart** built from colored cubes using a pixel-map grid
- A **rainbow trail** flowing behind the heart with wave animation
- **Floating pixel hearts** drifting across the background
- A **starfield** scrolling through the scene
- **Mouse-tracking rotation** — the heart follows your cursor
- **Click/tap to turbo** — hold mouse down to speed up the entire scene

## Tech Stack

- [Three.js r128](https://threejs.org/) (via CDN)
- Vanilla HTML/CSS/JS — no build step required

## Usage

Open `index.html` in a browser. No server or dependencies needed.

```bash
open index.html
```

## Interaction

| Action | Effect |
|--------|--------|
| Move mouse | Heart rotates to follow cursor |
| Click & hold | Scene speeds up (turbo mode) |
| Release | Scene returns to normal speed |
| Touch (mobile) | Same as click |
