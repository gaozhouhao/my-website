export type EvidenceState = "verified" | "documented" | "ongoing" | "boundary";

export type ProjectSummary = {
  slug: string;
  title: string;
  direction: string;
  summary: string;
  titleZh: string;
  directionZh: string;
  summaryZh: string;
  image?: string;
  imageAlt?: string;
  imageAltZh?: string;
  imageCaption?: { zh: string; en: string };
  imageFit?: "cover" | "contain";
  width?: number;
  height?: number;
  featured: boolean;
};

export const profileBoundary = {
  authority: "job-hunting/profile",
  publicInternshipScope:
    "Contributed to specifications and system architecture for a TSMC 22 nm energy-harvesting chip. Designed the startup circuit and ran PVT simulations. Schematic simulations showed startup at 0.1 V. Boost-converter design is planned next.",
  privateInternshipScope:
    "Internal architecture, circuit implementation, and detailed simulation or measurement data.",
  resumeStatus: "under-review",
} as const;

export const paperSources = {
  sspp: {
    doi: "https://doi.org/10.3390/mi14091687",
    pmc: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10537764/",
    alt: { zh: "交指结构 SSPP 低通滤波器示意图和 PCB 样机正反面", en: "Interdigital SSPP filter design and both sides of the PCB prototype" },
    caption: { zh: "SSPP 低通滤波器的交指结构与 PCB 样机正反面。", en: "The filter geometry (top) and both sides of the PCB prototype (bottom)." },
  },
  hmsic: {
    doi: "https://doi.org/10.3390/mi15091081",
    pmc: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11433962/",
    alt: { zh: "纺织 HMSIC 天线平放和沿两个方向弯曲时的反射系数曲线", en: "Reflection coefficient of the textile HMSIC antenna when flat and bent around each axis" },
    caption: { zh: "天线平放、绕 x 轴和绕 y 轴弯曲时的反射系数曲线，插图为两种弯曲状态下的样机。", en: "Measured reflection coefficients with the antenna flat and bent around the x- or y-axis. The photos show both bending tests." },
  },
} as const;

export const cpuLayoutCaption = {
  zh: "早期 RV32E 处理器版图",
  en: "Layout of an early RV32E core",
};

