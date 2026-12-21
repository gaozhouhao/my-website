import Overview from "./Overview";
import type { Locale } from "../../../lib/i18n";
import { pageMetadata } from "../../../lib/site";
export const metadata = pageMetadata("INT8 NPU", "基于脉动阵列的 INT8 NPU 设计与软硬件协同优化。ResNet-50 编译为 72 条硬件命令，在同一组 16 个 PE 上，RTL 时序回放相比 DDR 直读加速 1.43 倍。", "/projects/int8-systolic-npu", "zh");
export function Int8SystolicNpuPage({locale}:{locale:Locale}) { return <Overview locale={locale}/>; }
export default function Page() { return <Overview locale="zh"/>; }
