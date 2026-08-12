import { describe, expect, it } from "vitest";
import {
  buildThoughtFile,
  insertAtTopOfThoughtFile,
  renderBullet,
} from "./markdown";
import type { ThoughtItem } from "./types";

describe("buildThoughtFile", () => {
  it("creates a type-specific file with frontmatter and a title", () => {
    expect(buildThoughtFile("Self-Improvement")).toBe(
      "---\ntype: thoughts\n---\n\n# Self-Improvement\n"
    );
  });

  it("uses the selected capture type as the title", () => {
    expect(buildThoughtFile("AI Building Insights")).toContain(
      "# AI Building Insights\n"
    );
  });
});

describe("renderBullet", () => {
  it("renders a date-free running-list bullet", () => {
    const item: ThoughtItem = {
      section: "Self-Improvement",
      text: "Read 30 min daily",
    };
    expect(renderBullet(item)).toBe("- Read 30 min daily\n\n");
  });

  it("renders AI Building Insights captures as unchecked tasks", () => {
    const item: ThoughtItem = {
      section: "AI Building Insights",
      text: "Prototype the new agent workflow",
    };
    expect(renderBullet(item)).toBe(
      "- [ ] Prototype the new agent workflow\n\n"
    );
  });

  it("trims whitespace from the text", () => {
    const item: ThoughtItem = { section: "Other", text: "  spacy thought  " };
    expect(renderBullet(item)).toBe("- spacy thought\n\n");
  });

  it("indents multiline text so it stays inside one thought bullet", () => {
    const item: ThoughtItem = {
      section: "Other",
      text: "Key takeaways\n- first\n\nplain follow-up",
    };
    expect(renderBullet(item)).toBe(
      "- Key takeaways\n  - first\n\n  plain follow-up\n\n"
    );
  });

  it("formats a leading Markdown heading as an inline bold title", () => {
    const item: ThoughtItem = {
      section: "AI Building Insights",
      text: "# Agent design lesson\nKeep tools narrowly scoped",
    };
    expect(renderBullet(item)).toBe(
      "- [ ] **Agent design lesson**\n  Keep tools narrowly scoped\n\n"
    );
  });
});

describe("insertAtTopOfThoughtFile", () => {
  const bullet = "- new thought\n\n";

  it("creates the selected type's file when content is empty", () => {
    expect(
      insertAtTopOfThoughtFile("", "Self-Improvement", bullet)
    ).toBe(
      "---\ntype: thoughts\n---\n\n" +
        "# Self-Improvement\n" +
        "- new thought\n\n"
    );
  });

  it("inserts newest captures directly below the title", () => {
    const existing =
      "---\ntype: thoughts\n---\n\n" +
      "# Professional Insights\n" +
      "- earlier thought\n\n";
    expect(
      insertAtTopOfThoughtFile(existing, "Professional Insights", bullet)
    ).toBe(
      "---\ntype: thoughts\n---\n\n" +
        "# Professional Insights\n" +
        "- new thought\n\n" +
        "- earlier thought\n\n"
    );
  });

  it("preserves unrelated frontmatter keys", () => {
    const existing =
      "---\ntype: thoughts\nfoo: bar\n---\n\n" +
      "# Teaching Insights\n\n";
    const out = insertAtTopOfThoughtFile(
      existing,
      "Teaching Insights",
      bullet
    );
    expect(out.startsWith("---\ntype: thoughts\nfoo: bar\n---\n")).toBe(true);
    expect(out).toContain("# Teaching Insights\n- new thought\n");
  });

  it("adds canonical frontmatter if the file has none", () => {
    const existing = "# Health & Wellness\n\n- existing thought\n";
    const out = insertAtTopOfThoughtFile(
      existing,
      "Health & Wellness",
      bullet
    );
    expect(out.startsWith("---\ntype: thoughts\n---\n")).toBe(true);
    expect(out).toContain(
      "# Health & Wellness\n- new thought\n\n- existing thought\n"
    );
  });

  it("adds the expected title without deleting existing content", () => {
    const existing =
      "---\nowner: Franklin\n---\n\n" +
      "A manually maintained note.\n";
    const out = insertAtTopOfThoughtFile(existing, "Other", bullet);
    expect(out).toContain("# Other\n- new thought\n\nA manually maintained note.\n");
    expect(out).toContain("owner: Franklin");
  });

  it("normalizes legacy inline capture dates", () => {
    const existing =
      "---\ntype: thoughts\n---\n\n" +
      "# Self-Improvement\n" +
      "- 5/3/26 — earlier thought\n";
    const out = insertAtTopOfThoughtFile(
      existing,
      "Self-Improvement",
      bullet
    );
    expect(out).toContain(
      "# Self-Improvement\n- new thought\n\n- earlier thought\n"
    );
  });

  it("does not double-indent formatted continuation lines", () => {
    const existing =
      "---\ntype: thoughts\n---\n\n" +
      "# Other\n" +
      "- First paragraph\n\n" +
      "  Existing continuation\n";
    const out = insertAtTopOfThoughtFile(existing, "Other", bullet);
    expect(out).toContain(
      "- new thought\n\n- First paragraph\n\n  Existing continuation\n"
    );
    expect(out).not.toContain("    Existing continuation");
  });

  it("normalizes Windows line endings", () => {
    const existing =
      "---\r\ntype: thoughts\r\n---\r\n\r\n" +
      "# AI Building Insights\r\n" +
      "- existing thought\r\n";
    const out = insertAtTopOfThoughtFile(
      existing,
      "AI Building Insights",
      bullet
    );
    expect(out).not.toContain("\r");
    expect(out).toContain(
      "# AI Building Insights\n- new thought\n\n- existing thought\n"
    );
  });
});
