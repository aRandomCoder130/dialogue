# Dialogue

Animated, typewritten dialogue boxes for Microsoft MakeCode Arcade.

## Dialogue v0.1

- Typewriter text with configurable delay
- **A / Z** advances to the next page and closes the final page
- **B / X** instantly reveals the current page
- Automatic word wrapping and pagination
- Appear, slide-up, slide-down, expand, and pop entrances
- Still, float, pulse, wobble, and shimmer idle animations
- Optional portrait images on either side
- Default Arcade, Unicode-aware Arcade, and Small Arcade fonts
- Per-character silent, soft, bright, robot, or custom talking sounds
- Inline named and numeric colors

## Basic usage

```blocks
let style = dialogue.createStyle(
    dialogue.DialogueFont.DefaultArcade,
    1,
    15,
    10,
    dialogue.DialoguePosition.Bottom
)
dialogue.setTypingSpeed(style, 35)
dialogue.setAnimations(style, dialogue.BoxEntrance.Expand, dialogue.BoxIdle.Float, 220)
dialogue.showAndWait("Welcome, traveler!", style)
```

`show dialogue` pauses only its current script. The game, animations, and other
event handlers keep running while the player reads.

## Inline colors

Repeat a named tag to restore the previous color:

```text
Normal <red>red text<red> normal again.
<plum>Plum <yellow>yellow<yellow> plum again.<plum>
```

Available names are `white`, `red`, `pink`, `orange`, `yellow`, `teal`, `green`,
`blue`, `cyan`, `purple`, `plum`, `gray`, `tan`, `brown`, and `black`.

Numeric palette colors are also supported:

```text
<color=6>Palette color six.<color>
```

## Controls

- While letters are typing, **B** (X on a keyboard) reveals the page.
- Once the page is visible, **A** (Z on a keyboard) advances.
- A blinking marker means the dialogue is ready to advance.

Portraits are drawn at their original size. Images around 24×24 or 32×32 pixels
fit the default box especially well.
