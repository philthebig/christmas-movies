"use client";

import { useEffect, useRef } from "react";

type Flake = { x: number; y: number; r: number; speed: number; drift: number; phase: number; alpha: number };

export function Snow() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let flakes: Flake[] = [];
    let frame = 0;
    let last = 0;
    let width = 0;
    let height = 0;

    const makeFlake = (y: number): Flake => {
      const depth = Math.random(); // far flakes are small, slow and faint
      return {
        x: Math.random() * width,
        y,
        r: 0.7 + depth * depth * 2.1,
        speed: 12 + depth * 30,
        drift: 6 + Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.2 + depth * 0.5,
      };
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.min(130, Math.round((width * height) / 11000));
      flakes = Array.from({ length: count }, () => makeFlake(Math.random() * height));
    };

    const draw = (time: number) => {
      const elapsed = Math.min((time - last) / 1000, 0.05);
      last = time;
      context.clearRect(0, 0, width, height);
      context.fillStyle = "#f4efe2";
      for (const flake of flakes) {
        flake.y += flake.speed * elapsed;
        if (flake.y > height + 4) Object.assign(flake, makeFlake(-4));
        const x = flake.x + Math.sin(time / 1900 + flake.phase) * flake.drift;
        context.globalAlpha = flake.alpha;
        context.beginPath();
        context.arc(x, flake.y, flake.r, 0, Math.PI * 2);
        context.fill();
      }
      frame = requestAnimationFrame(draw);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      context.clearRect(0, 0, width, height);
      if (!reducedMotion.matches) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    };

    // Phones resize the viewport when the address bar slides; only rebuild on real changes.
    const onResize = () => {
      if (window.innerWidth !== width || Math.abs(window.innerHeight - height) > 120) resize();
    };

    resize();
    start();
    window.addEventListener("resize", onResize);
    reducedMotion.addEventListener("change", start);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      reducedMotion.removeEventListener("change", start);
    };
  }, []);

  return <canvas ref={ref} className="snow" aria-hidden="true" />;
}
