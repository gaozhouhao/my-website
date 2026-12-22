import Image from "next/image";
import ProjectNavigation from "../../../components/ProjectNavigation";
import ReadingText from "../../../components/ReadingText";
import type { Locale } from "../../../lib/i18n";
import { pageMetadata } from "../../../lib/site";
import InstructionTrace from "./InstructionTrace";
import styles from "./page.module.css";

export const metadata = pageMetadata(
  "五级流水线 RISC-V 处理器与 SoC",
  "从单周期 RV32E 处理器到五级流水线，结合真实指令展示数据前递、加载等待和分支纠错，以及指令缓存、SoC 启动与差分验证。",
  "/projects/riscv-cpu",
  "zh",
);

const repo = "https://github.com/gaozhouhao/RISCV32";
const rtl = repo + "/tree/0b68e92a8313afcc61afc29a2cefdeffcb2055e8/npc";
const fetchCommit = "ba671e65db6efb4cbd95dbb864a4736a8cd290a5";
const newTab = { target: "_blank", rel: "noreferrer" };

const microBench = [
  { zh: "历史基线", en: "Baseline", cycles: 6_083_063_525, ipc: 0.032244 },
  { zh: "数据前递", en: "Forwarding", cycles: 6_052_426_014, ipc: 0.032407 },
  {
    zh: "两拍流水取指", en: "Two-cycle pipelined fetch",
    mode: { zh: "单 Outstanding", en: "1 outstanding request" },
    cycles: 5_851_328_653, ipc: 0.033521,
  },
] as const;

function change(value: number, previous: number) {
  const percent = (value / previous - 1) * 100;
  return (percent < 0 ? "−" : "+") + Math.abs(percent).toFixed(2) + "%";
}

