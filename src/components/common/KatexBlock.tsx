import { useEffect, useRef, useState } from 'react';
import katex from 'katex';

interface KatexBlockProps {
  latex: string;
  displayMode?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export function KatexBlock({
  latex,
  displayMode = true,
  className,
  style,
}: KatexBlockProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mathRef = useRef<HTMLSpanElement>(null);
  const [scale, setScale] = useState(1);

  const html = katex.renderToString(latex, {
    displayMode,
    throwOnError: false,
    strict: false,
  });

  useEffect(() => {
    if (!displayMode) return;

    const measureAndScale = () => {
      const container = containerRef.current;
      const math = mathRef.current;
      if (!container || !math) return;

      // Återställ fontSize temporärt för att mäta naturlig scrollWidth
      math.style.fontSize = '';
      const availableWidth = container.clientWidth;
      const contentWidth = math.scrollWidth;

      if (availableWidth > 0 && contentWidth > availableWidth) {
        // Beräkna exakt skalning för att formeln alltid ska få plats utan att behöva skrolla
        const neededScale = (availableWidth - 8) / contentWidth;
        const finalScale = Math.max(0.62, Math.min(1, neededScale));
        setScale(finalScale);
      } else {
        setScale(1);
      }
    };

    measureAndScale();

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && containerRef.current) {
      resizeObserver = new ResizeObserver(() => {
        measureAndScale();
      });
      resizeObserver.observe(containerRef.current);
    }

    window.addEventListener('resize', measureAndScale);
    return () => {
      window.removeEventListener('resize', measureAndScale);
      if (resizeObserver) resizeObserver.disconnect();
    };
  }, [latex, displayMode]);

  if (!displayMode) {
    return (
      <span
        className={className}
        style={{
          display: 'inline-block',
          maxWidth: '100%',
          overflowX: 'hidden',
          ...style,
        }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      className={`katex-responsive-wrapper ${className || ''}`}
      style={{
        width: '100%',
        maxWidth: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        overflowX: 'hidden',
        overflowY: 'hidden',
        ...style,
      }}
    >
      <span
        ref={mathRef}
        style={{
          display: 'inline-block',
          maxWidth: '100%',
          fontSize: scale < 0.999 ? `${scale.toFixed(3)}em` : undefined,
          transition: 'font-size 0.12s ease',
        }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}
