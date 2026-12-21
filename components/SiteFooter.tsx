"use client";

import Link from "next/link";
import ReadingText from "./ReadingText";
import VisitorSurvey from "./VisitorSurvey";
import { usePathname } from "next/navigation";
import { localeFromPathname, localizedPath, ui } from "../lib/i18n";
import { site } from "../lib/site";

export default function SiteFooter() {
  const locale = localeFromPathname(usePathname());
  const copy = ui[locale];
  return (
    <footer className="site-footer" lang={locale === "zh" ? "zh-CN" : "en"}>
      <div>
        <strong>{locale === "zh" ? "郜周豪" : "Gao Zhouhao"}</strong>
        <ReadingText>{copy.footer}</ReadingText>
      </div>
      <div className="footer-links">
        <Link href={localizedPath("/projects", locale)}>{copy.nav.projects}</Link>
        <a href={site.github} target="_blank" rel="noreferrer">
          GitHub
        </a>
        <a href={`mailto:${site.email}`}>{locale === "zh" ? "邮箱" : "Email"}</a>
        <VisitorSurvey />
      </div>
    </footer>
  );
}
