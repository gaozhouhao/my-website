import { RiscvCpuPage } from "../../../projects/riscv-cpu/Content";
import { pageMetadata } from "../../../../lib/site";

export const metadata = pageMetadata(
  "Five-Stage RISC-V CPU / SoC",
  "Gao Zhouhao’s RV32E processor, from single-cycle RTL to a five-stage pipeline with forwarding, Gselect branch prediction, AXI integration and differential testing.",
  "/projects/riscv-cpu",
  "en",
);

export default function Page() {
  return <RiscvCpuPage locale="en" />;
}
