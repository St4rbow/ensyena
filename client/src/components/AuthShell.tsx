import type { ReactNode } from 'react'
import logo from '../assets/ensyena-logo.webp'

export const authInputClass =
  'w-full rounded-md border border-line bg-ground px-3 py-2 text-sm text-ink placeholder:text-soft'
export const authLabelClass = 'mb-1 block text-xs font-medium text-soft'

/** Shared frame for sign-in, sign-up, and the two password screens. */
export function AuthShell({
  heading,
  children,
}: {
  heading: string
  children: ReactNode
}) {
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-10">
      <div className="flex w-full flex-col items-center gap-10 lg:flex-row lg:justify-center lg:gap-16">
        {/* The lockup carries the name and what the app is, so neither is repeated
            here. Sized against both viewport axes so a square image never
            outgrows a short window. */}
        <img
          src={logo}
          alt="Ensyena"
          width={900}
          height={900}
          className="w-44 shrink-0 sm:w-56 lg:w-[min(25vw,42.5vh,31.5rem)]"
        />
        <div className="w-full max-w-sm shrink-0">
          <div className="rounded-lg border border-line bg-card p-7">
            <h1 className="mb-5 border-l-2 border-primary pl-2.5 font-display text-xs font-semibold tracking-[0.18em] uppercase [font-stretch:118%]">
              {heading}
            </h1>
            {children}
          </div>
        </div>
      </div>
    </main>
  )
}
