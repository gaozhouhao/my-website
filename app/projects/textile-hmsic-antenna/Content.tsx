import ReadingText from "../../../components/ReadingText";
import { paperSources } from "../../../lib/content";
import Image from "next/image";
import ProjectNavigation from "../../../components/ProjectNavigation";
import type { Locale } from "../../../lib/i18n";
import { pageMetadata } from "../../../lib/site";

export const metadata = pageMetadata("刺绣短路过孔纺织 HMSIC 天线", "基于刺绣短路过孔的带宽增强型纺织半模基片集成腔体天线论文项目。", "/projects/textile-hmsic-antenna", "zh");

export function TextileHmsicAntennaPage({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  return <main id="main-content" className="page-shell" lang={zh ? "zh-CN" : "en"}>
    <ReadingText as="p" className="eyebrow">{zh ? "可穿戴天线 · 电磁仿真 · 论文" : "Wearable antenna · EM simulation · Paper"}</ReadingText>
    <ReadingText as="h1" className="page-title" keepTogether={zh ? ["刺绣短路过孔"] : undefined}>{zh ? "基于刺绣短路过孔的带宽增强型纺织 HMSIC 天线" : "Textile Bandwidth-Enhanced HMSIC Antenna with Embroidered Shorting Vias"}</ReadingText>
    <ReadingText as="p" className="lead" style={{ marginTop: "1.5rem" }}>{zh ? "纺织半模基片集成腔体（HMSIC）天线研究，通过刺绣短路过孔调节谐振模式、合并工作频段，以拓宽 5 GHz WLAN 应用的阻抗带宽。成果发表于 Micromachines。" : "A textile half-mode substrate-integrated cavity (HMSIC) antenna study published in Micromachines. Embroidered shorting vias tune the resonant modes so their operating bands merge, expanding the impedance bandwidth for 5 GHz WLAN."}</ReadingText>
    <section className="section split"><figure className="evidence"><a href="/papers/HMSIC.webp" target="_blank" rel="noreferrer" title={zh ? "点击查看原图（新窗口）" : "Open full-size image (new tab)"}><Image src="/papers/HMSIC.webp" alt={paperSources.hmsic.alt[locale]} width={1071} height={681} sizes="(max-width:800px) 100vw,50vw" /></a><ReadingText as="figcaption">{paperSources.hmsic.caption[locale]}</ReadingText></figure><dl className="fact-panel"><dt>{zh ? "作者与分工" : "Authorship and contribution"}</dt><ReadingText as="dd">{zh ? "第四作者；参与验证工作" : "Fourth author; contributed to validation"}</ReadingText><dt>{zh ? "期刊" : "Journal"}</dt><ReadingText as="dd">Micromachines, 2024, 15(9), 1081</ReadingText><dt>{zh ? "目标频段" : "Target band"}</dt><ReadingText as="dd">5 GHz WLAN</ReadingText><dt>{zh ? "实测 −10 dB 阻抗带宽" : "Measured −10 dB impedance bandwidth"}</dt><ReadingText as="dd">4.87–6.17 GHz (23.5%)</ReadingText></dl></section>
    <section className="prose-section"><ReadingText as="h2">{zh ? "研究方法" : "Antenna design"}</ReadingText><ReadingText as="p">{zh ? "研究以基本 HMSIC 天线的电场分布为起点，在高阶模式 TM₂₁₀ᴴᴹ 与 TM₀₂₀ᴴᴹ 的零电场轨迹交点布置两个方形中空刺绣短路过孔。这样可将基模 TM₀₁₀ᴴᴹ 的频段向高频移动，并与两个高阶模式的频段合并，得到更宽的阻抗带宽。样机采用电脑刺绣制作，并通过仿真和实测评估自由空间、近人体和弯曲条件下的频率响应。" : "Starting from the electric-field distributions of a basic HMSIC antenna, the work places two square hollow embroidered shorting vias at the zero-field-trace intersections of the TM210HM and TM020HM higher-order modes. This shifts the TM010HM fundamental-mode band upward so it merges with the two higher-order bands. A computerized-embroidery prototype is evaluated in simulation and measurement in free space, near the body, and under bending."}</ReadingText></section>
    <section className="prose-section"><ReadingText as="h2">{zh ? "个人贡献" : "My contribution"}</ReadingText><ReadingText as="p">{zh ? "作为论文第四作者，参与天线验证工作。" : "As fourth author, I contributed to the antenna validation."}</ReadingText></section>
    <div className="button-row"><a className="button button-primary" href={paperSources.hmsic.doi} target="_blank" rel="noreferrer">{zh ? "期刊原文" : "Journal article"}</a><a className="button" href={paperSources.hmsic.pmc} target="_blank" rel="noreferrer">{zh ? "PMC 全文" : "Full text on PMC"}</a></div><ProjectNavigation />
  </main>;
}
export default function Page() { return <TextileHmsicAntennaPage locale="zh" />; }
