import type { Section, ThoughtItem } from "./types";

const FRONTMATTER = "---\ntype: thoughts\n---";

export function buildThoughtFile(section: Section): string {
  return `${FRONTMATTER}\n\n# ${section}\n`;
}

export function renderBullet(item: ThoughtItem): string {
  const marker = item.section === "AI Building Insights" ? "- [ ] " : "- ";
  return `${marker}${formatCapturedText(item.text)}\n\n`;
}

export function insertAtTopOfThoughtFile(
  content: string,
  section: Section,
  bullet: string
): string {
  const ensured = ensureThoughtFile(content, section);
  const { frontmatter, body } = splitFrontmatter(ensured);
  const headingText = `# ${section}`;
  const headingRegex = new RegExp(`^${escapeRegex(headingText)}[ \\t]*$`, "m");

  const match = headingRegex.exec(body);
  if (match) {
    const idx = match.index + match[0].length;
    const insertAt = body.charAt(idx) === "\n" ? idx + 1 : idx;
    const remainder = body.slice(insertAt).replace(/^\n+/, "");
    return frontmatter + body.slice(0, insertAt) + asCaptureBlock(bullet) + remainder;
  }

  const trailing = body.endsWith("\n") ? "" : "\n";
  return `${frontmatter}${body}${trailing}\n${headingText}\n${asCaptureBlock(bullet)}`;
}

function ensureThoughtFile(content: string, section: Section): string {
  const normalized = normalizeLineEndings(content);
  if (!normalized.trim()) return buildThoughtFile(section);
  const { frontmatter, body } = splitFrontmatter(normalized);
  const fmPart = frontmatter || `${FRONTMATTER}\n`;
  const headingRegex = new RegExp(`^# ${escapeRegex(section)}[ \\t]*$`, "m");
  let result = stripLegacyCaptureDates(separateCaptureBullets(body));

  if (!headingRegex.test(result)) {
    result = `# ${section}\n\n${result.replace(/^\n+/, "")}`;
  }

  if (!body.startsWith("\n") && !fmPart.endsWith("\n\n")) {
    return `${fmPart}\n${result}`;
  }
  return `${fmPart}${result}`;
}

function splitFrontmatter(content: string): { frontmatter: string; body: string } {
  const match = content.match(/^---\n[\s\S]*?\n---\n?/);
  if (!match) return { frontmatter: "", body: content };
  return { frontmatter: match[0], body: content.slice(match[0].length) };
}

function normalizeLineEndings(content: string): string {
  return content.replace(/\r\n?/g, "\n");
}

function stripLegacyCaptureDates(body: string): string {
  return body.replace(
    /^- \d{1,2}\/\d{1,2}\/\d{2} —[ \t]*/gm,
    "- "
  );
}

function isCaptureBullet(line: string): boolean {
  return /^- /.test(line);
}

function separateCaptureBullets(body: string): string {
  const output: string[] = [];
  for (const line of body.split("\n")) {
    const previous = output[output.length - 1];
    if (
      isCaptureBullet(line) &&
      previous !== undefined &&
      previous.trim() &&
      !/^# /.test(previous)
    ) {
      output.push("");
    }
    output.push(line);
  }
  return output.join("\n");
}

function asCaptureBlock(bullet: string): string {
  return `${bullet.replace(/\n+$/, "")}\n\n`;
}

function formatCapturedText(text: string): string {
  const normalized = normalizeLineEndings(text).trim();
  const [rawFirst = "", ...rest] = normalized.split("\n");
  const first = formatCapturedTitle(rawFirst);
  if (rest.length === 0) return first;
  return [first, ...rest.map((line) => (line ? `  ${line}` : ""))].join("\n");
}

function formatCapturedTitle(line: string): string {
  const match = line.match(/^#{1,6}[ \t]+(.+?)\s*$/);
  return match ? `**${match[1]}**` : line;
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
