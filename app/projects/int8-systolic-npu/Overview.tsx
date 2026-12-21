import ReadingText from "../../../components/ReadingText";
import Image from "next/image";
import Architecture from "./Architecture";
import Optimizations from "./Optimizations";
import Performance from "./Performance";
import models from "./performance.json";
import ProjectNavigation from "../../../components/ProjectNavigation";
import type { Locale } from "../../../lib/i18n";
import styles from "./page.module.css";

const { stages } = models[0];
const baseline = stages[0];
const last = stages[stages.length - 1];
const reduction = (from: number, to: number) => `${((1 - to / from) * 100).toFixed(2)}%`;

// First 64 bytes of the SmallCNN deployment's artifacts/npu/commands.bin.
const convDescriptor = [
  ["W0", "00000702", "低 8 位 0x02 选择卷积，高 24 位 0x07 启用偏置、重定量和 ReLU。", "Opcode 0x02 in bits 7–0 selects Conv. Flags 0x07 in bits 31–8 enable bias, requantization and ReLU."],
  ["W1–W3", "00000310 00000008 00000009", "M、N、K 分别为 784 个输出位置（28×28）、8 个输出通道和每个点积的 9 项乘加。", "M = 784 output positions (28×28), N = 8 output channels and K = 9 products per dot product."],
  ["W4–W5", "00002A80 00000000", "A 指向 DDR 中的输入特征图。", "A points to the input feature map in DDR."],
  ["W6–W7", "00000000 00000000", "B 指向卷积权重，本例的权重从 DDR 地址 0 开始。", "B points to the convolution weights, stored at DDR address zero in this image."],
  ["W8–W9", "00002D90 00000000", "C 指向输出特征图的写回地址。", "C is the writeback address for the output feature map."],
  ["W10", "001C001C", "低、高 16 位分别为输入高度和宽度，均为 28。", "The low and high halfwords give input height and width, both 28."],
  ["W11", "03030001", "低 16 位为输入通道数 1，高两个字节依次为卷积核高度 3、宽度 3。", "Bits 15–0 give one input channel. Bits 23–16 and 31–24 give kernel height and width, both 3."],
  ["W12", "01010101", "从低到高四个字节依次为纵向步长、横向步长、上侧补边、左侧补边，本层均取 1。", "From the least significant byte: vertical stride, horizontal stride, top padding and left padding, all 1."],
  ["W13–W14", "000029C0 00000000", "参数基址指向本层后处理所需的参数块。", "The parameter base points to the block used for postprocessing."],
  ["W15", "00000000", "池化窗口与步长配置。本条卷积未启用融合池化。", "Pool window and stride configuration. Fused pooling is disabled for this convolution."],
] as const;

