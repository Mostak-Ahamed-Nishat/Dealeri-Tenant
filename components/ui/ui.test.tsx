import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./button";
import { MoneyText } from "./money-text";
import { StatusPill } from "./status-pill";

describe("Button", () => {
  it("defaults to the primary variant and a 44px touch target", () => {
    render(<Button>সেভ করুন</Button>);
    const button = screen.getByRole("button", { name: "সেভ করুন" });
    expect(button).toHaveAttribute("data-variant", "primary");
    expect(button.className).toContain("h-11");
    expect(button.className).toContain("bg-primary");
  });

  it("renders the 52px full-width field variant", () => {
    render(<Button size="field">অর্ডার পাঠান</Button>);
    const button = screen.getByRole("button");
    expect(button.className).toContain("h-13");
    expect(button.className).toContain("w-full");
  });

  it("does not fire when disabled", async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        সেভ
      </Button>,
    );
    await userEvent.click(screen.getByRole("button"));
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe("StatusPill", () => {
  it("always shows an icon and a word, never colour alone", () => {
    const { container } = render(<StatusPill tone="warning" label="বাকি আছে" />);
    const pill = container.querySelector('[data-slot="status-pill"]');
    expect(pill).toHaveTextContent("বাকি আছে");
    expect(pill?.querySelector("svg")).not.toBeNull();
    expect(pill).toHaveAttribute("data-tone", "warning");
  });

  it("uses the text colour for warnings and the icon colour only on the icon", () => {
    const { container } = render(<StatusPill tone="warning" label="বাকি" />);
    const pill = container.querySelector('[data-slot="status-pill"]')!;
    expect(pill.className).toContain("text-warning-text");
    expect(pill.className).not.toContain("text-warning-icon");
    expect(pill.querySelector("svg")?.getAttribute("class")).toContain("text-warning-icon");
  });
});

describe("MoneyText", () => {
  it("formats API poisha strings with tabular digits", () => {
    render(<MoneyText value="1234550" />);
    const el = screen.getByText("৳ 12,345.50");
    expect(el.className).toContain("tabular");
  });

  it("colours by sign only when asked", () => {
    const { rerender } = render(<MoneyText value={-100} />);
    expect(screen.getByText("-৳ 1.00").className).toContain("text-ink");
    rerender(<MoneyText value={-100} tone="auto" />);
    expect(screen.getByText("-৳ 1.00").className).toContain("text-danger-text");
  });
});
