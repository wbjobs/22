import React from "react";
import { render } from "@testing-library/react";
import useDarkMode from "./useDarkMode";

// Tiny probe so we can exercise the hook (RTL v11 has no renderHook).
function Probe() {
  const [colorTheme] = useDarkMode();
  return <span data-testid="color-theme">{colorTheme}</span>;
}

beforeEach(() => {
  localStorage.clear();
  document.documentElement.className = "";
});

describe("useDarkMode initial theme resolution", () => {
  test("empty localStorage defaults to light without polluting html or storage", () => {
    const { getByTestId } = render(<Probe />);

    const root = document.documentElement;
    expect(root.classList.contains("undefined")).toBe(false);
    expect(root.classList.contains("dark")).toBe(false);
    expect(localStorage.getItem("theme")).toBe("light");
    // In light mode the toggle offers "dark" (Moon icon in Navbar).
    expect(getByTestId("color-theme").textContent).toBe("dark");
  });

  test("recovers from the legacy 'undefined' string left in localStorage", () => {
    localStorage.setItem("theme", "undefined");

    render(<Probe />);

    const root = document.documentElement;
    expect(root.classList.contains("undefined")).toBe(false);
    expect(localStorage.getItem("theme")).toBe("light");
  });

  test("preserves a valid saved dark theme and applies the dark class", () => {
    localStorage.setItem("theme", "dark");

    render(<Probe />);

    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem("theme")).toBe("dark");
  });
});
