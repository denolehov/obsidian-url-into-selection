import UrlIntoSel_Plugin from "./main";
import {
  App,
  PluginSettingTab,
  Setting,
  requireApiVersion,
  type SettingDefinitionItem,
} from "obsidian";
import { NothingSelected, PluginSettings } from "./types";

export { NothingSelected, PluginSettings } from "./types";

export const DEFAULT_SETTINGS: PluginSettings = {
  regex:
    /^[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/
      .source,
  nothingSelected: NothingSelected.doNothing,
  listForImgEmbed: "",
};

export class UrlIntoSelectionSettingsTab extends PluginSettingTab {
  plugin: UrlIntoSel_Plugin;

  constructor(app: App, plugin: UrlIntoSel_Plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  getSettingDefinitions(): SettingDefinitionItem[] {
    if (!requireApiVersion("1.13.0")) {
      return [];
    }

    const { plugin } = this;

    return [
      {
        type: "group",
        heading: "URL-into-selection Settings",
        items: [
          {
            name: "Fallback Regular expression",
            desc: "Regular expression used to match URLs when default match fails.",
            render: (setting) => {
              setting.addText((text) =>
                text
                  .setPlaceholder("Enter regular expression here..")
                  .setValue(plugin.settings.regex)
                  .onChange(async (value) => {
                    if (value.length > 0) {
                      plugin.settings.regex = value;
                      await plugin.saveSettings();
                    }
                  }),
              );
            },
          },
          {
            name: "Behavior on pasting URL when nothing is selected",
            desc: "Auto Select: Automatically select word surrounding the cursor.",
            render: (setting) => {
              const options: Record<NothingSelected, string> = {
                0: "Do nothing",
                1: "Auto Select",
                2: "Insert [](url)",
                3: "Insert <url>",
              };

              setting.addDropdown((dropdown) => {
                dropdown
                  .addOptions(options)
                  .setValue(plugin.settings.nothingSelected.toString())
                  .onChange(async (value) => {
                    plugin.settings.nothingSelected = +value;
                    await plugin.saveSettings();
                    this.update();
                  });
              });
            },
          },
          {
            name: "Whitelist for image embed syntax",
            desc: createFragment((el) => {
              el.appendText(
                "![selection](url) will be used for URL that matches the following list.",
              );
              el.createEl("br");
              el.appendText("Rules are regex-based, split by line break.");
            }),
            render: (setting) => {
              setting.addTextArea((text) => {
                text
                  .setPlaceholder("Example:\nyoutu.?be|vimeo")
                  .setValue(plugin.settings.listForImgEmbed)
                  .onChange((value) => {
                    plugin.settings.listForImgEmbed = value;
                    plugin.saveData(plugin.settings);
                    return text;
                  });
                text.inputEl.rows = 6;
                text.inputEl.cols = 25;
              });
            },
          },
        ],
      },
    ];
  }

  display() {
    let { containerEl } = this;
    const { plugin } = this;

    containerEl.empty();
    containerEl.createEl("h2", { text: "URL-into-selection Settings" });

    new Setting(containerEl)
      .setName("Fallback Regular expression")
      .setDesc(
        "Regular expression used to match URLs when default match fails.",
      )
      .addText((text) =>
        text
          .setPlaceholder("Enter regular expression here..")
          .setValue(plugin.settings.regex)
          .onChange(async (value) => {
            if (value.length > 0) {
              plugin.settings.regex = value;
              await plugin.saveSettings();
            }
          }),
      );
    new Setting(containerEl)
      .setName("Behavior on pasting URL when nothing is selected")
      .setDesc("Auto Select: Automatically select word surrounding the cursor.")
      .addDropdown((dropdown) => {
        const options: Record<NothingSelected, string> = {
          0: "Do nothing",
          1: "Auto Select",
          2: "Insert [](url)",
          3: "Insert <url>",
        };

        dropdown
          .addOptions(options)
          .setValue(plugin.settings.nothingSelected.toString())
          .onChange(async (value) => {
            plugin.settings.nothingSelected = +value;
            await plugin.saveSettings();
            this.display();
          });
      });
    new Setting(containerEl)
      .setName("Whitelist for image embed syntax")
      .setDesc(
        createFragment((el) => {
          el.appendText(
            "![selection](url) will be used for URL that matches the following list.",
          );
          el.createEl("br");
          el.appendText("Rules are regex-based, split by line break.");
        }),
      )
      .addTextArea((text) => {
        text
          .setPlaceholder("Example:\nyoutu.?be|vimeo")
          .setValue(plugin.settings.listForImgEmbed)
          .onChange((value) => {
            plugin.settings.listForImgEmbed = value;
            plugin.saveData(plugin.settings);
            return text;
          });
        text.inputEl.rows = 6;
        text.inputEl.cols = 25;
      });
  }
}
