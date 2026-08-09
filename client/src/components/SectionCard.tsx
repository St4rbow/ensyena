import type { ReactNode } from 'react'

interface SectionCardProps {
  title: string
  action?: ReactNode
  children: ReactNode
  className?: string
}

/** Card with the blueprint "drawing block" label: expanded caps + azure tick. */
export default function SectionCard({ title, action, children, className }: SectionCardProps) {
  return (
    <section className={`rounded-lg border border-line bg-card ${className ?? ''}`}>
      <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
        <h2 className="border-l-2 border-primary pl-2.5 font-display text-[0.7rem] font-semibold tracking-[0.18em] uppercase [font-stretch:118%]">
          {title}
        </h2>
        {action}
      </header>
      <div className="p-5">{children}</div>
    </section>
  )
}
