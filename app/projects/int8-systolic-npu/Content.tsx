import Overview from "./Overview";
import type { Locale } from "../../../lib/i18n";
import { pageMetadata } from "../../../lib/site";
export const metadata = pageMetadata("INT8 NPU", "从 4×4 脉动阵列到整网 CNN 推理，追踪片上缓存、残差突发读写、编译器调度与并行补零如何改变 ResNet-50 的 72 条硬件命令在 RTL 仿真中的执行周期。", "/projects/int8-systolic-npu", "zh");
export function Int8SystolicNpuPage({locale}:{locale:Locale}) { return <Overview locale={locale}/>; }
export default function Page() { return <Overview locale="zh"/>; }
