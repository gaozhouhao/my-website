"use client";

import { useState } from "react";
import ReadingText from "@/components/ReadingText";
import styles from "./Optimizations.module.css";

type Optimization = {
  title: string;
  bottleneck: string;
  method: string;
  metric?: string;
  gain: string;
  principle: string;
  result: string;
  flow: "timeline" | {
    before: string[];
    after: string[];
  };
  paths?: string[];
};

type Locale = "zh" | "en";

function getOptimizations(locale: Locale): Optimization[] {
  const t = <T,>(zh: T, en: T) => locale === "zh" ? zh : en;
  return [
    {
      title: t("双缓冲与计算访存重叠", "Double buffering"),
      bottleneck: t("阵列等待下一块数据", "The array stalls between tiles"),
      method: t("A/B 双缓冲交替供数", "Alternate A/B buffer banks"),
      metric: t("整网周期", "Total cycles"),
      gain: "−21.82%",
      principle: t("A、B 操作数各使用一组 Ping-Pong Buffer。阵列从 Ping 端读取当前 Tile 时，DMA 把下一块装入 Pong 端。计算与装载都完成后，两端交换角色。", "Each operand has a pair of buffers. As the array reads the current tile from one bank, the DMA loads the next tile into the other. The banks swap roles once both operations finish."),
      result: t("在 ResNet-50 历史独立对照实验中，从串行供数改为双缓冲，整网周期从 1,212,904,532 降至 948,269,129。", "In an earlier ResNet-50 experiment, replacing serial loads with double buffering cut total cycles from 1,212,904,532 to 948,269,129."),
      flow: "timeline",
    },
    {
      title: t("多种数据驻留策略", "Operand reuse"),
      bottleneck: t("相邻分块重复装载操作数", "Adjacent tiles reload the same data"),
      method: t("按矩阵形状选择复用方向", "Match reuse to matrix shape"),
      gain: t("减少重复装载", "Fewer loads"),
      principle: t("沿 N 维遍历时，A 驻留（A Stationary），只需更新 B。沿 M 维遍历时，B 驻留（B Stationary），只需更新 A。", "An A-stationary schedule keeps A in place and refreshes B as it advances along N. A B-stationary schedule keeps B in place and refreshes A along M."),
      result: t("当 K 维拆成多个分块时，Multi-K A Reuse 保留多个 A 分块，让不同输出通道组复用同一批输入。", "When the dot product spans multiple K tiles, Multi-K A Reuse keeps several A tiles on chip for successive groups of output channels."),
      flow: {
        before: t(["装入 A、B₀", "计算 C₀", "重载 A、装入 B₁", "计算 C₁"], ["Load A, B₀", "Compute C₀", "Reload A, load B₁", "Compute C₁"]),
        after: t(["装入 A、B₀", "计算 C₀", "只装入 B₁", "计算 C₁"], ["Load A, B₀", "Compute C₀", "Load B₁ only", "Compute C₁"]),
      },
    },
    {
      title: t("合并 C 与 PSUM SRAM", "Shared C/PSUM SRAM"),
      bottleneck: t("输出与部分和独立占用存储", "Separate storage for outputs and partial sums"),
      method: t("共享 Slot，复用 Bias 加法器", "Map slots and reuse the bias adder"),
      metric: t("存储容量", "Capacity"),
      gain: "−94.12%",
      principle: t("普通输出和跨 K 块部分和通过 Slot 地址映射共用一块 SRAM。部分和采用读改写（Read-Modify-Write），先读出原值，再用 Bias 加法器累加当前分块结果，最后写回原地址。", "Slot addresses map outputs and partial sums across K tiles into a single SRAM. Each read-modify-write operation reads the previous sum, adds the current tile result through the bias adder and writes back to the same address."),
      result: t("两块 SRAM 的默认定义容量合计从 4,352 B 降至 256 B，节省 4 KiB。", "The combined default capacity fell from 4,352 B to 256 B, saving 4 KiB."),
      flow: {
        before: t(["PSUM SRAM", "累加部分和", "最终输出", "C SRAM"], ["PSUM SRAM", "Accumulate", "Final output", "C SRAM"]),
        after: t(["读取 Slot", "Bias 加法器", "更新部分和", "写回 Slot"], ["Read slot", "Bias adder", "Update sum", "Write slot"]),
      },
    },
    {
      title: t("卷积缓冲 CBUF", "Convolution buffer"),
      bottleneck: t("滑窗重叠区域反复读 DDR", "Overlapping windows reread DDR"),
      method: t("动态分区、滑窗复用与预取", "Partition CBUF, reuse data and prefetch weights"),
      metric: t("AXI 读拍", "AXI read beats"),
      gain: "−90.43%",
      principle: t("64 KiB CBUF 的 16 个 Bank 在激活与权重之间动态分配。输入按高度分块，权重按输出通道分组。滑窗移动时复用重叠区域，并预取后续权重。", "The 64 KiB CBUF allocates 16 banks dynamically between activations and weights. Inputs are tiled by height and weights grouped by output channel. As the window slides, CBUF reuses overlapping data and prefetches the next weights."),
      result: t("相比 DDR 直读基线，ResNet-50 的 AXI 读拍从 159,800,778 降至 15,285,054，整网周期减少 8.08%。", "Compared with direct DDR reads, ResNet-50 read beats fell from 159,800,778 to 15,285,054. Total cycles dropped by 8.08%."),
      flow: {
        before: t(["DDR", "按窗口读取", "A/B Buffer", "脉动阵列"], ["DDR", "Window reads", "A/B buffer", "PE array"]),
        after: t(["DDR", "CBUF 复用", "A/B Buffer", "脉动阵列"], ["DDR", "CBUF reuse", "A/B buffer", "PE array"]),
      },
    },
    {
      title: t("残差 ADD Burst 化", "Residual ADD bursts"),
      bottleneck: t("逐字读写频繁等待响应", "Each word waits for a response"),
      method: t("突发传输与四路 INT8 并行", "Overlap bursts with four INT8 lanes"),
      metric: t("ADD 加速", "ADD speedup"),
      gain: "10.46×",
      principle: t("A 输入缓冲接收连续突发读取的数据，与另一路输入按四路 INT8 并行相加。C 结果缓冲汇集输出，再发起突发写回，让读写过程重叠。", "The A buffer receives bursts of input data. Four parallel INT8 lanes add the second input. The C buffer collects results for burst writes that overlap with incoming reads."),
      result: t("ResNet-50 的 16 层 ADD 合计从 70,372,320 周期降至 6,727,488 周期。相对 CBUF 阶段，整网周期减少 14.15%。", "The 16 ADD layers in ResNet-50 took 6,727,488 cycles, down from 70,372,320. Total network cycles fell by 14.15% from the CBUF stage."),
      flow: {
        before: t(["逐字读取", "残差相加", "逐字写回", "等待响应"], ["Read word", "Add", "Write word", "Wait for reply"]),
        after: t(["突发读取", "A 输入缓冲", "四路并行相加", "C 缓冲突发写"], ["Burst read", "A buffer", "4-lane ADD", "C burst write"]),
      },
    },
    {
      title: t("编译器周期调度", "Compiler scheduling"),
      bottleneck: t("读流量降低后阵列仍有空闲", "Low traffic still leaves PEs idle"),
      method: t("用周期成本模型搜索调度方案", "Search schedules with a cycle cost model"),
      metric: t("整网周期", "Total cycles"),
      gain: "−6.52%",
      principle: t("编译器联合搜索 CBUF Bank 分配、卷积分块、循环顺序、数据驻留方式和 DDR 直读路径。traffic 优先减少流量，cycles 优先减少周期，balanced 兼顾两者。", "The compiler searches CBUF bank allocations, convolution tiles, loop orders, reuse strategies and direct DDR reads together. The traffic policy minimizes transfers, cycles prioritizes runtime and balanced trades off both."),
      result: t("相对 ADD Burst 阶段，ResNet-50 的有效 PE 利用率从 63.91% 提高至 68.36%，AXI 读拍从 13,905,214 增至 29,707,384。", "Compared with the ADD burst stage, effective PE utilization rose from 63.91% to 68.36% on ResNet-50. AXI read beats rose from 13,905,214 to 29,707,384."),
      flow: {
        before: t(["卷积层", "CBUF 分块", "缓冲供数", "脉动阵列"], ["Conv layer", "CBUF tiling", "Read buffer", "PE array"]),
        after: t(["卷积层", "周期估算", "CBUF 或直读", "脉动阵列"], ["Conv layer", "Cycle model", "CBUF or DDR", "PE array"]),
      },
    },
    {
      title: t("卷积 Padding 并行化", "Parallel padding"),
      bottleneck: t("边界补零逐字节执行", "Padding inserts one byte at a time"),
      method: t("复用 64 位数据拼接通路", "Reuse the 64-bit data packer"),
      metric: t("整网周期", "Total cycles"),
      gain: "−5.26%",
      principle: t("卷积窗口越过输入边界时，先确定需要连续补零的长度，再用原有的 64 位拼接通路一次填入最多 8 个零字节。", "When a convolution window crosses the input boundary, the hardware counts the consecutive zeros it needs. The existing 64-bit packer inserts up to eight zero bytes at once."),
      result: t("相比编译器周期调度阶段，ResNet-50 的 3×3 卷积周期减少 10.41%，有效 PE 利用率升至 72.16%。AXI 读写拍数保持不变。", "Compared with the compiler scheduling stage, 3×3 convolutions in ResNet-50 took 10.41% fewer cycles. Effective PE utilization reached 72.16% with no change in AXI read or write beats."),
      flow: {
        before: t(["窗口越界", "逐字节补零", "拼接数据", "A Buffer"], ["Boundary", "Zero one byte", "Pack data", "A buffer"]),
        after: t(["窗口越界", "计算补零长度", "补零 ≤ 8 B", "A Buffer"], ["Boundary", "Count zeros", "Zero ≤ 8 B", "A buffer"]),
      },
    },
    {
      title: t("算子融合", "Operator fusion"),
      bottleneck: t("池化前中间特征图往返 DDR", "Pooling rereads intermediate feature maps"),
      method: t("行缓冲与 FIFO 串接算子", "Connect operators through a line buffer and FIFO"),
      metric: t("MNIST 加速", "MNIST speedup"),
      gain: "2.13×",
      principle: t("4 KiB 行缓冲保留池化窗口所需的特征，16 项输出 FIFO 暂存池化结果，省去中间特征图写回 DDR 再读出的过程。", "A 4 KiB line buffer holds features for the pooling window. A 16-entry output FIFO queues pooled results, avoiding a DDR write and read of the intermediate feature map."),
      result: t("MNIST 融合两组卷积与池化后，描述符从 5 条减少至 3 条，每张图少写回 9,408 B 中间特征，整网加速 2.13×。", "Fusing two convolution and pooling pairs on MNIST cut the descriptor count from five to three and eliminated 9,408 B of writes per image. The network ran 2.13× faster."),
      flow: {
        before: t(["卷积后处理", "DDR 写回", "DDR 重读", "MaxPool"], ["Postprocess", "Write DDR", "Read DDR", "MaxPool"]),
        after: t(["卷积后处理", "行缓冲", "MaxPool", "输出 FIFO"], ["Postprocess", "Line buffer", "MaxPool", "Output FIFO"]),
      },
      paths: ["Conv → Bias → Requant → ReLU → MaxPool", "FC → HWC Reshape → MaxPool", "ADD → ReLU"],
    },
  ];
}

