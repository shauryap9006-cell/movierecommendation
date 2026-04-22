import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

export const LivingBackground = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const orbsRef = useRef<HTMLDivElement[]>([]);

  useEffect(() => {
    // Breathing orbs with organic drift
    orbsRef.current.forEach((orb, i) => {
      if (!orb) return;
      gsap.to(orb, {
        x: `random(-200, 200)`,
        y: `random(-150, 150)`,
        scale: `random(0.8, 1.4)`,
        duration: `random(8, 14)`,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: i * 0.5,
      });
    });

    // Parallax cursor tracking
    const handleMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const x = (e.clientX / window.innerWidth - 0.5) * 40;
      const y = (e.clientY / window.innerHeight - 0.5) * 40;
      gsap.to(containerRef.current, {
        x, y, duration: 1.8, ease: 'power3.out',
      });
    };
    window.addEventListener('mousemove', handleMove);
    return () => window.removeEventListener('mousemove', handleMove);
  }, []);

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-[#030305]">
      {/* Deep gradient base */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#030305] via-[#07070b] to-[#0a0a10]" />
      
      {/* Aurora orbs */}
      <div ref={containerRef} className="absolute inset-0" style={{ willChange: 'transform' }}>
        <div
          ref={(el) => { if (el) orbsRef.current[0] = el; }}
          className="absolute top-[10%] left-[15%] h-[500px] w-[500px] rounded-full opacity-40 blur-[120px]"
          style={{ background: 'radial-gradient(circle, #6366f1 0%, transparent 70%)' }}
        />
        <div
          ref={(el) => { if (el) orbsRef.current[1] = el; }}
          className="absolute top-[50%] right-[10%] h-[600px] w-[600px] rounded-full opacity-30 blur-[140px]"
          style={{ background: 'radial-gradient(circle, #22d3ee 0%, transparent 70%)' }}
        />
        <div
          ref={(el) => { if (el) orbsRef.current[2] = el; }}
          className="absolute bottom-[5%] left-[40%] h-[450px] w-[450px] rounded-full opacity-25 blur-[110px]"
          style={{ background: 'radial-gradient(circle, #f43f5e 0%, transparent 70%)' }}
        />
      </div>

      {/* Noir grid */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)
          `,
          backgroundSize: '80px 80px',
          maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
        }}
      />

      {/* Film grain */}
      <div
        className="absolute inset-0 opacity-[0.025] mix-blend-overlay pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,#030305_100%)]" />
    </div>
  );
};
