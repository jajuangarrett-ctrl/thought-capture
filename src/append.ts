import { App, normalizePath, TFile } from "obsidian";
import { insertAtTopOfThoughtFile, renderBullet } from "./markdown";
import type { ThoughtItem } from "./types";

export async function appendThought(
  app: App,
  folderPath: string,
  item: ThoughtItem
): Promise<string> {
  const path = thoughtFilePath(folderPath, item.section);
  await ensureParentFolder(app, path);
  const bullet = renderBullet(item);
  const file = app.vault.getAbstractFileByPath(path);

  if (file instanceof TFile) {
    const current = await app.vault.read(file);
    const next = insertAtTopOfThoughtFile(current, item.section, bullet);
    await app.vault.modify(file, next);
    return path;
  }

  const seeded = insertAtTopOfThoughtFile("", item.section, bullet);
  await app.vault.create(path, seeded);
  return path;
}

export function thoughtFilePath(folderPath: string, section: string): string {
  const folder = folderPath.trim().replace(/[\\/]+$/, "");
  return normalizePath(`${folder}/${section}.md`);
}

async function ensureParentFolder(app: App, path: string): Promise<void> {
  const parent = path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : "";
  if (!parent) return;
  const normalized = normalizePath(parent);
  if (!app.vault.getAbstractFileByPath(normalized)) {
    await app.vault.createFolder(normalized);
  }
}
