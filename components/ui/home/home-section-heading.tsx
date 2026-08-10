interface HomeSectionHeadingProps {
  align?: 'center' | 'left'
  className?: string
  eyebrow: string
  title: string
  tone?: 'dark' | 'light'
}

export function HomeSectionHeading({
  align = 'center',
  className = '',
  eyebrow,
  title,
  tone = 'dark',
}: HomeSectionHeadingProps) {
  return (
    <header className={align === 'center' ? 'w-full text-center' : 'w-full text-left'}>
      <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.26em] text-[#b36f55]">
        {eyebrow}
      </p>
      <h2 className={`mt-3 font-serif text-[34px] leading-[1.05] sm:text-[42px] lg:text-[52px] ${tone === 'light' ? 'text-white' : 'text-foreground'} ${className}`}>
        {title}
      </h2>
    </header>
  )
}
