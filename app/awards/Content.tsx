import ReadingText from "../../components/ReadingText";
import type { Locale } from "../../lib/i18n";
import { pageMetadata } from "../../lib/site";
import { awards } from "../../lib/awards";

export const metadata = pageMetadata("竞赛与奖项", "郜周豪获得的 DAAD 奖学金，以及电子设计、智能汽车、数学建模与基础学科竞赛奖项。", "/awards", "zh");

const groups = [
  { id: "engineering", zh: "电子设计、编程与智能汽车", en: "Electronic design, programming & smart cars" },
  { id: "modeling", zh: "数学建模", en: "Mathematical modeling" },
  { id: "science", zh: "数学与物理实验", en: "Mathematics & physics experiments" },
] as const;

export function AwardsPage({ locale }: { locale: Locale }) {
  const zh = locale === "zh";
  return (
    <main id="main-content" className="page-shell" lang={zh ? "zh-CN" : "en"}>
      <ReadingText as="p" className="eyebrow">{zh ? "奖项荣誉" : "Awards"}</ReadingText>
      <ReadingText as="h1" className="page-title">{zh ? "奖学金与竞赛荣誉" : "Scholarships & competition awards"}</ReadingText>
      <ReadingText as="p" className="lead" style={{ marginTop: "1.5rem" }}>
        {zh ? "点击带有箭头的比赛名称查看获奖证书。" : "Select a competition marked with an arrow to view its certificate."}
      </ReadingText>
      <nav className="button-row" aria-label={zh ? "奖项分类" : "Award categories"}>
        <a className="button" href="#scholarships">{zh ? "学术奖学金" : "Scholarships"}</a>
        {groups.map(group => <a className="button" key={group.id} href={`#${group.id}`}>{group[locale]}</a>)}
      </nav>
      <section className="section awards-section" id="scholarships">
        <ReadingText as="h2" className="section-heading">{zh ? "学术奖学金" : "Scholarships"}</ReadingText>
        <div className="awards-grid">
          <article className="card award-card" id="daad-2026">
            <p className="eyebrow">2026 · TUM Asia</p>
            <ReadingText as="h3">
              <a href="https://tum-asia.edu.sg/admissions/graduate-studies/scholarships/">
                {zh ? "德国学术交流中心（DAAD）奖学金" : "TUM Asia–DAAD Scholarship"}
              </a>
            </ReadingText>
          </article>
        </div>
      </section>
      {groups.map(group => (
        <section className="section awards-section" id={group.id} key={group.id}>
          <ReadingText as="h2" className="section-heading">{group[locale]}</ReadingText>
          <div className="awards-grid">
            {awards.filter(award => award.group === group.id).map(award => {
              const [name, level] = award[locale];
              return (
                <article className="card award-card" id={award.id} key={award.id}>
                  <ReadingText as="p" className="eyebrow">{award.date && `${award.date} · `}{level}</ReadingText>
                  <ReadingText as="h3">
                    {award.certificate ? <a className="award-title-link" href={award.certificate} target="_blank" rel="noreferrer" aria-label={zh ? `查看${name}的${level}奖状（新窗口）` : `View certificate: ${name}, ${level} (new tab)`}>
                      <ReadingText as="span">{name}</ReadingText><span className="award-link-icon" aria-hidden="true">↗</span>
                    </a> : <ReadingText as="span">{name}</ReadingText>}
                  </ReadingText>
                </article>
              );
            })}
          </div>
        </section>
      ))}
    </main>
  );
}

export default function Page() { return <AwardsPage locale="zh" />; }
