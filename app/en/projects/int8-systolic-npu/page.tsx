import { Int8SystolicNpuPage } from "../../../projects/int8-systolic-npu/Content";
import { pageMetadata } from "../../../../lib/site";
export const metadata = pageMetadata("INT8 Systolic NPU", "Hardware and compiler co-design for a 4×4 INT8 systolic array. The same 16 PEs achieve a 1.43× speedup over direct DDR reads in a 72-layer ResNet-50 RTL replay.", "/projects/int8-systolic-npu", "en");
export default function Page() { return <Int8SystolicNpuPage locale="en" />; }
