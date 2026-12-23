import { Int8SystolicNpuPage } from "../../../projects/int8-systolic-npu/Content";
import { pageMetadata } from "../../../../lib/site";
export const metadata = pageMetadata("INT8 Systolic NPU", "From a 4×4 INT8 array to CNN inference. Trace the impact of buffering, residual bursts, scheduling and parallel padding across 72 ResNet-50 commands in RTL simulation.", "/projects/int8-systolic-npu", "en");
export default function Page() { return <Int8SystolicNpuPage locale="en" />; }
