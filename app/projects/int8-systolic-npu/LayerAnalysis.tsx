"use client";

import { useState } from "react";
import type { Locale } from "@/lib/i18n";
import ReadingText from "@/components/ReadingText";
import styles from "./Performance.module.css";

type Layer = { name: string; cycles: number; baseline?: number };
const count = new Intl.NumberFormat("zh-CN").format;

async function readLayers(file: File, t: (zh: string, en: string) => string) {
  if (file.size > 2 * 1024 * 1024) throw new Error(t("文件超过 2 MiB，请导出单次回放的逐层统计。", "This file exceeds 2 MiB. Export a single replay."));
  const { parse } = await import("csv-parse/browser/esm/sync");
  const text = await file.text();
  let rows: string[][];
  try {
    rows = parse(text, { bom: true, trim: true, skip_empty_lines: true });
  } catch {
    throw new Error(t("CSV 格式错误，请检查引号、逗号和每行的列数。", "Invalid CSV. Check quotes, commas and column counts."));
  }
  if (rows.length < 2) throw new Error(t("请提供表头和至少一层的记录。", "Include a header row and at least one layer."));
  const header = rows[0].map(s => s.toLowerCase());
  const name = header.findIndex(s => ["layer", "layer_name", "层名"].includes(s));
  const cycles = header.findIndex(s => ["cycles", "total_cycles", "总周期"].includes(s));
  const baseline = header.findIndex(s => ["baseline_cycles", "基线周期"].includes(s));
  if (name < 0 || cycles < 0) throw new Error(t("找不到层名和周期列，请检查 layer 和 cycles 表头。", "Check that the file has layer and cycles columns."));
  const layers: Layer[] = rows.slice(1).map((row, index) => {
    const read = (value: string) => {
      if (!/^\d+$/.test(value) || !Number.isSafeInteger(+value) || +value <= 0) {
        throw new Error(t(`第 ${index + 1} 条记录的周期数应为正整数。`, `Record ${index + 1} needs a positive integer cycle count.`));
      }
      return Number(value);
    };
    if (!row[name].trim()) throw new Error(t(`第 ${index + 1} 条记录缺少层名。`, `Record ${index + 1} is missing a layer name.`));
    return { name: row[name], cycles: read(row[cycles]), baseline: baseline < 0 ? undefined : read(row[baseline]) };
  });
  return layers.sort((a, b) => b.cycles - a.cycles);
}

export default function LayerAnalysis({ locale }: { locale: Locale }) {
  const t = (zh: string, en: string) => locale === "zh" ? zh : en;
  const [layers, setLayers] = useState<Layer[]>([]);
  const [error, setError] = useState("");
  const [reading, setReading] = useState(false);
  const total = layers.reduce((sum, l) => sum + l.cycles, 0);
  const compare = layers[0]?.baseline !== undefined;
  async function analyze(file: File) {
    setReading(true);
    setError("");
    setLayers([]);
    try {
      setLayers(await readLayers(file, t));
    } catch (e) {
      setError(e instanceof Error ? e.message : t("无法读取文件。", "Unable to read the file."));
    } finally {
      setReading(false);
    }
  }
  return <details className={styles.layers}>
    <summary>{t("逐层性能分析 · 导入 CSV", "Layer analysis · Import CSV")}</summary>
    <ReadingText>{t(
      "选择一次回放的 UTF-8 文件，包含层名（layer）和周期数（cycles）。加入基线周期（baseline_cycles）可计算逐层加速比。文件仅在本机解析。",
      "Choose a UTF-8 CSV from one replay with layer and cycles columns. Add baseline_cycles to compare speedups by layer. The file stays on your device.",
    )}</ReadingText>
    <input type="file" accept=".csv,text/csv" aria-label={t("选择逐层 CSV", "Choose layer CSV")} disabled={reading}
      onChange={e => {
        const file = e.currentTarget.files?.[0];
        if (file) void analyze(file);
      }} />
    {error && <ReadingText role="alert" className="text-red-700">{error}</ReadingText>}
    {layers.length > 0 && <>
      <ReadingText role="status">{t(`共 ${layers.length} 层，累计 ${count(total)} 周期，按执行周期从高到低排列。`, `${layers.length} layers, ${count(total)} cycles in total, sorted by cycle count in descending order.`)}</ReadingText>
      <div className={styles.layerTable} tabIndex={0} role="region" aria-label={t("逐层性能统计", "Layer statistics")}>
        <table>
          <thead><tr><th>{t("层名", "Layer")}</th><th>{t("执行周期", "Cycles")}</th><th>{t("周期占比", "Share of cycles")}</th>{compare && <><th>{t("基线周期", "Baseline cycles")}</th><th>{t("加速比", "Speedup")}</th></>}</tr></thead>
          <tbody>{layers.map(({ name, cycles, baseline }, index) => <tr key={index}>
            <th scope="row">{name}</th><td>{count(cycles)}</td>
            <td><meter min="0" max={total} value={cycles}/>{(100 * cycles / total).toFixed(2)}%</td>
            {baseline !== undefined && <><td>{count(baseline)}</td><td>{(baseline / cycles).toFixed(2)}×</td></>}
          </tr>)}</tbody>
        </table>
      </div>
    </>}
  </details>;
}
