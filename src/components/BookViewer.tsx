"use client";

import { useEffect, useRef, useState } from "react";
import type { Book } from "@/lib/site";
import { Book3D } from "./Book3D";

const REST_FRONT = -24;
const TILT = 4;

const isBackShowing = (deg: number) => {
  const r = ((deg % 360) + 360) % 360;
  return r > 90 && r < 270;
};

/** The large book in each section. Drag it, or use the button, to turn it over. */
export function BookViewer({ book, light = false }: { book: Book; light?: boolean }) {
  const bookRef = useRef<HTMLDivElement>(null);
  const rot = useRef(REST_FRONT);
  const drag = useRef({ active: false, moved: false, startX: 0, startRot: 0 });
  const timer = useRef<number | undefined>(undefined);
  const [dragging, setDragging] = useState(false);
  const [back, setBack] = useState(false);

  // Rotation is written straight to the element so dragging never re-renders React.
  const render = () => {
    if (bookRef.current) bookRef.current.style.transform = `rotateY(${rot.current}deg) rotateX(${TILT}deg)`;
  };

  const animateTo = (deg: number) => {
    const el = bookRef.current;
    if (!el) return;
    el.classList.add("is-animating");
    rot.current = deg;
    render();
    setBack(isBackShowing(deg));
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => el.classList.remove("is-animating"), 900);
  };

  useEffect(() => {
    render();
    return () => window.clearTimeout(timer.current);
  }, []);

  const turnOver = () => {
    const k = Math.round((rot.current - REST_FRONT) / 180);
    animateTo(REST_FRONT + (k + 1) * 180);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    drag.current = { active: true, moved: false, startX: e.clientX, startRot: rot.current };
    bookRef.current?.classList.remove("is-animating");
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d.active) return;
    const dx = e.clientX - d.startX;
    if (Math.abs(dx) > 3) d.moved = true;
    rot.current = d.startRot + dx * 0.6;
    render();
  };

  const endDrag = () => {
    const d = drag.current;
    if (!d.active) return;
    d.active = false;
    setDragging(false);
    // Settle on whichever cover is nearer, keeping the three-quarter view.
    if (d.moved) animateTo(REST_FRONT + Math.round((rot.current - REST_FRONT) / 180) * 180);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    animateTo(rot.current + (e.key === "ArrowRight" ? 30 : -30));
  };

  return (
    <div className="viewer">
      <div
        className={`viewer__stage${dragging ? " is-dragging" : ""}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <Book3D ref={bookRef} book={book} size={book.viewerSize} />
        <div className="viewer__shadow" />
      </div>
      <div className="viewer__controls">
        <button
          type="button"
          className={`chip${light ? " chip--light" : ""}`}
          aria-pressed={back}
          onClick={turnOver}
          onKeyDown={onKeyDown}
        >
          {back ? "Turn to front cover" : "Turn to back cover"}
        </button>
        <span className="viewer__hint">or drag the book</span>
      </div>
    </div>
  );
}
