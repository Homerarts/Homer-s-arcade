# La Divine Volante

A Flappy Bird-style HTML5 mini game set in a magical Parisian confectionery, for phones held upright. Tap to make the winged signature cookie fly between pastry piping bags over a candy-coloured Paris skyline with the Eiffel Tower. Collect golden sandy flakes and catch the rare rainbow cookie to become invincible.

Built mobile-first: play it in a phone browser, held upright in portrait.

## Play

Open `index.html` in any modern browser. It loads its sprites from the `assets/` folder.
`la-divine-volante-standalone.html` is the same game in one self-contained file (every image embedded), so it works offline and on any static host.

### Controls

| Action | Phone | Keyboard |
|---|---|---|
| Fly | Tap anywhere | Space, Up arrow or W |
| Pause / resume | Pause button | P or Esc |
| Sound effects / music | Speaker / note buttons | — |

### Scoring and items

| Item | Effect |
|---|---|
| Passing a pair of piping bags | +1 point |
| Sandy flake | +5 points |
| Rainbow cookie (rare) | Invincible for 8 s; the cookie turns rainbow and passes through bags |
| Piping bag, ground or ceiling | Lose one of 3 hearts, followed by 1.5 s of protection |

The game gets faster, with tighter gaps, as you go. Your best score is saved in the browser.

## Music

"La Valse des Gourmandises" is an original 8-bit musette waltz written for this game. The game synthesises it live with Web Audio, so it's royalty-free. `music.mp3` is a rendered copy for use outside the game.

## Customise

Edit the `CONFIG` block at the top of the script in `index.html`: title, subtitle, lives, flake points and rainbow duration. Difficulty is set in `updateDifficulty()`, and the score is in the `SONG` block.

## Embed on Shopify

```html
<div style="max-width:430px;margin:0 auto;aspect-ratio:9/16;">
  <iframe src="https://YOUR-HOST/la-divine-volante/index.html"
          style="width:100%;height:100%;border:0;border-radius:18px;"
          allow="autoplay" title="La Divine Volante"></iframe>
</div>
```
