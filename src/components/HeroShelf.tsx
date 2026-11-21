"use client";

import { useEffect, useRef } from "react";
import { books } from "@/lib/site";
import { Book3D } from "./Book3D";

/** The two books standing in the opening section. On desktop they lean toward the pointer. */
export function HeroShelf() {
  const stageRef = useRef<HTMLDivElement>(null);
  const shelfRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const shelf = shelfRef.current;
    const hero = stage?.closest<HTMLElement>(".hero");
    if (!stage || !shelf || !hero) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const onMove = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) / r.width;
      const y = (e.clientY - (r.top + r.height / 2)) / r.height;
      shelf.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 6}deg)`;
    };
    const onLeave = () => {
      shelf.style.transform = "";
    };
    hero.addEventListener("pointermove", onMove);
    hero.addEventListener("pointerleave", onLeave);
    return () => {
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div className="hero__stage" ref={stageRef} aria-hidden="true">
      <div className="hero__glow" />
      <div className="hero__shelf" ref={shelfRef}>
        <Book3D book={books.blood} size={books.blood.heroSize} className="hero__book hero__book--back" decorative />
        <Book3D book={books.wisdom} size={books.wisdom.heroSize} className="hero__book hero__book--front" decorative />
      </div>
    </div>
  );
}