const copy = {
  zh: {
    title: "五级流水线 RISC-V 处理器与 SoC",
    intro: "我先用 Verilog 实现了单周期 RV32E 处理器，再依次改成三周期和五周期。这两个版本都要等一条指令执行完，才能开始下一条。改成五级流水线后，取指、译码、执行、访存和写回可以同时处理不同指令。",
    project: "处理器源码",
    diagram: "五级流水线与 SoC 访存通路",
    expand: "查看完整架构图",
    diagramAlt: "RV32E 五级流水线，包含分支预测、重定向、EXU 与 WBU 前递、指令缓存和 AXI 仲裁器",
    stages: ["取指", "译码", "执行", "访存", "写回"],
    pipeline: "各级通过 valid/ready 握手传递指令。为避免取指和写回相互等待，我把每一级能否接收新指令的判断拆开，分别检查本级缓冲状态和下一级的接收能力。",
    control: "分支预测出错时，执行级把正确地址送到译码级。若写回级同时提交异常或 MRET，译码级优先采用写回级给出的地址。执行 FENCE.I 时，处理器会使指令缓存失效，再恢复取指。",
    hazard: "数据前递与分支纠错",
    hazardText: "早期流水线在译码时发现寄存器相关，就暂停到数据写回。加入前递后，我把判断移到执行级，分别为两个源操作数选择最新的值。上一条指令的 ALU 结果和跳转返回地址 PC + 4 都可以直接复用。",
    front: "取指与分支预测",
    cache: "64 B 指令缓存",
    cacheText: "指令缓存采用直接映射，共 4 行，每行 16 B。以串口程序中的 andi 为例，地址 0xa0005514 映射到缓存行 1，行内偏移为 4 字节。未命中时，AXI 一次突发读回整行。",
    cacheCaption: "同一缓存行内的四条指令，按地址偏移排列",
    branch: "32 项分支目标表",
    branchText: "取指时用 PC 查表。标签匹配且计数器最高位为 1 时，取指端采用表中的目标地址，否则顺序取指。执行级根据实际跳转方向更新 2-bit 饱和计数器。",
    branchCaption: "实际跳转时计数加一，未跳转时减一，两端饱和",
    states: ["强不跳", "弱不跳", "弱跳转", "强跳转"],
    system: "从 Flash 启动到运行应用",
    bus: "我把处理器接入 ysyxSoC，让指令缓存回填和 LSU 数据访问共享 AXI 接口。仲裁器在发出请求时记录来源，响应返回后再交给对应模块。取指端还会保留请求发出时的 PC，避免把延迟返回的指令配给新地址。",
    boot: [
      ["Flash", "第一级引导程序把第二级引导程序复制到 SRAM。"],
      ["SRAM", "第二级引导程序将应用代码和初始数据从 Flash 搬到 SDRAM。"],
      ["SDRAM", "清零 BSS 段后，处理器跳转到应用入口，开始执行程序。"],
    ],
    verification: "差分验证与性能分析",
    diff: "我用 Verilator 运行 RTL，以 NEMU 中的 C 语言指令集模型为参照。每条参与比对的指令提交时，检查 PC 和 16 个通用寄存器。发现差异后，从第一条出错的指令回查函数调用记录和 FST 波形。",
    analysis: "我用缓存和分支预测模拟器重放程序轨迹，比较缓存容量、行大小、相联度与预测策略。在 RTL 仿真中，我通过 DPI-C 记录提交、各级停顿和访存等待，检查这些选择对执行周期的影响。",
    measurement: "MicroBench train 性能对比",
    columns: ["处理器版本", "执行周期", "IPC"],
    comparisons: ["较历史基线", "较前递版"],
    fetchResult: "IFU 在接收当前指令时锁存下一次取指地址，最多保留一笔在途请求。指令缓存连续命中、没有反压或重定向时，取指间隔从 4 拍缩短到 2 拍。新版通过了全部 10 项测试，比前递版少用约 2.01 亿个周期。",
    tradeoff: "前递版比历史基线少用约 3,064 万个周期。该版本的综合时序报告显示，最长路径从 CSR 读端口出发，经过写回选择、前递选择和分支比较，到达预测计数器，延迟为 2.103 ns。",
    cacheResult: "在早期缓存优化实验中，我调整了缓存行大小和 AXI 突发读方式，平均缺失开销从 307.6 个周期降到 14.5 个周期，平均访问时间从 11.17 个周期降到 1.48 个周期。",
    result: "早期多周期版本已运行 RT-Thread",
    stats: ["执行周期", "提交指令", "平均 IPC"],
    physical: "逻辑综合与物理实现",
    physicalText: "早期版本采用寄存器实现指令缓存。缩减缓存配置后，综合标准单元面积减少了 46.1%，命中率从 96.69% 降至 90.10%。",
    timing: "我用 Yosys 和 iSTA 做综合及时序分析，在 Innovus 中完成布局布线。根据布线后的时序报告，我去掉了冗余地址比较逻辑，最终在 ICS55 工艺下实现了 144 MHz 时序收敛。",
    layout: "早期 RV32E 处理器版图",
    open: "查看原图",
  },
  en: {
    title: "Five-Stage RISC-V CPU / SoC",
    intro: "I built a single-cycle RV32E core in Verilog, then developed three-cycle and five-cycle versions. Both multicycle designs finished each instruction before starting the next. In the five-stage pipeline, different instructions can occupy fetch, decode, execute, memory and writeback at the same time.",
    project: "CPU source",
    diagram: "Pipeline and SoC memory paths",
    expand: "View full schematic",
    diagramAlt: "RV32E pipeline with prediction, redirects, EXU and WBU forwarding, instruction cache and AXI arbitration",
    stages: ["Fetch", "Decode", "Execute", "Memory", "Writeback"],
    pipeline: "Each stage uses a valid/ready handshake. To break a circular dependency between fetch and writeback, I made each stage check its own buffer and whether the next stage can accept data.",
    control: "Decode routes branch corrections from execute to fetch. A simultaneous trap or MRET from writeback takes priority. FENCE.I invalidates the instruction cache before fetch resumes.",
    hazard: "Forwarding and branch recovery",
    hazardText: "The first pipeline stalled in decode until a pending register write completed. I moved the dependency checks to execute, where the two source operands can independently select the most recent value. The previous ALU result or a jump’s return address (PC + 4) can feed directly into the next operation.",
    front: "Instruction fetch and prediction",
    cache: "64 B instruction cache",
    cacheText: "The direct-mapped cache has four 16-byte lines. In the UART routine, the andi at 0xa0005514 occupies the second word of line 1. A miss triggers a single AXI burst to refill the entire line.",
    cacheCaption: "Four instructions in one cache line, by byte offset",
    branch: "32-entry branch target buffer",
    branchText: "Fetch uses the stored target on a tag hit when the counter’s high bit is set. Otherwise it selects the next sequential PC. Execute updates the 2-bit saturating counter with the actual outcome.",
    branchCaption: "Taken increments the counter and not taken decrements it, with saturation at both ends.",
    states: ["Strong NT", "Weak NT", "Weak T", "Strong T"],
    system: "Booting from Flash",
    bus: "I integrated the core into ysyxSoC. Instruction refills and LSU requests share an AXI interface. The arbiter records the requester to route each response. Fetch also saves the original PC so a late instruction cannot be paired with a newer address.",
    boot: [
      ["Flash", "The first boot stage copies the second stage into SRAM."],
      ["SRAM", "The second stage moves code and initialized data from Flash into SDRAM."],
      ["SDRAM", "After clearing BSS, the core jumps to the application entry point."],
    ],
    verification: "Differential testing and performance",
    diff: "I ran the RTL in Verilator against the C instruction set model in NEMU. At each checked retirement, I compared the PC and all 16 general-purpose registers. The first mismatch gave me a starting point for inspecting function traces and FST waveforms.",
    analysis: "I replayed traces in cache and branch simulators to compare capacities, line sizes, associativity and prediction policies. In RTL simulation, I used DPI-C counters to measure retirements, stalls per stage and memory wait cycles.",
    measurement: "MicroBench train results",
    columns: ["Core version", "Cycles", "IPC"],
    comparisons: ["vs. baseline", "vs. forwarding"],
    fetchResult: "The IFU latches the next address as it accepts the current instruction, keeping at most one fetch outstanding. With consecutive I-cache hits and no backpressure or redirects, the fetch interval fell from four cycles to two. All 10 tests passed in 201 million fewer cycles than with forwarding alone.",
    tradeoff: "Forwarding saved 30.6 million cycles over the baseline. The longest synthesis path in the forwarding version took 2.103 ns, from a CSR read through writeback selection, the forwarding mux and the branch comparator to the predictor counter.",
    cacheResult: "In an earlier cache experiment, I tuned the line size and AXI burst reads. The average miss penalty fell from 307.6 to 14.5 cycles and the average access time from 11.17 to 1.48 cycles.",
    result: "RT-Thread on the earlier multicycle core",
    stats: ["Cycles", "Instructions retired", "Average IPC"],
    physical: "Synthesis and physical design",
    physicalText: "An earlier design used registers for instruction cache storage. A smaller configuration reduced synthesized standard-cell area by 46.1% as hit rate fell from 96.69% to 90.10%.",
    timing: "I used Yosys and iSTA for synthesis and timing analysis, then Innovus for placement and routing. Post-route timing analysis exposed redundant address comparisons. Removing them helped close timing at 144 MHz on ICS55.",
    layout: "Layout of an earlier RV32E core",
    open: "Open full size",
  },
} as const;

