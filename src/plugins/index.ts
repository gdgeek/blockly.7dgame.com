import { onBeforeUnmount, shallowRef } from "vue";
import { strategies } from "./strategies";
import { MinimapController } from "./minimap-controller";
import { createWorkspaceControlHints } from "./workspace-control-hints";
import { createWorkspaceGestureGuard } from "./workspace-gesture-guard";
import type Blockly from "blockly";

interface PluginOptions {
  minimap?: boolean;
  multiselect?: boolean;
  [key: string]: unknown;
}

interface DisposablePlugin {
  dispose: () => void;
}

export type WorkspaceTool =
  | "backpack"
  | "multiselect"
  | "search"
  | "multiline"
  | "minimap"
  | "hints"
  | "gesture";

type Install = () => DisposablePlugin | null | false | void;

function dispose(tool: WorkspaceTool, plugin: DisposablePlugin) {
  try {
    plugin.dispose();
  } catch {
    console.warn("Failed to release Blockly tool", tool);
  }
}

/** Bind each tool independently. Retrying must not reset a working plugin or
 * replace the editor's workspace and undo history. */
export function usePluginManager() {
  const minimapCtrl = new MinimapController();
  const failedPlugins = shallowRef<WorkspaceTool[]>([]);
  const pending = new Map<WorkspaceTool, Install>();
  const installed = new Map<WorkspaceTool, DisposablePlugin>();
  let activeWorkspace: Blockly.WorkspaceSvg | null = null;

  function disposePlugins() {
    activeWorkspace = null;
    pending.clear();
    failedPlugins.value = [];
    for (const [name, instance] of [...installed].reverse())
      dispose(name, instance);
    installed.clear();
  }

  function retryPlugins() {
    if (!activeWorkspace) return;
    for (const [name, install] of pending) {
      try {
        const instance = install();
        if (instance === null || instance === false) continue;
        if (instance) installed.set(name, instance);
        pending.delete(name);
      } catch {
        if (name === "minimap") dispose(name, minimapCtrl);
        console.warn("Failed to initialize Blockly tool", name);
      }
    }
    failedPlugins.value = [...pending.keys()];
  }

  function initPlugins(
    workspace: Blockly.WorkspaceSvg,
    blocklyDiv: HTMLElement,
    options: PluginOptions = {}
  ) {
    if (!workspace || workspace === activeWorkspace) return;
    disposePlugins();
    activeWorkspace = workspace;
    pending.set("backpack", () => strategies.backpack(workspace));
    if (options.multiselect !== false)
      pending.set("multiselect", () => strategies.multiselect(workspace));
    pending.set("search", () => strategies.search(workspace));
    pending.set("multiline", () => strategies.multilineinputfield());
    if (options.minimap !== false) {
      pending.set("minimap", () => {
        minimapCtrl.init(workspace, blocklyDiv, options);
        return minimapCtrl;
      });
    }
    pending.set("hints", () =>
      createWorkspaceControlHints(workspace, blocklyDiv)
    );
    pending.set("gesture", () =>
      createWorkspaceGestureGuard(workspace, blocklyDiv)
    );
    retryPlugins();
  }

  onBeforeUnmount(disposePlugins);
  return {
    initPlugins,
    failedPlugins,
    retryPlugins,
    minimapState: minimapCtrl.state,
    minimapActions: {
      show: () => minimapCtrl.show(),
      hide: () => minimapCtrl.hide(300),
    },
  };
}
