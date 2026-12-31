import { describe, expect, it } from "vitest";
import * as Blockly from "blockly";
import { luaGenerator } from "blockly/lua";
import { javascriptGenerator } from "blockly/javascript";
import { Setup } from "../../blocks/entity";
import { Access } from "../../utils/Access";
import "../../localization";
describe("exhibit cues", () => {
  it("persists clip seconds and exposes each command in both languages", () => {
    window.lg = "zh-CN";
    const toolbox = { contents: [] };
    Setup(toolbox, { resource: { entity: [] } }, new Access({ role: "admin" }));
    const w = new Blockly.Workspace();
    try {
      for (const mode of ["on", "off", "rims", "clear", "fade", "reset"]) {
        w.clear();
        const block = w.newBlock("exhibit_hologram");
        block.setFieldValue(mode, "ACTION");
        block.setFieldValue(47.83, "AT");
        block.setFieldValue(0.82, "DURATION");
        const saved = Blockly.serialization.workspaces.save(w);
        w.clear();
        Blockly.serialization.workspaces.load(saved, w);
        for (const gen of [luaGenerator, javascriptGenerator])
          expect(gen.workspaceToCode(w)).toContain(
            "exhibit:" + mode + ":47.83:0.82"
          );
      }
      w.clear();
      const k = w.newBlock("video_black_key");
      expect(luaGenerator.workspaceToCode(w)).toContain("videoKeyOn");
      k.setFieldValue("off", "KEY");
      expect(luaGenerator.workspaceToCode(w)).toContain("videoKeyOff");
    } finally {
      w.dispose();
    }
  });
  it("round-trips all six effects through the shared dropdown and hides irrelevant controls", () => {
    window.lg = "zh-CN";
    Setup(
      { contents: [] },
      { resource: { entity: [] } },
      new Access({ role: "admin" })
    );
    const w = new Blockly.Workspace();
    try {
      for (const [preset, expected] of Object.entries({
        hologramOn: "on:47.83:0.82",
        hologramOff: "off:47.83:0.82",
        tubeRimsOn: "rims:47.83:0.82",
        tubeRimsOff: "clear:47.83:0",
        exhibitFade: "fade:47.83:0.82",
        exhibitReset: "reset:0:0",
      })) {
        w.clear();
        const b = w.newBlock("play_particle");
        b.setFieldValue(preset, "PRESET");
        b.setFieldValue(47.83, "AT");
        b.setFieldValue(0.82, "DURATION");
        const saved = Blockly.serialization.workspaces.save(w);
        w.clear();
        Blockly.serialization.workspaces.load(saved, w);
        const restored = w.getTopBlocks(false)[0];
        expect(restored.getInput("EXHIBIT_AT")!.isVisible()).toBe(
          preset !== "exhibitReset"
        );
        expect(restored.getInput("EXHIBIT_DURATION")!.isVisible()).toBe(
          !["tubeRimsOff", "exhibitReset"].includes(preset)
        );
        for (const gen of [luaGenerator, javascriptGenerator])
          expect(gen.workspaceToCode(w)).toContain(
            '"exhibit:' + expected + '"'
          );
        restored.setFieldValue("flowOn", "PRESET");
        expect(restored.getInput("FLOW_SETTINGS")!.isVisible()).toBe(true);
        expect(restored.getInput("EXHIBIT_AT")!.isVisible()).toBe(false);
        restored.setFieldValue("oceanOn", "PRESET");
        expect(restored.getInput("FLOW_SETTINGS")!.isVisible()).toBe(false);
        expect(restored.getInput("EXHIBIT_DURATION")!.isVisible()).toBe(false);
        expect(luaGenerator.workspaceToCode(w)).toContain('"oceanOn"');
        const fields = Blockly.serialization.blocks.save(restored)?.fields;
        expect(fields).not.toHaveProperty("AT");
        expect(fields).not.toHaveProperty("DURATION");
      }
    } finally {
      w.dispose();
    }
  });
});
