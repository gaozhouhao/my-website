import ReadingText from "../../../components/ReadingText";
import Image from "next/image";
import Architecture from "./Architecture";
import Optimizations from "./Optimizations";
import Performance, { OtherModels } from "./Performance";
import Evolution from "./Evolution";
import Earlier from "./Earlier";
import { baseline, last, percent, reduction, speedup } from "./measurements";
import ProjectNavigation from "../../../components/ProjectNavigation";
import type { Locale } from "../../../lib/i18n";
import styles from "./page.module.css";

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
    <ReadingText className={styles.kicker}>{t("数字集成电路 · 微架构与 RTL", "Digital IC · Microarchitecture and RTL")}</ReadingText>
    <header className={styles.heading}>
      <ReadingText as="h1" className="page-title">INT8 NPU</ReadingText>
      <ReadingText className={styles.subtitle}>{t("从 4×4 脉动阵列到整网 CNN 推理", "From a 4×4 systolic array to full CNN inference")}</ReadingText>
      <ReadingText className={styles.intro}>{t(
        "项目从单个 INT8 乘加单元起步，将 16 个 PE 组成输出驻留阵列。接入 SRAM、AXI DMA 和描述符调度器后，阵列可以分块执行矩阵乘法、卷积与全连接层。后续优化保持阵列规模不变，逐层分析供数等待、残差读写和分块开销。",
        "The design grew from one INT8 multiply–accumulate unit into an output-stationary array of 16 PEs. SRAM, AXI DMA and a descriptor scheduler enabled tiled matrix multiplication, convolutions and fully connected layers. With the array size fixed, layer counters guided work on data stalls, residual transfers and tiling overhead."
      )}</ReadingText>
    </header>
    <dl className={styles.metrics}>
      {[
        [reduction(baseline.cycles, last.cycles), t("整网周期降幅", "Fewer network cycles")],
        [speedup(baseline.cycles, last.cycles), t("整网同频加速比", "Speedup at the same clock")],
        [percent(last.utilization), t("最终有效 PE 利用率", "Final effective PE utilization")],
        [reduction(baseline.reads, last.reads), t("AXI 读拍降幅", "Fewer AXI read beats")],
      ].map(([value, label]) => <div key={label}><dt>{value}</dt><ReadingText as="dd">{label}</ReadingText></div>)}
    </dl>
    <ReadingText className={styles.note}>{t(
      "ResNet-50 · 72 条硬件命令，固定合成 INT8 权重。RTL 仿真对比 DDR 直读基线与并行补零版。",
      "ResNet-50 · 72 hardware commands with fixed synthetic INT8 weights. RTL simulation compares direct DDR reads with the final parallel-padding design."
    )}</ReadingText>
    <nav className={styles.index} aria-label={t("项目章节", "Project sections")}>
      {[
        ["resnet50", "性能对照", "Performance"], ["npu-optimizations", "四轮优化", "Four optimizations"],
        ["npu-system", "系统架构", "Architecture"], ["evolution", "版本演进", "Evolution"],
        ["history", "双缓冲对照", "Double buffering"], ["ablation", "消融实验", "Ablation"],
        ["other-models", "其他模型", "Other models"], ["npu-validation", "验证方法", "Verification"],
      ].map(([id, cn, en]) => <a key={id} href={"#" + id}>{t(cn, en)}</a>)}
    </nav>

    <section className={styles.section} id="resnet50" aria-labelledby="npu-performance">
      <ReadingText as="h2" id="npu-performance">{t("ResNet-50 的周期节省来自哪里？", "Where did ResNet-50 save cycles?")}</ReadingText>
      <Performance locale={locale} />
    </section>

    <section className={styles.section} aria-labelledby="npu-optimizations">
      <ReadingText as="h2" id="npu-optimizations">{t("四轮优化中的瓶颈与取舍", "Bottlenecks and trade-offs across four iterations")}</ReadingText>
      <Optimizations locale={locale} />
    </section>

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

    <Evolution locale={locale} />
    <Earlier locale={locale} />
    <section className={styles.section} id="other-models" aria-labelledby="other-results">
      <ReadingText as="h2" id="other-results">{t("ResNet-8 与 MNIST 的整网结果", "End-to-end results for ResNet-8 and MNIST")}</ReadingText>
      <OtherModels locale={locale} />
    </section>

    <section className={styles.section} aria-labelledby="npu-validation">
      <ReadingText as="h2" id="npu-validation">{t("验证方法与测试条件", "Verification and test conditions")}</ReadingText>
      <ReadingText>{t(
        "TFLite/ONNX 工具链生成硬件命令和 DDR 镜像。Verilator 运行 SystemVerilog RTL，每条命令完成时立即与独立的 Python 整数参考逐字节比对，避免后续写回复用地址后覆盖结果。整网结束后再校验完整 DDR 快照。",
        "The TFLite/ONNX tools emit hardware commands and a DDR image. In Verilator, each RTL result is checked byte for byte against an independent Python integer reference before a later command can reuse the address. A final check covers the full DDR snapshot."
      )}</ReadingText>
      <ReadingText>{t(
        "ResNet-50 回放采用 64 位 AXI 读口、32 位写口。读首拍等待 20 周期，写响应无额外等待。调度方案会改变描述符控制字，跨方案比对时单独核对描述符区和数据区。有效 PE 利用率按 3,948,253,952 次有效乘加除以 16 个 PE 的总可用周期计算。",
        "ResNet-50 replays use 64-bit AXI reads and 32-bit writes. The first read beat incurs 20 cycles of latency, with no added write-response delay. Schedules change descriptor control words, so the comparison distinguishes descriptors from data. Effective PE utilization divides 3,948,253,952 useful MACs by the total cycle slots across 16 PEs."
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
          <ReadingText as="p">{t("ResNet-50 编译后共 72 条硬件命令。下表按硬件操作码列出这次运行的任务数，以及各引擎如何解释同一组字段。", "ResNet-50 compiles to 72 commands. The counts below are from that workload and show how each engine interprets the same descriptor words.")}</ReadingText>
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
          <details className={styles.details}><summary>{t("SmallCNN 首条卷积命令的 16 个字", "Inspect the 16 words of the first SmallCNN convolution")}</summary>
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
          <ReadingText as="h3">{t("历史 Burst 回构实验的数值验证", "Correctness checks for the historical burst comparison")}</ReadingText>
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
    <ReadingText className={styles.note}>{t(
      "项目在部分代码编写和编译器实现中使用了 AI 辅助。性能数据来自项目留存的 RTL 仿真记录。",
      "AI tools assisted with parts of the codebase and compiler implementation. Performance figures come from recorded RTL simulations."
    )}</ReadingText>
    <div className={styles.source}><a className="button" href="https://github.com/gaozhouhao/npu" target="_blank" rel="noreferrer">{t("GitHub 源码 ↗", "Source on GitHub ↗")}</a>
      <a className="card-link" href="https://github.com/gaozhouhao/npu/tree/exp/conv-buffer" target="_blank" rel="noreferrer">{t("实验分支", "Experimental branch")} ↗</a>
    </div>
    <ProjectNavigation />
  </main>;
}
