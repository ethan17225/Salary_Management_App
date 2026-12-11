import { cn } from '@/lib/utils';

interface BrandLogoProps {
  size?: number;
  showWordmark?: boolean;
  className?: string;
}

export function BrandLogo({ size = 36, showWordmark = false, className }: BrandLogoProps) {
  const textSizeClass =
    size >= 40 ? 'text-[22px]' : size >= 32 ? 'text-[18px]' : 'text-[16px]';

  return (
    <span className={cn('inline-flex items-center gap-2.5 shrink-0', className)}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Back ear */}
        <polygon
          points="26.5,6.8 34.2,12.8 34.2,17.0 27.8,18.0"
          fill="var(--logo-slate, #2B343B)"
        />
        {/* Front ear */}
        <polygon points="34.2,5.0 38.6,17.2 34.2,17.0" fill="#E85D3F" />
        <polygon points="34.2,5.0 41.8,12.5 43.2,17.2 38.6,17.2" fill="#F2795E" />

        {/* Mane spine */}
        <polygon
          points="41.8,12.5 53.2,16.2 64.9,30.0 64.9,46.2 49.0,65.5 43.5,59.5 56.8,44.2 56.8,29.5 43.2,17.2"
          fill="var(--logo-slate, #2B343B)"
        />

        {/* Neck lit band & inner neck facets */}
        <polygon points="43.2,17.2 56.8,29.5 56.8,44.2 49.2,52.8 43.5,43.8" fill="#F2795E" />
        <polygon points="43.5,43.8 49.2,52.8 43.5,59.5 34.8,51.8 38.5,44.0" fill="#E85D3F" />
        <polygon points="38.5,44.0 43.5,43.8 39.2,55.5 34.8,51.8" fill="#D1492C" />

        {/* Forehead & snout bridge */}
        <polygon
          points="34.2,17.0 38.6,17.2 30.8,24.4 24.0,27.8 18.8,32.2 12.8,36.8 6.8,38.4 19.6,21.5 27.8,18.0"
          fill="#F2795E"
        />
        {/* Cheek & snout face */}
        <polygon
          points="38.6,17.2 43.2,24.5 43.2,32.2 36.2,38.8 25.8,40.0 21.0,40.0 13.8,48.0 7.4,45.6 6.8,38.4 12.8,36.8 24.0,27.8 30.8,24.4"
          fill="#E85D3F"
        />
        {/* Under-jaw facet */}
        <polygon points="43.2,32.2 40.8,42.5 32.2,44.2 25.8,40.0 36.2,38.8" fill="#D1492C" />

        {/* Eye & nostril */}
        <polygon
          points="23.8,27.8 25.6,24.5 31.2,24.3 29.6,27.8"
          fill="var(--logo-slate, #2B343B)"
        />
        <polygon
          points="10.4,39.8 13.0,39.8 12.5,43.0 10.6,43.0"
          fill="var(--logo-slate, #2B343B)"
        />

        {/* Chin & throat shadow */}
        <polygon
          points="10.4,48.4 17.6,49.5 22.8,44.2 26.8,42.8 24.5,39.8 17.8,44.6 13.5,47.5"
          fill="var(--logo-slate, #2B343B)"
        />
        <polygon
          points="32.2,44.2 40.8,42.5 43.2,32.2 43.5,43.8 31.8,51.2"
          fill="var(--logo-slate, #2B343B)"
        />

        {/* Sweeping checkmark chest highlight */}
        <path
          d="M 29.8 53.6 C 22.2 60.2 17.2 68.5 16.4 76.2 C 21.0 69.2 26.2 65.0 31.5 65.0 L 49.2 71.0 L 76.8 38.6 L 71.4 48.2 L 49.2 76.8 L 31.2 62.0 C 26.8 59.5 24.5 62.5 19.8 68.2 C 21.8 62.0 25.5 56.8 29.8 53.6 Z"
          fill="#F2795E"
        />
        {/* Checkmark ribbon main body */}
        <path
          d="M 29.8 53.6 C 24.5 58.2 18.6 67.2 16.4 76.2 C 20.5 69.8 25.6 64.5 31.4 64.5 L 49.2 82.8 L 93.2 31.8 L 76.8 38.6 L 49.2 70.6 L 31.2 59.2 C 28.5 57.5 29.2 55.2 29.8 53.6 Z"
          fill="#E85D3F"
        />
        {/* Checkmark V fold & right bevel */}
        <polygon points="31.4,64.5 49.2,82.8 49.2,94.6 32.4,69.5" fill="#D1492C" />
        <polygon points="76.8,38.6 93.2,31.8 74.2,52.8 65.4,63.2" fill="#D1492C" />

        {/* Checkmark slate under-ribbon */}
        <polygon
          points="49.2,82.8 93.2,31.8 51.6,93.0 49.2,94.6"
          fill="var(--logo-slate, #2B343B)"
        />

        {/* Left base dome, coral stripe, and slate plinth */}
        <path
          d="M 16.5 81.2 C 18.2 72.4 24.0 68.2 29.8 68.6 L 36.8 81.2 Z"
          fill="var(--logo-slate, #2B343B)"
        />
        <polygon points="14.0,81.2 36.8,81.2 40.6,87.6 11.6,87.6" fill="#E85D3F" />
        <polygon
          points="11.6,87.6 40.6,87.6 45.6,94.5 11.6,94.5"
          fill="var(--logo-slate, #2B343B)"
        />

        {/* Right base plinth */}
        <polygon
          points="64.8,76.8 70.6,87.6 70.6,94.5 53.4,94.5"
          fill="var(--logo-slate, #2B343B)"
        />
      </svg>

      {showWordmark ? (
        <span
          className={cn(
            'font-semibold tracking-tight leading-none text-[var(--color-text-primary)]',
            textSizeClass
          )}
        >
          Cheque<span className="font-bold text-brand-500">Mate</span>
        </span>
      ) : null}
    </span>
  );
}
