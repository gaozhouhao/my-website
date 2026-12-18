"use client";

import { useId, useRef, useState } from "react";
import ReadingText from "@/components/ReadingText";
import styles from "./Architecture.module.css";

const modules = {
  command: {
    title: "任务调度器", label: "64 Byte 描述符",
    detail: "主机给出首地址和任务数。前端读取描述符，解码操作码、矩阵维度与地址，向矩阵、池化或残差引擎分发任务。",
    specs: [["描述符", "16 × 32 bit"], ["地址宽度", "64 bit"], ["配置来源", "编译器"]],
  },
  read: {
    title: "AXI 读 DMA", label: "64 bit · Burst",
    detail: "DMA 从 DDR 连续读取激活和权重。卷积可经 CBUF 复用数据，也可直读 DDR，沿旁路送入操作数缓冲。",
    specs: [["读数据宽度", "64 bit"], ["每拍数据", "8 Byte"], ["读取路径", "CBUF / 直读"]],
  },
  cbuf: {
    title: "卷积缓冲 CBUF", label: "64 KiB · 16 Bank",
    detail: "编译器按层为激活和权重动态分配 Bank。激活按高度分块，滑动窗口复用相邻行。权重按输出通道分组预取。",
    specs: [["总容量", "64 KiB"], ["存储分区", "16 Bank"], ["单 Bank 容量", "4 KiB"]],
  },
  operands: {
    title: "A/B SRAM", label: "Ping-Pong Buffer",
    detail: "一组缓冲向阵列送数时，另一组装载下一块。调度器按矩阵形状选择 A 驻留、B 驻留或多 K 块 A 复用，减少重复读取。",
    specs: [["缓冲方式", "A/B 双缓冲"], ["输入类型", "INT8"], ["驻留策略", "3 种"]],
  },
  array: {
    title: "4×4 脉动阵列", label: "16 PE · INT8 MAC",
    detail: "激活沿行传递，权重沿列传递。每个 PE 对齐两路 INT8 操作数，在本地以 INT32 累加乘积。矩阵乘法、卷积和全连接共享这组阵列。",
    specs: [["计算单元", "4 × 4 = 16 PE"], ["运算精度", "INT8 × INT8 → INT32"], ["支持算子", "GEMM · Conv2D · FC"]],
  },
  results: {
    title: "C/PSUM SRAM", label: "256 B · 结果双缓冲",
    detail: "输出和跨 K 块部分和共享 SRAM。每个分块按 Slot 定位，读出部分和后复用 Bias 加法器累加，再写回原位。",
    specs: [["默认容量", "256 B"], ["访问方式", "读改写"], ["输出组织", "结果双缓冲"]],
  },
  quant: {
    title: "量化后处理", label: "Bias · Requant · ReLU",
    detail: "最后一个 K 块完成后，按描述符配置加偏置、重量化并执行 ReLU。结果饱和到 INT8 范围，可直接进入融合池化通路。",
    specs: [["输入精度", "INT32"], ["激活函数", "ReLU"], ["饱和范围", "−128 至 127"]],
  },
  fusion: {
    title: "融合池化", label: "行缓冲 + 输出 FIFO",
    detail: "卷积结果或按 HWC 重排的全连接结果进入行缓冲，窗口就绪后直接取最大值。FIFO 暂存池化输出，省去中间特征图的写回和重读。",
    specs: [["行缓冲", "4 KiB"], ["输出 FIFO", "16 项"], ["融合算子", "MaxPool"]],
  },
  aux: {
    title: "池化与残差", label: "MaxPool · GAP · ADD",
    detail: "独立池化引擎处理最大池化和全局平均池化。残差引擎用 A 输入缓冲和 C 结果缓冲衔接突发读写，四路并行相加后可直接执行 ReLU。",
    specs: [["池化算子", "MaxPool · GAP"], ["残差加法", "4 路 INT8"], ["融合路径", "ADD → ReLU"]],
  },
  write: {
    title: "AXI 写 DMA", label: "32 bit · Burst",
    detail: "矩阵、池化与残差引擎共用写回通路。结果双缓冲让上一块结果写入 DDR 时，下一块仍可接收计算输出。",
    specs: [["写数据宽度", "32 bit"], ["每拍数据", "4 Byte"], ["写回目标", "DDR"]],
  },
};

