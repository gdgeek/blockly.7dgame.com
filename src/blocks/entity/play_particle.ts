import * as Blockly from "blockly";
import { FieldColour } from "@blockly/field-colour";
import DataType from "./type";
import { exhibitCommand } from "./exhibit_hologram";
import type { BlockDefinition, BlocklyBlock } from "../helper";

const messages: Record<string, [string, string]> = {
  "zh-CN": [
    "节点 %1 特效 %2",
    "直接选择特效，无需添加组件。全息与管口高亮适用于第五点位展品，触发秒数从模型动画开始计算。过渡 0 秒立即生效。结束展品特效会清空已设指令。海洋水纹位于模型下方，开启流光特效后点击色块选择颜色，默认金色，亮度可调 0–100%，默认 100%。水纹与流光可分别启停，仅用于模型。掌中宝提示样式在文字左侧添加掌中宝图标，颜色和字号跟随文本节点。时空之门以节点为门槛中心，视频节点可单独播放门中影像，播完后门保持开启，直到关闭或场景卸载。此积木不等待播放结束。",
  ],
  "zh-TW": [
    "節點 %1 特效 %2",
    "直接選擇特效，無需新增元件。流光和粒子可同時播放、分別啟停。此積木不等待播放結束。",
  ],
  "en-US": [
    "%1 effect %2",
    "Select an effect without adding a component. Click the swatch to choose a flow colour. The default is gold. This block continues immediately.",
  ],
  "ja-JP": [
    "%1 のエフェクト %2",
    "コンポーネントの追加なしでテンプレートを選択できます。複数のテンプレートを同時に再生でき、終了を待たずに次へ進みます。",
  ],
  "th-TH": [
    "เอฟเฟกต์ของ %1 %2",
    "เลือกเทมเพลตได้โดยไม่ต้องเพิ่มคอมโพเนนต์ เล่นได้หลายเทมเพลตพร้อมกันและไม่รอให้เล่นจบ",
  ],
};

const exhibitActions = {
  hologramOn: "on",
  hologramOff: "off",
  tubeRimsOn: "rims",
  tubeRimsOff: "clear",
  exhibitFade: "fade",
  exhibitReset: "reset",
} as const;

function exhibitAction(preset: string) {
  return Object.prototype.hasOwnProperty.call(exhibitActions, preset)
    ? exhibitActions[preset as keyof typeof exhibitActions]
    : undefined;
}

function particleArg(block: BlocklyBlock, preset: string) {
  const action = exhibitAction(preset);
  if (!action) return JSON.stringify(preset);
  if (action === "reset") return JSON.stringify("exhibit:reset:0:0");
  if (action === "clear") return exhibitCommand(block, action, 0);
  return exhibitCommand(block, action);
}

