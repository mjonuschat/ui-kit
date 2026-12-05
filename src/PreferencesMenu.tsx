import { Fragment } from "react";
import { EllipsisVerticalIcon, MonitorIcon, MoonIcon, SunIcon, type LucideIcon } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { useTheme } from "./ThemeProvider";
import { parseMode, THEME_MODES, type ThemeMode } from "./theme";

const themes: Record<ThemeMode, { label: string; icon: LucideIcon }> = {
  system: { label: "System", icon: MonitorIcon },
  light: { label: "Light", icon: SunIcon },
  dark: { label: "Dark", icon: MoonIcon },
};

export interface RadioPreference {
  label: string;
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (value: string) => void;
}

export function PreferencesMenu({ preferences = [] }: { preferences?: readonly RadioPreference[] }) {
  const { mode, setMode } = useTheme();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Preferences"
        className="flex h-9 items-center rounded-md border px-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2"
      >
        <EllipsisVerticalIcon className="size-5" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Theme</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={mode} onValueChange={(value) => setMode(parseMode(value))}>
            {THEME_MODES.map((m) => {
              const { label, icon: ModeIcon } = themes[m];
              return (
                <DropdownMenuRadioItem key={m} value={m}>
                  <ModeIcon />
                  {label}
                </DropdownMenuRadioItem>
              );
            })}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        {preferences.map((preference) => (
          <Fragment key={preference.label}>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel>{preference.label}</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={preference.value} onValueChange={(value) => preference.onChange(value)}>
                {preference.options.map((option) => (
                  <DropdownMenuRadioItem key={option.value} value={option.value}>
                    {option.label}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
          </Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
