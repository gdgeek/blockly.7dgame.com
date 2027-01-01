import Type from "./type";
import "blockly";
import { RegisterData, SetupIt } from "../helper";
import type { BlockDefinition } from "../helper";

import TweenToData from "./tween_to_data";
import TweenToObject from "./tween_to_object";
import TaskArray from "./task_array";
import TaskCricle from "./task_circle";
import TaskPlaySound from "./play_sound_task";
import TaskPlayVideo from "./play_video_task";
import TaskPlayAnimation from "./play_animation_task";
import { StartParallelLoop, StopParallelLoop } from "./parallel_loop";
import type { Toolbox } from "../helper";
import RunTask from "./run_task";
import SleepTask from "./sleep_task";
import "../../localization/index";
import { TASK_NAME } from "../../localization/index";

const FullCategory = {
  kind: "category",
  name: (TASK_NAME as Record<string, string>)[window.lg],
  colour: Type.colour,
  contents: [
    RunTask.toolbox,
    TweenToData.toolbox,
    TweenToObject.toolbox,
    SleepTask.toolbox,
    TaskPlaySound.toolbox,
    TaskPlayVideo.toolbox,
    TaskPlayAnimation.toolbox,
    TaskArray.toolbox,
    TaskCricle.toolbox,
  ],
};

const LiteCategory = {
  kind: "category",
  name: (TASK_NAME as Record<string, string>)[window.lg],
  colour: Type.colour,
  contents: [
    RunTask.toolbox,
    SleepTask.toolbox,
    TaskArray.toolbox,
    TaskCricle.toolbox,
  ],
};

function RegisterFull(parameters: unknown): void {
  RegisterData(TweenToData as BlockDefinition, parameters);
  RegisterData(TweenToObject as BlockDefinition, parameters);
  RegisterData(TaskArray as BlockDefinition, parameters);
  RegisterData(TaskCricle as BlockDefinition, parameters);
  RegisterData(RunTask as BlockDefinition, parameters);
  RegisterData(SleepTask as BlockDefinition, parameters);
  RegisterData(TaskPlaySound as BlockDefinition, parameters);
  RegisterData(TaskPlayVideo as BlockDefinition, parameters);
  RegisterData(TaskPlayAnimation as BlockDefinition, parameters);
}

function RegisterLite(parameters: unknown): void {
  RegisterData(TaskArray as BlockDefinition, parameters);
  RegisterData(TaskCricle as BlockDefinition, parameters);
  RegisterData(RunTask as BlockDefinition, parameters);
  RegisterData(SleepTask as BlockDefinition, parameters);
}

function Setup(toolbox: Toolbox, parameters: unknown) {
  const authoring = (parameters as { tourismAuthoring?: boolean })
    .tourismAuthoring;
  SetupIt(
    {
      ...FullCategory,
      contents: authoring
        ? [
            ...FullCategory.contents,
            StartParallelLoop.toolbox,
            StopParallelLoop.toolbox,
          ]
        : FullCategory.contents,
    },
    RegisterFull
  )(toolbox, parameters);
  RegisterData(StartParallelLoop, parameters);
  RegisterData(StopParallelLoop, parameters);
}
const SetupLite = SetupIt(LiteCategory, RegisterLite);
export { Setup, SetupLite };
