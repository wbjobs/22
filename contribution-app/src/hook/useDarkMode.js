import { useEffect, useState } from "react";

export default function useDarkMode() {
    const [theme, setTheme] = useState(() => {
        const stored = localStorage.theme;
        return stored === "dark" || stored === "light" ? stored : "light";
    });
    const colorTheme = theme === "dark" ? "light" : "dark";
    useEffect(() => {
        const root = window.document.documentElement;
        
        root.classList.remove(colorTheme);
        root.classList.add(theme);
        localStorage.setItem('theme', theme)
    }, [theme, colorTheme]);

    return [colorTheme, setTheme];
}