export const projectSummaries: readonly ProjectSummary[] = [
  {
    slug: "riscv-cpu",
    title: "Five-Stage RISC-V CPU / SoC",
    titleZh: "五级流水线 RISC-V 处理器与 SoC",
    direction: "Digital IC · RTL · SoC · Verification",
    directionZh: "数字 IC · RTL 设计 · SoC 集成",
    summary:
      "I developed single-cycle and multicycle versions before building a five-stage pipeline with forwarding and Gselect branch prediction. I used trace-driven models to tune the instruction cache and verified the RTL against NEMU.",
    summaryZh: "我从单周期 RTL 起步，依次实现三周期、五周期版本，再改为五级流水线，加入数据前递和 Gselect 分支预测。通过执行轨迹优化指令缓存，并对照 NEMU 做差分验证。",
    image: "/projects/riscv32-layout.png",
    imageCaption: cpuLayoutCaption,
    width: 765,
    height: 762,
    featured: true,
  },
  {
    slug: "int8-systolic-npu",
    title: "4×4 INT8 Systolic NPU",
    titleZh: "INT8 NPU · 4×4 脉动阵列",
    direction: "Digital IC · RTL · CNN Inference",
    directionZh: "数字集成电路 · RTL · CNN 推理",
    image: "/projects/npu-systolic-flow.svg",
    imageAlt: "INT8 data flow through a 4×4 systolic array",
    imageAltZh: "4×4 脉动阵列中的 INT8 数据流",
    imageFit: "contain",
    width: 1000,
    height: 800,
    summary: "I designed a 4×4 INT8 systolic array and verified the RTL in Verilator. On-chip buffering, burst transfers and per-layer scheduling cut ResNet-50 RTL replay cycles by 30.12% versus direct DDR reads.",
    summaryZh: "设计 4×4 INT8 脉动阵列，并用 Verilator 验证 RTL。通过片上缓存、突发读写和逐层调度，ResNet-50 的 RTL 回放周期相比 DDR 直读减少 30.12%。",
    featured: true,
  },
  {
    slug: "class-ab-amplifier",
    title: "Class-AB Audio Amplifier",
    titleZh: "Class AB 音频放大器",
    direction: "Analog IC · Full-Custom Layout",
    directionZh: "模拟集成电路 · 全定制版图",
    summary:
      "Designed a Class-AB audio amplifier in GF 0.18 µm, from schematic to full-custom layout. Completed DRC, LVS and parasitic extraction, with pre- and post-layout simulations.",
    summaryZh: "基于 GF 0.18 µm 工艺，独立完成 Class AB 音频放大器的电路与版图设计，通过 DRC、LVS 检查，并完成寄生参数提取及前后仿真。",
    image: "/projects/opamp-layout.webp",
    imageAlt: "Full-custom layout of the Class-AB amplifier",
    imageAltZh: "Class AB 音频放大器全定制版图",
    width: 937,
    height: 759,
    featured: true,
  },
  {
    slug: "digital-ic-flow",
    title: "Digital IC Design Lab",
    titleZh: "数字集成电路设计实验",
    direction: "ASIC Flow · RTL · Synthesis · Physical Design",
    directionZh: "ASIC 设计流程 · RTL · 综合 · 物理实现",
    image: "/projects/digital-ic-flow.svg",
    imageAlt: "Logic diagram of a one-bit full adder",
    imageAltZh: "一位全加器的门级逻辑图",
    width: 960,
    height: 600,
    summary:
      "Completed GF 22 nm coursework covering logic-cell design, Verilog, synthesis, timing analysis, and place and route.",
    summaryZh: "基于 GF 22 nm 工艺库完成课程实验，包括基础单元设计、Verilog 编写、逻辑综合、时序分析与布局布线。",
    featured: false,
  },
  {
    slug: "sspp-filter",
    title: "Interdigital SSPP Low-Pass Filter",
    titleZh: "交指结构 SSPP 低通滤波器",
    direction: "RF Hardware · Simulation · Measurement",
    directionZh: "射频硬件 · 仿真 · 测量",
    summary:
      "Designed and simulated an SSPP low-pass filter in CST, then fabricated a PCB prototype and measured its response with a VNA. Published the results as first author in Micromachines.",
    summaryZh: "使用 CST 完成结构设计与仿真，制作 PCB 样机并用矢量网络分析仪测试，以第一作者在 Micromachines 发表论文。",
    image: "/papers/SSPP.webp",
    imageAlt: paperSources.sspp.alt.en,
    imageAltZh: paperSources.sspp.alt.zh,
    width: 1105,
    height: 859,
    featured: false,
  },
  {
    slug: "textile-hmsic-antenna",
    title: "Textile HMSIC Antenna with Embroidered Vias",
    titleZh: "基于刺绣短路过孔的纺织 HMSIC 天线",
    direction: "Wearable Antenna · EM Simulation · Paper",
    directionZh: "可穿戴天线 · 电磁仿真 · 论文",
    summary: "Contributed to validation as fourth author of a 2024 Micromachines paper on embroidered shorting vias for a wider-bandwidth textile HMSIC antenna.",
    summaryZh: "作为第四作者参与纺织 HMSIC 天线的验证工作。论文通过刺绣短路过孔调节谐振模式、拓宽阻抗带宽，于 2024 年发表于 Micromachines。",
    image: "/papers/HMSIC.webp",
    imageAlt: paperSources.hmsic.alt.en,
    imageAltZh: paperSources.hmsic.alt.zh,
    width: 1071,
    height: 681,
    featured: false,
  },
  {
    slug: "dual-vehicle-following",
    title: "Dual-Vehicle Following System",
    titleZh: "双车跟随系统",
    direction: "2022 TI Cup · Embedded Control",
    directionZh: "2022 TI 杯 · 嵌入式控制",
    image: "/projects/dual-vehicle-following/overview.svg",
    imageAlt: "Two vehicles on a track with a target gap of 20 cm",
    imageAltZh: "两车沿赛道行驶，目标跟车距离为 20 cm",
    width: 960,
    height: 600,
    summary: "I led a three-person team and designed the MCU interface, power supply and motor driver circuits. I wrote and tuned the PID controller and integrated the system. We won First Prize in Jiangsu.",
    summaryZh: "担任三人团队队长，设计 MCU 接口、电源与电机驱动电路，编写 PID 控制框架，负责实车调参与系统集成。团队获江苏省一等奖。",
    featured: false,
  },
  {
    slug: "smart-car",
    title: "Multi-Car Formation: Hardware and Integration",
    titleZh: "多车编队智能车硬件系统",
    direction: "Embedded · PCB · Hardware Bring-Up",
    directionZh: "嵌入式 · PCB · 硬件调试",
    summary:
      "Handled PCB design, assembly, and hardware debugging, and contributed to Bluetooth-UART communication, PID tuning, and vehicle integration. The team won Second Prize at the national finals.",
      summaryZh: "主要负责 PCB 设计、焊接装配与硬件调试，参与车辆间蓝牙串口通信、PID 参数整定和整车联调。团队获全国总决赛二等奖。",
      image: "/projects/smart-car-team.jpeg",
      imageAlt: "Three smart cars beside the test track",
      imageAltZh: "测试赛道旁的三辆智能车",
      imageFit: "contain",
      width: 1440,
      height: 1080,
      featured: false,
  },
  {
    slug: "bandgap-reference",
    title: "Bandgap-Based Reference Circuit",
    titleZh: "带隙基准电压电路",
    direction: "Analog IC · Circuit Simulation",
    directionZh: "模拟 IC · 电路仿真",
    summary:
      "A TSMC 0.18 µm course project covering bandgap-reference schematic design, pre-layout simulation, and temperature sweeps.",
    summaryZh: "基于 TSMC 0.18 µm 工艺的课程项目，完成带隙基准电路原理图设计、前仿真与温度扫描。",
    image: "/projects/bandgap-schematic.webp",
    imageAlt: "Bandgap-based reference circuit schematic",
    imageAltZh: "带隙基准电压电路原理图",
    width: 1920,
    height: 1080,
    featured: false,
  },
];

export const publicRoutes = [
  "/",
  "/experience",
  "/projects",
  ...projectSummaries.map((project) => `/projects/${project.slug}`),
  "/publications",
  "/awards",
  "/about",
  "/contact",
  "/beyond",
] as const;
