import ReadingText from "@/components/ReadingText";
import type { Locale } from "@/lib/i18n";
import CycleChart from "./CycleChart";
import {
  baseline, count, experiment, last, mnist, percent, reduction, resnet8, resnet50,
  rounds, saved, speedup, stages,
} from "./measurements";
import styles from "./Performance.module.css";

type Props = { locale: Locale };

export default function Performance({ locale }: Props) {
  const zh = locale === "zh";
  const t = (cn: string, en: string) => zh ? cn : en;
  const columns = zh
    ? ["优化阶段", "整网周期", "周期降幅", "同频加速", "有效 PE 利用率", "AXI 读拍"]
    : ["Stage", "Cycles", "Cycle reduction", "Speedup", "Effective PE use", "AXI read beats"];
  const { balanced } = resnet50;
  const add = rounds[1];
  return (
    <>
      <ReadingText>{t(
        `整网从 ${count(baseline.cycles)} 降至 ${count(last.cycles)} 个周期。四轮优化共节省 ${count(saved)} 个周期。其中，残差 ADD 保持四路并行，改用突发读写就贡献了总节省量的 ${add.share}。`,
        `The network went from ${count(baseline.cycles)} to ${count(last.cycles)} cycles. Switching residual ADD to burst transfers accounted for ${add.share} of the ${count(saved)} cycles saved, with the same four adder lanes.`
      )}</ReadingText>
      <CycleChart locale={locale} />
      <table className={styles.results} aria-label={t("ResNet-50 五阶段 RTL 仿真", "Five ResNet-50 RTL simulations")}>
        <thead><tr>{columns.map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
        <tbody>{stages.map((s, i) => {
          const round = rounds[i - 1];
          const name = zh ? s.name : s.nameEn;
          const cells = [
            count(s.cycles), round ? round.drop : t("基线", "Baseline"),
            round ? speedup(round.previous.cycles, s.cycles) : "1.000×", percent(s.utilization), count(s.reads),
          ];
          return (
            <tr key={s.nameEn}>
              <th scope="row">{round ? <a href={"#optimization-" + round.anchor}>{name}</a> : name}</th>
              {cells.map((cell, j) => (
                <td key={columns[j + 1]}>
                  <span className={styles.mobile} aria-hidden="true">{columns[j + 1]}</span>
                  {cell}
                  {j >= 3 && <i aria-hidden="true" style={{ width: (j === 3 ? s.utilization : s.reads / baseline.reads * 100) + "%" }} />}
                </td>
              ))}
            </tr>
          );
        })}</tbody>
      </table>
      <ReadingText className={styles.note}>{t(
        `周期降幅和同频加速比均与上一阶段比较。五组 AXI 写拍均为 ${count(baseline.writes)}。前三轮改动来自同一次代码提交，分别有独立实验记录。并行补零采用本站的 RTL 回放记录。`,
        `Cycle reductions and same-clock speedups compare adjacent stages. All five runs used ${count(baseline.writes)} AXI write beats. The first three changes share a commit but have separate measurements. Parallel padding uses the portfolio’s RTL replay record.`
      )}</ReadingText>
      <div className={styles.links}>
        <a href={experiment + "conv_buf.md?plain=1#L138-L165"} target="_blank" rel="noreferrer">{t("DDR 与 CBUF 对照", "DDR vs. CBUF")} ↗</a>
        <a href={experiment + "add_burst.md"} target="_blank" rel="noreferrer">ADD Burst ↗</a>
        <a href={experiment + "conv_schedule.md?plain=1#L47-L70"} target="_blank" rel="noreferrer">{t("调度实验", "Scheduling")} ↗</a>
      </div>
      {balanced && (
        <details className={styles.balance}>
          <summary>{t("共享 DDR 时的带宽取舍", "Trading latency for bandwidth on a shared DDR interface")}</summary>
          <ReadingText>{t(
            `并行补零后，优先降低延迟的 cycles 策略用时 ${count(last.cycles)} 周期。balanced 策略用时 ${count(balanced.cycles)} 周期，有效 PE 利用率为 ${percent(balanced.utilization)}。它多用 ${percent((balanced.cycles / last.cycles - 1) * 100)} 的周期，换来 ${percent(balanced.readReductionPercent)} 的 AXI 读拍降幅。`,
            `With parallel padding, the cycles policy takes ${count(last.cycles)} cycles. The balanced policy takes ${count(balanced.cycles)} at ${percent(balanced.utilization)} effective PE utilization. It trades ${percent((balanced.cycles / last.cycles - 1) * 100)} more cycles for ${percent(balanced.readReductionPercent)} fewer AXI read beats.`
          )}</ReadingText>
        </details>
      )}
    </>
  );
}

export function OtherModels({ locale }: Props) {
  const zh = locale === "zh";
  const [r8First, r8Last] = resnet8.stages;
  return <>
    <ReadingText>{zh ? "两组独立的 RTL 回放各自使用同一模型的优化前版本作为基线。" :
      "Each RTL replay uses the earlier implementation of the same network as its baseline."}</ReadingText>
    <table className={styles.models} aria-label={zh ? "其他模型的整网周期与同频加速比" : "Network cycles and same-clock speedup"}>
      <thead><tr>{(zh ? ["模型", "优化前周期", "优化后周期", "周期降幅", "同频加速"] :
        ["Model", "Before (cycles)", "After (cycles)", "Reduction", "Speedup"]).map(x => <th key={x} scope="col">{x}</th>)}</tr></thead>
      <tbody>{[resnet8, mnist].map(model => {
        const [a, b] = model.stages;
        return <tr key={model.name}>
          <th scope="row">{model.name}</th>
          <td>{count(a.cycles)}</td><td>{count(b.cycles)}</td>
          <td>{reduction(a.cycles, b.cycles)}</td><td>{speedup(a.cycles, b.cycles, model === mnist ? 2 : 3)}</td>
        </tr>;
      })}</tbody>
    </table>
    <ReadingText>{zh
      ? `ResNet-8 的 14 条硬件命令中，有效 PE 利用率从 ${percent(r8First.utilization!)} 提高到 ${percent(r8Last.utilization!)}。这里比较起始版与最终版的整网周期。`
      : `Across 14 ResNet-8 commands, effective PE utilization rose from ${percent(r8First.utilization!)} to ${percent(r8Last.utilization!)} between the initial and final implementations.`}</ReadingText>
    <ReadingText>{zh
      ? "MNIST 的两组卷积与池化融合后，卷积结果直接送入池化行缓冲。硬件命令从 5 条减至 3 条，每张图像少写回 9,408 B 中间特征。"
      : "Fusing two convolution and pooling pairs on MNIST sends convolution results straight to the pooling line buffer. This reduces the command count from five to three and avoids 9,408 bytes of intermediate writes per image."}</ReadingText>
  </>;
}
