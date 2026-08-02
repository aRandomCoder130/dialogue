/** Animated, typewritten dialogue boxes for MakeCode Arcade. */

//% color="#963dcc" weight=92 icon="\uf075" block="Dialogue"
//% groups="['Dialogue', 'Style', 'Animation', 'Portraits', 'Voice', 'Advanced']"
namespace dialogue {
    export enum DialogueFont {
        //% block="default arcade"
        DefaultArcade = 0,
        //% block="unicode arcade"
        UnicodeArcade = 1,
        //% block="small arcade"
        SmallArcade = 2
    }

    export enum DialoguePosition {
        //% block="top"
        Top = 0,
        //% block="middle"
        Middle = 1,
        //% block="bottom"
        Bottom = 2
    }

    export enum BoxEntrance {
        //% block="appear"
        Appear = 0,
        //% block="slide up"
        SlideUp = 1,
        //% block="slide down"
        SlideDown = 2,
        //% block="expand"
        Expand = 3,
        //% block="pop"
        Pop = 4
    }

    export enum BoxIdle {
        //% block="still"
        Still = 0,
        //% block="float"
        Float = 1,
        //% block="pulse"
        Pulse = 2,
        //% block="wobble"
        Wobble = 3,
        //% block="shimmer"
        Shimmer = 4
    }

    export enum PortraitSide {
        //% block="left"
        Left = 0,
        //% block="right"
        Right = 1
    }

    export enum VoicePreset {
        //% block="silent"
        Silent = 0,
        //% block="soft"
        Soft = 1,
        //% block="bright"
        Bright = 2,
        //% block="robot"
        Robot = 3,
        //% block="custom"
        Custom = 4
    }

    export class DialogueStyle {
        font: DialogueFont
        textColor: number
        boxColor: number
        borderColor: number
        position: DialoguePosition
        entrance: BoxEntrance
        idle: BoxIdle
        portraitSide: PortraitSide
        typingDelay: number
        entranceTime: number
        width: number
        height: number
        voice: VoicePreset
        voicePitch: number
        voiceVariation: number
        voiceDuration: number

        constructor() {
            this.font = DialogueFont.DefaultArcade
            this.textColor = 1
            this.boxColor = 15
            this.borderColor = 10
            this.position = DialoguePosition.Bottom
            this.entrance = BoxEntrance.Expand
            this.idle = BoxIdle.Still
            this.portraitSide = PortraitSide.Left
            this.typingDelay = 35
            this.entranceTime = 220
            this.width = 152
            this.height = 48
            this.voice = VoicePreset.Silent
            this.voicePitch = 440
            this.voiceVariation = 20
            this.voiceDuration = 18
        }
    }

    interface BoxRectangle {
        x: number
        y: number
        width: number
        height: number
        border: number
        ready: boolean
    }

    let currentStyle: DialogueStyle = null
    let currentPortrait: Image = null
    let glyphs: string[] = []
    let glyphColors: number[] = []
    let pageStart = 0
    let pageEnd = 0
    let visibleEnd = 0
    let nextCharacterAt = 0
    let entranceStartedAt = 0
    let inputReadyAt = 0
    let active = false
    let systemsInstalled = false
    let activeFont: image.Font = image.font8

    /** Make a reusable dialogue appearance. */
    //% blockId=dialogue_create_style
    //% block="make dialogue style font $font text $textColor box $boxColor border $borderColor position $position"
    //% textColor.shadow=colorNumberPicker boxColor.shadow=colorNumberPicker borderColor.shadow=colorNumberPicker
    //% textColor.defl=1 boxColor.defl=15 borderColor.defl=10
    //% group="Style" weight=100
    export function createStyle(font: DialogueFont, textColor: number, boxColor: number, borderColor: number, position: DialoguePosition): DialogueStyle {
        const style = new DialogueStyle()
        style.font = font
        style.textColor = clampColor(textColor)
        style.boxColor = clampColor(boxColor)
        style.borderColor = clampVisibleColor(borderColor)
        style.position = position
        return style
    }

