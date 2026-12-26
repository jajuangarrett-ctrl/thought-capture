import { App, PluginSettingTab, Setting } from "obsidian";
import type ThoughtCapturePlugin from "../main";
import type { Section } from "./types";

export interface ThoughtCaptureSettings {
  openaiApiKey: string;
  useEmailCaptureKey: boolean;
  anthropicApiKey: string;
  thoughtsFolderPath: string;
  showAnotherAfterSave: boolean;
  openSavedFileAfterSave: boolean;
  lastUsedSection: Section;
  customAcronyms: string;
}

export const DEFAULT_SETTINGS: ThoughtCaptureSettings = {
  openaiApiKey: "",
  useEmailCaptureKey: true,
  anthropicApiKey: "",
  thoughtsFolderPath: "09 Thoughts",
  showAnotherAfterSave: true,
  openSavedFileAfterSave: true,
  lastUsedSection: "Self-Improvement",
  customAcronyms: "CalWORKs, VPSS, FJG",
};

export class ThoughtCaptureSettingTab extends PluginSettingTab {
  plugin: ThoughtCapturePlugin;

  constructor(app: App, plugin: ThoughtCapturePlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    containerEl.createEl("h2", { text: "Thought Capture" });

    new Setting(containerEl)
      .setName("Thoughts folder path")
      .setDesc("Folder containing one capture file per thought type (relative to vault root).")
      .addText((t) =>
        t
          .setPlaceholder("09 Thoughts")
          .setValue(this.plugin.settings.thoughtsFolderPath)
          .onChange(async (v) => {
            this.plugin.settings.thoughtsFolderPath =
              v.trim() || DEFAULT_SETTINGS.thoughtsFolderPath;
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName("Show another after save")
      .setDesc("After saving a thought, immediately reopen the capture modal.")
      .addToggle((t) =>
        t.setValue(this.plugin.settings.showAnotherAfterSave).onChange(async (v) => {
          this.plugin.settings.showAnotherAfterSave = v;
          await this.plugin.saveSettings();
        })
      );

    new Setting(containerEl)
      .setName("Open saved file after save")
      .setDesc("After saving a thought, open the file for its selected capture type.")
      .addToggle((t) =>
        t.setValue(this.plugin.settings.openSavedFileAfterSave).onChange(async (v) => {
          this.plugin.settings.openSavedFileAfterSave = v;
          await this.plugin.saveSettings();
        })
      );

    containerEl.createEl("h3", { text: "Voice transcription & AI copy-edit" });

    new Setting(containerEl)
      .setName("Use Email Capture OpenAI key")
      .setDesc("Use the saved Email Capture key on this device for Record and Talk to capture. If unavailable, use this plugin’s key or Objective Manager’s existing key.")
      .addToggle(t => t.setValue(this.plugin.settings.useEmailCaptureKey !== false)
        .onChange(async value => {
          this.plugin.settings.useEmailCaptureKey = value;
          await this.plugin.saveSettings();
        }));

    new Setting(containerEl)
      .setName("OpenAI API key (local fallback)")
      .setDesc("Used by Whisper to transcribe voice captures. Stored locally in plugin data.")
      .addText((t) => {
        t.inputEl.type = "password";
        t
          .setPlaceholder("sk-...")
          .setValue(this.plugin.settings.openaiApiKey)
          .onChange(async (v) => {
            this.plugin.settings.openaiApiKey = v.trim();
            await this.plugin.saveSettings();
          });
      });

    new Setting(containerEl)
      .setName("Anthropic API key")
      .setDesc("Used by Claude Haiku to copy-edit captures (clean grammar, preserve meaning). Optional — without it, the raw text is saved as-is.")
      .addText((t) => {
        t.inputEl.type = "password";
        t
          .setPlaceholder("sk-ant-...")
          .setValue(this.plugin.settings.anthropicApiKey)
          .onChange(async (v) => {
            this.plugin.settings.anthropicApiKey = v.trim();
            await this.plugin.saveSettings();
          });
      });

    new Setting(containerEl)
      .setName("Custom acronyms")
      .setDesc("Comma-separated acronyms and proper nouns the copy-edit pass should preserve verbatim.")
      .addText((t) =>
        t
          .setPlaceholder("CalWORKs, VPSS, FJG")
          .setValue(this.plugin.settings.customAcronyms)
          .onChange(async (v) => {
            this.plugin.settings.customAcronyms = v;
            await this.plugin.saveSettings();
          })
      );
  }
}
