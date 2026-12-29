import type { WorkspaceTool } from "../plugins";
import type { LanguageCode } from "./index";

type Labels = Record<WorkspaceTool | "missing" | "retry" | "failed", string>;

const labels: Record<LanguageCode, Labels> = {
  "zh-CN": {
    missing: "部分工具未载入",
    retry: "重试",
    failed: "脚本工作区初始化失败，请重试。",
    backpack: "背包",
    multiselect: "多选",
    search: "搜索",
    multiline: "多行输入",
    minimap: "小地图",
    hints: "操作提示",
    gesture: "手势",
  },
  "zh-TW": {
    missing: "部分工具未載入",
    retry: "重試",
    failed: "指令碼工作區初始化失敗，請重試。",
    backpack: "背包",
    multiselect: "多選",
    search: "搜尋",
    multiline: "多行輸入",
    minimap: "小地圖",
    hints: "操作提示",
    gesture: "手勢",
  },
  "en-US": {
    missing: "Some tools did not load",
    retry: "Retry",
    failed: "The script workspace could not start. Try again.",
    backpack: "Backpack",
    multiselect: "Multi-select",
    search: "Search",
    multiline: "Multiline input",
    minimap: "Minimap",
    hints: "Tooltips",
    gesture: "Gestures",
  },
  "ja-JP": {
    missing: "一部のツールを読み込めませんでした",
    retry: "再試行",
    failed:
      "スクリプトの作業領域を初期化できませんでした。もう一度お試しください。",
    backpack: "バックパック",
    multiselect: "複数選択",
    search: "検索",
    multiline: "複数行入力",
    minimap: "ミニマップ",
    hints: "ヒント",
    gesture: "ジェスチャー",
  },
  "th-TH": {
    missing: "โหลดเครื่องมือบางอย่างไม่สำเร็จ",
    retry: "ลองอีกครั้ง",
    failed: "ไม่สามารถเริ่มพื้นที่ทำงานสคริปต์ได้ โปรดลองอีกครั้ง",
    backpack: "กระเป๋า",
    multiselect: "เลือกหลายรายการ",
    search: "ค้นหา",
    multiline: "ป้อนหลายบรรทัด",
    minimap: "แผนที่ย่อ",
    hints: "คำแนะนำ",
    gesture: "ท่าทาง",
  },
};

export function workspaceLabels(language?: string): Labels {
  const match = (Object.keys(labels) as LanguageCode[]).find((key) =>
    language?.includes(key)
  );
  return labels[match ?? "en-US"];
}