const modes = [
  "orbit",
  "gather",
  "scatter",
  "rise",
  "stopOrbit",
  "flowOn",
  "flowOff",
  "oceanOn",
  "oceanOff",
  ...Object.keys(exhibitActions),
  "palmHint",
  "timeGateOn",
  "timeGateOff",
] as const;
const labels: Record<string, string[]> = {
  "zh-CN": [
    "播放环绕",
    "播放汇聚",
    "播放消散",
    "播放出场光点",
    "停止环绕",
    "开启流光特效",
    "停止流光特效",
    "开启海洋水纹",
    "停止海洋水纹",
    "开启全息",
    "关闭全息，恢复实色",
    "依次点亮管口",
    "关闭管口高亮",
    "展品整体淡出",
    "结束展品特效",
    "掌中宝提示样式",
    "开启时空之门",
    "关闭时空之门",
  ],
  "zh-TW": [
    "播放環繞",
    "播放匯聚",
    "播放消散",
    "播放出場光點",
    "停止環繞",
    "開啟流光特效",
    "停止流光特效",
    "開啟海洋水紋",
    "停止海洋水紋",
    "開啟全息",
    "關閉全息，恢復實色",
    "依次點亮管口",
    "關閉管口高亮",
    "展品整體淡出",
    "結束展品特效",
    "掌中寶提示樣式",
    "開啟時空之門",
    "關閉時空之門",
  ],
  "en-US": [
    "Play orbit",
    "Play gather",
    "Play scatter",
    "Play entrance sparkles",
    "Stop orbit",
    "Start flow effect",
    "Stop flow effect",
    "Start ocean ripples",
    "Stop ocean ripples",
    "Hologram on",
    "Hologram off",
    "Light tube rims",
    "Clear rims",
    "Fade exhibit",
    "Release exhibit effects",
    "Palm hint style",
    "Open time gate",
    "Close time gate",
  ],
  "ja-JP": [
    "周回を再生",
    "集合を再生",
    "拡散を再生",
    "登場の光を再生",
    "周回を停止",
    "流光効果を開始",
    "流光効果を停止",
    "海の波紋を開始",
    "海の波紋を停止",
    "ホログラムを開始",
    "ホログラムを解除",
    "発射管を順に点灯",
    "発射管を消灯",
    "展示品をフェードアウト",
    "展示効果を終了",
    "手のひらガイド",
    "時空の扉を開く",
    "時空の扉を閉じる",
  ],
  "th-TH": [
    "เล่นโคจร",
    "เล่นรวมตัว",
    "เล่นกระจายตัว",
    "เล่นประกายเปิดตัว",
    "หยุดโคจร",
    "เปิดแสงไหล",
    "หยุดแสงไหล",
    "เริ่มระลอกน้ำ",
    "หยุดระลอกน้ำ",
    "เปิดโฮโลแกรม",
    "ปิดโฮโลแกรม",
    "เปิดไฟปากท่อตามลำดับ",
    "ปิดไฟปากท่อ",
    "ค่อย ๆ ซ่อนวัตถุ",
    "สิ้นสุดเอฟเฟกต์วัตถุ",
    "รูปแบบคำแนะนำฝ่ามือ",
    "เปิดประตูเวลา",
    "ปิดประตูเวลา",
  ],
};

// Keep legacy workspaces byte-compatible with the original two-argument command.
const gold = "#ffb65f";
const colours = [
  gold,
  "#ffce36",
  "#fff194",
  "#fff5d6",
  "#ffffff",
  "#b7cadd",
  "#8796af",
  "#ff633b",
  "#ff2859",
  "#fa59bc",
  "#cf62ff",
  "#854fff",
  "#5248ed",
  "#007acc",
  "#0091ff",
  "#00baff",
  "#00e4ff",
  "#66ecff",
  "#a9faff",
  "#00f6d0",
  "#29c88c",
  "#23cd42",
  "#83ed4b",
  "#dcfa59",
  "#f69425",
  "#ff9157",
  "#ffb9b4",
  "#dfc2ff",
];
function flowArgs(
  block: { getFieldValue(name: string): unknown },
  mode: string
) {
  if (mode !== "flowOn") return "";
  const raw = String(block.getFieldValue("FLOW_COLOR") ?? "");
  const color = /^#[0-9a-f]{6}$/i.test(raw) ? raw.toLowerCase() : gold;
  const value = Number(block.getFieldValue("FLOW_BRIGHTNESS") ?? 100);
  const brightness = Number.isFinite(value)
    ? Math.max(0, Math.min(100, Math.round(value)))
    : 100;
  if (brightness !== 100) return ', "' + color + '", ' + brightness;
  return color === gold ? "" : ', "' + color + '"';
}

function selectedMode(block: { getFieldValue(name: string): string }) {
  const mode = block.getFieldValue("PRESET");
  return modes.find((value) => value === mode) ?? modes[0];
}