export default function Overview({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  const t = (cn: string, en: string) => zh ? cn : en;
  return <main id="main-content" className={`page-shell ${styles.page}`} lang={zh ? "zh-CN" : "en"}>
    <ReadingText as="p" className="eyebrow">{t("数字集成电路 · RTL · NPU 架构", "Digital IC · RTL · NPU architecture")}</ReadingText>
    <header className={styles.heading}>
      <ReadingText as="h1" className="page-title">{t("INT8 NPU", "INT8 NPU")}</ReadingText>
      <ReadingText className={styles.subtitle}>{t("基于脉动阵列的 INT8 NPU 设计与软硬件协同优化", "Design and optimization of a systolic array")}</ReadingText>
      <ReadingText className={styles.intro}>{t(
        "我为这款 NPU 设计了 4×4 INT8 脉动阵列。直接从 DDR 取数时，ResNet-50 的整网有效 PE 利用率为 50.43%。我将反复使用的输入和权重缓存在片上，加入突发读写，并根据各层的访存需求调整读取方式。使用同样的 16 个 PE，整网回放少用了 1.47 亿个周期。",
        "I designed the 4×4 INT8 systolic array for this NPU. With direct DDR reads, effective PE utilization was 50.43% across ResNet-50. I cached frequently used inputs and weights on chip, added burst transfers and adjusted the read path for each layer. The same 16 PEs completed the replay in 147 million fewer cycles."
      )}</ReadingText>
    </header>
    <dl className={styles.metrics}>
      {[
        [(baseline.cycles / last.cycles).toFixed(2) + "×", t("整网加速比", "Network speedup")],
        [last.utilization!.toFixed(2) + "%", t("有效 PE 利用率", "Effective PE utilization")],
        [reduction(baseline.reads!, last.reads!), t("AXI 读取量降幅", "Fewer AXI read beats")],
        [reduction(baseline.cycles, last.cycles), t("整网周期降幅", "Fewer network cycles")],
      ].map(([value, label]) => <div key={label}><dt>{value}</dt><ReadingText as="dd">{label}</ReadingText></div>)}
    </dl>
    <ReadingText className={styles.note}>{t(
      "ResNet-50 编译为 72 条硬件命令。RTL 时序回放使用固定的合成 INT8 权重，以 DDR 直读为基线。",
      "ResNet-50 compiles to 72 hardware commands. The RTL timing replay uses fixed synthetic INT8 weights and compares against direct DDR reads."
    )}</ReadingText>
    <a className="card-link" href="#npu-performance">{t("查看各阶段的 RTL 仿真数据", "Compare RTL results by stage")} ↓</a>

    <section className={styles.section} aria-labelledby="npu-system">
      <ReadingText as="h2" id="npu-system">{t("系统架构", "System architecture")}</ReadingText>
      <ReadingText>{t(
        "主机把首地址和任务数交给 NPU。调度器读取 64 字节描述符，把卷积、矩阵乘法和全连接任务送到同一组 PE，池化和残差相加由独立引擎处理。选择图中的模块可以查看数据通路和配置。",
        "The host supplies a base address and a task count. The scheduler fetches 64-byte descriptors. Convolutions, matrix products and fully connected layers share the PE array. Separate engines handle pooling and residual addition. Select a module to inspect its data path."
      )}</ReadingText>
      <Architecture locale={locale} />
      <ReadingText className={styles.caption}>{t(
        "以卷积为例，DMA 为下一块装入数据时，阵列正在计算当前块。最后一个 K 分块累加完成后，结果经过偏置、重量化和 ReLU，可直接进入池化行缓冲。",
        "During a convolution, DMA loads the next tile while the array computes the current one. After the last K tile, the result can pass through bias, requantization and ReLU straight into the pooling line buffer."
      )}</ReadingText>
    </section>

    <section className={styles.section} aria-labelledby="npu-optimizations">
      <ReadingText as="h2" id="npu-optimizations">{t("访存与计算优化", "Optimizing memory access and compute")}</ReadingText>
      <ReadingText>{t(
        "加入 CBUF 后，AXI 读拍减少了 90.43%，整网周期却只减少了 8.08%。我继续检查各层的周期计数，发现 16 层残差加法就占了七千多万周期。把这些逐字访问改成突发读写后，残差加法只需约 673 万周期。",
        "CBUF cut AXI read beats by 90.43%, but the network ran in only 8.08% fewer cycles. The per-layer counters showed that 16 residual additions still took over 70 million cycles. Switching from word accesses to bursts brought that down to 6.73 million."
      )}</ReadingText>
      <Optimizations locale={locale} />
    </section>

    <section className={styles.section} aria-labelledby="npu-performance">
      <ReadingText as="h2" id="npu-performance">{t("不同模型的 RTL 仿真结果", "RTL simulation results by model")}</ReadingText>
      <ReadingText>{t(
        "编译器为每一层估算数据搬运和计算时间。有些层直接从 DDR 读取更快，允许这些层绕过 CBUF 后，整网多读了约 1,580 万拍，却少用了约 2,518 万个周期。",
        "The compiler estimates transfer and compute time per layer. For some layers, reading DDR directly is faster. Allowing those layers to bypass CBUF added 15.8 million read beats but saved 25.2 million cycles across ResNet-50."
      )}</ReadingText>
      <Performance locale={locale} />
    </section>

    <section className={styles.section} aria-labelledby="npu-validation">
      <ReadingText as="h2" id="npu-validation">{t("验证方法与测试条件", "Verification and test conditions")}</ReadingText>
      <ReadingText>{t(
        "我用 TFLite/ONNX 工具生成任务描述符，再用 Verilator 运行 SystemVerilog RTL，逐层比对硬件输出和 Python 整数参考模型的结果，最后核对完整的 DDR 快照。性能计数器分别记录执行周期和 AXI 读写拍数。ResNet-50 回放中，DDR 读首拍延迟为 20 周期，写响应无额外延迟。",
        "I use TFLite/ONNX tools to generate task descriptors, then run the SystemVerilog RTL in Verilator. I compare each layer’s output with a Python integer reference and check the full DDR snapshot. Performance counters capture execution cycles and AXI read and write beats. For ResNet-50 replay, the first DDR read beat takes 20 cycles and the write response has no extra delay."
      )}</ReadingText>
    </section>

    <div className={styles.records}>
      <details className={styles.details}>
        <summary>{t("编译器输出的任务描述符", "Compiler output and task descriptors")}</summary>
        <div className={styles.detailBody}>
          <ReadingText as="p">{t("ONNX 编译器生成 descriptors.bin、DDR 镜像和 manifest.json。每条描述符占 64 字节，由 16 个小端 32 位字组成；64 位地址先存低字。主机从清单取出描述符首地址与数量，启动 NPU。", "The ONNX compiler emits descriptors.bin, a DDR image and manifest.json. Each 64-byte command contains 16 little-endian 32-bit words, with the low word first for 64-bit addresses. The host reads the command base and count from the manifest to launch the NPU.")}</ReadingText>
          <div className={styles.commandMap} aria-label={t("描述符字布局", "Descriptor word layout")}>
            {[
              ["W0", "操作码与标志", "Opcode and flags"], ["W1–3", "任务维度", "Dimensions"],
              ["W4–9", "A、B、C 基址", "A, B, C bases"], ["W10–12", "算子参数", "Operator fields"],
              ["W13–14", "参数块基址", "Parameter base"], ["W15", "池化配置", "Pool config"],
            ].map(([word, cn, en]) => <div key={word}><code>{word}</code><span>{t(cn, en)}</span></div>)}
          </div>
          <ReadingText as="p">{t("ResNet-50 编译后共 72 条命令。下表按硬件操作码列出这次运行的任务数，以及各引擎如何解释同一组字段。", "ResNet-50 compiles to 72 commands. The counts below are from that workload and show how each engine interprets the same descriptor words.")}</ReadingText>
          <table className={styles.opTable}>
            <thead><tr><th scope="col">{t("操作码 / 任务", "Opcode / task")}</th><th scope="col">{t("条数", "Count")}</th><th scope="col">{t("字段用途", "Field interpretation")}</th></tr></thead>
            <tbody>{([
              ["01 · GEMM / FC", 1, "M、N、K 为矩阵维度，W10–12 为 A、B、C 行步长。分类层取 M=1、N=1001、K=2048。", "M, N, K give matrix dimensions. W10–12 hold row strides for A, B and C. The classifier uses M=1, N=1001, K=2048."],
              ["02 · Conv", 53, "M 为输出位置数，N 为输出通道数，K 为每个点积的长度。W10–12 编码输入形状、卷积核、步长与补边。", "M counts output positions, N counts output channels and K is the dot-product length. W10–12 encode input shape, kernel, stride and padding."],
              ["03 · MaxPool", 1, "M、N、K 表示输入高、宽、通道数。W10 指定四侧补边，W15 指定窗口和步长。", "M, N, K give input height, width and channels. W10 sets padding on four sides and W15 sets window size and stride."],
              ["04 · GAP", 1, "沿整幅特征图求平均，每个通道输出一个值。M、N 给出空间范围，K 给出通道数。", "M and N span the spatial plane. Global average pooling writes one mean for each of the K channels."],
              ["05 · ADD", 16, "A、B 指向残差相加的两路输入，C 指向输出。M 是元素数，N、K 置零。", "A and B point to the two residual inputs and C to the output. M counts elements, with N and K set to zero."],
            ] as const).map(([op, count, cn, en]) => <tr key={op}><th scope="row">{op}</th><td>{count}</td><td><ReadingText as="p">{t(cn, en)}</ReadingText></td></tr>)}</tbody>
          </table>
          <details className={styles.details}><summary>{t("展开实测示例：SmallCNN 第一条卷积的 16 个字", "Inspect the 16 words of the first SmallCNN convolution")}</summary>
          <table className={styles.descriptor}>
            <caption>{t("SmallCNN 部署文件 commands.bin 中的第一条卷积任务", "First convolution task in the SmallCNN deployment file commands.bin")}</caption>
            <thead><tr><th scope="col">{t("字序与十六进制值", "Words and hex values")}</th><th scope="col">{t("硬件解码结果", "Hardware interpretation")}</th></tr></thead>
            <tbody>{convDescriptor.map(([word, hex, cn, en]) => <tr key={word}>
              <th scope="row">{word}<code>{hex}</code></th><td><ReadingText as="p">{t(cn, en)}</ReadingText></td>
            </tr>)}</tbody>
          </table>
          </details>
        </div>
      </details>
      <details className={styles.details}>
        <summary>{t("早期版本的验证与调试记录", "Earlier verification and debugging records")}</summary>
        <div className={styles.detailBody}>
          <ReadingText as="h3">{t("串行供数与双缓冲对照", "Serial loading and double buffering")}</ReadingText>
          <ReadingText>{t(
            "这组独立实验使用 ONNX 模型权重和合成 INT8 输入。启用 Burst 后，串行供数、双缓冲和后续 DDR 直读版本分别用了 1,212,904,532、948,269,129 和 489,351,345 个周期。第三版相对串行供数加速 2.48 倍。",
            "This separate experiment used ONNX model weights and synthetic INT8 inputs with Burst enabled. Serial loading, double buffering and a later direct-DDR implementation took 1,212,904,532, 948,269,129 and 489,351,345 cycles respectively. The third version was 2.48× faster than serial loading."
          )}</ReadingText>
          <a className="card-link" href="https://github.com/gaozhouhao/npu/blob/main/docs/resnet50_burst_matrix.md" target="_blank" rel="noreferrer">
            {t("查看早期 Burst 对照实验记录", "Read the earlier Burst benchmark report")} ↗
          </a>
          <ReadingText as="h3">{t("完整网络数值验证", "Full-network numerical validation")}</ReadingText>
          <ul>{[
            ["输入为 224×224×3；72 条硬件命令包括 53 条 Conv、16 条 Add，以及 MaxPool、GAP、FC 各 1 条。", "The input is 224×224×3. The 72 hardware commands comprise 53 Conv, 16 Add, one MaxPool, one GAP and one FC."],
            ["三组全部通过逐层数值核对，29,404,672 字节的完整 DDR 数据镜像均与独立 NumPy 整数参考一致。", "All three runs pass every layer comparison; the complete 29,404,672-byte DDR image matches the independent NumPy integer reference."],
            ["三组均启用 Burst，共用模型、输入、量化参数与 DDR 时序。外部读 64 bit、写 32 bit；读 Burst 首拍等待 20 周期。", "All three runs enable Burst and share the model, input, quantization parameters and DDR timing: 64-bit reads, 32-bit writes and a 20-cycle first-beat read delay."],
            ["串行与双缓冲基线由历史代码重建，并补入对照测试所需的功能。", "The serial and double-buffered baselines were reconstructed from historical code with the functional backports needed for this comparison."],
          ].map(([cn, en]) => <ReadingText as="li" key={en}>{t(cn, en)}</ReadingText>)}</ul>
          <a className="card-link" href="/projects/npu-system-architecture.png" target="_blank" rel="noreferrer">{t("查看早期系统架构图 ↗", "View earlier system diagram ↗")}</a>
          <details className={styles.nested}>
            <summary>{t("旧版计算与存储图", "Earlier compute and memory diagram")}</summary>
            <ReadingText as="p">{t("下图记录精简前的存储结构，其中的 2 KiB 读取缓存早于本次的 64 KiB CBUF 设计。SRAM 深度、位宽与部分和路径按图示旧版记录保留。", "This diagram records the design before cleanup, including the 2 KiB read cache that preceded the 64 KiB CBUF. SRAM depths, widths and partial-sum paths are retained here as an earlier architecture record.")}</ReadingText>
            <figure className={styles.diagram}>
              <a href="/projects/npu-compute-memory.png" target="_blank" rel="noreferrer" aria-label={t("查看旧版计算与存储原图（新窗口）", "Open the earlier compute and memory diagram in a new tab")}><Image src="/projects/npu-compute-memory.png" alt={t("旧版计算与存储图，包含早期的 2 KiB 卷积读取缓存", "Earlier compute and memory diagram including the convolution read cache removed from the current design")} width={1492} height={2030} sizes="(max-width: 800px) 100vw, 720px" /></a>
              <ReadingText as="figcaption">{t("旧版架构记录 · 点击查看原图。", "Earlier architecture record · Select for full detail.")}</ReadingText>
            </figure>
          </details>
          <details className={styles.nested}>
            <summary>{t("历史性能与 DMA 调试记录", "Historical benchmarks and DMA debugging")}</summary>
            <ReadingText as="h3">MNIST CNN</ReadingText>
            <ReadingText as="p">{t("历史版本通过输入分块复用、AXI Burst 与数据拼装，将整网周期由 531,563 降至 74,527，减少 85.98%。四张测试图片的五层输出全部与软件参考一致。", "An earlier design reduced cycles from 531,563 to 74,527 (85.98%) through input-tile reuse, AXI Burst and word assembly. All five layer outputs matched the software reference for four test images.")}</ReadingText>
            <ReadingText as="h3">CIFAR-10 ResNet-8</ReadingText>
            <ReadingText as="p">{t("历史原生 64 位通路与卷积缓存优化将周期由 1,486,468 降至 1,255,817，减少 15.52%。另一版固定配置完成十张图片、140 组层输出核对。", "Earlier native 64-bit and convolution-cache optimizations reduced cycles from 1,486,468 to 1,255,817 (15.52%). A separate fixed configuration passed 140 layer checks across ten images.")}</ReadingText>
            <ReadingText as="h3">{t("DMA 完成信号漏接", "Missed DMA completion pulse")}</ReadingText>
            <ReadingText as="p">{t("增加输入复用后，DMA 可能提前完成，导致全连接层漏接单周期完成脉冲而超时。改为从发出请求时开始锁存完成状态，直到两路输入都就绪；修复后通过输出比对和整网回归。", "After input reuse was added, an early DMA completion could leave the fully connected layer waiting for a one-cycle completion pulse it had already missed. Latching completion from the request phase until both inputs were ready resolved the timeout; output checks and full-network regression passed.")}</ReadingText>
          </details>
        </div>
      </details>
      <details className={styles.details}>
        <summary>{t("DFT 实验 · 旧版综合网表", "DFT experiments · Earlier synthesized netlist")}</summary>
        <div className={styles.detailBody}>
          <ReadingText as="p">{t("完成 16 条扫描链插入，覆盖 75,137 个触发器；开展 stuck-at ATPG，故障覆盖率（Fault coverage）为 78.58%。另完成单个 SRAM 宏的 MBIST 正常运行与故障注入验证。", "Inserted 16 scan chains covering 75,137 flip-flops and ran stuck-at ATPG, achieving 78.58% fault coverage. A separate single-SRAM MBIST experiment passed normal-operation and fault-injection checks.")}</ReadingText>
          <ReadingText as="p">{t("共保存 16,502 条图样，Test coverage 为 92.19%。覆盖率采用未折叠故障统计，部分检测按 50% 计分：Fault coverage 以全部 2,747,638 个故障为分母，Test coverage 扣除 405,530 个不可检测故障。", "The run produced 16,502 patterns with 92.19% test coverage. Uncollapsed fault statistics give 50% credit to possibly detected faults: fault coverage uses all 2,747,638 faults, while test coverage excludes 405,530 undetectable faults.")}</ReadingText>
          <ReadingText as="p">{t("MBIST 使用 DW_mbist_ctrl 与 DW_mbist_apg，连接一块 32×64 单端口 SRAM。无故障存储器通过测试；将读数据 bit0 固定为 0 后，MBIST 检出故障；全部 32 个地址均有读写访问。", "MBIST connects DW_mbist_ctrl and DW_mbist_apg to a 32×64 single-port SRAM. The fault-free memory passes; forcing read-data bit 0 to zero produces a detected fault, with reads and writes to all 32 addresses.")}</ReadingText>
        </div>
      </details>
    </div>
    <div className={styles.source}><a className="button" href="https://github.com/gaozhouhao/npu" target="_blank" rel="noreferrer">{t("GitHub 源码 ↗", "Source on GitHub ↗")}</a></div>
    <ProjectNavigation />
  </main>;
}
