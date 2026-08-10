/** First screen of the session: the name sets itself, the description follows,
 *  then a hairline rule draws beneath — a measurement on a technical drawing.
 *
 *  Mounted exactly once per load. Remounting would replay the animation, which
 *  reads as the name being written twice. */
export default function BootSplash() {
  return (
    <div className="fixed inset-0 grid place-items-center bg-ground px-6">
      <div
        className="flex flex-col items-center text-center"
        role="status"
        aria-label="Loading Ensyena"
      >
        {/* text-indent offsets the trailing letter-space so the glyphs, not the
            text box, sit on the centre line. */}
        <p className="boot-name font-display text-4xl font-semibold tracking-[0.32em] uppercase [font-stretch:125%] [text-indent:0.32em] md:text-5xl">
          Ensyena
        </p>
        <p className="boot-description mt-4 max-w-sm text-sm text-soft md:text-base">
          Expense tracker &amp; finance dashboard
        </p>
        <div className="mt-8 h-px w-40 overflow-hidden bg-line">
          <div className="boot-rule h-full w-full bg-primary" />
        </div>
      </div>
    </div>
  )
}
