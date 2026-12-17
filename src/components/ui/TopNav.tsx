import { motion } from 'framer-motion'
import {
  Home, User, Zap, FolderOpen, Mail,
} from 'lucide-react'
import type { PanelId } from '@/types/ui'

const NAV_ITEMS: { id: PanelId; label: string; icon: React.ReactNode }[] = [
  { id: 'home',      label: 'Home',     icon: <Home       className="w-3.5 h-3.5" /> },
  { id: 'about',     label: 'About',    icon: <User       className="w-3.5 h-3.5" /> },
  { id: 'projects',  label: 'Projects', icon: <FolderOpen className="w-3.5 h-3.5" /> },
  { id: 'skills-xp', label: 'Skills',   icon: <Zap        className="w-3.5 h-3.5" /> },
  { id: 'contact',   label: 'Contact',  icon: <Mail       className="w-3.5 h-3.5" /> },
]

interface Props {
  active:   PanelId
  onSelect: (id: PanelId) => void
}

export function TopNav({ active, onSelect }: Props) {
  return (
    <motion.nav
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.45, duration: 0.4, ease: 'easeOut' }}
      /* px-1 on mobile so the pill fits at 320px; gap-0.5 keeps items close */
      className="flex items-center gap-0.5 sm:gap-1 px-1 py-1 rounded-full"
      style={{
        background: 'rgba(20,10,45,0.72)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: '1px solid rgba(124,58,237,0.28)',
        boxShadow: '0 2px 16px rgba(0,0,0,0.35)',
        /* Prevent the pill itself from being smaller than its content */
        minWidth: 0,
        flexShrink: 1,
      }}
      aria-label="Portfolio navigation"
    >
      {NAV_ITEMS.map((item, i) => {
        const isActive = active === item.id
        return (
          <motion.button
            key={String(item.id)}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 + i * 0.04, duration: 0.26 }}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => onSelect(item.id)}
            aria-current={isActive ? 'page' : undefined}
            aria-label={item.label}
            /* 
              Mobile: icon-only, py-1.5 px-2.5 — 40px min touch target via min-h
              Desktop (sm+): icon + label, px-3.5
            */
            className="relative flex items-center gap-1 sm:gap-1.5
                       px-2.5 sm:px-3.5 py-1.5 rounded-full
                       text-xs font-medium transition-all duration-200
                       focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
            style={{
              minHeight: 32,  /* comfortable touch target */
              ...(isActive
                ? {
                    background: 'linear-gradient(135deg,#6d28d9,#7c3aed)',
                    color: '#fff',
                    boxShadow: '0 0 12px rgba(124,58,237,0.50)',
                  }
                : {
                    background: 'transparent',
                    color: '#9ca3af',
                  }),
            }}
          >
            {item.icon}
            {/* Label: visible on sm+ only to save space on 320px screens */}
            <span className="hidden sm:inline whitespace-nowrap">{item.label}</span>
          </motion.button>
        )
      })}
    </motion.nav>
  )
}
