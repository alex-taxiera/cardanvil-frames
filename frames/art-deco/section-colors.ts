import type { LayoutConfig } from "@cardanvil/frame-kit";

/** The gold parts are gold on any pair, dual lands and artifacts too; otherwise the card is one colour throughout. */
export const sectionColors: LayoutConfig["sectionColors"] = [
  {
    sections: ["titleAndType"],
    color: "m",
    when: { pinlines: { 1: ["w", "u", "b", "r", "g"] } },
  },
  { sections: ["titleAndType"], color: { from: "pinlines" } },
];
