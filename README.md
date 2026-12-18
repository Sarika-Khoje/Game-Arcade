# Game Arcade

A small browser-based arcade featuring three games in one neon-inspired interface. Built with vanilla HTML, CSS, and JavaScript—no frameworks or dependencies required.

## Games

- **Neon Snake** — collect food, grow your snake, and try to beat your best score.
- **Tic Tac Toe** — play as X against the computer, which can block your winning moves.
- **Jungle Run** — dodge obstacles, jump or slide, and collect coins as you run.

Best scores and Tic Tac Toe win counts are saved in your browser using `localStorage`.

## Play locally

1. Clone or download this repository.
2. Open `index.html` in a modern browser.

Alternatively, serve the files locally:

```bash
python3 -m http.server 8000
```

Then visit [http://localhost:8000](http://localhost:8000).

## Controls

### Neon Snake

- Move with the **arrow keys** or **WASD**.
- Use the on-screen direction buttons on touch devices.
- Select **Pause** to pause or resume.

### Tic Tac Toe

- Select a square to place your X. The computer responds as O.
- Select **New Round** to play again.

### Jungle Run

- **Left / Right** or **A / D**: change lanes.
- **Up / W / Space**: jump.
- **Down / S**: slide.
- On touch devices, use the on-screen buttons or swipe on the game board.

## Project files

- `index.html` — page structure and game menu.
- `styles.css` — layout, visual styling, and responsive design.
- `game.js` — Neon Snake.
- `tictactoe.js` — Tic Tac Toe.
- `runner.js` — Jungle Run.
- `launcher.js` — switching between games.

## Deploy with GitHub Pages

In the repository, open **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save. GitHub Pages will provide the published URL once deployment finishes.
