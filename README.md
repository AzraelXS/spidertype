# Spidertype

A typing game for young wizards. You type, and a robot spider weaves its web, casts your spells and, by the end,
obeys real Python.

![Typing "for i in range(3): hop()" and the spider hopping three times](docs/loop.gif)

It starts at F and J, for a child who has never touch-typed, and takes 53 short lessons (one to three minutes each)
to reach real code.

## Play

1. [Download the ZIP](https://github.com/AzraelXS/spidertype/archive/refs/heads/main.zip) and unpack it, or clone the
   repo.
2. Open `play/index.html` in a browser.

That's all: no install, no server, no accounts. It needs a computer with a real (US QWERTY) keyboard.
(The two fonts come from Google Fonts; offline it falls back to the computer's own.)

## What's inside

<table>
  <tr>
    <td width="50%"><img src="docs/lesson.png" alt="A lesson: a line of words to type, with a glove pointing at the next key"><br>
      <b>Lessons.</b> See-through gloves show which finger goes where. Each right key adds to the web.</td>
    <td width="50%"><img src="docs/fly.png" alt="Fly hunt: three flies carrying the words tea, brown and glad"><br>
      <b>Fly hunt.</b> One minute to web as many flies as you can. Flies that get away just fly home.</td>
  </tr>
  <tr>
    <td><img src="docs/spells.png" alt="Spell room: a pink spider in a crown saying I am a wizard"><br>
      <b>Spell room.</b> Type any spell learned so far. Once you reach the last chapter, type any line of code.</td>
    <td><img src="docs/dress.png" alt="Dress up: choosing a hat and colours for the spider"><br>
      <b>Dress up.</b> Name the spider and pick its colours. Stars earn new hats.</td>
  </tr>
</table>

## How it teaches

![The lesson map, with chapters, stars and the next lesson to play](docs/map.png)

| Chapter | What's new |
|---|---|
| Home row | F and J first, then two keys at a time |
| Top row, Bottom row | the rest of the alphabet, with words as soon as there are enough letters |
| Words | short words, magic words, longer words, silly lines |
| Shift and dots | capitals with the opposite hand's Shift, `. , ? ! ' "`, a little story |
| Numbers | two at a time |
| Symbols | brackets, equals, colon and friends, each in a scrap of code |
| Code wizard | one-line Python the spider carries out: calls, strings, variables, loops, if, lists, def |

- **Guide hands**: the finger to use lights up in its colour and travels to the key. With the Small hand size (the
  default) the whole hand glides to far keys, instead of asking for an adult's stretch.
- **Stars are for right keys**, not speed: 95% is three, 85% two, finishing is one. Speed is only compared with your own best.
- **Tricky keys**: exercises lean on the keys this player finds hard. "My tricky keys" practises just those.
- **Fly hunt** is for speed: nobody loses, and it paces itself to the player.

## For grown-ups

- The Grown-ups page has time played, tricky keys, and settings for hand size, guide hands, sound and picture quality.
  You can also open every lesson at once.
- Progress is saved in the browser, on that computer only.
- The game can't see which finger was used, so an occasional glance at the real hands helps.

## Changing it

`play/index.html` is built from the sources, so edit those and rebuild. It only needs Python 3:

```
python3 build.py            # after any change
python3 build.py --check    # is the built page up to date?
```

- `game/`: lessons, words, screens, spells and the mini Python
- `engine/`: the spider, renderer and physics, from
  [yeet-spider-arcade](https://github.com/AzraelXS/yeet-spider-arcade)

To add words or lessons, start with `game/words.js` and `game/lessons.js`.
