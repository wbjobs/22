# Fix: useDarkMode Hook — Undefined Theme on First Visit

## Problem

When `localStorage.theme` does not exist (first visit), `useDarkMode` hook initializes React state with `undefined`. This causes:

1. The string `"undefined"` is added as a CSS class on `<html>` (via `classList.add(undefined)`)
2. The string `"undefined"` is persisted to `localStorage`, polluting it for future visits
3. On first toggle click, the icon changes but the page background does not switch
4. Returning users with `"undefined"` in localStorage are permanently broken until manual cleanup

## Constraints

- Tailwind `dark:` prefixed classes across all components depend on `dark` class on `<html>` — this mechanism must not change
- Toggle button icon logic must not change
- Must handle existing polluted data (`localStorage.theme === "undefined"`)

## Design

### Change 1: `useDarkMode.js` — Validate Initial State

Replace direct `localStorage.theme` read with a lazy initializer that validates the stored value:

```js
const [theme, setTheme] = useState(() => {
  const stored = localStorage.theme;
  return stored === "dark" || stored === "light" ? stored : "light";
});
```

**Behavior matrix:**

| `localStorage.theme` value | Result |
|---|---|
| Not set (first visit) | `"light"` |
| `"undefined"` (polluted) | `"light"` |
| `"dark"` | `"dark"` |
| `"light"` | `"light"` |
| Any other string | `"light"` |

No other changes to the hook. The `colorTheme` derivation, `useEffect` classList operations, localStorage write, and return value `[colorTheme, setTheme]` remain identical.

### Change 2: `public/index.html` — Blocking Script to Prevent FOUC

Insert a synchronous inline script in `<head>` to set the `dark` class before React mounts:

```html
<script>
  (function() {
    var t = localStorage.getItem('theme');
    if (t === 'dark') document.documentElement.classList.add('dark');
  })();
</script>
```

- Uses `localStorage.getItem('theme')` for consistency with the hook
- Only acts on `t === 'dark'` — light is the default, no class needed
- Runs synchronously before React renders, eliminating flash of wrong theme
- Does not modify any Tailwind `dark:` usage or the `dark` class mechanism

## Files Changed

| File | Change |
|---|---|
| `contribution-app/src/hook/useDarkMode.js` | Lazy initializer with validation |
| `contribution-app/public/index.html` | Add blocking `<script>` in `<head>` |
