# Crêpe Tower

A 45-second HTML5 mini game for phones held upright. The chef catches falling crêpes on his plate and builds the tallest tower he can. Croissants knock off 2 crêpes, berets 1 (and make him dizzy), burgers 3. Sparkles add 2 bonus crêpes. Three perfect drops in a row: "Bravo!". Every 10 crêpes: "Magnifique!".

Controls: slide a finger anywhere (left/right arrows on a computer).

Music: `assets/music.mp3` starts when the player taps Start, loops through the game and fades out at the end. The ♪ button (top right) switches it off; the phone remembers the choice. To change the track, replace `assets/music.mp3` with another MP3 of the same name.

## Put it on GitHub Pages
1. Create a repository, e.g. `crepe-tower`, or a folder `crepe-tower/` inside your `Homer-s-arcade` repository.
2. Upload `index.html` and the whole `assets` folder, keeping the folder structure.
3. Repository → Settings → Pages → Deploy from a branch → `main`, `/ (root)` → Save.
4. Your link:
   - own repository: `https://homerarts.github.io/crepe-tower/`
   - folder inside Homer-s-arcade: `https://homerarts.github.io/Homer-s-arcade/crepe-tower/`

## Add it to a card
```json
{ "src": "LINK-GAME-ICON", "z": 36, "box": [8.5, 88.6, 10, 7.14],
  "action": { "type": "game", "url": "https://homerarts.github.io/crepe-tower/", "title": "Crêpe Tower", "orientation": "portrait",
              "cover": "LINK-COVER-PICTURE", "description": "Catch the crêpes and build the tallest tower in Paris." } }
```

## Tuning (top of the script in index.html)
- `GAME_TIME` — length of a game in seconds (45).
- `KINDS` — size of each falling thing, how many crêpes obstacles knock off, the beret's dizzy time.
- Spawn speed and difficulty: in `spawn()` and `update()` (`0.78 - prog * 0.36` = time between drops).

Best score is kept on the player's phone.