type Locale = "zh" | "en";

const english: typeof modules = {
  command: {
    title: "Task scheduler", label: "64-byte descriptor",
    detail: "The host supplies a base address and task count. The front end decodes each descriptor and dispatches work to the matrix, pooling or residual engine.",
    specs: [["Descriptor", "16 × 32 bits"], ["Addresses", "64 bits"], ["Task source", "Compiler"]],
  },
  read: {
    title: "AXI read DMA", label: "64-bit burst",
    detail: "The DMA reads activations and weights from DDR in bursts. Convolutions can reuse data in CBUF or bypass it and load operand buffers directly.",
    specs: [["Read width", "64 bits"], ["Per beat", "8 bytes"], ["Path", "CBUF or direct"]],
  },
  cbuf: {
    title: "CBUF", label: "64 KiB · 16 banks",
    detail: "The compiler allocates banks to activations and weights for each layer. Sliding windows reuse rows within height tiles, and weights are prefetched by output channel group.",
    specs: [["Capacity", "64 KiB"], ["Banks", "16"], ["Per bank", "4 KiB"]],
  },
  operands: {
    title: "A/B SRAM", label: "Ping-pong buffers",
    detail: "One buffer feeds the array while the other loads the next tile. Depending on matrix shape, the scheduler keeps A or B resident or reuses A across K tiles.",
    specs: [["Buffers", "Double-buffered A/B"], ["Input", "INT8"], ["Reuse modes", "3"]],
  },
  array: {
    title: "4×4 PE array", label: "16 PEs · INT8 MAC",
    detail: "Activations move across rows and weights down columns. Each PE multiplies two INT8 operands and accumulates the products locally in INT32. GEMM, convolution and fully connected layers share the array.",
    specs: [["Array", "4 × 4 = 16 PEs"], ["Precision", "INT8 × INT8 → INT32"], ["Operators", "GEMM · Conv2D · FC"]],
  },
  results: {
    title: "C/PSUM SRAM", label: "256 B · Two buffers",
    detail: "Outputs and partial sums share SRAM. Each tile maps to a slot. The bias adder combines the stored partial sum with the new result before writing it back to the same slot.",
    specs: [["Capacity", "256 B"], ["Access", "Read-modify-write"], ["Outputs", "Double-buffered"]],
  },
  quant: {
    title: "Postprocessing", label: "Bias · Requant · ReLU",
    detail: "After the last K tile, the descriptor enables bias addition, requantization and ReLU. The pipeline clamps results to the INT8 range and can forward them directly to pooling.",
    specs: [["Input", "INT32"], ["Activation", "ReLU"], ["Range", "−128 to 127"]],
  },
  fusion: {
    title: "Fused pooling", label: "Line buffer + FIFO",
    detail: "Convolution outputs or HWC-reshaped FC outputs feed a line buffer. The engine computes each window maximum and queues it in a FIFO, avoiding a DDR round trip for the intermediate feature map.",
    specs: [["Line buffer", "4 KiB"], ["Output FIFO", "16 entries"], ["Operator", "MaxPool"]],
  },
  aux: {
    title: "Pool and ADD", label: "MaxPool · GAP · ADD",
    detail: "A separate engine handles max pooling and global average pooling. The residual engine overlaps burst reads and writes using A and C buffers. Four lanes add INT8 values and optionally apply ReLU.",
    specs: [["Pooling", "MaxPool · GAP"], ["Residual add", "4 INT8 lanes"], ["Fusion", "ADD → ReLU"]],
  },
  write: {
    title: "AXI write DMA", label: "32-bit burst",
    detail: "The matrix, pooling and residual engines share the writeback path. Double buffering lets one tile drain to DDR while the next tile receives new results.",
    specs: [["Write width", "32 bits"], ["Per beat", "4 bytes"], ["Destination", "DDR"]],
  },
};

type Module = keyof typeof modules;
const order = Object.keys(modules) as Module[];

