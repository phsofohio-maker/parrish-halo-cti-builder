import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Card, Badge, ScoreBar, StatusDot } from "@/components/ui";

describe("Card", () => {
  it("renders children", () => {
    render(<Card>hello world</Card>);
    expect(screen.getByText("hello world")).toBeInTheDocument();
  });
});

describe("Badge", () => {
  it("applies the critical variant styles", () => {
    render(<Badge variant="critical">CRITICAL</Badge>);
    const el = screen.getByText("CRITICAL");
    expect(el.className).toContain("text-red");
  });

  it("renders a dot when requested", () => {
    const { container } = render(<Badge dot>x</Badge>);
    expect(container.querySelector("span.rounded-full.bg-zinc-400")).not.toBeNull();
  });
});

describe("ScoreBar thresholds", () => {
  it("renders emerald (green) at 85", () => {
    const { container } = render(<ScoreBar score={85} />);
    expect(container.querySelector(".bg-emerald-500")).not.toBeNull();
  });

  it("renders amber at 75", () => {
    const { container } = render(<ScoreBar score={75} />);
    expect(container.querySelector(".bg-amber-500")).not.toBeNull();
  });

  it("renders red at 50", () => {
    const { container } = render(<ScoreBar score={50} />);
    expect(container.querySelector(".bg-red-500")).not.toBeNull();
  });
});

describe("StatusDot", () => {
  it("shows the human-readable label when requested", () => {
    render(<StatusDot status="at_risk" showLabel />);
    expect(screen.getByText("At Risk")).toBeInTheDocument();
  });
});
