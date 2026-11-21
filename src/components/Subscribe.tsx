"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { links } from "@/lib/site";

const SubscribeContext = createContext<(() => void) | null>(null);

const DISMISS_KEY = "jlw-subscribe-dismissed";
const DISMISS_DAYS = 14;
const POPUP_DELAY_MS = 8000;
const MIN_SCROLL_PX = 120;

const storage = {
  get(k: string) {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set(k: string, v: string) {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* storage blocked: the popup may simply show again */
    }
  },
};

/** Closes a <dialog> when the dimmed area around it is clicked. */
function closeOnBackdrop(e: React.MouseEvent<HTMLDialogElement>) {
  const dlg = e.currentTarget;
  if (e.target !== dlg) return;
  const r = dlg.getBoundingClientRect();
  const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
  if (!inside) dlg.close();
}

/**
 * Hosts the Substack signup popup for every page. It opens once a visitor has
 * scrolled and stayed a few seconds; a visitor who closes it isn't asked again for 14 days.
 */
export function SubscribeProvider({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [embedLoaded, setEmbedLoaded] = useState(false);

  const open = useCallback(() => {
    const dlg = ref.current;
    if (!dlg || dlg.open) return;
    setEmbedLoaded(true); // load Substack's form only when it is first needed
    dlg.showModal();
  }, []);

  useEffect(() => {
    const last = Number(storage.get(DISMISS_KEY) || 0);
    if (last && Date.now() - last < DISMISS_DAYS * 864e5) return;

    let timer: number | undefined;
    const arm = () => {
      if (timer !== undefined || window.scrollY < MIN_SCROLL_PX) return;
      timer = window.setTimeout(open, POPUP_DELAY_MS);
      window.removeEventListener("scroll", arm);
    };
    window.addEventListener("scroll", arm, { passive: true });
    return () => {
      window.removeEventListener("scroll", arm);
      window.clearTimeout(timer);
    };
  }, [open]);

  return (
    <SubscribeContext.Provider value={open}>
      {children}
      <dialog
        className="subscribe"
        ref={ref}
        aria-labelledby="subscribe-title"
        onClick={closeOnBackdrop}
        onClose={() => storage.set(DISMISS_KEY, String(Date.now()))}
      >
        <button type="button" className="subscribe__close" aria-label="Close" onClick={() => ref.current?.close()}>
          ×
        </button>
        <div className="subscribe__body">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="subscribe__photo" src="/img/johnnie-watlington.jpg" alt="" width={72} height={72} />
          <h2 id="subscribe-title">Letters from Johnnie</h2>
          <p>Essays on faith, truth and stewardship, sent free to your inbox from his Substack.</p>
          <div className="subscribe__embed">
            {embedLoaded && (
              <iframe
                title="Subscribe to Johnnie L. Watlington on Substack"
                src={links.substackEmbed}
                width="100%"
                height={150}
                scrolling="no"
              />
            )}
          </div>
          <p className="subscribe__alt">
            Prefer to look first?{" "}
            <a href={links.substack} target="_blank" rel="noopener">
              Visit his Substack
            </a>
            .
          </p>
        </div>
      </dialog>
    </SubscribeContext.Provider>
  );
}

/** A real link to Substack that opens the signup popup instead once the page is interactive. */
export function SubscribeLink({ className, children }: { className?: string; children: ReactNode }) {
  const open = useContext(SubscribeContext);
  return (
    <a
      href={links.substack}
      className={className}
      target="_blank"
      rel="noopener"
      onClick={(e) => {
        if (!open) return;
        e.preventDefault();
        open();
      }}
    >
      {children}
    </a>
  );
}
