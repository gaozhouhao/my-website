"use client";

import { useState } from "react";
import ReadingText from "@/components/ReadingText";
import type { Locale } from "@/lib/i18n";
import { baseline, last, count, percent, rounds, stages, saved } from "./measurements";
import styles from "./Performance.module.css";

const million = (n: number) => (n / 1e6).toFixed(2) + "M";
const options = ["savings", "utilization", "reads"] as const;

export default function CycleChart({ locale }: { locale: Locale }) {
  const [metric, setMetric] = useState<(typeof options)[number]>("savings");
  const zh = locale === "zh";
  const labels = zh ? ["节省周期", "PE 利用率", "AXI 读拍"] : ["Cycles saved", "PE utilization", "AXI reads"];
  const names = ["DDR", "CBUF", "ADD Burst", zh ? "调度" : "Schedule", zh ? "并行补零" : "Padding"];
  const pe = metric === "utilization";
  const points = stages.map((stage, i) => ({
    name: names[i],
    value: pe ? percent(stage.utilization) : million(stage.reads),
    y: 100 - (pe ? stage.utilization : 100 * stage.reads / baseline.reads),
    x: (i + .5) * 100 / stages.length,
  }));
  return (
    <figure className={styles.chart}>
      <div className={styles.selector} role="group" aria-label={zh ? "选择图表指标" : "Chart metric"}>
        {options.map((key, i) => (
          <button key={key} type="button" aria-pressed={metric === key} onClick={() => setMetric(key)}>
            {labels[i]}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {metric === "savings" ? (
          <>
            <ReadingText className={styles.key}>
              {zh ? "色块高度表示本轮节省的周期，下方百分比表示该轮占总节省量的比例。" :
                "Each step shows cycles saved. The percentages below show each step’s share of the total saving."}
            </ReadingText>
            <div className={styles.extent}><span>DDR</span> {count(baseline.cycles)}</div>
            <div className={styles.falls}>
              {rounds.map(({ stage, previous, delta, share, anchor }, i) => (
                <a key={anchor} className={styles.step} href={"#optimization-" + anchor}
                  aria-label={zh ? stage.name + " 节省 " + count(delta) + " 周期，贡献 " + share :
                    stage.nameEn + " saved " + count(delta) + " cycles, " + share + " of total savings"}>
                  <div className={styles.plot}>
                    <div className={styles.block} style={{
                      top: ((baseline.cycles - previous.cycles) / saved * 100) + "%",
                      height: (delta / saved * 100) + "%",
                    }}>
                      <span className={styles.full}>−{count(delta)}</span>
                      <span className={styles.compact}>−{million(delta)}</span>
                    </div>
                  </div>
                  <span className={styles.name}>{names[i + 1]}</span>
                  <span className={styles.share}>{share}</span>
                </a>
              ))}
              <div className={styles.finish}>{count(last.cycles)}</div>
            </div>
          </>
        ) : (
          <>
            <ReadingText className={styles.key}>
              {pe
                ? zh ? `在同一组 16 个 PE 上，整网有效利用率从 ${percent(baseline.utilization)} 提升到 ${percent(last.utilization)}。` : `Effective utilization of the same 16 PEs rose from ${percent(baseline.utilization)} to ${percent(last.utilization)}.`
                : zh ? "每个读拍为 64 位。周期感知调度允许部分卷积绕过 CBUF，读拍回升。" : "Each read beat carries 64 bits. Reads rise when the compiler bypasses CBUF for selected convolutions."}
            </ReadingText>
            <div className={styles.trend}>
              <div className={styles.curve}>
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                  <polyline points={points.map(({ x, y }) => x + "," + y).join(" ")}
                    vectorEffect="non-scaling-stroke" fill="none" stroke="currentColor" strokeWidth="2" />
                </svg>
                {points.map(({ x, y, name, value }) => (
                  <span key={name} className={styles.dot} style={{ left: x + "%", top: y + "%" }}>
                    <span>{value}</span>
                  </span>
                ))}
              </div>
              <div className={styles.ticks}>{points.map(p => <span key={p.name}>{p.name}</span>)}</div>
            </div>
          </>
        )}
      </div>
    </figure>
  );
}
