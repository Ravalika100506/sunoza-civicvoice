import { Mic, Square } from 'lucide-react';

interface MicButtonProps {
  listening: boolean;
  disabled?: boolean;
  onClick: () => void;
  label: string;
  size?: 'lg' | 'xl';
}

export function MicButton({
  listening,
  disabled,
  onClick,
  label,
  size = 'xl',
}: MicButtonProps) {
  const dimension = size === 'xl' ? 'h-32 w-32' : 'h-24 w-24';
  const iconSize = size === 'xl' ? 44 : 34;

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative flex items-center justify-center">
        {listening && (
          <>
            <span className="absolute inset-0 rounded-full bg-sky-400/40 sunoza-pulse" />
            <span
              className="absolute inset-0 rounded-full bg-sky-400/30 sunoza-pulse"
              style={{ animationDelay: '0.6s' }}
            />
          </>
        )}
        <button
          type="button"
          onClick={onClick}
          disabled={disabled}
          aria-label={label}
          className={[
            dimension,
            'relative z-10 flex items-center justify-center rounded-full shadow-xl transition-all duration-300',
            'focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/60',
            listening
              ? 'bg-rose-500 text-white scale-105'
              : 'bg-gradient-to-br from-sky-500 to-cyan-600 text-white hover:from-sky-600 hover:to-cyan-700 active:scale-95',
            disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
          ].join(' ')}
        >
          {listening ? (
            <Square size={iconSize} strokeWidth={2.5} fill="currentColor" />
          ) : (
            <Mic size={iconSize} strokeWidth={2.2} />
          )}
        </button>
      </div>
    </div>
  );
}
