import * as Blockly from "blockly";
import Type from "./type";
import type { BlockDefinition, BlocklyBlock } from "../helper";

const modes = [
  ["开启全息", "Hologram on", "on"],
  ["关闭全息，恢复实色", "Hologram off", "off"],
  ["依次点亮管口", "Light tube rims", "rims"],
  ["关闭管口高亮", "Clear rims", "clear"],
  ["展品整体淡出", "Fade exhibit", "fade"],
  ["结束展品特效", "Release exhibit effects", "reset"],
];
export function exhibitCommand(
  block: BlocklyBlock,
  value = block.getFieldValue("ACTION"),
  duration?: number
) {
  const mode = modes.find((row) => row[2] === value)?.[2] ?? "off";
  const number = (key: string, max: number) => {
    const n = Number(block.getFieldValue(key));
    return Number.isFinite(n) ? Math.min(max, Math.max(0, n)) : 0;
  };
  return JSON.stringify(
    [
      "exhibit",
      mode,
      number("AT", 3600),
      duration ?? number("DURATION", 60),
    ].join(":")
  );
}
export const ExhibitHologram: BlockDefinition = {
  title: "exhibit_hologram",
  type: Type.name,
  colour: Type.colour,
  // Read-only compatibility definition for older serialized block types.
  getBlock() {
    return {
      init(this: Blockly.Block) {
        const zh = window.lg.startsWith("zh");
        this.jsonInit({
          type: "exhibit_hologram",
          colour: Type.colour,
          message0: zh
            ? "展品全息 %1 在 %2 秒 %3 过渡 %4 秒"
            : "Exhibit %1 at %2 s %3 over %4 s",
          args0: [
            { type: "input_value", name: "entity", check: "Polygen" },
            {
              type: "field_number",
              name: "AT",
              value: 0,
              min: 0,
              max: 3600,
              precision: 0.01,
            },
            {
              type: "field_dropdown",
              name: "ACTION",
              options: modes.map((row) => [row[zh ? 0 : 1], row[2]]),
            },
            {
              type: "field_number",
              name: "DURATION",
              value: 0,
              min: 0,
              max: 60,
              precision: 0.01,
            },
          ],
          tooltip: zh
            ? "适用第五点位展品。按模型动画时间设置全息及管口高亮。0 秒过渡立即生效。结束展品特效会立即清空排程。"
            : "Station 05 exhibit. Times follow the model clip. Zero duration switches immediately. Release clears all cues immediately.",
          inputsInline: true,
          previousStatement: null,
          nextStatement: null,
        });
      },
    };
  },
  getLua: () => (b, g) =>
    "_G.point.play_particle(" +
    (g.valueToCode(b, "entity", g.ORDER_NONE) || "nil") +
    ", " +
    exhibitCommand(b) +
    ")\n",
  getJavascript: () => (b, g) =>
    "point.playParticle(" +
    (g.valueToCode(b, "entity", g.ORDER_NONE) || "undefined") +
    ", " +
    exhibitCommand(b) +
    ");\n",
};
const key = (b: BlocklyBlock) =>
  b.getFieldValue("KEY") === "on" ? '"videoKeyOn"' : '"videoKeyOff"';
export const VideoKey: BlockDefinition = {
  title: "video_black_key",
  type: Type.name,
  colour: Type.colour,
  toolbox: {
    kind: "block",
    type: "video_black_key",
    inputs: { entity: { block: { type: "video_entity" } } },
  },
  getBlock() {
    return {
      init(this: Blockly.Block) {
        const zh = window.lg.startsWith("zh");
        this.jsonInit({
          type: "video_black_key",
          colour: Type.colour,
          message0: zh ? "视频 %1 黑底透明 %2" : "Video %1 black key %2",
          args0: [
            { type: "input_value", name: "entity", check: "Video" },
            {
              type: "field_dropdown",
              name: "KEY",
              options: [
                [zh ? "开启" : "On", "on"],
                [zh ? "关闭" : "Off", "off"],
              ],
            },
          ],
          inputsInline: true,
          previousStatement: null,
          nextStatement: null,
        });
      },
    };
  },
  getLua: () => (b, g) =>
    "_G.point.play_particle(" +
    (g.valueToCode(b, "entity", g.ORDER_NONE) || "nil") +
    ", " +
    key(b) +
    ")\n",
  getJavascript: () => (b, g) =>
    "point.playParticle(" +
    (g.valueToCode(b, "entity", g.ORDER_NONE) || "undefined") +
    ", " +
    key(b) +
    ");\n",
};
