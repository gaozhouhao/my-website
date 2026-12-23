import models from "./performance.json";

export const count = new Intl.NumberFormat("en-US").format;
export const percent = (n: number) => n.toFixed(2) + "%";
export const reduction = (before: number, after: number) => percent((1 - after / before) * 100);
export const speedup = (before: number, after: number, precision = 3) =>
  (before / after).toFixed(precision) + "×";

export const [resnet50, resnet8, mnist] = models;
export const stages = resnet50.stages.map(stage => {
  const { reads, writes, utilization } = stage;
  if (reads == null || writes == null || utilization == null) {
    throw new Error("Missing ResNet-50 counter for " + stage.nameEn);
  }
  return { ...stage, reads, writes, utilization };
});
export const baseline = stages[0];
export const last = stages[stages.length - 1];
export const saved = baseline.cycles - last.cycles;
export const rounds = stages.slice(1).map((stage, i) => {
  const previous = stages[i];
  const delta = previous.cycles - stage.cycles;
  return {
    stage, previous, delta,
    share: (100 * delta / saved).toFixed(1) + "%",
    drop: reduction(previous.cycles, stage.cycles),
    anchor: ["cbuf", "add", "schedule", "padding"][i],
  };
});

export const experiment = "https://github.com/gaozhouhao/npu/blob/0c144b494cfe6fceb7015ad48aa8b3786e035123/docs/";
