/**
 * WHITE BOX TESTS — FAQItem component
 * Tests internal state transitions with knowledge of the component's
 * implementation: we know it uses a boolean `isOpen` state toggled on click.
 */

import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import FAQItem from "@/app/_landingPage-sections/faqCard";

const QUESTION = "How do I list my property?";
const ANSWER = "Simply create an account and follow the step-by-step guide.";

describe("FAQItem — white box state tests", () => {

  // ── Initial render ─────────────────────────────────────────────────────────

  test("renders the question text", () => {
    render(<FAQItem question={QUESTION} answer={ANSWER} />);
    expect(screen.getByText(QUESTION)).toBeInTheDocument();
  });

  test("answer is NOT visible before any interaction (isOpen = false)", () => {
    render(<FAQItem question={QUESTION} answer={ANSWER} />);
    const answer = screen.getByText(ANSWER);
    // max-h-0 makes it visually hidden; the element exists in DOM but collapsed
    expect(answer.parentElement).toHaveClass("max-h-0");
    expect(answer.parentElement).toHaveClass("opacity-0");
  });

  // ── Toggle open ────────────────────────────────────────────────────────────

  test("answer becomes visible after clicking question (isOpen → true)", async () => {
    const user = userEvent.setup();
    render(<FAQItem question={QUESTION} answer={ANSWER} />);

    const button = screen.getByRole("button");
    await user.click(button);

    const answer = screen.getByText(ANSWER);
    expect(answer.parentElement).toHaveClass("max-h-60");
    expect(answer.parentElement).toHaveClass("opacity-100");
  });

  // ── Toggle closed again ────────────────────────────────────────────────────

  test("answer collapses on second click (isOpen → false again)", async () => {
    const user = userEvent.setup();
    render(<FAQItem question={QUESTION} answer={ANSWER} />);

    const button = screen.getByRole("button");
    await user.click(button); // open
    await user.click(button); // close

    const answer = screen.getByText(ANSWER);
    expect(answer.parentElement).toHaveClass("max-h-0");
  });

  // ── Chevron rotation ───────────────────────────────────────────────────────

  test("chevron icon rotates 180° when open (rotate-180 class applied)", async () => {
    const user = userEvent.setup();
    render(<FAQItem question={QUESTION} answer={ANSWER} />);

    const button = screen.getByRole("button");
    const chevron = button.querySelector("svg");

    expect(chevron).not.toHaveClass("rotate-180");
    await user.click(button);
    expect(chevron).toHaveClass("rotate-180");
  });

  // ── Accessibility ──────────────────────────────────────────────────────────

  test("button is keyboard-accessible via Enter key", async () => {
    const user = userEvent.setup();
    render(<FAQItem question={QUESTION} answer={ANSWER} />);

    const button = screen.getByRole("button");
    button.focus();
    await user.keyboard("{Enter}");

    const answer = screen.getByText(ANSWER);
    expect(answer.parentElement).toHaveClass("max-h-60");
  });
});
