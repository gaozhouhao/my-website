"use client";

import { useState } from "react";
import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Locale } from "@/lib/i18n";
import ReadingText from "@/components/ReadingText";
import LayerAnalysis from "./LayerAnalysis";
import models from "./performance.json";
import styles from "./Performance.module.css";

type Model = (typeof models)[number];
type Stage = Model["stages"][number];

type Translate = (zh: string, en: string) => string;

const metrics = [
  { key: "cycles", zh: "总周期", en: "Cycles" },
  { key: "utilization", zh: "PE 利用率", en: "PE utilization" },
  { key: "reads", zh: "DDR 读取量", en: "DDR read beats" },
  { key: "speedup", zh: "相对基线加速比", en: "Speedup" },
] as const;
type Metric = (typeof metrics)[number]["key"];
const count = new Intl.NumberFormat("zh-CN").format;
const percent = (value: number) => `${value.toFixed(2)}%`;
const ratio = (value: number) => `${value.toFixed(2)}×`;

function availableMetrics(model: Model) {
  return metrics.filter(({ key }) => key === "speedup" || model.stages.every(stage => stage[key] != null));
}

function formatMetric(key: Metric, value: number, t: Translate) {
  switch (key) {
    case "speedup": return ratio(value);
    case "utilization": return percent(value);
    case "reads": return `${count(value)}${t("\u00a0拍", "")}`;
    case "cycles": return count(value);
  }
}

