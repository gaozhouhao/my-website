import ReadingText from "../../../components/ReadingText";
import type { Locale } from "../../../lib/i18n";
import { count, percent, reduction, speedup } from "./measurements";
import styles from "./Earlier.module.css";

const reports = "https://github.com/gaozhouhao/npu/blob/5eee25d68c3a30d28d3918c58cd5aabac1213a84/docs/";

// These runs used the original ONNX weights. The later replay uses synthetic weights.
const history = [
  { id: "A", zh: "串行供数", en: "Serial loads", cycles: 1_212_904_532 },
  { id: "B", zh: "双缓冲", en: "Double buffering", cycles: 948_269_129 },
  { id: "C", zh: "组合优化", en: "Combined changes", cycles: 489_351_345 },
];

const ablation = {
  off: { cycles: 489_351_345, bytes: 1_278_406_224 },
  on: { cycles: 503_021_224, bytes: 1_158_799_696 },
  deltas: [
    { kernel: "1×1", layers: 36, cycles: 24_775_039 },
    { kernel: "7×7", layers: 1, cycles: -7_643_936 },
    { kernel: "3×3", layers: 16, cycles: -3_459_216 },
  ],
};

function Overlap({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const load = zh ? "装载" : "Load";
  const run = zh ? "计算" : "MAC";
  return (
    <figure className={styles.overlap}>
      <ReadingText as="figcaption">{zh ? "两个分块的装载与计算时序示意" : "Loading and computing two tiles · schematic"}</ReadingText>
      <div className={styles.serial}>
        <strong>{zh ? "串行" : "Serial"}</strong>
        <span>{load} 0</span><span>{run} 0</span>
        <span>{load} 1</span><span>{run} 1</span>
      </div>
      <div className={styles.banks}>
        <strong>Ping</strong><span>{load} 0</span><span>{run} 0</span>
        <strong>Pong</strong><span>{load} 1</span><span>{run} 1</span>
      </div>
    </figure>
  );
}

export default function Earlier({ locale }: { locale: Locale }) {
  const t = (zh: string, en: string) => locale === "zh" ? zh : en;
  const total = reduction(history[0].cycles, history[2].cycles);
  const factor = speedup(history[0].cycles, history[2].cycles);
  const { off, on, deltas } = ablation;
  const fewerReads = reduction(off.bytes, on.bytes);
  const extraCycles = percent((on.cycles / off.cycles - 1) * 100);

  return (
    <>
      <section id="history" className={styles.section} aria-labelledby="history-title">
        <ReadingText as="h2" id="history-title">{t("ResNet-50 历史回构实验", "Reconstructing the ResNet-50 baselines")}</ReadingText>
        <ReadingText>{t(
          "串行供数和双缓冲两组都从 DDR 读取了 2,093,158,512 字节。双缓冲让 DMA 在阵列计算当前块时装入下一块，装载与计算重叠的时间从 0 增至 272,397,240 个周期。",
          "Serial loading and double buffering each read 2,093,158,512 bytes from DDR. With double buffering, DMA loaded the next tile while the array computed the current one. Overlap rose from zero to 272,397,240 cycles.",
        )}</ReadingText>
        <div className={styles.compare}>
          <table aria-label={t("相同卷积 Burst 条件下的三组整网周期", "Network cycles with matched convolution bursts")}>
            <thead>
              <tr>
                <th scope="col">{t("配置", "Configuration")}</th>
                <th scope="col">{t("整网周期", "Cycles")}</th>
                <th scope="col">{t("较上一组", "vs. prior")}</th>
              </tr>
            </thead>
            <tbody>
              {history.map((row, i) => (
                <tr key={row.id}>
                  <th scope="row"><span>{row.id}</span>{row[locale]}</th>
                  <td>{count(row.cycles)}</td>
                  <td>{i === 0 ? t("基线", "Baseline") : "−" + reduction(history[i - 1].cycles, row.cycles)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Overlap locale={locale} />
        </div>
        <ReadingText>{t(
          `从 B 到 C，内部操作数通路拓宽至 64 位，同时引入数据驻留、部分和存储以及计算与写回重叠。相对串行供数，这些改动与双缓冲合计减少 ${total} 的整网周期，同频加速 ${factor}。`,
          `Configuration C combined a native 64-bit operand path with data reuse, partial-sum storage and overlapping writeback. The B-to-C gain reflects all four changes. Against A, C used ${total} fewer cycles for a ${factor} speedup at the same clock.`,
        )}</ReadingText>
        <ReadingText className={styles.note}>{t(
          "A、B 按历史代码重建。三组使用同一套 ONNX 权重、固定合成输入和卷积 Burst 读取方式。五阶段回放使用合成权重，两组实验分别计算降幅。",
          "A and B were reconstructed from earlier RTL. All three runs used the same ONNX weights, fixed synthetic input and convolution burst settings. The five-stage replay used synthetic weights and has its own baseline.",
        )}</ReadingText>
        <details className={styles.details}>
          <summary>{t("A/B 驻留与跨 K 分块复用", "A/B stationarity and reuse across K tiles")}</summary>
          <ReadingText>{t(
            "遍历输出通道 N 时，阵列保留输入 A，只更换权重 B。遍历输出位置 M 时则保留 B，只更换 A。K 维拆成多块时，Multi-K A Reuse 让多个输出通道组复用当前 A 分块，各组的部分和先写入片上槽位，等下一块 K 数据就绪后继续累加。",
            "Across output channels N, the scheduler keeps input A resident and replaces weights B. Across output positions M, it keeps B and replaces A. With Multi-K A Reuse, several channel groups share the current A tile. On-chip slots hold each group’s partial sums until the next K tile arrives.",
          )}</ReadingText>
        </details>
        <div className={styles.links}>
          <a href={reports + "resnet50_burst_matrix.md"} target="_blank" rel="noreferrer">{t("三组 Burst 对照 · 2026-10-27", "Matched bursts · 2026-10-27")} ↗</a>
          <a href={reports + "resnet50_rollback_benchmark.md"} target="_blank" rel="noreferrer">{t("历史版本与回构条件", "Reconstruction details")} ↗</a>
        </div>
      </section>

      <section id="ablation" className={styles.section} aria-labelledby="ablation-title">
        <ReadingText as="h2" id="ablation-title">{t(
          `读路径消融 · 少读了 ${fewerReads}，整网周期却增加 ${extraCycles}`,
          `Read-path ablation · ${fewerReads} fewer bytes, ${extraCycles} more cycles`,
        )}</ReadingText>
        <ReadingText>{t(
          `在同一份 ResNet-50 部署包上，同时开启旧版 2 KiB 卷积读缓存、连续片段前瞻、B 驻留预取和计算 Bank 提前申请后，外存读取量从 ${count(off.bytes)} 降到 ${count(on.bytes)} 字节，整网却从 ${count(off.cycles)} 增至 ${count(on.cycles)} 个周期。`,
          `The same ResNet-50 deployment ran with four features switched off, then on together. A 2 KiB convolution read cache, segment lookahead, B-stationary prefetch and early compute bank requests cut DDR reads from ${count(off.bytes)} to ${count(on.bytes)} bytes. Network cycles rose from ${count(off.cycles)} to ${count(on.cycles)}.`,
        )}</ReadingText>
        <div className={styles.compare}>
          <figure className={styles.delta}>
            <ReadingText as="figcaption">{t("各类卷积的周期变化（四项开启减去关闭）", "Cycle change by kernel size, all four on minus off")}</ReadingText>
            {deltas.map(({ kernel, layers, cycles }) => (
              <div key={kernel}>
                <span>{kernel} <small>× {layers}</small></span>
                <span className={styles.track} aria-hidden="true">
                  <i style={{ width: Math.abs(cycles) / deltas[0].cycles * 50 + "%" }} className={cycles < 0 ? styles.saved : styles.added} />
                </span>
                <span>{cycles < 0 ? "−" : "+"}{count(Math.abs(cycles))}</span>
              </div>
            ))}
          </figure>
          <ReadingText>{t(
            `36 个 1×1 卷积多用 ${count(deltas[0].cycles)} 个周期，抵消了 7×7 和 3×3 卷积的全部收益。其中 13 个 B 驻留卷积读取的字节数不变，却多用 20,999,174 个周期。四项功能同时开关，只能判断组合效果。`,
            `The 36 pointwise convolutions added ${count(deltas[0].cycles)} cycles, outweighing all savings in the 7×7 and 3×3 layers. Of those, 13 B-stationary layers took 20,999,174 extra cycles with unchanged read volume. Toggling all four features together measures only their combined effect.`,
          )}</ReadingText>
        </div>
        <ReadingText>{t(
          `移除这四项逻辑后，功能 RTL 净减少 335 行，整网复测回到 ${count(off.cycles)} 个周期。后续的 64 KiB CBUF 采用另一套设计，按层划分输入和权重空间。`,
          `Removing the four features cut functional RTL by 335 lines. A full rerun returned to ${count(off.cycles)} cycles. The later 64 KiB CBUF uses a separate design that partitions storage between inputs and weights per layer.`,
        )}</ReadingText>
        <div className={styles.links}>
          <a href={reports + "resnet50_readpath_ablation.md"} target="_blank" rel="noreferrer">{t("四项组合消融 · 2026-10-26", "Four-feature ablation · 2026-10-26")} ↗</a>
          <a href={reports + "npu_control_cleanup.md"} target="_blank" rel="noreferrer">{t("控制逻辑精简与复测", "RTL cleanup and retest")} ↗</a>
        </div>
      </section>
    </>
  );
}