// Two layouts keep the same modules and data paths at a readable scale.
const layouts = {
  wide: {
    viewBox: "0 0 872 474",
    positions: {
      command: [16, 16], read: [16, 102], cbuf: [236, 102], operands: [456, 102], array: [676, 102],
      aux: [16, 258], fusion: [236, 258], quant: [456, 258], results: [676, 258], write: [16, 406],
    },
    control: ["M106 68V100", "M326 68V100", "M546 68V100", "M766 68V100"],
    data: [
      "M196 159H234", "M416 159H454", "M636 159H674", "M766 216V256",
      "M676 315H638", "M456 315H418", "M70 216V256", "M142 216V237H546V218",
      "M106 372V404", "M326 372V404", "M546 372V404",
    ],
  },
  compact: {
    viewBox: "0 0 380 534",
    positions: {
      command: [18, 8], read: [18, 82], cbuf: [212, 82], operands: [212, 180], array: [18, 180],
      results: [18, 278], quant: [212, 278], aux: [18, 376], fusion: [212, 376], write: [18, 474],
    },
    control: ["M93 60V80", "M287 60V80"],
    data: [
      "M168 120H210", "M287 158V178", "M212 218H170", "M93 256V276",
      "M168 316H210", "M258 354V374", "M18 120H7V414H16", "M130 158V169H242V178",
      "M93 452V472", "M258 452V472", "M362 316H373V500H364",
    ],
  },
};

function SymbolMark({ id }: { id: Module }) {
  if (id === "array" || id === "cbuf") {
    return Array.from({ length: 16 }, (_, i) => (
      <rect key={i} x={id === "array" ? 9 * (i % 4) : 3 * i - 7}
        y={id === "array" ? 9 * Math.floor(i / 4) : 4} rx={0.8}
        width={id === "array" ? 6 : 2} height={id === "array" ? 6 : 25}
        fill="currentColor" opacity={id === "cbuf" && i > 9 ? 0.5 : 1} />
    ));
  }
  const paths = {
    read: "M2 4H31V12H2ZM6 8H7M11 8H12M16.5 13V30M9 23L16.5 30L24 23",
    operands: "M2 3H26V23H2ZM7 9H21M7 14H21M9 27V30H32V9H30",
    results: "M2 4H31V29H2ZM2 12H31M2 21H31M16.5 4V29",
    quant: "M2 17H9L23 5H31M2 29H9L24 17H31M24 26H31M27.5 22.5V29.5",
    fusion: "M0 3H18V21H0ZM9 3V21M0 12H18M23 12H32V30H6V26M24 22V30M15 22V30",
    aux: "M0 2H18V20H0ZM9 2V20M0 11H18M18 24H32M25 17V31",
  };
  if (id === "command" || id === "write") return null;
  return <path d={paths[id]} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />;
}