function StageChart({ stages, metric, t }: { stages: Stage[]; metric: Metric; t: Translate }) {
  const points = stages.map((stage, index) => ({
    name: t(stage.name, stage.nameEn),
    value: metric === "speedup" ? stages[0].cycles / stage.cycles : stage[metric]!,
    fill: index === 0 ? "#b5ada4" : index === stages.length - 1 ? "#705c8c" : "#a095ad",
  }));
  const height = Math.max(124, points.length * 48);
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart layout="vertical" data={points} margin={{ left: 0, right: metric === "reads" ? 108 : 90, top: 0, bottom: 0 }}>
        <XAxis type="number" domain={[0, metric === "utilization" ? 100 : "dataMax"]} hide />
        <YAxis
          type="category" dataKey="name" axisLine={false} tickLine={false} interval={0}
          tick={({x, y, payload}) => (
            <text x={x} y={y} textAnchor="end" dominantBaseline="central" fontSize="13" fill="#504d4a">{payload.value}</text>
          )} width={120} tickMargin={5}
        />
        <Tooltip
          isAnimationActive={false} cursor={{ fill: "#ede8e0" }}
          content={({ active, activeIndex }) => {
            const index = Number(activeIndex);
            if (!active || !points[index]) return null;
            const { name, value } = points[index];
            const previous = points[index - 1];
            return (
              <div className={styles.tooltip}>
                {name} · {formatMetric(metric, value, t)}
                {previous && (
                  <div>
                    {t("较上一阶段", "vs. previous stage")} {value > previous.value ? "+" : ""}
                    {metric === "utilization"
                      ? `${(value - previous.value).toFixed(2)} ${t("个百分点", "pp")}`
                      : percent((value / previous.value - 1) * 100)}
                  </div>
                )}
              </div>
            );
          }}
        />
        <Bar dataKey="value" barSize={16} isAnimationActive={false}
          shape={({ x, y, width, height, index }) => (
            <rect x={x} y={y} width={width} height={height} fill={points[index].fill} />
          )}>
          <LabelList dataKey="value" position="right" offset={8} fill="#373333" fontSize={13}
            formatter={value => formatMetric(metric, Number(value), t)} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

function ModelAnalysis({ model, final, t }: { model: Model; final: Stage; t: Translate }) {
  const { balanced } = model;
  if (balanced) {
    return (
      <>
        <ReadingText as="h3">{t("性能与带宽的权衡", "Latency and bandwidth")}</ReadingText>
        <table aria-label={t("ResNet-50 最终调度策略对比", "Final ResNet-50 scheduling policies")}>
          <thead>
            <tr><th scope="col">{t("策略", "Policy")}</th><th scope="col">{t("总周期", "Total cycles")}</th><th scope="col">{t("PE 利用率", "PE utilization")}</th></tr>
          </thead>
          <tbody>
            {([["cycles", final], ["balanced", balanced]] as const).map(([name, stage]) => (
              <tr key={name}><th scope="row">{name}</th><td>{count(stage.cycles)}</td><td>{percent(stage.utilization!)}</td></tr>
            ))}
          </tbody>
        </table>
        <ReadingText>
          {t(
            `相比 cycles，balanced 减少了 ${percent(balanced.readReductionPercent)} 的 AXI 读拍，整网周期增加 ${percent((balanced.cycles / final.cycles - 1) * 100)}。`,
            `Compared with cycles, balanced reduces AXI read beats by ${percent(balanced.readReductionPercent)} at the cost of ${percent((balanced.cycles / final.cycles - 1) * 100)} more cycles.`,
          )}
        </ReadingText>
      </>
    );
  }
  if (model.name === "ResNet-8") {
    return (
      <>
        <ReadingText as="h3">{t("小型残差网络的阵列利用率", "Array utilization on ResNet-8")}</ReadingText>
        <ReadingText>
          {t(
            `14 层网络的有效 PE 利用率从 ${percent(model.stages[0].utilization!)} 提高到 ${percent(final.utilization!)}，整网少用 ${count(model.stages[0].cycles - final.cycles)} 个周期。`,
            `Effective PE utilization rose from ${percent(model.stages[0].utilization!)} to ${percent(final.utilization!)}, saving ${count(model.stages[0].cycles - final.cycles)} cycles across 14 layers.`,
          )}
        </ReadingText>
      </>
    );
  }
  return (
    <>
      <ReadingText as="h3">{t("卷积与池化融合", "Fusing convolution and pooling")}</ReadingText>
      <ReadingText>
        {t(
          "两组卷积结果直接送入池化单元，描述符从 5 条减至 3 条，每张图像减少 9,408 B 中间特征写回。",
          "Streaming both convolution outputs directly into pooling cut the descriptor count from five to three and eliminated 9,408 bytes of intermediate writes per image.",
        )}
      </ReadingText>
    </>
  );
}

function StageTable({ model, stages, t }: { model: Model; stages: Stage[]; t: Translate }) {
  const first = stages[0];
  return (
    <div className={styles.data} tabIndex={0} role="region" aria-label={`${model.name} ${t("各阶段性能数据", "performance by stage")}`}>
      <table>
        <thead>
          <tr>
            <th scope="col">{t("优化阶段", "Stage")}</th>
            <th scope="col">{t("总周期", "Total cycles")}</th>
            {first.utilization != null && <th scope="col">{t("有效 PE 利用率", "Effective PE utilization")}</th>}
            {first.reads != null && <th scope="col">{t("AXI 读拍", "AXI read beats")}</th>}
            {first.writes != null && <th scope="col">{t("AXI 写拍", "AXI write beats")}</th>}
            <th scope="col">{t("相对基线加速比", "Speedup vs. baseline")}</th>
          </tr>
        </thead>
        <tbody>
          {stages.map(stage => (
            <tr key={stage.name}>
              <th scope="row">{t(stage.name, stage.nameEn)}</th>
              <td>{count(stage.cycles)}</td>
              {stage.utilization != null && <td>{percent(stage.utilization)}</td>}
              {stage.reads != null && <td>{count(stage.reads)}</td>}
              {stage.writes != null && <td>{count(stage.writes)}</td>}
              <td>{ratio(first.cycles / stage.cycles)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Performance({ locale }: { locale: Locale }) {
  const t: Translate = (zh, en) => locale === "zh" ? zh : en;
  const [selected, setSelected] = useState(0);
  const [metric, setMetric] = useState<Metric>("cycles");
  const model = models[selected];
  const final = model.stages[model.stages.length - 1];

  function selectModel(index: number) {
    setSelected(index);
    if (!availableMetrics(models[index]).some(option => option.key === metric)) setMetric("cycles");
  }

  return (
    <div className={styles.performance}>
      <div className={styles.tabs} role="tablist" aria-label={t("验证模型", "Model")}>
        {models.map(({ name }, index) => (
          <button
            key={name} id={`model-${index}`} type="button" role="tab" aria-controls="npu-model-panel"
            aria-selected={selected === index} tabIndex={selected === index ? 0 : -1}
            onClick={() => selectModel(index)}
            onKeyDown={event => {
              const next = {
                ArrowRight: (index + 1) % models.length,
                ArrowLeft: (index + models.length - 1) % models.length,
                Home: 0,
                End: models.length - 1,
              }[event.key];
              if (next == null) return;
              event.preventDefault();
              selectModel(next);
              document.getElementById(`model-${next}`)?.focus();
            }}
          >{name}</button>
        ))}
      </div>
      <div id="npu-model-panel" role="tabpanel" aria-labelledby={`model-${selected}`}>
        <div className={styles.summary} aria-live="polite">
          <span>{t(model.setup, model.setupEn)}</span>
          <span>{count(model.stages[0].cycles)} → {count(final.cycles)} {t("周期", "cycles")}</span>
          <span>{t("整网加速", "Network speedup")} <strong>{ratio(model.stages[0].cycles / final.cycles)}</strong></span>
        </div>
        <div className={styles.comparison}>
          <div className={styles.plot}>
            <div className={styles.metrics} role="group" aria-label={t("显示指标", "Chart metric")}>
              {availableMetrics(model).map(({ key, zh, en }) => (
                <button type="button" key={key} aria-pressed={metric === key} onClick={() => setMetric(key)}>
                  {t(zh, en)}
                </button>
              ))}
            </div>
            <StageChart t={t} key={model.name} stages={model.stages} metric={metric} />
          </div>
          <aside className={styles.analysis}>
            <ModelAnalysis t={t} model={model} final={final} />
          </aside>
        </div>
        <StageTable t={t} model={model} stages={model.stages} />
      </div>
      <LayerAnalysis locale={locale} />
    </div>
  );
}
