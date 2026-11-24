"use client";

import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { links } from "@/lib/site";

type SubscribeApi = { open: () => void; setSuppressed: (on: boolean) => void };
const SubscribeContext = createContext<SubscribeApi | null>(null);

/** How long after a page opens before the popup appears. 0 = straight away. */
const POPUP_DELAY_MS = 0;
/**
 * false: once a visitor closes the popup it stays away for the rest of that visit
 *        (it comes back the next time they open the site).
 * true:  it reappears on every page they open, even after closing it.
 */
const REMIND_ON_EVERY_PAGE = false;
const DISMISS_KEY = "jlw-subscribe-dismissed";

const storage = {
  get(k: string) {
    try {
      return sessionStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set(k: string, v: string) {
    try {
      sessionStorage.setItem(k, v);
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
 * Hosts the Substack signup popup for every page. It opens as soon as a page loads
 * (see POPUP_DELAY_MS and REMIND_ON_EVERY_PAGE above).
 */
export function SubscribeProvider({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [embedLoaded, setEmbedLoaded] = useState(false);
  const suppressed = useRef(false);
  const pathname = usePathname();

  const open = useCallback(() => {
    const dlg = ref.current;
    if (!dlg || dlg.open) return;
    setEmbedLoaded(true); // load Substack's form only when it is first needed
    dlg.showModal();
  }, []);

  useEffect(() => {
    if (suppressed.current) return;
    if (!REMIND_ON_EVERY_PAGE && storage.get(DISMISS_KEY)) return;
    const timer = window.setTimeout(() => {
      if (!suppressed.current) open();
    }, POPUP_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [open, pathname]);

  const api = useMemo<SubscribeApi>(
    () => ({
      open,
      setSuppressed: (on) => {
        suppressed.current = on;
        if (on) ref.current?.close();
      },
    }),
    [open],
  );

  return (
    <SubscribeContext.Provider value={api}>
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
  const api = useContext(SubscribeContext);
  return (
    <a
      href={links.substack}
      className={className}
      target="_blank"
      rel="noopener"
      onClick={(e) => {
        if (!api) return;
        e.preventDefault();
        api.open();
      }}
    >
      {children}
    </a>
  );
}

/** Rendered on pages that should never show the popup (the admin dashboard). */
export function NoSubscribePopup() {
  const api = useContext(SubscribeContext);
  useEffect(() => {
    api?.setSuppressed(true);
    return () => api?.setSuppressed(false);
  }, [api]);
  return null;
}
