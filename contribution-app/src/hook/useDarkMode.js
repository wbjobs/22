import { useEffect, useState } from "react";

export default function useDarkMode() {
    // Default to light when nothing is stored, and also recover from the
    // literal "undefined" string that earlier versions persisted.
    const [theme, setTheme] = useState(
        localStorage.theme === "dark" ? "dark" : "light"
    );
    const colorTheme = theme === "dark" ? "light" : "dark";
    useEffect(() => {
        const root = window.document.documentElement;
        
        root.classList.remove(colorTheme);
        root.classList.add(theme);
        localStorage.setItem('theme', theme)
    }, [theme, colorTheme]);

    return [colorTheme, setTheme];
}
