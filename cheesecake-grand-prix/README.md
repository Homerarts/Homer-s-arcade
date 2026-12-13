# Cheesecake Grand Prix

A retro 8-bit racing game in the spirit of the NES classic *F1 Race*, themed around Basque burnt cheesecake.
Drive a cheesecake-slice car down a custard road lined with giant forks and spoons, dodge crumbs, cream and berries, and overtake 11 rival slices over 3 laps.

Built mobile-first: play it in a phone browser, held upright in portrait.

![Sprite sheet](assets/spritesheet_preview.png)

## Play

Open `index.html` in any modern browser. It is one self-contained file (sprites, font and music are embedded), so it works offline and on any static host.

### Controls

| Action | Phone | Keyboard |
|---|---|---|
| Steer | Hold the left or right half of the screen | Left / Right arrows or A / D |
| Brake | Hold both sides | Down arrow, S or Space |
| Pause | Pause button | P or Esc |
| Start | START RACE | Enter |

The car accelerates on its own.

### Road items

| Item | Effect |
|---|---|
| Crumbs | Slow you down |
| Whipped cream | Makes you skid |
| Berries, cake blocks | Crash |
| Lightning bolt | Speed boost for 3 s |
| Star | Invincible for 5 s |
| Cream dollop | Shield that absorbs one crash |

Your chosen car and best time are saved in the browser.

## Publish with GitHub Pages

1. Create a new repository on GitHub and upload the contents of this folder (keep `index.html` at the root).
2. In the repository go to **Settings > Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then **Save**.
4. After a minute the game is live at `https://<your-username>.github.io/<repository-name>/`.

## Project structure

```
index.html                  Playable game (built, self-contained)
src/game.template.html      Game source with placeholders for the embedded assets
tools/                      Python pipeline that cleans the sprites and builds index.html
assets/
  source/                   Original sprite-sheet artwork
  sprites/                  Cleaned sprites, transparent PNG, 1 art pixel = 1 px
  sprites_4x/               Same sprites scaled 4x (nearest neighbour) for print/web use
  atlas/                    Packed sprite atlas + JSON frame coordinates [x, y, w, h]
  audio/                    Background music (MP3)
  fonts/                    Press Start 2P (SIL Open Font License)
  spritesheet_preview.png   Labelled overview of every sprite
```

## Rebuild from source

Requires Python 3 with the packages in `tools/requirements.txt`. Run everything from the repository root:

```bash
pip install -r tools/requirements.txt
python3 tools/extract.py    # cut + clean sprites from assets/source/original_spritesheet.png
python3 tools/variants.py   # rival car variants (cream, berry, choco, sugar)
python3 tools/bgcut.py      # background layers with transparent sky
python3 tools/pack.py       # atlas + JSON + labelled preview sheet
python3 tools/build.py      # embed atlas, font and music into index.html
```

To change only the game code, edit `src/game.template.html` and run `python3 tools/build.py`.
To change the music, replace `assets/audio/cheesecake_music.mp3` and rebuild.

## Credits

- Font: [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P) by CodeMan38, SIL Open Font License 1.1 (see `assets/fonts/OFL-LICENSE.txt`).
