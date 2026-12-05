import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { PreferencesMenu } from "./PreferencesMenu";
import { ThemeProvider } from "./ThemeProvider";

const profile = {
  label: "Default profile",
  value: "balanced",
  options: [
    { value: "balanced", label: "Balanced" },
    { value: "rethonance", label: "Rethonance" },
  ],
  onChange: vi.fn(),
};

const layout = {
  label: "Results layout",
  value: "tabs",
  options: [
    { value: "tabs", label: "Tabs" },
    { value: "side-by-side", label: "Side by side" },
  ],
  onChange: vi.fn(),
};

function open(props: Parameters<typeof PreferencesMenu>[0]) {
  render(
    <ThemeProvider storageKey="test-theme">
      <PreferencesMenu {...props} />
    </ThemeProvider>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Preferences" }));
}

describe("the preferences menu", () => {
  it("shows only the theme group when no preferences are given", async () => {
    open({});
    await screen.findByRole("menuitemradio", { name: "Dark" });
    expect(screen.getByText("Theme")).toBeTruthy();
    expect(screen.queryByText("Default profile")).toBeNull();
  });

  it("renders the given preferences in order with the current value checked", async () => {
    open({ preferences: [layout, profile] });
    expect((await screen.findByRole("menuitemradio", { name: "Tabs" })).getAttribute("aria-checked")).toBe("true");
    expect(screen.getByRole("menuitemradio", { name: "Side by side" }).getAttribute("aria-checked")).toBe("false");
    expect(screen.getByRole("menuitemradio", { name: "Balanced" }).getAttribute("aria-checked")).toBe("true");
    const labels = screen.getAllByText(/^(Theme|Results layout|Default profile)$/).map((e) => e.textContent);
    expect(labels).toEqual(["Theme", "Results layout", "Default profile"]);
  });

  it("reports a change to the preference that owns the option", async () => {
    open({ preferences: [layout, profile] });
    fireEvent.click(await screen.findByRole("menuitemradio", { name: "Rethonance" }));
    expect(profile.onChange).toHaveBeenCalledWith("rethonance");
    expect(layout.onChange).not.toHaveBeenCalled();
  });

  it("still changes the theme", async () => {
    open({});
    fireEvent.click(await screen.findByRole("menuitemradio", { name: "Dark" }));
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });
});
