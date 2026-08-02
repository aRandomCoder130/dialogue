const style = dialogue.createStyle(
    dialogue.DialogueFont.DefaultArcade,
    1,
    15,
    10,
    dialogue.DialoguePosition.Bottom
)

dialogue.setTypingSpeed(style, 35)
dialogue.setAnimations(style, dialogue.BoxEntrance.Expand, dialogue.BoxIdle.Float, 220)
dialogue.setPortraitSide(style, dialogue.PortraitSide.Left)
dialogue.setVoice(style, dialogue.VoicePreset.Soft)

dialogue.showAndWait(
    "Hello! <red>This is red.<red> Normal again. <plum>And this is plum!<plum> B reveals this page; A continues.",
    style,
    img`
        . . 8 8 8 8 . .
        . 8 9 9 9 9 8 .
        8 9 9 9 9 9 9 8
        8 9 1 9 9 1 9 8
        8 9 9 9 9 9 9 8
        . 8 9 1 1 9 8 .
        . . 8 9 9 8 . .
        . . . 8 8 . . .
    `
)
