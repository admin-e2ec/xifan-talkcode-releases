const { Menu } = require("electron");

class MenuManager {
  static setupMainMenu() {
    if (process.platform === "darwin") {
      const template = [
        {
          label: "羲梵 TalkCode",
          submenu: [
            { role: "about" },
            { type: "separator" },
            { role: "services" },
            { type: "separator" },
            { role: "hide" },
            { role: "hideOthers" },
            { role: "unhide" },
            { type: "separator" },
            { role: "quit", label: "Quit 羲梵 TalkCode" },
          ],
        },
      ];
      const menu = Menu.buildFromTemplate(template);
      Menu.setApplicationMenu(menu);
    }
  }

  static setupControlPanelMenu(controlPanelWindow) {
    if (process.platform === "darwin") {
      // On macOS, create a proper application menu
      const template = [
        {
          label: "羲梵 TalkCode",
          submenu: [
            { role: "about" },
            { type: "separator" },
            { role: "services" },
            { type: "separator" },
            { role: "hide" },
            { role: "hideOthers" },
            { role: "unhide" },
            { type: "separator" },
            { role: "quit", label: "Quit 羲梵 TalkCode" },
          ],
        },
        {
          label: "Edit",
          submenu: [
            { role: "undo" },
            { role: "redo" },
            { type: "separator" },
            { role: "cut" },
            { role: "copy" },
            { role: "paste" },
            { role: "pasteAndMatchStyle" },
            { role: "delete" },
            { role: "selectAll" },
            { type: "separator" },
            {
              label: "Speech",
              submenu: [{ role: "startSpeaking" }, { role: "stopSpeaking" }],
            },
          ],
        },
        {
          label: "View",
          submenu: [
            // Only show reload and dev tools in development mode
            ...(process.env.NODE_ENV === "development"
              ? [
                  { role: "reload" },
                  { role: "forceReload" },
                  { role: "toggleDevTools" },
                  { type: "separator" },
                ]
              : []),
            { role: "resetZoom" },
            { role: "zoomIn" },
            { role: "zoomOut" },
            { type: "separator" },
            { role: "togglefullscreen" },
          ],
        },
        {
          label: "Window",
          submenu: [
            { role: "minimize" },
            { role: "close" },
            { type: "separator" },
            { role: "front" },
            { type: "separator" },
            { role: "window" },
          ],
        },
        {
          label: "Help",
          submenu: [
            {
              label: "User Manual",
              click: async () => {
                const { shell } = require("electron");
                await shell.openExternal("https://github.com/e2ec-it/xifan-talkcode/blob/main/docs/USER_MANUAL.md");
              },
            },
            {
              label: "用户手册",
              click: async () => {
                const { shell } = require("electron");
                await shell.openExternal("https://github.com/e2ec-it/xifan-talkcode/blob/main/docs/USER_MANUAL_zh-CN.md");
              },
            },
            { type: "separator" },
            {
              label: "Report Issue",
              click: async () => {
                const { shell } = require("electron");
                await shell.openExternal("https://github.com/e2ec-it/xifan-talkcode-releases/issues");
              },
            },
            {
              label: "Contact Support",
              click: async () => {
                const { shell } = require("electron");
                await shell.openExternal("mailto:tech-support01@e2ec.biz");
              },
            },
          ],
        },
      ];

      const menu = Menu.buildFromTemplate(template);
      Menu.setApplicationMenu(menu);
    } else {
      // For Windows/Linux, keep the window-specific menu
      const template = [
        {
          label: "File",
          submenu: [{ role: "close", label: "Close Window" }],
        },
        {
          label: "Edit",
          submenu: [
            { role: "undo" },
            { role: "redo" },
            { type: "separator" },
            { role: "cut" },
            { role: "copy" },
            { role: "paste" },
            { type: "separator" },
            { role: "selectAll" },
          ],
        },
        {
          label: "View",
          submenu: [
            // Only show reload and dev tools in development mode
            ...(process.env.NODE_ENV === "development"
              ? [
                  { role: "reload" },
                  { role: "forceReload" },
                  { role: "toggleDevTools" },
                  { type: "separator" },
                ]
              : []),
            { role: "resetZoom" },
            { role: "zoomIn" },
            { role: "zoomOut" },
            { type: "separator" },
            { role: "togglefullscreen" },
          ],
        },
        {
          label: "Help",
          submenu: [
            {
              label: "User Manual",
              click: async () => {
                const { shell } = require("electron");
                await shell.openExternal("https://github.com/e2ec-it/xifan-talkcode/blob/main/docs/USER_MANUAL.md");
              },
            },
            {
              label: "用户手册",
              click: async () => {
                const { shell } = require("electron");
                await shell.openExternal("https://github.com/e2ec-it/xifan-talkcode/blob/main/docs/USER_MANUAL_zh-CN.md");
              },
            },
            { type: "separator" },
            {
              label: "Report Issue",
              click: async () => {
                const { shell } = require("electron");
                await shell.openExternal("https://github.com/e2ec-it/xifan-talkcode-releases/issues");
              },
            },
            {
              label: "Contact Support",
              click: async () => {
                const { shell } = require("electron");
                await shell.openExternal("mailto:tech-support01@e2ec.biz");
              },
            },
          ],
        },
      ];

      const menu = Menu.buildFromTemplate(template);
      controlPanelWindow.setMenu(menu);
    }
  }
}

module.exports = MenuManager;
