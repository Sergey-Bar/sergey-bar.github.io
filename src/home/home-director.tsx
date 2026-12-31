"use client";

import { useEffect } from "react";

import { topicForHash } from "@/home/topics";

/**
 * Gives every sheet an address: `/#projects` opens Projects, opening a sheet
 * names it in the address bar, and Back closes it. Without JavaScript the
 * sheets still open and close; only the addresses are gone. It renders nothing.
 */
export function HomeDirector() {
  useEffect(() => {
    const clear = () => history.replaceState(history.state, "", location.pathname);

    /** The address decides what is open. An old anchor or `?topic=` lands under the topic's own name. */
    const settle = () => {
      const id = topicForHash(location.hash) ?? topicForHash(new URLSearchParams(location.search).get("topic") ?? "");
      const open = document.querySelector<HTMLElement>(".sheet:popover-open");
      if (!id) return open?.hidePopover();
      if (location.search || location.hash !== `#${id}`) {
        history.replaceState(history.state, "", `${location.pathname}#${id}`);
      }
      if (open?.id !== id) document.getElementById(id)?.showPopover();
    };

    const onToggle = (event: Event) => {
      const sheet = event.target as HTMLElement;
      if (!sheet.classList.contains("sheet")) return;
      if (sheet.matches(":popover-open")) {
        // The sheet takes focus, so the arrow keys scroll it and a screen reader names it.
        sheet.scrollTop = 0;
        sheet.focus({ preventScroll: true });
        // Not `location.hash =`: its late hashchange would reopen a sheet closed at once.
        if (location.hash !== `#${sheet.id}`) history.pushState(history.state, "", `#${sheet.id}`);
      } else if (location.hash === `#${sheet.id}`) {
        clear();
      }
    };

    settle();
    window.addEventListener("hashchange", settle);
    // `toggle` does not bubble; it is caught on the way down.
    document.addEventListener("toggle", onToggle, true);
    return () => {
      window.removeEventListener("hashchange", settle);
      document.removeEventListener("toggle", onToggle, true);
    };
  }, []);

  return null;
}