function Schematic({ locale, layout, selected, onSelect }: {
  locale: Locale;
  layout: keyof typeof layouts;
  selected: Module;
  onSelect: (id: Module) => void;
}) {
  const prefix = useId();
  const { viewBox, positions, control, data } = layouts[layout];
  const compact = layout === "compact";
  return (
    <svg className={styles[layout]} viewBox={viewBox} role="group" aria-label={locale === "zh" ? "INT8 NPU 硬件架构，选择模块查看详情" : "INT8 NPU architecture. Select a module for details."}>
      <defs>
        {["data", "control"].map((type) => (
          <marker key={type} id={prefix + type} viewBox="0 0 8 8" refX="7" refY="4"
            markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0 0L8 4L0 8Z" fill={type === "data" ? "#705c8c" : "#8b8580"} />
          </marker>
        ))}
      </defs>
      <g fill="none" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
        {control.map((d) => <path key={d} d={d} stroke="#8b8580" strokeDasharray="4 4" markerEnd={`url(#${prefix}control)`} />)}
        {data.map((d) => <path key={d} d={d} stroke="#705c8c" markerEnd={`url(#${prefix}data)`} />)}
      </g>
      {order.map((id) => {
        const [x, y] = positions[id];
        const { title, label } = (locale === "zh" ? modules : english)[id];
        const bar = id === "command" || id === "write";
        const width = bar ? (compact ? 344 : 840) : (compact ? 150 : 180);
        const height = bar ? 52 : (compact ? 76 : 114);
        return (
          <g key={id} transform={`translate(${x} ${y})`} className={styles.node}
            role="button" tabIndex={0} aria-label={title} aria-pressed={id === selected}
            onClick={() => onSelect(id)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onSelect(id);
              }
            }}
          >
            <rect className={styles.block} width={width} height={height} />
            {bar ? (
              <g>
                <text x={width / 2 - 18} y="32" textAnchor="end" className={styles.title}>{title}</text>
                <path d={`M${width / 2} 16v20`} stroke="#b7a9c8" />
                <text x={width / 2 + 18} y="31" className={styles.subtitle}>{label}</text>
              </g>
            ) : (
              <g textAnchor="middle">
                {!compact && <g transform="translate(73.5 15)"><SymbolMark id={id} /></g>}
                <text x={width / 2} y={height - 40} className={styles.title}>{title}</text>
                <text x={width / 2} y={height - 16} className={styles.subtitle}>{label}</text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export default function Architecture({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const [selected, setSelected] = useState<Module>("array");
  const [zoom, setZoom] = useState(100);
  const frame = useRef<HTMLDivElement>(null);
  const current = (zh ? modules : english)[selected];
  const index = order.indexOf(selected);

  function centerModule() {
    const viewport = frame.current;
    if (!viewport) return;
    const block = Array.from(viewport.querySelectorAll('[aria-pressed="true"]'))
      .find((item) => item.getClientRects().length);
    if (!block) return;
    const bounds = viewport.getBoundingClientRect();
    const target = block.getBoundingClientRect();
    viewport.scrollBy(target.left + target.width / 2 - bounds.left - viewport.clientWidth / 2,
      target.top + target.height / 2 - bounds.top - viewport.clientHeight / 2);
  }

  function resize(next: number) {
    setZoom(next);
    requestAnimationFrame(centerModule);
  }

  function step(direction: number) {
    setSelected(order[(index + direction + order.length) % order.length]);
    if (zoom > 100) requestAnimationFrame(centerModule);
  }

  return (
    <div className={styles.architecture}>
      <div className={styles.board}>
        <div className={styles.toolbar}>
          <div className={styles.legend}>
            <span>{zh ? "数据流" : "Data"}</span>
            <span>{zh ? "控制流" : "Control"}</span>
          </div>
          <div className={styles.zoom}>
            <button type="button" aria-label={zh ? "缩小架构图" : "Zoom out"} disabled={zoom === 75} onClick={() => resize(zoom - 25)}>−</button>
            <button type="button" aria-label={zh ? "还原架构图" : "Reset zoom"} title={zh ? "还原架构图" : "Reset zoom"} onClick={() => resize(100)}>{zoom}%</button>
            <button type="button" aria-label={zh ? "放大架构图" : "Zoom in"} disabled={zoom === 250} onClick={() => resize(zoom + 25)}>+</button>
          </div>
        </div>
        <div className={styles.viewport} ref={frame}>
          <div className={styles.canvas} style={{ width: `${zoom}%` }}>
            <Schematic locale={locale} layout="wide" selected={selected} onSelect={setSelected} />
            <Schematic locale={locale} layout="compact" selected={selected} onSelect={setSelected} />
          </div>
        </div>
      </div>
      <div className={styles.inspector}>
        <div className={styles.toolbar}>
          <span>{zh ? "模块详情" : "Module details"}</span>
          <div className={styles.navigation}>
            <span>{String(index + 1).padStart(2, "0")} / {order.length}</span>
            {[-1, 1].map((direction) => (
              <button type="button" key={direction} aria-label={direction === -1 ? (zh ? "上一个模块" : "Previous module") : (zh ? "下一个模块" : "Next module")} onClick={() => step(direction)}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d={direction === -1 ? "M10 3L5 8L10 13" : "M6 3L11 8L6 13"} stroke="currentColor" strokeWidth="1.7" />
                </svg>
              </button>
            ))}
          </div>
        </div>
        <div aria-live="polite" aria-atomic="true" className={styles.info}>
          <ReadingText as="h3">{current.title}</ReadingText>
          <ReadingText>{current.detail}</ReadingText>
          <dl>
            {current.specs.map(([label, value]) => (
              <div key={label}><dt>{label}</dt><ReadingText as="dd">{value}</ReadingText></div>
            ))}
          </dl>
        </div>
        <a className={styles.source} href={`/projects/npu-system-${locale}.svg`} target="_blank" rel="noreferrer">
          {zh ? "查看系统架构原图" : "View system diagram"}
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M3 13L13 3M4 3H13V12" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </a>
      </div>
    </div>
  );
}
