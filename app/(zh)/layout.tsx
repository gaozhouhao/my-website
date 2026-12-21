import SiteLayout from "../SiteLayout";

export { metadata } from "../SiteLayout";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <SiteLayout lang="zh-CN">{children}</SiteLayout>;
}
