"use client";

import { useEffect, useState, type MouseEvent } from "react";

import { AccessibilityIcon, AutoThemeIcon, MoonIcon, SunIcon } from "@/components/icons";

type Theme = "auto" | "light" | "dark";

const THEMES: Record<Theme, { label: string; next: Theme; Icon: typeof SunIcon }> = {
  light: { label: "Light", next: "dark", Icon: SunIcon },
  dark: { label: "Dark", next: "auto", Icon: MoonIcon },
  auto: { label: "Auto", next: "light", Icon: AutoThemeIcon },
};

/** Each option is one attribute on the root, which the stylesheet reads, and one stored key. */
const OPTIONS = [
  { key: "text", value: "large", label: "Larger text" },
  { key: "contrast", value: "more", label: "Higher contrast" },
  { key: "calm", value: "", label: "Reduce motion" },
] as const;

type OptionKey = (typeof OPTIONS)[number]["key"];

function store(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Storage can be refused (private mode): the choice then lasts for this page.
  }
}

/**
 * The two controls in the page's top corner. The first is the ground: light
 * (the default), then dark, then the device's own, one press each. The second
 * opens three reading aids. Every choice is an attribute on the root, restored
 * by the layout's inline script before the first paint.
 */
export function PageControls() {
  const [theme, setTheme] = useState<Theme>("light");
  const [on, setOn] = useState<Record<OptionKey, boolean>>({ text: false, contrast: false, calm: false });

  // The server cannot know the stored choices, so the controls follow after hydration.
  useEffect(() => {
    const data = document.documentElement.dataset;
    if (data.theme === "dark" || data.theme === "auto") setTheme(data.theme);
    setOn({ text: "text" in data, contrast: "contrast" in data, calm: "calm" in data });
  }, []);

  function changeTheme(event: MouseEvent<HTMLButtonElement>) {
    const root = document.documentElement;
    const next = THEMES[theme].next;
    const apply = () => {
      if (next === "light") delete root.dataset.theme;
      else root.dataset.theme = next;
    };
    setTheme(next);
    store("theme", next === "light" ? null : next);
    const still = "calm" in root.dataset || matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still || !document.startViewTransition) return apply();
    // The new ground opens from the button as a circle.
    root.style.setProperty("--theme-x", `${event.clientX}px`);
    root.style.setProperty("--theme-y", `${event.clientY}px`);
    root.dataset.themeShift = "";
    document.startViewTransition(apply).finished.finally(() => delete root.dataset.themeShift);
  }

  function toggle(key: OptionKey, value: string) {
    const root = document.documentElement;
    const next = !on[key];
    if (next) root.dataset[key] = value;
    else delete root.dataset[key];
    store(key, next ? "1" : null);
    setOn({ ...on, [key]: next });
    // The motion director holds the root's motion flag, and listens for this.
    if (key === "calm") window.dispatchEvent(new Event("calmchange"));
  }

  const { label, Icon } = THEMES[theme];
  return (
    <div className="page-controls">
      <button type="button" className="page-control" onClick={changeTheme} aria-label={`Theme: ${label}`} title={`Theme: ${label}`}>
        <Icon size={17} />
      </button>
      <button type="button" className="page-control" popoverTarget="a11y-menu" aria-label="Accessibility" title="Accessibility">
        <AccessibilityIcon size={17} />
      </button>
      <div id="a11y-menu" popover="auto" className="a11y-menu" role="group" aria-label="Accessibility">
        {OPTIONS.map(({ key, value, label: name }) => (
          <button key={key} type="button" role="switch" aria-checked={on[key]} onClick={() => toggle(key, value)}>
            <span>{name}</span>
            <span className="a11y-knob" aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  );
}
