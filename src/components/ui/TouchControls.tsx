import { ArrowLeft, ArrowRight, ArrowUp, Sparkles } from 'lucide-react'
import { useEffect, useState, useCallback } from 'react'
import { TOUCH_INPUT_EVENT, type TouchControl } from '@/game/characters/InputController'

// ── TouchControls ────────────────────────────────────────────────────────────
// On-screen D-pad for touch devices. Renders only on coarse-pointer devices
// (phones/tablets) while the home world is visible and no overlay is open.

function fire(control: TouchControl, pressed: boolean) {
  window.dispatchEvent(new CustomEvent(TOUCH_INPUT_EVENT, { detail: { control, pressed } }))
}

function releaseAll() {
  fire('left', false)
  fire('right', false)
}

interface Props {
  visible: boolean
}

export function TouchControls({ visible }: Props) {
  const [isTouch, setIsTouch] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(pointer: coarse)')
    const apply = () => setIsTouch(mq.matches)
    apply()
    mq.addEventListener?.('change', apply)
    return () => mq.removeEventListener?.('change', apply)
  }, [])

  // Never leave a direction held down when controls disappear or a finger lifts
  useEffect(() => {
    if (!visible) { releaseAll(); return }
    const onRelease = () => releaseAll()
    window.addEventListener('pointerup', onRelease)
    window.addEventListener('pointercancel', onRelease)
    window.addEventListener('blur', onRelease)
    return () => {
      releaseAll()
      window.removeEventListener('pointerup', onRelease)
      window.removeEventListener('pointercancel', onRelease)
      window.removeEventListener('blur', onRelease)
    }
  }, [visible])

  const bind = useCallback((control: TouchControl) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault()
      fire(control, true)
    },
    onPointerUp:    () => fire(control, false),
    onPointerLeave: () => fire(control, false),
    onPointerCancel:() => fire(control, false),
  }), [])

  if (!visible || !isTouch) return null

  const btnStyle: React.CSSProperties = {
    width: 58,
    height: 58,
    borderRadius: 9999,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'rgba(20,10,45,0.62)',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    border: '1px solid rgba(124,58,237,0.45)',
    color: '#c4b5fd',
    boxShadow: '0 0 14px rgba(124,58,237,0.30)',
    touchAction: 'none',
    userSelect: 'none',
    WebkitUserSelect: 'none',
    WebkitTapHighlightColor: 'transparent',
    cursor: 'pointer',
  }

  const bottomStyle: React.CSSProperties = {
    bottom: 'calc(1.25rem + env(safe-area-inset-bottom, 0px))',
  }

  return (
    <>
      {/* Left cluster — move */}
      <div
        className="fixed left-3 z-30 flex gap-3"
        style={bottomStyle}
        aria-hidden="true"
      >
        <button {...bind('left')}  style={btnStyle} aria-label="Move left"><ArrowLeft className="w-6 h-6" /></button>
        <button {...bind('right')} style={btnStyle} aria-label="Move right"><ArrowRight className="w-6 h-6" /></button>
      </div>

      {/* Right cluster — jump + explore */}
      <div
        className="fixed right-3 z-30 flex items-end gap-3"
        style={bottomStyle}
        aria-hidden="true"
      >
        <button {...bind('explore')} style={{ ...btnStyle, color: '#fde68a', borderColor: 'rgba(251,191,36,0.45)' }} aria-label="Explore island">
          <Sparkles className="w-6 h-6" />
        </button>
        <button {...bind('jump')} style={{ ...btnStyle, width: 66, height: 66 }} aria-label="Jump">
          <ArrowUp className="w-7 h-7" />
        </button>
      </div>
    </>
  )
}
