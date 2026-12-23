import ReadingText from "../../../components/ReadingText";
import type { Locale } from "../../../lib/i18n";
import styles from "./Evolution.module.css";

const repo = "https://github.com/gaozhouhao/npu";
const wideRead = { date: "2026-10-11", sha: "e6293a5c783ba9f6104b91dc592bceb171e72c28" };
const bufferExperiment = { date: "2026-12-18", sha: "0c144b494cfe6fceb7015ad48aa8b3786e035123" };

type Stage = {
  zh: [title: string, design: string];
  en: [title: string, design: string];
  commits: { date: string; sha: string }[];
  report?: { href: string; zh: string; en: string };
};

const overlap = { href: "#history", zh: "同等 Burst 条件下的对照", en: "Matched Burst comparison" };
const ablation = { href: "#ablation", zh: "读取路径消融实验", en: "Read-path ablation" };

const stages: Stage[] = [
  {
    zh: [
      "从单个 INT8 PE 到 4×4 输出驻留阵列",
      "每个 PE 负责一个输出元素，用 32 位寄存器累加有符号 INT8 乘积。input_skew 按行、列延迟两路操作数，让同一 K 位置的数据在对应 PE 相遇。部分和留在阵列中，下一对操作数沿行列传递。",
    ],
    en: [
      "From one INT8 PE to a 4×4 output-stationary array",
      "Each PE accumulates signed INT8 products for one output in a 32-bit register. The input_skew module delays rows and columns so operands with the same K index meet at the right PE. Partial sums stay local while operands travel through the array.",
    ],
    commits: [
      { date: "2026-10-03", sha: "04e62cee6d986820477bced92c425b8ccf6e3013" },
      { date: "2026-10-03", sha: "5d053cc8a36829aba83d3a5f223d96cdfd6cc2be" },
    ],
  },
  {
    zh: [
      "用 SRAM 和 AXI DMA 执行分块矩阵乘法",
      "矩阵超过阵列尺寸后，gemm_address_generator 按 M、N、K 分块坐标和行跨度计算外存地址。读 DMA 分别装载 A、B 到片上 SRAM，执行器保留跨 K 块的累加结果，完成最后一个 K 块后再写回 C。",
    ],
    en: [
      "Tiled matrix multiplication with SRAM and AXI DMA",
      "To handle matrices larger than the array, gemm_address_generator converts M, N and K tile coordinates and row strides into memory addresses. Read DMA stages A and B in SRAM. The executor preserves partial sums across K tiles and writes C after the last tile.",
    ],
    commits: [
      { date: "2026-10-05", sha: "9ab091674b057d4923435e7eeaf711174df46c27" },
      { date: "2026-10-07", sha: "0a9daf8676f405a0f85361b9933c4b1ff8a373fe" },
      { date: "2026-10-07", sha: "785d353615fc952191320c4d69e69672be2284ec" },
      { date: "2026-10-07", sha: "1dc5b2d5d1981f08a8c2cb6efeee73327d2846f4" },
    ],
  },
  {
    zh: [
      "A/B 双缓冲让搬运与计算重叠",
      "单缓冲要求装载和计算交替进行。tile_scheduler 为 A、B 各管理两组存储，阵列使用当前块时，DMA 向另一组预取下一块。切换前要确认数据已就绪，并等待当前使用方释放存储。",
    ],
    en: [
      "Overlapping DMA and compute with A/B ping-pong buffers",
      "One buffer per operand forced loads and compute to alternate. The tile_scheduler module manages two banks each for A and B. DMA can fill one bank while the array consumes the other. A handoff requires valid data and a release from the previous owner.",
    ],
    commits: [
      { date: "2026-10-07", sha: "c2a81f224283bcb3d627fd86de6b8a6b96421f1c" },
      { date: "2026-10-08", sha: "7d1c16152113eeadccaf49e90d59287c7ded45be" },
    ],
    report: overlap,
  },
  {
    zh: [
      "用描述符串联卷积、量化与池化",
      "npu_top 通过命令前端从 DDR 读取每层的地址、形状和算子配置。卷积窗口加载器把特征图映射成矩阵输入，后处理单元完成重定量，池化引擎处理空间降采样。先用 MNIST 验证整网，再接入残差加法，支持 ResNet-8 推理。",
    ],
    en: [
      "Descriptor-driven convolution, requantization and pooling",
      "In npu_top, the command frontend reads layer addresses, shapes and operations from DDR. A patch loader maps convolution windows to matrix operands. Postprocessing requantizes the result, and a pooling engine downsamples it. End-to-end MNIST verification preceded support for residual addition and ResNet-8.",
    ],
    commits: [
      { date: "2026-10-08", sha: "2af3b2ce2391e3b6c6de0d773f95c100f7725e28" },
      { date: "2026-10-08", sha: "b0c84977a3d12adf2b8afda7f8f4a85ed776cdaf" },
      { date: "2026-10-08", sha: "87cc23c73760820701ebd697d2c04df04fcea050" },
      { date: "2026-10-08", sha: "58fc92fdd892a61541e5dab0830538b6f33319f8" },
      { date: "2026-10-10", sha: "a41c2339cfcd8ec40181b069b3aeacb39e6c64b5" },
    ],
    report: { href: "#other-models", zh: "MNIST 和 ResNet-8 结果", en: "MNIST and ResNet-8 results" },
  },
  {
    zh: [
      "按层选择 A/B 驻留，跨 K 分块复用输入",
      "只有一个 K 块时，tile_policy 可以让 A 驻留以复用输入，也可以让 B 驻留以复用权重。多个 K 块时，Multi-K A Reuse 让同一输入块服务多个 N 块。每个 N 块的部分和写入独立的 SRAM 槽，下一轮再读回累加。",
    ],
    en: [
      "A/B residency and multi-K reuse of input tiles",
      "With a single K tile, tile_policy can hold A across output-channel groups or B across spatial tiles. With multiple K tiles, Multi-K A Reuse lets one input tile serve several N tiles. Each N tile needs its own partial-sum slot in SRAM so accumulation can resume on the next K tile.",
    ],
    commits: [
      { date: "2026-10-09", sha: "fb4545a2b15209ef1da50f4afd0ed967f22c87d6" },
      { date: "2026-10-09", sha: "5ab663ad082f58825e26b823543a8eb6f680a4a0" },
      { date: "2026-10-11", sha: "0c4fc4d50f00bebc5ce41205f97e23a8ee21a72f" },
    ],
  },
  {
    zh: [
      "卷积突发读取、原生 64 位供数与写回解耦",
      "卷积读取器把连续地址合成 Burst。外部 AXI 读口先扩至 64 位，当时内部仍按 32 位取数，随后操作数通路也扩至 64 位。c_result_buffer 交替保存和发送输出块，让写回 DMA 与下一块计算并行。",
    ],
    en: [
      "Burst reads, native 64-bit operands and independent writeback",
      "The convolution reader combines contiguous addresses into bursts. The first AXI64 adapter still fed a 32-bit internal path. Native 64-bit operand reads followed. The two banks in c_result_buffer let write DMA drain one output tile while the array computes the next.",
    ],
    commits: [
      { date: "2026-10-09", sha: "fd4a041265034c466b9aa3056786dbe863684f4e" },
      { date: "2026-10-11", sha: "22c5e761689b4f7976258f653b033646869ad66d" },
      { date: "2026-10-11", sha: "46f756efffccfb9da44fd255661507afca353c05" },
      wideRead,
    ],
    report: overlap,
  },
  {
    zh: [
      "试用 2 KiB 卷积读缓存与提前调度",
      "相邻卷积窗口会重复请求同一数据字。conv_read_cache 用标签判断能否就地复用，加载器在当前片段结束时准备下一段。调度器还尝试在 B 驻留时提前预取下一组权重，并在数据就绪时提前申请计算 Bank。",
    ],
    en: [
      "Testing a 2 KiB convolution read cache and early scheduling",
      "Adjacent windows can request the same word. The tagged conv_read_cache served repeated requests, and the loader prepared the next segment as the current one finished. The scheduler also tried prefetching the next B group during B residency and requesting compute banks early.",
    ],
    commits: [wideRead, { date: "2026-10-11", sha: "984c253c7adbd1daec1f6f6d80b2688d62e82ebd" }],
    report: ablation,
  },
  {
    zh: [
      "用 ResNet-50 逐层消融结果精简控制逻辑",
      "整网整数输出比对通过后，实验将四项读取和调度功能一起开启或关闭。逐层计数显示，1×1 卷积增加的周期超过其他卷积节省的周期。精简版移除读缓存与提前调度路径，保留双缓冲、宽读口和部分和复用。",
    ],
    en: [
      "Using layer-level ResNet-50 results to simplify control",
      "After integer outputs matched across ResNet-50, an ablation toggled all four read and scheduling features together. Extra cycles in 1×1 convolutions outweighed savings elsewhere. The revised design removed the cache and early scheduling paths while retaining double buffering, wide reads and partial-sum reuse.",
    ],
    commits: [
      { date: "2026-10-25", sha: "3c892c9eb0cf734fd0c8f8c31b6f0a4e38e2cb5a" },
      { date: "2026-10-26", sha: "b94ff1153a9fcf806a7947406112ea3b152ff40e" },
      { date: "2026-10-26", sha: "34358ce46fb3df5d925a9e95910f0c7b179b7679" },
    ],
    report: ablation,
  },
  {
    zh: [
      "C 与 PSUM 共用一块结果 SRAM",
      "gemm_tile_compute 用同一块 SRAM 存储普通输出 C 和跨块累加的部分和 PSUM。普通输出占用槽 0，跨 K 累加按输出块选槽，并在写回完成前保留槽位。默认配置的存储定义从 4,352 B 降到 256 B，节省 4 KiB。",
    ],
    en: [
      "Sharing result SRAM between C and partial sums",
      "In gemm_tile_compute, ordinary C outputs use slot zero. Multi-K accumulation selects a slot per output tile and holds it until writeback completes. Sharing this storage reduces the declared capacity in the default RTL configuration from 4,352 B to 256 B, saving 4 KiB.",
    ],
    commits: [{ date: "2026-12-17", sha: "5eee25d68c3a30d28d3918c58cd5aabac1213a84" }],
  },
  {
    zh: [
      "64 KiB CBUF 按层分配输入和权重空间",
      "conv_buf 控制器按输出行和通道组拆分子命令。16 个 Bank 在输入与权重之间动态划分，循环行缓冲保留相邻窗口重叠的输入行，空闲空间可用于预取权重。分块变小时要权衡重复启动引擎的成本。",
    ],
    en: [
      "Partitioning a 64 KiB CBUF between inputs and weights",
      "The conv_buf controller issues subcommands by output row and channel group. It partitions 16 banks per layer, retains overlapping input rows in a circular buffer and can prefetch weights. Smaller tiles increase the number of engine launches.",
    ],
    commits: [bufferExperiment],
    report: { href: "#optimization-cbuf", zh: "CBUF 分层结果", en: "CBUF by layer" },
  },
  {
    zh: [
      "残差 ADD 改用 AXI 突发读写",
      "原先每处理四个元素都要单独读两路输入并等待写响应。npu_add_engine 改为按块暂存 A，在 B 到达时执行四路加法，攒齐输出后突发写回。同时可以预读下一块 A。",
    ],
    en: [
      "Burst transfers for residual ADD",
      "The npu_add_engine module used to issue two reads and wait for a write response for every four elements. It now buffers A, adds four lanes as B arrives and collects outputs for a burst write. It can prefetch the next A block during writeback.",
    ],
    commits: [bufferExperiment],
    report: { href: "#optimization-add", zh: "残差读写对照", en: "Residual transfer comparison" },
  },
  {
    zh: [
      "编译器根据预估周期选择每层数据路径",
      "编译器在 conv_buf.py 中联合评估 Bank 分配、分块大小、驻留方式与循环顺序，并把 DDR 直读纳入候选。小尺寸输出层绕过 CBUF 后，减少了尾块浪费和引擎重启开销。ResNet-50 的 53 个卷积层中，21 个加速，32 个持平。",
    ],
    en: [
      "Selecting a per-layer data path by estimated cycles",
      "In conv_buf.py, the compiler evaluates bank allocation, tile size, residency and loop order alongside direct DDR access. Bypassing CBUF for small outputs cut work on partial tiles and repeated launches. Of 53 ResNet-50 convolutions, 21 sped up and 32 were unchanged.",
    ],
    commits: [bufferExperiment],
    report: { href: "#optimization-schedule", zh: "7×7 输出层调度", en: "Scheduling a 7×7 output map" },
  },
  {
    zh: [
      "复用 64 位拼接通路并行补零",
      "卷积窗口越过图像边界时，逐字节填零会阻塞后续数据拼接。窗口读取器根据连续越界长度，一次最多填入 8 个零字节。外存读写拍数保持不变，节省的周期来自片上窗口构造。",
    ],
    en: [
      "Reusing the 64-bit assembly path for parallel padding",
      "Padding one byte at a time delayed window assembly at image edges. The patch reader now determines the length of the out-of-bounds span and inserts up to eight zero bytes at once. Window assembly takes fewer cycles with unchanged AXI read and write beat counts.",
    ],
    commits: [],
    report: { href: "#optimization-padding", zh: "本站 RTL 仿真记录", en: "RTL simulation record on this site" },
  },
];

