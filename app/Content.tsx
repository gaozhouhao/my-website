import ReadingText from "../components/ReadingText";
import CompetitionVideo from "../components/CompetitionVideo";
import Image from "next/image";
import Link from "next/link";
import { cpuLayoutCaption, paperSources } from "../lib/content";
import type { Locale } from "../lib/i18n";
import { localizedPath } from "../lib/i18n";
import { pageMetadata, site } from "../lib/site";

const copy = {
  zh: {
    meta: "郜周豪的集成电路设计作品集，重点展示数字集成电路、寄存器传输级设计、片上系统与硬件项目。",
    degree: "慕尼黑工业大学 / 南洋理工大学 · 集成电路设计硕士在读",
    internship: "英飞凌科技 · 新加坡亚太总部 · 混合信号设计工程师 · 实习",
    direction: "数字 IC · RTL 与 SoC 设计 · 混合信号设计",
    projects: "项目经历",
    email: "邮箱",
    selected: "代表项目",
    selectedIntro: "处理器、NPU、模拟电路、射频与嵌入式硬件。",
    view: "项目详情",
    experience: "实习经历",
    ongoing: "进行中",
    experienceText: "参与 TSMC 22 nm 能量收集芯片的规格制定与系统架构规划。我完成了启动电路设计与 PVT 仿真，并在原理图仿真中验证了 0.1 V 供电启动。",
    more: "更多项目",
    publications: "论文与专利",
    awards: "奖项荣誉",
    education: "教育背景",
    allProjects: "查看全部项目",
  },
  en: {
    meta: "Gao Zhouhao's IC design portfolio with projects across analog IC, RTL, SoC, ASIC flow, and hardware.",
    degree: "TUM / NTU · M.Sc. Integrated Circuit Design · Expected graduation: 2027",
    internship: "Infineon Technologies Singapore · Mixed-Signal Design Engineer · Internship",
    direction: "Digital IC / RTL · SoC Design · Mixed-Signal Design",
    projects: "Projects",
    email: "Email",
    selected: "Selected Projects",
    selectedIntro: "Processors, NPUs, analog circuits, RF, and embedded hardware.",
    view: "Project details",
    experience: "Experience",
    ongoing: "Ongoing",
    experienceText: "Contributing to specifications and system architecture for a TSMC 22 nm energy-harvesting chip. I designed the startup circuit and ran PVT simulations. Schematic simulations showed startup at 0.1 V.",
    more: "More Projects",
    publications: "Publications & Patent",
    awards: "Awards",
    education: "Education",
    allProjects: "View all projects",
  },
} as const;

export const metadata = pageMetadata("集成电路设计作品集", copy.zh.meta, "/", "zh");

