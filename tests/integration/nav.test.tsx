import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { App } from "../../src/app/App";

describe("menu de categorias (integração)", () => {
  it("abre o dropdown, escolhe Anéis e filtra o catálogo", async () => {
    const user = userEvent.setup();
    render(<App />);
    const trigger = screen.getByRole("button", { name: /Peças/ });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    await user.click(await screen.findByRole("button", { name: "Anéis" }));
    expect(screen.getByRole("tab", { name: /Anéis/ })).toHaveAttribute("aria-selected", "true");
  });

  it("fecha o dropdown com Esc", async () => {
    const user = userEvent.setup();
    render(<App />);
    const trigger = screen.getByRole("button", { name: /Peças/ });
    await user.click(trigger);
    await user.keyboard("{Escape}");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });
});