export default function Evolution({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  return (
    <section className={styles.evolution} id="evolution" aria-labelledby="evolution-title">
      <ReadingText as="h2" id="evolution-title">{zh ? "架构演进" : "Architecture evolution"}</ReadingText>
      <ReadingText className={styles.intro}>
        {zh
          ? "V1–V13 按设计改动分组，日期取自 Git 提交记录（UTC）。V10–V12 在实验分支中一并提交，性能按三轮实验分别测量。V13 的数据来自本站保存的 RTL 仿真记录。"
          : "V1–V13 group related design changes. Dates refer to Git commits in UTC. V10–V12 share one experimental commit with three separate measurements. V13 uses the RTL simulation record kept on this site."}
      </ReadingText>
      <ol className={styles.timeline}>
        {stages.map((stage, index) => {
          const [title, description] = stage[locale];
          return (
            <li key={title}>
              <details>
                <summary>
                  <ReadingText as="h3">
                    <span className={styles.version}>V{index + 1}</span>
                    {title}
                  </ReadingText>
                </summary>
                <div className={styles.body}>
                  <ReadingText>{description}</ReadingText>
                  <div className={styles.links}>
                    {stage.commits.map(({ date, sha }) => (
                      <a key={sha} href={repo + "/commit/" + sha} target="_blank" rel="noreferrer">
                        <time dateTime={date}>{date}</time>
                        <code>{sha.slice(0, 7)}</code> ↗
                      </a>
                    ))}
                    {stage.report && <a href={stage.report.href}>{stage.report[locale]} →</a>}
                  </div>
                </div>
              </details>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
