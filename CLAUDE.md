# Spidertype

A typing game for a 7-year-old, starring the robot spider from yeet-spider-arcade.

## Edit sources, then build

`play/index.html` is **built output**. Edit `engine/` or `game/`, then:

```
python3 build.py            # after any change
python3 build.py --check    # before committing
```

- `engine/`: copied from yeet-spider-arcade (the spider, renderer, physics, outfits). The only change is the `wizard`
  hat in `look.js`; keep it that way, so newer copies can be brought over.
- `game/`: `keys.js` (layout, fingers), `words.js` (word bank, sentences, rude-word filter), `lessons.js` (curriculum;
  `ST.deal(lesson)` makes its lines), `code.js` (safe mini Python), `progress.js` (saves, stars, tricky keys),
  `hands.js` (SVG keyboard and gloves), `stage.js` (3D attic, spider, spells), `game.js` (screens and typing).

## Rules worth keeping

- A lesson only uses characters already taught. Random letter clumps go through `ST.rude`.
- Text on screen is short and readable by a 7-year-old. Mistakes are gentle, and nothing is ever lost.
- A new spell needs a duration in `T3` and an action in `DO` (stage.js), an entry in `SPELLS` (code.js), and, if it's
  typed as a plain word, one in `ST.MAGIC` (lessons.js).
- Save with `ST.progress` / `YS.store`, not `localStorage` directly.

## Testing

No node here; the browser is the test runner. The console has `ST`: `ST.go.lesson(ST.LESSONS[3])`, `ST.go.fly()`,
`ST.stage.cast('hop')`, `ST.Code().run('hop(2)')`. A hidden page gets no animation frames: call `ST.step(1 / 30)`
in a loop to move time along.