    /** Change how quickly characters appear. Use 0 for instant text. */
    //% blockId=dialogue_set_typing_speed
    //% block="set $style typewriter delay to $milliseconds ms"
    //% milliseconds.defl=35 milliseconds.min=0 milliseconds.max=2000
    //% group="Style" weight=90
    export function setTypingSpeed(style: DialogueStyle, milliseconds: number) {
        if (style) style.typingDelay = Math.max(0, milliseconds)
    }

    /** Choose the box's entrance and repeating idle animation. */
    //% blockId=dialogue_set_animations
    //% block="set $style box entrance $entrance idle $idle entrance time $milliseconds ms"
    //% milliseconds.defl=220 milliseconds.min=0 milliseconds.max=5000
    //% group="Animation" weight=100
    export function setAnimations(style: DialogueStyle, entrance: BoxEntrance, idle: BoxIdle, milliseconds: number) {
        if (!style) return
        style.entrance = entrance
        style.idle = idle
        style.entranceTime = Math.max(0, milliseconds)
    }

    /** Place portraits on the left or right side of the dialogue. */
    //% blockId=dialogue_set_portrait_side
    //% block="set $style portrait side to $side"
    //% group="Portraits" weight=100
    export function setPortraitSide(style: DialogueStyle, side: PortraitSide) {
        if (style) style.portraitSide = side
    }

    /** Give each visible character a short talking sound. */
    //% blockId=dialogue_set_voice
    //% block="set $style talking sound $voice||custom pitch $pitch variation $variation duration $duration ms"
    //% pitch.defl=440 pitch.min=20 pitch.max=5000 variation.defl=20 variation.min=0 variation.max=1000
    //% duration.defl=18 duration.min=1 duration.max=500
    //% expandableArgumentMode=toggle
    //% group="Voice" weight=100
    export function setVoice(style: DialogueStyle, voice: VoicePreset, pitch: number = 440, variation: number = 20, duration: number = 18) {
        if (!style) return
        style.voice = voice
        style.voicePitch = Math.max(20, pitch)
        style.voiceVariation = Math.max(0, variation)
        style.voiceDuration = Math.max(1, duration)
    }

    /** Show dialogue and pause this script until A/Z closes the final page. B/X reveals the current page. */
    //% blockId=dialogue_show_and_wait
    //% block="show dialogue $text using $style||portrait $portrait"
    //% portrait.shadow=screen_image_picker
    //% expandableArgumentMode=toggle
    //% group="Dialogue" weight=100
    export function showAndWait(text: string, style: DialogueStyle, portrait: Image = null) {
        start(text, style, portrait)
        while (active) pause(20)
    }

    /** Start dialogue without pausing the current script. */
    //% blockId=dialogue_start
    //% block="start dialogue $text using $style||portrait $portrait"
    //% portrait.shadow=screen_image_picker
    //% expandableArgumentMode=toggle
    //% group="Advanced" weight=80 advanced=true
    export function start(text: string, style: DialogueStyle, portrait: Image = null) {
        installSystems()
        currentStyle = style || new DialogueStyle()
        currentPortrait = portrait
        activeFont = chooseFont(currentStyle.font, text)
        parseRichText(text || "")
        pageStart = 0
        pageEnd = calculatePageEnd(pageStart)
        visibleEnd = currentStyle.typingDelay <= 0 ? pageEnd : pageStart
        entranceStartedAt = game.runtime()
        nextCharacterAt = entranceStartedAt + currentStyle.entranceTime
        inputReadyAt = entranceStartedAt + 160
        active = true
    }

    /** Close the current dialogue immediately. */
    //% blockId=dialogue_close
    //% block="close dialogue"
    //% group="Dialogue" weight=60
    export function close() {
        active = false
        currentPortrait = null
    }

