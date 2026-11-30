'use client'

export function MemojiVideo({
  src,
  className = '',
  ariaLabel,
}: {
  src: string
  className?: string
  ariaLabel?: string
}) {
  return (
    <div
      className={`overflow-hidden mix-blend-lighten brightness-[0.94] contrast-[1.14] [mask-image:radial-gradient(ellipse_78%_80%_at_50%_52%,#000_62%,transparent_100%)] pointer-events-none select-none ${className}`}
    >
      <video
        src={src}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        aria-label={ariaLabel}
        className="h-full w-full origin-center scale-[1.03] object-contain"
      />
    </div>
  )
}
