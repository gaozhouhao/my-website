import ReadingText from "../../../components/ReadingText";
import type { Locale } from "../../../lib/i18n";
import styles from "./page.module.css";

const baseline = {
  id: "dc95d6f", zh: "修复 APB 延迟模型", en: "APB latency fix",
  cycles: 6_646_528_885, ipc: 0.02951, hit: 0.900995, mhz: 857.711, area: 26_342.12,
};

const cache = [
  {
    id: "8ff267c", zh: "校准 APB 访存延迟", en: "APB latency calibration",
    cycles: 8_580_478_295, ipc: 0.02287, hit: null, mhz: 914.882, area: 23_191.56,
  },
  {
    id: "f8e93c0", zh: "直接映射 ICache，16 行 × 4 B", en: "Direct-mapped I-cache, 16 × 4 B",
    cycles: 6_339_745_195, ipc: 0.030949, hit: null, mhz: 894.105, area: 31_964.52,
  },
  {
    id: "7a4da30", zh: "缓存行从 4 B 扩至 16 B", en: "Line size from 4 B to 16 B",
    cycles: 5_520_405_194, ipc: 0.035542, hit: 0.96693, mhz: 859.066, area: 48_730.64,
  },
  {
    id: "2a045ef", zh: "AXI 突发读回填整行", en: "AXI burst refill",
    cycles: 3_042_620_360, ipc: 0.06448, hit: 0.966929, mhz: 708.704, area: 48_825,
  },
  {
    id: "b0f9810", zh: "加入 AXI 访存延迟", en: "AXI memory latency added",
    cycles: 6_535_015_819, ipc: 0.030023, hit: 0.96693, mhz: 708.704, area: 48_825,
  },
  {
    id: "bfca6c7", zh: "3 位索引，8 行缓存", en: "3-bit index, 8 lines",
    cycles: 7_490_715_692, ipc: 0.026193, hit: 0.937077, mhz: 770.533, area: 33_213.04,
  },
  {
    id: "b4d5e0d", zh: "2 位索引，4 行缓存", en: "2-bit index, 4 lines",
    cycles: 7_516_957_049, ipc: null, hit: 0.900995, mhz: 839.713, area: 26_303.76,
  },
  baseline,
];

const pipeline = [
  baseline,
  {
    id: "c2d2737", zh: "基础流水线", en: "Initial pipeline",
    cycles: 6_106_453_111, ipc: 0.03212,
  },
  {
    id: "6f8c0a0", zh: "FENCE.I 取指串行化与缓存失效", en: "FENCE.I serialization and I-cache flush",
    cycles: 6_106_453_254, ipc: 0.03212,
  },
  {
    id: "bc0e4d2", zh: "BTB 分支预测", en: "BTB branch prediction",
    cycles: 6_083_063_525, ipc: 0.032244,
  },
  {
    id: "ec3cc9d", zh: "EXU 数据前递", en: "EXU forwarding",
    cycles: 6_052_426_014, ipc: 0.032407,
  },
  {
    id: "ba671e6", zh: "两拍流水取指，保持单 Outstanding", en: "Two-cycle fetch, one outstanding request",
    cycles: 5_851_328_653, ipc: 0.033521,
  },
];

function change(value: number, previous: number, unit?: string) {
  const percent = (value / previous - 1) * 100;
  const sign = percent < 0 ? "−" : percent > 0 ? "+" : "";
  if (unit && Math.abs(percent) < 0.005 && value !== previous) {
    return sign + Math.abs(value - previous).toLocaleString("en-US") + " " + unit;
  }
  return sign + Math.abs(percent).toFixed(2) + "%";
}