const block: BlockDefinition = {
  title: "play_particle",
  type: DataType.name,
  colour: DataType.colour,
  getBlockJson() {
    const [message0, tooltip] = messages[window.lg] || messages["en-US"];
    return {
      type: "play_particle",
      message0,
      args0: [
        {
          type: "input_value",
          name: "entity",
          check: [
            "Entity",
            "Polygen",
            "Picture",
            "Video",
            "Text",
            "Voxel",
            "Sound",
          ],
        },
        {
          type: "field_dropdown",
          name: "PRESET",
          options: modes.map((mode, index) => [
            (labels[window.lg] || labels["en-US"])[index],
            mode,
          ]),
        },
      ],
      inputsInline: true,
      previousStatement: null,
      nextStatement: null,
      colour: DataType.colour,
      tooltip,
      helpUrl: "",
    };
  },
  getBlock(parameters) {
    return {
      init(this: Blockly.Block) {
        this.jsonInit(block.getBlockJson!(parameters));
        const label =
          (
            {
              "zh-CN": "颜色",
              "zh-TW": "顏色",
              "ja-JP": "色",
              "th-TH": "สี",
            } as Record<string, string>
          )[window.lg] || "Colour";
        const brightness =
          (
            {
              "zh-CN": "亮度",
              "zh-TW": "亮度",
              "ja-JP": "明るさ",
              "th-TH": "ความสว่าง",
            } as Record<string, string>
          )[window.lg] || "Brightness";
        const settings = this.appendDummyInput("FLOW_SETTINGS")
          .appendField(label)
          .appendField(
            new FieldColour(gold, undefined, {
              colourOptions: colours,
              columns: 7,
            }),
            "FLOW_COLOR"
          )
          .appendField(brightness)
          .appendField(
            new Blockly.FieldNumber(100, 0, 100, 1),
            "FLOW_BRIGHTNESS"
          )
          .appendField("%");
        const timingLabels: Record<string, string[]> = {
          "zh-CN": ["触发", "过渡", "秒"],
          "zh-TW": ["觸發", "過渡", "秒"],
          "ja-JP": ["開始", "遷移", "秒"],
          "th-TH": ["เวลาเริ่ม", "ระยะเปลี่ยน", "วินาที"],
        };
        const [at, duration, seconds] = timingLabels[window.lg] || [
          "At",
          "Transition",
          "s",
        ];
        const trigger = this.appendDummyInput("EXHIBIT_AT")
          .appendField(at)
          .appendField(new Blockly.FieldNumber(0, 0, 3600, 0.01), "AT")
          .appendField(seconds);
        const transition = this.appendDummyInput("EXHIBIT_DURATION")
          .appendField(duration)
          .appendField(new Blockly.FieldNumber(0, 0, 60, 0.01), "DURATION")
          .appendField(seconds);
        const update = (preset: string) => {
          const action = exhibitAction(preset);
          const timed = !!action && action !== "reset";
          const show = (input: Blockly.Input, visible: boolean) => {
            if (input.isVisible() !== visible) input.setVisible(visible);
          };
          // Keep the saved shape of unrelated particle blocks unchanged.
          this.getField("AT")!.isSerializable = () => timed;
          this.getField("DURATION")!.isSerializable = () =>
            timed && action !== "clear";
          show(settings, preset === "flowOn");
          show(trigger, timed);
          show(transition, timed && action !== "clear");
          return preset;
        };
        (this.getField("PRESET") as Blockly.FieldDropdown).setValidator(update);
        update(this.getFieldValue("PRESET"));
      },
    };
  },
  getJavascript() {
    return (block, generator) => {
      const target =
        generator.valueToCode(block, "entity", generator.ORDER_NONE) ||
        "undefined";
      const mode = selectedMode(block);
      return mode === "flowOn" || mode === "flowOff"
        ? `point.setFlowGlow(${target}, ${mode === "flowOn"}${flowArgs(block, mode)});\n`
        : `point.playParticle(${target}, ${particleArg(block, mode)});\n`;
    };
  },
  getLua() {
    return (block, generator) => {
      const target =
        generator.valueToCode(block, "entity", generator.ORDER_NONE) || "nil";
      const mode = selectedMode(block);
      return mode === "flowOn" || mode === "flowOff"
        ? `_G.point.set_flow_glow(${target}, ${mode === "flowOn"}${flowArgs(block, mode)})\n`
        : `_G.point.play_particle(${target}, ${particleArg(block, mode)})\n`;
    };
  },
  toolbox: {
    kind: "block",
    type: "play_particle",
    fields: { PRESET: "orbit" },
    inputs: { entity: { block: { type: "entity" } } },
  },
};
export default block;
