
# Tetris - Mobile & Desktop Web Game

A visually stunning, mobile-friendly Tetris game built with HTML5, CSS, and JavaScript. Features:

- Classic Tetris gameplay: colored blocks, rotation, line clearing, scoring, level progression
- Responsive controls: arrow keys and on-screen buttons (left, right, rotate, soft drop)
- Score bonus for soft drop
- Game over detection with red loss line
- Next piece preview
- Beautiful animated backgrounds:
	- S-shaped and elliptical particle streams (left/right)
	- Glowing galaxy-style effects
	- Helical sine/cosine wave pattern
- Fully responsive for desktop and mobile

## How to Run Locally

1. Clone/download this repo
2. Open `index.html` in your browser
	 - Or run a local server for best results:
		 ```bash
		 python3 -m http.server 8000
		 # then open http://localhost:8000
		 ```

## Controls

- **Desktop:**
	- Arrow keys: move, rotate, soft drop
	- Space: hard drop
	- Start/Pause buttons in sidebar
- **Mobile:**
	- On-screen buttons: left, right, rotate, soft drop

## Features

- Colored tetrominoes with smooth movement and wall kicks
- Score, lines, and level display
- Game over overlay and restart
- Animated backgrounds (particles, waves, galaxy)
- Responsive design for all screen sizes

## To Publish on GitHub

1. Initialize git and commit your files:
	 ```bash
	 git init
	 git add .
	 git commit -m "Initial commit: Tetris web game"
	 ```
2. Create a new repo on GitHub (https://github.com/new)
3. Add your remote and push:
	 ```bash
	 git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
	 git branch -M main
	 git push -u origin main
	 ```

---

Enjoy playing and customizing your Tetris game!
