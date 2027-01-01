import EventType from "./type";
import * as Blockly from "blockly";
import {
  quoteJavaScriptString,
  quoteLuaString,
  type BlockDefinition,
  type BlocklyBlock,
  type BlocklyGenerator,
} from "../helper";
import { getTweenEasingOptions } from "./tween_easing_options";

const data = {
  name: "task-tween-to-data",
} as const;

const block: BlockDefinition = {
  title: data.name,
  type: EventType.name,
  colour: EventType.colour,
  getBlockJson(_parameters: unknown): object {
    const json = {
      type: "block_type",
      message0: (
        Blockly.Msg as unknown as Record<string, Record<string, string>>
      )["TASK_TWEEN_TO_DATA"][window.lg],
      args0: [
        {
          type: "input_value",
          name: "From",
          check: [
            "Entity",
            "Video",
            "Picture",
            "Polygen",
            "Text",
            "Voxel",
            "Sound",
          ],
        },
        {
          type: "input_value",
          name: "Transform",
          check: "Transform",
        },
        {
          type: "input_value",
          name: "Time",
          check: "Number",
        },
        {
          type: "input_dummy",
        },
        {
          type: "field_dropdown",
          name: "Easy",
          options: getTweenEasingOptions(),
        },
      ],
      inputsInline: true,
      output: "Task",
      colour: EventType.colour,
      tooltip: "",
      helpUrl: "",
    };
    return json;
  },
  getBlock(parameters: unknown): object {
    const data = {
      init: function (this: { jsonInit: (json: object) => void }) {
        const json = block.getBlockJson!(parameters);
        this.jsonInit(json);
      },
    };
    return data;
  },
  getJavascript(
    _parameters: unknown
  ): (block: BlocklyBlock, generator: BlocklyGenerator) => [string, unknown] {
    const js = function (
      block: BlocklyBlock,
      generator: BlocklyGenerator
    ): [string, unknown] {
      const time =
        generator.valueToCode(block, "Time", generator.ORDER_NONE) || "0";
      const easy = block.getFieldValue("Easy");
      const from =
        generator.valueToCode(block, "From", generator.ORDER_ATOMIC) ||
        "undefined";
      const transform =
        generator.valueToCode(block, "Transform", generator.ORDER_ATOMIC) ||
        "undefined";
      const code =
        "tween.to_data(" +
        from +
        ", " +
        transform +
        ", " +
        time +
        ", " +
        quoteJavaScriptString(easy) +
        ")";
      return [code, generator.ORDER_FUNCTION_CALL];
    };
    return js;
  },
  getLua(
    _parameters: unknown
  ): (block: BlocklyBlock, generator: BlocklyGenerator) => [string, unknown] {
    const lua = function (
      block: BlocklyBlock,
      generator: BlocklyGenerator
    ): [string, unknown] {
      const time =
        generator.valueToCode(block, "Time", generator.ORDER_NONE) || "0";
      const easy = block.getFieldValue("Easy");
      const from =
        generator.valueToCode(block, "From", generator.ORDER_ATOMIC) || "nil";
      const transform =
        generator.valueToCode(block, "Transform", generator.ORDER_ATOMIC) ||
        "nil";
      const code =
        "_G.tween.to_data(" +
        from +
        ", " +
        transform +
        ", " +
        time +
        ", " +
        quoteLuaString(easy) +
        ")";
      return [code, generator.ORDER_NONE];
    };
    return lua;
  },
  toolbox: {
    kind: "block",
    type: data.name,
    inputs: {
      From: {
        block: {
          type: "entity",
        },
      },
      Transform: {
        block: {
          type: "transform_data",
          inputs: {
            position: {
              block: {
                type: "vector3_data",
                inputs: {
                  X: { shadow: { type: "math_number", fields: { NUM: 0 } } },
                  Y: { shadow: { type: "math_number", fields: { NUM: 0 } } },
                  Z: { shadow: { type: "math_number", fields: { NUM: 0 } } },
                },
              },
            },
            rotate: {
              block: {
                type: "vector3_data",
                inputs: {
                  X: { shadow: { type: "math_number", fields: { NUM: 0 } } },
                  Y: { shadow: { type: "math_number", fields: { NUM: 0 } } },
                  Z: { shadow: { type: "math_number", fields: { NUM: 0 } } },
                },
              },
            },
            scale: {
              block: {
                type: "vector3_data",
                inputs: {
                  X: { shadow: { type: "math_number", fields: { NUM: 1 } } },
                  Y: { shadow: { type: "math_number", fields: { NUM: 1 } } },
                  Z: { shadow: { type: "math_number", fields: { NUM: 1 } } },
                },
              },
            },
          },
        },
      },
      Time: {
        block: {
          type: "math_number",
          fields: {
            NUM: 0,
          },
        },
      },
    },
  },
};
export default block;
