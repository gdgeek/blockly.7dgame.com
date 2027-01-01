import DataType from "./type";
import * as Blockly from "blockly";
import { setupPlaybackSubtitles, subtitleOverride } from "./subtitle";
import type {
  BlockDefinition,
  BlocklyBlock,
  BlocklyGenerator,
} from "../helper";

const data = {
  name: "play_sound",
} as const;

const block: BlockDefinition = {
  title: data.name,
  type: DataType.name,
  colour: DataType.colour,
  getBlockJson(_parameters: unknown): object {
    const json = {
      type: "block_type",
      message0: (
        Blockly.Msg as unknown as Record<string, Record<string, string>>
      )["SOUND_PLAY"][window.lg],
      args0: [
        {
          type: "input_value",
          name: "sound",
          check: "Sound",
        },
      ],
      previousStatement: null,
      nextStatement: null,
      colour: DataType.colour,
      tooltip: "",
      helpUrl: "",
    };
    return json;
  },
  getBlock(parameters: unknown): object {
    const data = {
      init: function (this: Blockly.Block) {
        const json = block.getBlockJson!(parameters);
        this.jsonInit(json);
        setupPlaybackSubtitles(this, parameters);
      },
    };
    return data;
  },
  getJavascript(
    _parameters: unknown
  ): (block: BlocklyBlock, generator: BlocklyGenerator) => string {
    const script = function (
      block: BlocklyBlock,
      generator: BlocklyGenerator
    ): string {
      const sound =
        generator.valueToCode(block, "sound", generator.ORDER_NONE) ||
        "undefined";
      const isInActionTrigger =
        (
          block as unknown as {
            getSurroundParent: () => { type: string } | null;
          }
        ).getSurroundParent() &&
        (
          block as unknown as {
            getSurroundParent: () => { type: string } | null;
          }
        ).getSurroundParent()?.type === "action_trigger";
      const subtitle = subtitleOverride(block);
      const code = `await sound.play(${sound}${
        subtitle
          ? `, ${Boolean(isInActionTrigger)}, "${subtitle}"`
          : isInActionTrigger
            ? ", true"
            : ""
      });\n`;
      return code;
    };
    return script;
  },
  getLua(
    _parameters: unknown
  ): (block: BlocklyBlock, generator: BlocklyGenerator) => string {
    const lua = function (
      block: BlocklyBlock,
      generator: BlocklyGenerator
    ): string {
      const sound =
        generator.valueToCode(block, "sound", generator.ORDER_NONE) || "nil";
      const subtitle = subtitleOverride(block);
      return `_G.sound.play(${sound}${subtitle ? `, "${subtitle}"` : ""})\n`;
    };
    return lua;
  },
  toolbox: {
    kind: "block",
    type: data.name,
    inputs: {
      sound: {
        block: {
          type: "sound_entity",
        },
      },
    },
  },
};
export default block;
