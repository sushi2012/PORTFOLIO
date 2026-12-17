import Phaser from 'phaser'

// ── InputController ───────────────────────────────────────────────────────────
// Wraps Phaser cursor keys + WASD + action keys into a clean interface,
// and merges on-screen touch controls (see components/ui/TouchControls.tsx).

// Custom event emitted by the React touch-control buttons
export const TOUCH_INPUT_EVENT = 'game:touchInput'

export type TouchControl = 'left' | 'right' | 'jump' | 'explore'

export interface InputState {
  left: boolean
  right: boolean
  jump: boolean
  attack: boolean
  interact: boolean
  explore: boolean   // E key / Explore button — open island page
  run: boolean
}

export class InputController {
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys
  private wasd?: {
    up:    Phaser.Input.Keyboard.Key
    down:  Phaser.Input.Keyboard.Key
    left:  Phaser.Input.Keyboard.Key
    right: Phaser.Input.Keyboard.Key
  }
  private zKey?:      Phaser.Input.Keyboard.Key   // attack
  private xKey?:      Phaser.Input.Keyboard.Key   // interact
  private eKey?:      Phaser.Input.Keyboard.Key   // explore island
  private shiftKey?:  Phaser.Input.Keyboard.Key

  // On-screen touch controls state
  private touchLeft    = false
  private touchRight   = false
  private touchJumpQueued    = false
  private touchExploreQueued = false

  constructor(scene: Phaser.Scene) {
    const kb = scene.input.keyboard
    if (!kb) return   // touch-only environments still work via TouchControls

    this.cursors = kb.createCursorKeys()
    this.wasd = {
      up:    kb.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      down:  kb.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      left:  kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      right: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
    }
    this.zKey     = kb.addKey(Phaser.Input.Keyboard.KeyCodes.Z)
    this.xKey     = kb.addKey(Phaser.Input.Keyboard.KeyCodes.X)
    this.eKey     = kb.addKey(Phaser.Input.Keyboard.KeyCodes.E)
    this.shiftKey = kb.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT)

    window.addEventListener(TOUCH_INPUT_EVENT, this.onTouchInput)
  }

  private onTouchInput = (e: Event): void => {
    const { control, pressed } =
      (e as CustomEvent<{ control: TouchControl; pressed: boolean }>).detail
    if (control === 'left')  this.touchLeft  = pressed
    if (control === 'right') this.touchRight = pressed
    if (control === 'jump'    && pressed) this.touchJumpQueued    = true
    if (control === 'explore' && pressed) this.touchExploreQueued = true
  }

  private takeTouchJump(): boolean {
    const v = this.touchJumpQueued
    this.touchJumpQueued = false
    return v
  }

  private takeTouchExplore(): boolean {
    const v = this.touchExploreQueued
    this.touchExploreQueued = false
    return v
  }

  get state(): InputState {
    const jd = (k?: Phaser.Input.Keyboard.Key) =>
      k ? Phaser.Input.Keyboard.JustDown(k) : false
    return {
      left:     !!this.cursors?.left.isDown  || !!this.wasd?.left.isDown  || this.touchLeft,
      right:    !!this.cursors?.right.isDown || !!this.wasd?.right.isDown || this.touchRight,
      jump:     jd(this.cursors?.up)         || jd(this.wasd?.up)         ||
                jd(this.cursors?.space)      || this.takeTouchJump(),
      attack:   jd(this.zKey),
      interact: jd(this.xKey),
      explore:  jd(this.eKey) || this.takeTouchExplore(),
      run:      !!this.shiftKey?.isDown,
    }
  }

  destroy(): void {
    window.removeEventListener(TOUCH_INPUT_EVENT, this.onTouchInput)
    this.cursors?.left.destroy()
    this.cursors?.right.destroy()
    this.cursors?.up.destroy()
    this.cursors?.down.destroy()
    this.wasd?.up.destroy()
    this.wasd?.down.destroy()
    this.wasd?.left.destroy()
    this.wasd?.right.destroy()
    this.zKey?.destroy()
    this.xKey?.destroy()
    this.eKey?.destroy()
    this.shiftKey?.destroy()
  }
}
