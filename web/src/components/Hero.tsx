import { useRef, type ReactNode } from 'react';

export default function Hero({
  eyebrow,
  title,
  sub,
  actions,
  aside,
}: {
  eyebrow: string;
  title: string;
  sub: string;
  actions?: ReactNode;
  aside?: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const onMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const node = ref.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    node.style.setProperty('--mx', `${(x - 0.5) * 2}`);
    node.style.setProperty('--my', `${(y - 0.5) * 2}`);
  };

  const reset = () => {
    const node = ref.current;
    if (!node) return;
    node.style.setProperty('--mx', '0');
    node.style.setProperty('--my', '0');
  };

  return (
    <section className="hero" ref={ref} onMouseMove={onMove} onMouseLeave={reset}>
      <div className="hero-grid" aria-hidden="true" />
      <span className="hero-orb hero-orb-1" aria-hidden="true" />
      <span className="hero-orb hero-orb-2" aria-hidden="true" />
      <span className="hero-orb hero-orb-3" aria-hidden="true" />

      <div className="hero-copy">
        <div className="hero-eyebrow">{eyebrow}</div>
        <h1 className="hero-title">{title}</h1>
        <p className="hero-sub">{sub}</p>
        {actions && <div className="hero-actions">{actions}</div>}
      </div>

      {aside && <div className="hero-aside">{aside}</div>}
    </section>
  );
}
