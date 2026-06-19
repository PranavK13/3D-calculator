# 3D Arithmetic Calculator

A transparent 3D calculator built with Three.js that supports basic arithmetic operations with an attractive animated background.

## Features

- 3D interface with rotating, clickable buttons
- Basic arithmetic: +, -, *, /, ^, parentheses
- Transparent glass-like buttons with 3D text effects
- Animated floating symbols and moving background
- Fallback HTML calculator if Three.js is unavailable

## Usage

1. Open `index.html` in a web browser.
2. Click the 3D buttons to build your expression.
3. Click "=" to calculate the result.
4. The display shows the current expression and result.

## Examples

- Simple: Click 5, +, 3, =
- With power: Click 2, ^, 3, =
- Complex: Click (, 4, +, 5, ), *, 2, =

## Files

- `index.html`: HTML page with canvas and fallback UI
- `script.js`: Three.js scene setup, button textures, and calculation logic