const copy = {
  zh: {
    cache: "ICache 与访存延迟",
    cacheResult: "缓存行扩至 16 B 后，我用 AXI 突发读回填整行。平均缺失开销从 307.6 拍降至 14.5 拍，平均访问时间从 11.17 拍降至 1.48 拍。这两次测试都在加入 AXI 访存延迟之前。",
    cacheColumns: ["版本改动", "执行周期", "IPC", "命中率", "综合频率 (MHz)", "综合面积"],
    note: "版本 b4d5e0d 的指令数与退休指令计数不一致，因此该行省略 IPC。",
    pipeline: "MicroBench train · 流水线性能",
    summary: "从修复 APB 延迟的多周期版到两拍流水取指版，执行周期减少 11.96%，IPC 提升 13.59%。表中变化量均相对上一行。",
    cycleUnit: "拍",
    pipelineColumns: ["处理器版本", "执行周期", "IPC"],
  },
  en: {
    cache: "I-cache and memory latency",
    cacheResult: "With 16-byte lines, I switched to AXI burst refills. The average miss penalty fell from 307.6 to 14.5 cycles and average memory access time from 11.17 to 1.48 cycles. Both runs preceded the addition of AXI memory latency.",
    cacheColumns: ["Design change", "Cycles", "IPC", "Hit rate", "Synthesis (MHz)", "Cell area"],
    note: "The instruction and retirement counts disagree for b4d5e0d, so its IPC is omitted.",
    pipeline: "MicroBench train · Pipeline performance",
    summary: "The two-cycle fetch version used 11.96% fewer cycles and achieved 13.59% higher IPC than the multicycle core with the corrected APB latency model. Each change in the table is relative to the previous row.",
    cycleUnit: "cycles",
    pipelineColumns: ["Core version", "Cycles", "IPC"],
  },
};

function Version({ name, id }: { name: string; id: string }) {
  return (
    <th scope="row">
      <ReadingText as="span" keepTogether={["16 B", "4 B", "两拍流水取指", "单 Outstanding"]}>{name}</ReadingText>
      <code>{id}</code>
    </th>
  );
}

export default function Benchmarks({ locale }: { locale: Locale }) {
  const t = copy[locale];
  return (
    <>
      <ReadingText as="h3" id="icache-history">{t.cache}</ReadingText>
      <ReadingText keepTogether={["16 B", "307.6 拍", "14.5 拍", "11.17 拍", "1.48 拍"]}>{t.cacheResult}</ReadingText>
      <table className={styles.tools + " " + styles.cache} aria-labelledby="icache-history" aria-describedby="ipc-note">
        <thead><tr>{t.cacheColumns.map(col => <th key={col} scope="col">{col}</th>)}</tr></thead>
        <tbody>
          {cache.map(row => (
            <tr key={row.id}>
              <Version name={row[locale]} id={row.id} />
              {[
                row.cycles.toLocaleString("en-US"),
                row.ipc ?? "—",
                row.hit === null ? "—" : (row.hit * 100).toFixed(2) + "%",
                row.mhz.toFixed(3),
                row.area.toLocaleString("en-US", { minimumFractionDigits: 2 }),
              ].map((value, i) => (
                <td key={t.cacheColumns[i + 1]}>
                  <span aria-hidden="true">{t.cacheColumns[i + 1]}</span>
                  {value}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <ReadingText className={styles.note} id="ipc-note">{t.note}</ReadingText>

      <ReadingText as="h3" id="microbench" keepTogether={["MicroBench train"]}>{t.pipeline}</ReadingText>
      <ReadingText keepTogether={["两拍流水取指版", "11.96%", "13.59%"]}>{t.summary}</ReadingText>
      <table className={styles.tools + " " + styles.pipeline} aria-labelledby="microbench">
        <thead><tr>{t.pipelineColumns.map(col => <th key={col} scope="col">{col}</th>)}</tr></thead>
        <tbody>
          {pipeline.map((row, i) => {
            const previous = pipeline[i - 1];
            return (
              <tr key={row.id}>
                <Version name={row[locale]} id={row.id} />
                <td>
                  {row.cycles.toLocaleString("en-US")}
                  {previous && <small>{change(row.cycles, previous.cycles, t.cycleUnit)}</small>}
                </td>
                <td>
                  {row.ipc.toFixed(6)}
                  {previous && <small>{change(row.ipc, previous.ipc)}</small>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}
