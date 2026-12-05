# @mjonuschat/ui-kit

A React 19 UI kit for small web apps: design tokens for Tailwind v4, the shadcn/ui (Base UI) primitives, light/dark theming, chart colours and an `AppShell` with header, sidebar and mobile menu.

It ships TypeScript source, not a build. Your bundler compiles it, and Tailwind scans it for classes.

## What is in it

| Path | Contents |
| --- | --- |
| `ui/*` | shadcn/ui primitives (`ui/button`, `ui/card`, `ui/sidebar`, and so on) |
| `lib/*`, `hooks/*` | `cn`, `useIsMobile` |
| `shell` | `AppShell`, `ShellHeader`, `SidebarNav`, `MobileNav` and their types |
| `tokens.css` | the colour, radius and status tokens, with light and dark values |
| `theme`, `ThemeProvider`, `PreferencesMenu`, `noFlashScript` | theme mode state and the no-flash script |
| `chartTheme`, `color`, `tone` | chart colours |
| `Alert`, `CardLabel`, `Fields`, `PageHeader`, `Panel`, `StatusBadge` | small composed components |
| `test/tokens`, `test/contrast` | helpers for your own tests: `loadTokens`, `resolve`, `readBrandFixture`, `contrast` |

Every export points at a source file. Import `@mjonuschat/ui-kit/ui/button`, `@mjonuschat/ui-kit/shell`, `@mjonuschat/ui-kit/ThemeProvider`, and so on.

## Install

The kit is installed from a git tag, not from a registry:

```sh
pnpm add github:mjonuschat/ui-kit#v0.1.0
```

Install the peer dependencies too: `react`, `react-dom`, `tailwindcss` (v4), `@base-ui/react`, `@tanstack/react-router`, `sonner`, `shadcn` and `tw-animate-css`. The `@fontsource-variable/geist` font is optional; `tokens.css` names `Geist Variable` first and falls back to `sans-serif`.

If your app builds `NavEntry` icons (as the AppShell example below does), install `lucide-react` in the app too: pnpm does not let the app import the kit's own copy.

`class-variance-authority`, `cn`, `lucide-react`, `react-day-picker` and `date-fns` are regular dependencies of the kit. `sonner` is a peer because the app calls `toast()` and must share the kit's instance. `shadcn` and `tw-animate-css` are peers because the app's stylesheet imports their CSS.

## Tailwind

In your app's main stylesheet:

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";
@import "./brand.css";
@import "@mjonuschat/ui-kit/tokens.css";

@source "../node_modules/@mjonuschat/ui-kit/src";
```

Tailwind does not scan `node_modules`, so the `@source` line is required; adjust its path to your stylesheet's location.

## Brand accent

An app supplies only three variables, in `brand.css`:

```css
:root {
  --brand: oklch(0.682 0.211 37.7);            /* the accent fill */
  --brand-ink: oklch(0.54 0.19 38);            /* the accent as text on the page background */
  --brand-foreground: oklch(0.228 0.023 176.5); /* text on top of --brand */
}

.dark {
  --brand-ink: var(--brand);
}
```

Use opaque `oklch(L C h)` values; the contrast helper only reads that form. The status colours use hues around 22, 85, 175 and 240, so keep the accent clear of those.

## No-flash theme script

`ThemeProvider` reads the stored mode after the first render. To avoid a flash of the wrong theme, run the same logic before paint. `noFlashScript(storageKey)` returns the body of a script; paste its output into a `<script>` in `index.html`:

```html
<script>
  (function(){var mode=null;try{mode=localStorage.getItem("my-app-theme")}catch(e){}var dark=mode==="dark"||(mode!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",dark);document.documentElement.style.colorScheme=dark?"dark":"light"})();
</script>
```

The storage key must equal the `storageKey` you give `ThemeProvider`. Keep the pasted script in step with the kit by testing that it equals the function's output:

```ts
import { readFileSync } from "node:fs";
import { noFlashScript } from "@mjonuschat/ui-kit/noFlashScript";
import { expect, it } from "vitest";

it("index.html carries the kit's no-flash script", () => {
  const html = readFileSync("index.html", "utf8");
  expect(html).toContain(noFlashScript("my-app-theme"));
});
```

## Preferences menu

`PreferencesMenu` always shows the theme group. An app adds its own radio groups with the `preferences` prop, rendered in order after the theme group:

```tsx
<PreferencesMenu
  preferences={[
    {
      label: "Default profile",
      value: profile,
      options: [
        { value: "balanced", label: "Balanced" },
        { value: "fast", label: "Fast" },
      ],
      onChange: setProfile,
    },
  ]}
/>
```

Labels must be unique within one menu.

## AppShell

`AppShell` needs a TanStack Router and a `ThemeProvider` above it.

```tsx
import { Gauge, Settings } from "lucide-react";
import { Outlet } from "@tanstack/react-router";
import { AppShell } from "@mjonuschat/ui-kit/shell";
import { ThemeProvider } from "@mjonuschat/ui-kit/ThemeProvider";

const product = { name: "My App", logoLight: "/logo.svg", logoDark: "/logo-dark.svg", mark: "/mark.svg", homeTo: "/" };
const nav = [
  { to: "/", label: "Overview", icon: Gauge },
  { to: "/settings", label: "Settings", icon: Settings },
];

export function Root() {
  return (
    <ThemeProvider storageKey="my-app-theme">
      <AppShell product={product} nav={nav}>
        <Outlet />
      </AppShell>
    </ThemeProvider>
  );
}
```

`AppShell` also takes `headerContent`, `banner`, `sidebarFooter` and `pageKey`.

## Local development

To work on the kit against an app, point the app at your checkout:

```json
{ "dependencies": { "@mjonuschat/ui-kit": "link:../ui-kit" } }
```

Run `pnpm install` in the app. Tailwind's `@source` path then has to point at `../ui-kit/src` (or keep the `node_modules` path, which follows the link). Restore the tag before you commit the app.

In the kit itself: `pnpm install`, then `pnpm exec tsc --noEmit`, `pnpm exec vitest run`, `pnpm exec biome lint` and `pnpm exec biome format`. CI runs the same four.

## Adding a primitive

`components.json` is set up so the shadcn CLI writes into the kit's layout (`src/ui`, `src/lib`, `src/hooks`):

```sh
pnpm dlx shadcn@latest add <component>
```

Then change its imports to relative paths (the kit must not import through an `@/` alias; a test enforces it), and add nothing from the host app.

## Licence

MIT OR Apache-2.0, at your option. See `LICENSE-MIT` and `LICENSE-APACHE`.

The components in `src/ui/` and `src/hooks/use-mobile.ts` come from shadcn/ui (MIT); its notice is in `THIRD-PARTY-NOTICES.md` and must stay with any copy of those files.
