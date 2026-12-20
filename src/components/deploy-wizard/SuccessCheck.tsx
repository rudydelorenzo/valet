import styles from "./success-check.module.css";

/**
 * The wizard's finale check — a glossy green coin that drops in big and
 * vertically centered, spins 3D to face-on, draws its check, then shrinks
 * back to its resting spot as the step's content fades in (sparkles twinkle
 * around the settled coin).
 */

// Four-point star, 24px viewBox
const SPARKLE_PATH = "M12 2 L14.6 9.4 L22 12 L14.6 14.6 L12 22 L9.4 14.6 L2 12 L9.4 9.4 Z";

const SPARKLES = [
  { className: "-left-7 -top-5 size-4 text-amber-400", delay: "1.85s" },
  { className: "-right-6 -top-7 size-3 text-sky-400", delay: "1.9s" },
  { className: "-right-8 top-3 size-2.5 text-green-400", delay: "1.95s" },
  { className: "-right-5 bottom-4 size-3.5 text-yellow-300", delay: "2.0s" },
  { className: "-left-7 bottom-0 size-2.5 text-sky-400", delay: "2.05s" },
  { className: "-bottom-7 -left-2 size-4 text-amber-400", delay: "2.1s" },
  { className: "-left-3 -top-9 size-2.5 text-green-400", delay: "2.15s" },
  { className: "-right-2 -bottom-8 size-3 text-sky-400", delay: "2.2s" },
];

const SuccessCheck = () => {
  return (
    <div className="relative">
      <div className={styles.coinWrap}>
        <div className={`${styles.coin} size-16`}>
          <svg
            viewBox="0 0 24 24"
            className="size-8 text-white"
            fill="none"
            stroke="currentColor"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path className={styles.path} d="M5 13l4 4L19 7" />
          </svg>
        </div>
      </div>

      {SPARKLES.map((s, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          aria-hidden
          className={`${styles.sparkle} fill-current ${s.className}`}
          style={{ animationDelay: s.delay }}
        >
          <path d={SPARKLE_PATH} />
        </svg>
      ))}
    </div>
  );
};

export { SuccessCheck };
