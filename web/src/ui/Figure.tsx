type FigureProps = { className?: string; variant?: number }

const COATS = [
  'M22 41c4-3 12-3 16 0 4 2 6 6 7 12l4 28c.4 3-1 5-3 5l-3-.6-.8-3 1 26H17l1-26-.8 3-3 .6c-2 0-3.400-2-3-5l4-28c1-6 3-10 6.800-12z',
  'M21 41c5-3 13-3 18 0 5 3 7 8 7 14l-3 22c5 5 5 12 3 32H15c-2-20-2-27 3-32l-3-22c0-6 1.500-11 6-14z',
  'M22 41c5-3 11-3 16 0 6 3 8 8 9 15l1 20c0 4-5 4-6 1l-2-10-.6 42H19.600L19 67l-2 10c-1 3-6 3-6-1l1-20c1-7 4-12 10-15z',
]

export const Figure = ({ className, variant = 0 }: FigureProps) => (
  <svg className={className} viewBox="0 0 60 160" aria-hidden="true" fill="currentColor">
    <ellipse cx="30" cy="24.500" rx="7.400" ry="8.600" />
    <path d="M19.200 24.500a10.800 11.600 0 0 1 21.600 0h-1.600a9.200 10 0 0 0-18.400 0z" />
    <rect x="18.200" y="22" width="3.700" height="7" rx="1.800" />
    <rect x="38.100" y="22" width="3.700" height="7" rx="1.800" />
    <path d="M26 32h8v9h-8z" />
    <path d={COATS[variant % COATS.length]} />
    <path d="M20 104h9l-1 46c0 2.500-1.500 4-3.500 4h-3c-2 0-2.700-1.500-2.500-3.500zM31 104h9l1 46.500c.2 2-.500 3.500-2.500 3.500h-3c-2 0-3.500-1.500-3.500-4z" />
  </svg>
)
