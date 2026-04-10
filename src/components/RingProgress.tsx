import { useEffect, useRef, useState } from 'react';

interface RingProgressProps {
  percent: number; // 0-100
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  animate?: boolean;
  completed?: boolean;
  label?: string;
  sublabel?: string;
}

export default function RingProgress({
  percent = 0,
  size = 56,
  strokeWidth = 5,
  color = '#F98B39',
  trackColor = '#F0F0F0',
  animate = true,
  completed = false,
  label = '',
  sublabel = '',
}: RingProgressProps) {
  const [displayPercent, setDisplayPercent] = useState(0);
  const prevPercentRef = useRef(0);
  const animFrameRef = useRef<number | null>(null);
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    const target = Math.min(percent, 100);
    if (!animate) {
      setDisplayPercent(target);
      prevPercentRef.current = target;
      return;
    }

    const start = prevPercentRef.current;
    const diff = target - start;
    if (diff === 0) return;

    const duration = Math.min(Math.abs(diff) * 8, 600);
    const startTime = performance.now();

    function tick(now: number) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // ease out
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = start + diff * eased;
      setDisplayPercent(current);

      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(tick);
      } else {
        setDisplayPercent(target);
        prevPercentRef.current = target;
        if (target >= 100 && completed) {
          setPulse(true);
          setTimeout(() => setPulse(false), 600);
        }
      }
    }

    animFrameRef.current = requestAnimationFrame(tick);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [percent, animate, completed]);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (displayPercent / 100) * circumference;
  const center = size / 2;
  const fontSize = size < 48 ? 9 : size < 64 ? 11 : 14;
  const subFontSize = size < 48 ? 7 : size < 64 ? 9 : 11;

  return (
    <div
      data-cmp="RingProgress"
      style={{
        width: size,
        height: size,
        position: 'relative',
        flexShrink: 0,
        transform: pulse ? 'scale(1.12)' : 'scale(1)',
        transition: 'transform 0.25s cubic-bezier(0.34,1.56,0.64,1)',
      }}
    >
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        {/* Track */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        {/* Progress */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'none' }}
        />
      </svg>
      {(label || sublabel) && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            lineHeight: 1.1,
          }}
        >
          {label && (
            <span
              style={{
                fontSize,
                fontWeight: 600,
                color: completed ? color : '#333',
                lineHeight: 1,
              }}
            >
              {label}
            </span>
          )}
          {sublabel && (
            <span
              style={{
                fontSize: subFontSize,
                color: '#A2A1A1',
                lineHeight: 1,
                marginTop: 1,
              }}
            >
              {sublabel}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