export function HomePage({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const zh = locale === "zh";
  const href = (path: string) => localizedPath(path, locale);

  return <main id="main-content" lang={zh ? "zh-CN" : "en"}>
    <section className="page-shell hero-compact">
      <ReadingText as="p" className="eyebrow">{locale === "zh" ? "2027 届 · 集成电路设计" : "2027 · IC Design"}</ReadingText>
      <ReadingText as="h1" className="display-title">{zh ? "郜周豪" : "Gao Zhouhao"}</ReadingText>
      <div className="hero-facts">
        <ReadingText as="p" keepTogether={zh ? ["集成电路设计"] : undefined}>{t.degree}</ReadingText><ReadingText as="p">{t.internship}</ReadingText><ReadingText as="p">{t.direction}</ReadingText>
      </div>
      <div className="button-row compact-buttons">
        <Link className="button button-primary" href={href("/projects")}>{t.projects}</Link>
        <a className="button" href={site.github} target="_blank" rel="noreferrer">GitHub</a>
        <a className="button" href={`mailto:${site.email}`}>{t.email}</a>
      </div>
    </section>

    <section className="page-shell home-section">
      <div className="section-bar"><ReadingText as="h2" className="home-heading">{t.selected}</ReadingText><ReadingText as="p">{t.selectedIntro}</ReadingText></div>
      <div className="showcase-grid">
        <article className="showcase-card showcase-wide">
          <figure className="project-thumbnail">
            <Link href={href("/projects/riscv-cpu")} className="showcase-media">
              <Image src="/projects/riscv32-layout.png" alt={zh ? "五级流水线 RISC-V 处理器与 SoC" : "Five-Stage RISC-V CPU / SoC"} width={765} height={762} sizes="(max-width: 800px) 100vw, 55vw" priority />
            </Link>
            <ReadingText as="figcaption">{cpuLayoutCaption[locale]}</ReadingText>
          </figure>
          <div className="showcase-copy"><ReadingText as="p" className="eyebrow">{locale === "zh" ? "数字 IC · RTL · SoC" : "Digital IC · RTL · SoC"}</ReadingText><ReadingText as="h3">{zh ? "五级流水线 RISC-V 处理器与 SoC" : "Five-Stage RISC-V CPU / SoC"}</ReadingText><ReadingText as="p">{zh ? "我将 RV32E 处理器从单周期 RTL 扩展为五级流水线，加入数据前递、指令缓存和分支预测，并完成 ysyxSoC 集成与差分验证。" : "I took an RV32E core from single-cycle RTL to a five-stage pipeline with forwarding, an instruction cache and branch prediction. I integrated the core into ysyxSoC and verified it against NEMU."}</ReadingText><div className="project-facts"><span>{zh ? "五级流水线" : "Five-stage pipeline"}</span><ReadingText as="span">{zh ? "Gselect 分支预测" : "Gselect branch prediction"}</ReadingText></div><Link className="card-link" href={href("/projects/riscv-cpu")}>{t.view} →</Link></div>
        </article>
        <article className="showcase-card showcase-wide">
          <Link href={href("/projects/int8-systolic-npu")} className="showcase-media">
            <Image src="/projects/npu-systolic-flow.svg" alt={zh ? "4×4 脉动阵列，A 沿行传递，B 沿列传递，各单元累加对应的输出元素" : "A moves along rows and B down columns. Each of the 16 cells accumulates one output."} width={1000} height={800} unoptimized />
          </Link>
          <div className="showcase-copy">
            <ReadingText className="eyebrow">{zh ? "数字 IC · NPU 架构 · RTL" : "Digital IC · NPU Architecture · RTL"}</ReadingText>
            <ReadingText as="h3">{zh ? "INT8 NPU 与软硬件协同优化" : "INT8 NPU Architecture and Optimization"}</ReadingText>
            <ReadingText>{zh
              ? "我设计了 4×4 INT8 脉动阵列，通过片上数据复用和突发读写减少访存开销。在同样的 16 个 PE 上，ResNet-50 的 RTL 回放周期比 DDR 直读减少了 30.12%。"
              : "I designed a 4×4 INT8 systolic array, kept frequently used data on chip and added burst transfers. With the same 16 PEs, ResNet-50 RTL replay took 30.12% fewer cycles than the direct-DDR baseline."}</ReadingText>
            <div className="project-facts">
              <span>{zh ? "相比 DDR 直读加速 1.43×" : "1.43× vs. direct DDR reads"}</span>
              <span>{zh ? "有效 PE 利用率 72.16%" : "72.16% effective PE utilization"}</span>
            </div>
            <Link className="card-link" href={href("/projects/int8-systolic-npu")}>{t.view} →</Link>
          </div>
        </article>
        <article className="showcase-card">
          <Link href={href("/projects/class-ab-amplifier")} className="showcase-media"><Image src="/projects/opamp-layout.webp" alt={locale === "zh" ? "Class AB 音频放大器全定制版图" : "Class-AB amplifier full-custom layout"} width={937} height={759} sizes="(max-width: 800px) 100vw, 45vw" /></Link>
          <div className="showcase-copy"><ReadingText as="p" className="eyebrow">{locale === "zh" ? "模拟集成电路 · 版图 · 寄生参数提取" : "Analog IC · Layout · PEX"}</ReadingText><ReadingText as="h3">{locale === "zh" ? "Class AB 音频放大器" : "Class-AB Audio Amplifier"}</ReadingText><ReadingText as="p">{zh ? "基于 GF 0.18 µm 工艺，完成电路与全定制版图设计，通过 DRC/LVS 检查，并完成寄生参数提取、后仿真与工艺角仿真。" : "Designed a Class-AB amplifier in GF 0.18 µm CMOS, from transistor-level circuits to custom layout. Completed DRC, LVS, parasitic extraction, and post-layout and process-corner simulations."}</ReadingText><Link className="card-link" href={href("/projects/class-ab-amplifier")}>{t.view} →</Link></div>
        </article>
        <article className="showcase-card video-card">
          <div className="video-preview"><CompetitionVideo bvid="BV1hiQXBFEzB" title={locale === "zh" ? "多车编队智能车比赛演示" : "Multi-vehicle smart car competition demo"} /></div>
          <div className="showcase-copy"><ReadingText as="p" className="eyebrow">{locale === "zh" ? "嵌入式 · PCB · 系统联调" : "Embedded · PCB · System Bring-Up"}</ReadingText><ReadingText as="h3">{zh ? "多车编队智能车" : "Multi-Vehicle Smart Car Formation"}</ReadingText><ReadingText as="p">{zh ? "主要负责电路板设计、焊接与硬件调试，参与车辆间蓝牙串口通信、PID 参数整定和整车联调。团队获全国总决赛二等奖。" : "Handled PCB design, assembly, and hardware debugging. Contributed to Bluetooth-UART communication, PID tuning, and vehicle integration. The team won Second Prize at the national finals."}</ReadingText><div className="inline-links"><Link className="card-link" href={href("/projects/smart-car")}>{t.view} →</Link></div></div>
        </article>
        <article className="showcase-card video-card">
          <CompetitionVideo bvid="BV1QXQQBbEMi" title={zh ? "TI 杯双车跟随系统比赛演示" : "TI Cup dual-vehicle following demo"} />
          <div className="showcase-copy">
            <ReadingText as="p" className="eyebrow">{zh ? "2022 TI 杯" : "2022 TI Cup"}</ReadingText>
            <ReadingText as="h3">{zh ? "双车跟随系统" : "Dual-Vehicle Following System"}</ReadingText>
            <ReadingText as="p">{zh ? "担任三人团队队长，设计 MCU 接口、电源与电机驱动电路，编写 PID 控制框架，负责实车调参与系统集成。团队获江苏省一等奖。" : "I led a three-person team and designed the MCU interface, power supply and motor driver circuits. I wrote and tuned the PID controller and integrated the system. We won First Prize in Jiangsu."}</ReadingText>
            <Link className="card-link" href={href("/projects/dual-vehicle-following")}>{t.view} →</Link>{" · "}<a className="card-link" href="/certificates/awards/previews/ti-cup-2022.webp" target="_blank" rel="noreferrer">{zh ? "查看奖状" : "View certificate"} ↗</a>
          </div>
        </article>
        <article className="showcase-card">
          <Link href={href("/projects/sspp-filter")} className="showcase-media"><Image src="/papers/SSPP.webp" alt={paperSources.sspp.alt[locale]} width={1105} height={859} sizes="(max-width: 800px) 100vw, 45vw" /></Link>
          <div className="showcase-copy"><ReadingText as="p" className="eyebrow">{locale === "zh" ? "射频 · 电磁仿真 · 电路板测试" : "RF · CST · PCB Measurement"}</ReadingText><ReadingText as="h3">{zh ? "交指结构 SSPP 低通滤波器" : "Interdigital SSPP Low-Pass Filter"}</ReadingText><ReadingText as="p">{zh ? "完成滤波器结构设计、CST 仿真与 PCB 样机测试，并以第一作者在 Micromachines 发表论文。" : "Designed, simulated, built, and measured the filter, and published the work as first author in Micromachines."}</ReadingText><Link className="card-link" href={href("/projects/sspp-filter")}>{t.view} →</Link></div>
        </article>
      </div>
    </section>

    <section className="page-shell home-section compact-grid">
      <article className="compact-panel experience-panel"><ReadingText as="p" className="eyebrow">{t.experience}</ReadingText><div className="compact-title"><div className="brand-title"><Image src="/brand/infineon.svg" alt="Infineon" width={120} height={53} className="brand-logo brand-logo-infineon" /><ReadingText as="h2">{locale === "zh" ? "英飞凌科技" : "Infineon Technologies"}</ReadingText></div><span>{t.ongoing}</span></div><ReadingText as="p">{zh ? "新加坡亚太总部" : "Asia-Pacific headquarters · Singapore"}</ReadingText><ReadingText as="p"><strong>{locale === "zh" ? "混合信号设计工程师" : "Mixed-Signal Design Engineer"}</strong> · {zh ? "实习" : "Internship"} · 2026.06–2027.04</ReadingText><ReadingText as="p">{t.experienceText}</ReadingText><Link className="card-link" href={href("/experience")}>{zh ? "实习详情" : "Experience details"} →</Link></article>
      <article className="compact-panel"><ReadingText as="p" className="eyebrow">{t.more}</ReadingText><div className="mini-project"><div><ReadingText as="h3">{locale === "zh" ? "NM6008 数字集成电路设计实验" : "NM6008 Digital IC Design Lab"}</ReadingText><ReadingText as="p">{locale === "zh" ? "课程实验 · 逻辑综合 · 布局布线" : "Coursework · Synthesis · Place and route"}</ReadingText></div><Link href={href("/projects/digital-ic-flow")} aria-label={zh ? "查看数字集成电路设计实验" : "View Digital IC Design Lab"}>→</Link></div><div className="mini-project"><div><ReadingText as="h3">{locale === "zh" ? "带隙基准电压" : "Bandgap Reference"}</ReadingText><ReadingText as="p">{locale === "zh" ? "台积电 0.18 微米 · 原理图 · 温度扫描" : "TSMC 0.18 µm · Schematic · Temperature Sweep"}</ReadingText></div><Link href={href("/projects/bandgap-reference")} aria-label={zh ? "查看带隙基准电压电路" : "View Bandgap Reference"}>→</Link></div><Link className="card-link" href={href("/projects")}>{t.allProjects} →</Link></article>
    </section>

    <section className="page-shell home-section support-grid">
      <article className="support-card"><ReadingText as="p" className="eyebrow">{t.publications}</ReadingText><ReadingText as="h3">{locale === "zh" ? "Micromachines 2023 · 第一作者" : "Micromachines 2023 · First Author"}</ReadingText><ReadingText as="p">{locale === "zh" ? "基于交指结构的超紧凑低通人工表面等离子体激元滤波器" : "Ultra-Compact Low-Pass Spoof Surface Plasmon Polariton Filter Based on Interdigital Structure"}</ReadingText><Link href={href("/publications")}>{zh ? "论文与专利" : "Publications"} →</Link></article>
      <article className="support-card"><ReadingText as="p" className="eyebrow">{t.awards}</ReadingText><ReadingText as="h3">{zh ? "全国大学生智能汽车竞赛 · 全国二等奖" : "National Smart Car Competition · National Finals Second Prize"}</ReadingText><ReadingText as="p">{zh ? "另获江苏省 TI 杯一等奖、全国大学生电子设计竞赛江苏赛区二等奖。" : "Also awarded a Jiangsu TI Cup First Prize and a Jiangsu Division Electronic Design Contest Second Prize."}</ReadingText><Link href={href("/awards")}>{zh ? "全部奖项" : "All awards"} →</Link></article>
    </section>

    <section className="page-shell education-strip"><ReadingText as="p" className="eyebrow">{t.education}</ReadingText><div className="education-entry"><span>2025–2027</span><div className="education-copy"><div className="education-logos"><Image src="/brand/tum.svg" alt="Technical University of Munich" width={82} height={43} className="education-logo education-logo-tum" /><Image src="/brand/ntu-wordmark.webp" alt="Nanyang Technological University Singapore" width={802} height={300} sizes="(max-width: 800px) 86px, 101px" className="education-logo education-logo-ntu" /></div><strong>{locale === "zh" ? "慕尼黑工业大学 / 南洋理工大学" : "TUM / NTU"}</strong><ReadingText as="p">{locale === "zh" ? "集成电路设计理学硕士" : "M.Sc. Integrated Circuit Design"}</ReadingText>
          <ReadingText as="p">{zh ? "TUM Asia · DAAD 奖学金" : "TUM Asia–DAAD Scholarship"}</ReadingText></div></div><div className="education-entry"><span>2020–2024</span><div className="education-copy"><div className="education-logos education-logos-single"><Image src="/brand/jsnu.png" alt="Jiangsu Normal University" width={48} height={48} className="education-logo education-logo-jsnu" /></div><strong>{zh ? "江苏师范大学" : "Jiangsu Normal University"}</strong><ReadingText as="p">{locale === "zh" ? "电子信息工程工学学士" : "B.Eng. Electronic Information Engineering"}</ReadingText>
          <ReadingText as="p">{zh ? "苏师榜样" : "JSNU Student Role Model"}</ReadingText></div></div></section>
  </main>;
}

export default function Home() { return <HomePage locale="zh" />; }
