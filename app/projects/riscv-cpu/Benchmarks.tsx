import ReadingText from "../../../components/ReadingText";
import type { Locale } from "../../../lib/i18n";
import styles from "./page.module.css";

const stages = [
  {
    id: "dc95d6f", zh: "多周期 CPU，64 B 指令缓存与 AXI 突发回填",
    en: "Multicycle core with a 64 B I-cache and AXI burst refills",
    cycles: 6_646_528_885, ipc: 0.029510, area: 26_342.12,
  },
  {
    id: "6f8c0a0", zh: "五级流水线与 FENCE.I 取指串行化",
    en: "Five-stage pipeline with FENCE.I serialization",
    cycles: 6_106_453_254, ipc: 0.032120, area: 25_661.16,
  },
  {
    id: "bc0e4d2", zh: "32 项 BTB 与 2-bit 分支预测",
    en: "32-entry BTB with 2-bit branch prediction",
    cycles: 6_083_063_525, ipc: 0.032244, area: 46_625.60,
  },
  {
    id: "ec3cc9d", zh: "EXU 数据前递", en: "EXU forwarding",
    cycles: 6_052_426_014, ipc: 0.032407, area: 47_947.20,
  },
  {
    id: "ba671e6", zh: "两拍流水取指，保持单 Outstanding",
    en: "Two-cycle pipelined fetch with one outstanding request",
    cycles: 5_851_328_653, ipc: 0.033521, area: 47_758.20,
  },
  {
    id: "a8b2f5a", zh: "IFU 与 LSU 流水化，无数据缓存",
    en: "Pipelined IFU and LSU without a data cache",
    cycles: 5_837_668_918, ipc: 0.033599, area: 48_270.60,
  },
  {
    id: "be7ec51", zh: "Gselect 分支预测，4 位全局历史",
    en: "Gselect branch prediction with 4 bits of global history",
    cycles: 5_812_214_836, ipc: 0.033746, area: 47_780.88,
  },
];

function change(value: number, previous: number) {
  const percent = (value / previous - 1) * 100;
  return (percent < 0 ? "−" : percent > 0 ? "+" : "") + Math.abs(percent).toFixed(2) + "%";
}

const copy = {
  zh: {
    title: "MicroBench train · 各阶段性能",
    summary: "从多周期 CPU 到 Gselect 版，执行周期减少 12.55%，IPC 提升 14.35%。表中百分比均与上一阶段比较。",
    columns: ["阶段改动", "执行周期", "IPC", "CPU 顶层综合面积"],
  },
  en: {
    title: "MicroBench train · Results by stage",
    summary: "The Gselect version used 12.55% fewer cycles and achieved 14.35% higher IPC than the multicycle core. Percentages in the table compare each stage with the previous one.",
    columns: ["Design change", "Cycles", "IPC", "CPU cell area"],
  },
};

export default function Benchmarks({ locale }: { locale: Locale }) {
  const t = copy[locale];
  return (
    <>
      <ReadingText as="h3" id="microbench" keepTogether={["MicroBench train"]}>{t.title}</ReadingText>
      <ReadingText keepTogether={["Gselect 版", "减少 12.55%", "提升 14.35%", "上一阶段"]}>{t.summary}</ReadingText>
      <table className={styles.benchmarks} aria-labelledby="microbench">
        <thead><tr>{t.columns.map(col => <th key={col} scope="col">{col}</th>)}</tr></thead>
        <tbody>
          {stages.map((stage, i) => {
            const previous = stages[i - 1];
            return (
              <tr key={stage.id}>
                <th scope="row">
                  <ReadingText as="span" keepTogether={["64 B", "32 项 BTB", "两拍流水取指", "单 Outstanding", "4 位全局历史", "4 bits"]}>
                    {stage[locale]}
                  </ReadingText>
                  <code>{stage.id}</code>
                </th>
                <td>
                  <span aria-hidden="true">{t.columns[1]}</span>
                  {stage.cycles.toLocaleString("en-US")}
                  {previous && <small>{change(stage.cycles, previous.cycles)}</small>}
                </td>
                <td>
                  <span aria-hidden="true">{t.columns[2]}</span>
                  {stage.ipc.toFixed(6)}
                  {previous && <small>{change(stage.ipc, previous.ipc)}</small>}
                </td>
                <td>
                  <span aria-hidden="true">{t.columns[3]}</span>
                  {stage.area?.toLocaleString("en-US", { minimumFractionDigits: 2 }) ?? "—"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}