function DataFlow({ flow, locale }: { flow: Optimization["flow"]; locale: Locale }) {
  const zh = locale === "zh";
  return (
    <figure className={styles.flow}>
      <ReadingText as="figcaption">{flow === "timeline" ? (zh ? "两个 Tile 的执行顺序示意" : "Execution order for two tiles") : (zh ? "数据通路对比" : "Data flow")}</ReadingText>
      {(["before", "after"] as const).map((stage) => (
        <div className={styles[stage]} key={stage}>
          <span>{stage === "before" ? (zh ? "优化前" : "Before") : (zh ? "优化后" : "After")}</span>
          {flow === "timeline" ? (
            <div className={styles.timeline}>
              <span>{zh ? "装载" : "Load"} T₀</span>
              <span>{zh ? "计算" : "Compute"} T₀</span>
              <span>{zh ? "装载" : "Load"} T₁</span>
              <span>{zh ? "计算" : "Compute"} T₁</span>
            </div>
          ) : (
            <ol className={styles.steps}>
              {flow[stage].map((step) => <ReadingText key={step} as="li">{step}</ReadingText>)}
            </ol>
          )}
        </div>
      ))}
    </figure>
  );
}

function OptimizationRows({ item, index, locale }: { item: Optimization; index: number; locale: Locale }) {
  const zh = locale === "zh";
  const [expanded, setExpanded] = useState(false);
  const number = String(index + 1).padStart(2, "0");
  const id = `optimization-${number}`;
  return (
    <tbody id={id}>
      <tr className={styles.summary} data-open={expanded}>
        <th scope="row">
          <button type="button" aria-expanded={expanded} aria-controls={`${id}-details`} onClick={() => setExpanded(!expanded)}>
            <span className={styles.number}>{number}</span>
            <span>{item.title}</span>
            <svg className={styles.chevron} aria-hidden="true" width="18" height="18" viewBox="0 0 18 18">
              <path d="m4 7 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </th>
        <td className={styles.bottleneck} data-label={zh ? "瓶颈" : "Bottleneck"}><ReadingText>{item.bottleneck}</ReadingText></td>
        <td className={styles.method} data-label={zh ? "方法" : "Method"}><ReadingText>{item.method}</ReadingText></td>
        <td className={styles.outcome}>{item.metric && <span>{item.metric} </span>}<strong>{item.gain}</strong></td>
      </tr>
      <tr hidden={!expanded} id={`${id}-details`}>
        <td colSpan={4} className={styles.details}>
          <div className={styles.comparison}>
            <div className={styles.explanation}>
              <ReadingText>{item.principle}</ReadingText>
              <ReadingText>{item.result}</ReadingText>
            </div>
            <DataFlow flow={item.flow} locale={locale} />
          </div>
          {item.paths && (
            <ul aria-label={zh ? "支持的融合路径" : "Supported fusion paths"} className={styles.paths}>
              {item.paths.map((path) => <ReadingText as="li" key={path}>{path}</ReadingText>)}
            </ul>
          )}
        </td>
      </tr>
    </tbody>
  );
}

export default function Optimizations({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const optimizations = getOptimizations(locale);
  return (
    <div className={styles.wrap}>
      <table className={styles.table} aria-label={zh ? "八项优化的瓶颈、方法与收益" : "Bottlenecks, methods and results for eight optimizations"}>
        <thead>
          <tr>
            <th scope="col">{zh ? "优化项目" : "Optimization"}</th>
            <th scope="col">{zh ? "原始瓶颈" : "Bottleneck"}</th>
            <th scope="col">{zh ? "设计方法" : "Method"}</th>
            <th scope="col">{zh ? "性能收益" : "Result"}</th>
          </tr>
        </thead>
        {optimizations.map((item, index) => <OptimizationRows item={item} index={index} locale={locale} key={item.title} />)}
      </table>
      <ReadingText className={styles.note}>{zh ? "双缓冲采用历史独立对照，算子融合采用 MNIST 实测结果。ResNet-50 从 CBUF 到 Padding 并行化的各项收益均相对上一阶段计算，百分比不能直接相加。" : "Double buffering was measured in a separate experiment. The fusion results use MNIST. Each ResNet-50 change from CBUF through parallel padding compares with the preceding stage, so the percentages do not add up."}</ReadingText>
    </div>
  );
}
