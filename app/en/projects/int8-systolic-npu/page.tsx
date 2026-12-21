import { Int8SystolicNpuPage } from "../../../projects/int8-systolic-npu/Content";
import { pageMetadata } from "../../../../lib/site";
export const metadata = pageMetadata("INT8 Systolic NPU", "ResNet-50 compiles to 72 hardware commands. With the same 4×4 INT8 systolic array, RTL replay is 1.43× faster than the direct-DDR baseline.", "/projects/int8-systolic-npu", "en");
export default function Page() { return <Int8SystolicNpuPage locale="en" />; }