    /** Whether a dialogue box is currently open. */
    //% blockId=dialogue_is_open
    //% block="dialogue is open"
    //% group="Advanced" weight=70 advanced=true
    export function isOpen(): boolean {
        return active
    }

    /** Set the dialogue box's dimensions. */
    //% blockId=dialogue_set_box_size
    //% block="set $style box size width $width height $height"
    //% width.defl=152 width.min=24 width.max=160 height.defl=48 height.min=20 height.max=120
    //% group="Advanced" weight=60 advanced=true
    export function setBoxSize(style: DialogueStyle, width: number, height: number) {
        if (!style) return
        style.width = Math.max(24, Math.min(160, width))
        style.height = Math.max(20, Math.min(120, height))
    }

    function installSystems() {
        if (systemsInstalled) return
        systemsInstalled = true

        game.onUpdate(function () {
            if (!active || !currentStyle) return
            const now = game.runtime()
            if (now < entranceStartedAt + currentStyle.entranceTime) return
            if (visibleEnd < pageEnd && now >= nextCharacterAt) {
                const character = glyphs[visibleEnd]
                visibleEnd++
                playVoice(character)
                nextCharacterAt = now + currentStyle.typingDelay
            }
        })

        controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
            if (!active || game.runtime() < inputReadyAt || visibleEnd < pageEnd) return
            if (pageEnd < glyphs.length) {
                pageStart = pageEnd
                pageEnd = calculatePageEnd(pageStart)
                visibleEnd = currentStyle.typingDelay <= 0 ? pageEnd : pageStart
                nextCharacterAt = game.runtime()
                inputReadyAt = game.runtime() + 100
            } else {
                close()
            }
        })

        controller.B.onEvent(ControllerButtonEvent.Pressed, function () {
            if (!active || game.runtime() < inputReadyAt) return
            visibleEnd = pageEnd
        })

        game.onPaint(function () {
            if (active && currentStyle) paintDialogue()
        })
    }

    function parseRichText(text: string) {
        glyphs = []
        glyphColors = []
        let currentColor = currentStyle.textColor
        const tagNames: string[] = []
        const previousColors: number[] = []
        let i = 0
        while (i < text.length) {
            if (text.charAt(i) == "<") {
                const end = text.indexOf(">", i + 1)
                if (end >= 0) {
                    const rawTag = text.substr(i + 1, end - i - 1).toLowerCase()
                    const tagKey = rawTag.substr(0, 6) == "color=" ? "color" : rawTag
                    const color = colorForTag(rawTag)
                    if (color >= 0 || (tagNames.length > 0 && tagNames[tagNames.length - 1] == tagKey)) {
                        if (tagNames.length > 0 && tagNames[tagNames.length - 1] == tagKey) {
                            currentColor = previousColors.pop()
                            tagNames.pop()
                        } else {
                            tagNames.push(tagKey)
                            previousColors.push(currentColor)
                            currentColor = color
                        }
                        i = end + 1
                        continue
                    }
                }
            }
            glyphs.push(text.charAt(i))
            glyphColors.push(currentColor)
            i++
        }
    }

    function colorForTag(tag: string): number {
        if (tag == "white") return 1
        if (tag == "red") return 2
        if (tag == "pink") return 3
        if (tag == "orange") return 4
        if (tag == "yellow") return 5
        if (tag == "teal") return 6
        if (tag == "green") return 7
        if (tag == "blue") return 8
        if (tag == "cyan") return 9
        if (tag == "purple") return 10
        if (tag == "plum") return 12
        if (tag == "gray" || tag == "grey" || tag == "tan") return 13
        if (tag == "brown") return 14
        if (tag == "black") return 15
        if (tag.substr(0, 6) == "color=") {
            const value = parseInt(tag.substr(6, tag.length - 6))
            if (!isNaN(value)) return clampColor(value)
        }
        return -1
    }

    function calculatePageEnd(startIndex: number): number {
        const metrics = textMetrics()
        const maxColumns = Math.max(1, Math.idiv(metrics.width, activeFont.charWidth))
        const maxLines = Math.max(1, Math.idiv(metrics.height, activeFont.charHeight + 2))
        let column = 0
        let line = 0
        let i = startIndex
        while (i < glyphs.length) {
            const character = glyphs[i]
            if (character == "\n") {
                line++
                column = 0
                i++
                if (line >= maxLines) return i
                continue
            }
            if ((i == startIndex || glyphs[i - 1] == " " || glyphs[i - 1] == "\n") && character != " ") {
                const wordLength = upcomingWordLength(i)
                if (column > 0 && column + wordLength > maxColumns) {
                    line++
                    column = 0
                    if (line >= maxLines) return i
                }
            }
            if (column >= maxColumns) {
                line++
                column = 0
                if (line >= maxLines) return i
            }
            column++
            i++
        }
        return i
    }

    function upcomingWordLength(index: number): number {
        let length = 0
        while (index + length < glyphs.length) {
            const character = glyphs[index + length]
            if (character == " " || character == "\n") break
            length++
        }
        return length
    }

    function paintDialogue() {
        const box = animatedRectangle()
        if (box.width < 2 || box.height < 2) return
        screen.fillRect(box.x, box.y, box.width, box.height, currentStyle.boxColor)
        screen.drawRect(box.x, box.y, box.width, box.height, box.border)
        if (currentStyle.idle == BoxIdle.Shimmer && box.ready) {
            const shimmerX = box.x + 2 + (Math.idiv(game.runtime(), 35) % Math.max(1, box.width - 4))
            screen.fillRect(shimmerX, box.y + 1, 1, box.height - 2, currentStyle.borderColor)
        }
        if (!box.ready) return

        if (currentPortrait) {
            const portraitX = currentStyle.portraitSide == PortraitSide.Left
                ? box.x + 5
                : box.x + box.width - currentPortrait.width - 5
            const portraitY = box.y + Math.idiv(box.height - currentPortrait.height, 2)
            screen.drawTransparentImage(currentPortrait, portraitX, portraitY)
        }
        drawVisibleText(box)
        if (visibleEnd >= pageEnd) drawContinueMarker(box)
    }

    function animatedRectangle(): BoxRectangle {
        const targetWidth = currentStyle.width
        const targetHeight = currentStyle.height
        const targetX = Math.idiv(160 - targetWidth, 2)
        let targetY = 4
        if (currentStyle.position == DialoguePosition.Middle) targetY = Math.idiv(120 - targetHeight, 2)
        else if (currentStyle.position == DialoguePosition.Bottom) targetY = 116 - targetHeight

        let progress = currentStyle.entranceTime <= 0
            ? 100
            : Math.min(100, Math.idiv((game.runtime() - entranceStartedAt) * 100, currentStyle.entranceTime))
        progress = Math.max(0, progress)
        let x = targetX
        let y = targetY
        let width = targetWidth
        let height = targetHeight

        if (currentStyle.entrance == BoxEntrance.SlideUp) {
            y = 120 + Math.idiv((targetY - 120) * progress, 100)
        } else if (currentStyle.entrance == BoxEntrance.SlideDown) {
            y = -targetHeight + Math.idiv((targetY + targetHeight) * progress, 100)
        } else if (currentStyle.entrance == BoxEntrance.Expand) {
            width = Math.max(2, Math.idiv(targetWidth * progress, 100))
            x = targetX + Math.idiv(targetWidth - width, 2)
        } else if (currentStyle.entrance == BoxEntrance.Pop) {
            height = Math.max(2, Math.idiv(targetHeight * progress, 100))
            width = Math.max(2, Math.idiv(targetWidth * progress, 100))
            x = targetX + Math.idiv(targetWidth - width, 2)
            y = targetY + Math.idiv(targetHeight - height, 2)
        }

        let border = currentStyle.borderColor
        if (progress >= 100) {
            const phase = Math.idiv(game.runtime(), 160) % 4
            if (currentStyle.idle == BoxIdle.Float) y += phase == 0 ? -1 : phase == 2 ? 1 : 0
            else if (currentStyle.idle == BoxIdle.Wobble) x += phase == 0 ? -1 : phase == 2 ? 1 : 0
            else if (currentStyle.idle == BoxIdle.Pulse && phase >= 2) border = currentStyle.textColor
        }
        return { x: x, y: y, width: width, height: height, border: border, ready: progress >= 100 }
    }

    function drawVisibleText(box: BoxRectangle) {
        const metrics = textMetrics()
        let textX = box.x + metrics.left
        let textY = box.y + metrics.top
        const maxColumns = Math.max(1, Math.idiv(metrics.width, activeFont.charWidth))
        let column = 0
        let line = 0
        for (let i = pageStart; i < visibleEnd; i++) {
            const character = glyphs[i]
            if (character == "\n") {
                line++
                column = 0
                continue
            }
            if ((i == pageStart || glyphs[i - 1] == " " || glyphs[i - 1] == "\n") && character != " ") {
                const wordLength = upcomingWordLength(i)
                if (column > 0 && column + wordLength > maxColumns) {
                    line++
                    column = 0
                }
            }
            if (column >= maxColumns) {
                line++
                column = 0
            }
            screen.print(character, textX + column * activeFont.charWidth, textY + line * (activeFont.charHeight + 2), glyphColors[i], activeFont)
            column++
        }
    }

    function textMetrics(): { left: number, top: number, width: number, height: number } {
        let left = 7
        const top = 6
        let width = currentStyle.width - 14
        if (currentPortrait) {
            const portraitSpace = Math.min(Math.idiv(currentStyle.width, 3), currentPortrait.width + 6)
            width -= portraitSpace
            if (currentStyle.portraitSide == PortraitSide.Left) left += portraitSpace
        }
        return { left: left, top: top, width: Math.max(activeFont.charWidth, width), height: Math.max(activeFont.charHeight, currentStyle.height - 13) }
    }

    function drawContinueMarker(box: BoxRectangle) {
        if (Math.idiv(game.runtime(), 350) % 2 == 0) return
        const x = box.x + box.width - 9
        const y = box.y + box.height - 7
        screen.fillRect(x, y, 5, 1, currentStyle.borderColor)
        screen.fillRect(x + 1, y + 1, 3, 1, currentStyle.borderColor)
        screen.setPixel(x + 2, y + 2, currentStyle.borderColor)
    }

    function playVoice(character: string) {
        if (!currentStyle || currentStyle.voice == VoicePreset.Silent || character == " " || character == "\n") return
        let pitch = currentStyle.voicePitch
        let variation = currentStyle.voiceVariation
        if (currentStyle.voice == VoicePreset.Soft) {
            pitch = 220
            variation = 18
        } else if (currentStyle.voice == VoicePreset.Bright) {
            pitch = 660
            variation = 45
        } else if (currentStyle.voice == VoicePreset.Robot) {
            pitch = 110
            variation = 0
        }
        const frequency = Math.max(20, pitch + randint(-variation, variation))
        const duration = currentStyle.voiceDuration
        control.runInParallel(function () {
            music.playTone(frequency, duration)
        })
    }

    function chooseFont(font: DialogueFont, text: string): image.Font {
        if (font == DialogueFont.SmallArcade) return image.font5
        if (font == DialogueFont.UnicodeArcade) return image.getFontForText(text)
        return image.font8
    }

    function clampColor(color: number): number {
        return Math.max(0, Math.min(15, color))
    }

    function clampVisibleColor(color: number): number {
        return Math.max(1, Math.min(15, color))
    }
}