export function RiscvCpuPage({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const t = copy[locale];
  const schematic = zh ? "/projects/rv32e-pipeline.svg" : "/projects/rv32e-pipeline-en.svg";
  return (
    <main id="main-content" className={"page-shell " + styles.cpu} lang={zh ? "zh-CN" : "en"}>
      <ReadingText className="eyebrow">RV32E · Verilog / SystemVerilog · ysyxSoC</ReadingText>
      <ReadingText as="h1" className="page-title">{t.title}</ReadingText>
      <ReadingText className="lead">{t.intro}</ReadingText>
      <div className="button-row">
        <a className="button button-primary" href={repo} {...newTab}>{t.project} ↗</a>
        <a className="button" href="https://github.com/gaozhouhao/ysyxSoC" {...newTab}>ysyxSoC ↗</a>
      </div>

      <section className={styles.section}>
        <div className={styles.heading}>
          <ReadingText as="h2">{t.diagram}</ReadingText>
          <a href={schematic} {...newTab}>{t.expand} ↗</a>
        </div>
        <figure className={styles.arch}>
          <a href={schematic} {...newTab}>
            <Image src={schematic} alt={t.diagramAlt} width={1920} height={902} unoptimized />
          </a>
          <div className={styles.mobileDiagram}>
            <div className={styles.returnPath}>
              <span>{zh ? "分支纠错" : "Branch redirect"}</span>
            </div>
            <div className={styles.stages}>
              {["IFU", "IDU", "EXU", "LSU", "WBU"].map((name, i) =>
                <span key={name}><strong>{name}</strong>{t.stages[i]}</span>
              )}
            </div>
            <div className={styles.memoryPath}>
              <span>{zh ? "指令缓存" : "I-cache"}</span>
              <span>{zh ? "数据访存" : "Data access"}</span>
            </div>
            <div className={styles.axi}>{zh ? "AXI 仲裁器" : "AXI arbiter"}　→　ysyxSoC</div>
          </div>
          <ReadingText as="figcaption">{t.pipeline}</ReadingText>
        </figure>
        <ReadingText>{t.control}</ReadingText>
      </section>

      <section className={styles.section}>
        <ReadingText as="h2">{t.hazard}</ReadingText>
        <ReadingText>{t.hazardText}</ReadingText>
        <InstructionTrace locale={locale} />
      </section>

      <section className={styles.section}>
        <ReadingText as="h2">{t.front}</ReadingText>
        <div className={styles.front}>
          <figure>
            <ReadingText as="h3">{t.cache}</ReadingText>
            <ReadingText>{t.cacheText}</ReadingText>
            <div className={styles.cells}>
              {["lbu", "andi", "beqz", "lui"].map((op, i) =>
                <span key={op} className={i === 1 ? styles.selected : undefined}>
                  <code>+{i * 4}</code><strong>{op}</strong>
                </span>
              )}
            </div>
            <ReadingText as="figcaption">{t.cacheCaption}</ReadingText>
          </figure>
          <figure>
            <ReadingText as="h3">{t.branch}</ReadingText>
            <ReadingText>{t.branchText}</ReadingText>
            <div className={styles.cells}>
              {t.states.map((state, i) =>
                <span key={state} className={i > 1 ? styles.selected : undefined}>
                  <code>{["00", "01", "10", "11"][i]}</code><strong>{state}</strong>
                </span>
              )}
            </div>
            <ReadingText as="figcaption">{t.branchCaption}</ReadingText>
          </figure>
        </div>
        <ReadingText>{t.cacheResult}</ReadingText>
      </section>

      <section className={styles.section}>
        <ReadingText as="h2">{t.system}</ReadingText>
        <ReadingText>{t.bus}</ReadingText>
        <ol className={styles.boot}>
          {t.boot.map(([name, description]) => (
            <li key={name}><strong>{name}</strong><ReadingText>{description}</ReadingText></li>
          ))}
        </ol>
      </section>

      <section className={styles.section}>
        <ReadingText as="h2">{t.verification}</ReadingText>
        <ReadingText>{t.diff}</ReadingText>
        <ReadingText>{t.analysis}</ReadingText>
        <div className={styles.sources}>
          {["cachesim", "branchsim"].map(name => <a key={name} href={rtl + "/tools/" + name} {...newTab}>{name} ↗</a>)}
          <a href={repo + "/commit/" + fetchCommit} {...newTab}>IFU · {fetchCommit.slice(0, 7)} ↗</a>
        </div>
        <ReadingText as="h3" id="microbench">{t.measurement}</ReadingText>
        <table className={styles.tools} aria-labelledby="microbench">
          <thead><tr>{t.columns.map(col => <th key={col} scope="col">{col}</th>)}</tr></thead>
          {microBench.map((version, i) => {
            const previous = microBench[i - 1];
            return (
              <tbody key={version.en}>
                <tr>
                  <th scope="row">
                    <ReadingText as="span">{version[locale]}</ReadingText>
                    {"mode" in version && <small>{version.mode[locale]}</small>}
                  </th>
                  <td>{version.cycles.toLocaleString("en-US")}</td>
                  <td>{version.ipc.toFixed(6)}</td>
                </tr>
                {previous && (
                  <tr className={styles.change}>
                    <th scope="row">{t.comparisons[i - 1]}</th>
                    <td>{change(version.cycles, previous.cycles)}</td>
                    <td>{change(version.ipc, previous.ipc)}</td>
                  </tr>
                )}
              </tbody>
            );
          })}
        </table>
        <ReadingText>{t.fetchResult}</ReadingText>
        <ReadingText>{t.tradeoff}</ReadingText>
        <ReadingText as="h3">{t.result}</ReadingText>
        <dl className={styles.stats}>
          {t.stats.map((label, i) => (
            <div key={label}><dt>{label}</dt><dd>{["29,825,900", "590,845", "0.0198"][i]}</dd></div>
          ))}
        </dl>
      </section>

      <section className={styles.section + " " + styles.physical}>
        <div>
          <ReadingText as="h2">{t.physical}</ReadingText>
          <ReadingText>{t.physicalText}</ReadingText>
          <ReadingText>{t.timing}</ReadingText>
          <a href="/projects/cpu_arch.jpg" {...newTab}>{zh ? "查看早期多周期架构图" : "View the earlier multicycle design"} ↗</a>
        </div>
        <figure>
          <a href="/projects/riscv32-layout.png" {...newTab} title={t.open}>
            <Image src="/projects/riscv32-layout.png" alt={t.layout} width={765} height={762} sizes="(max-width: 400px) 85vw, 320px" />
          </a>
          <ReadingText as="figcaption">{t.layout}</ReadingText>
        </figure>
      </section>
      <ProjectNavigation />
    </main>
  );
}

export default function Page() {
  return <RiscvCpuPage locale="zh" />;
}
