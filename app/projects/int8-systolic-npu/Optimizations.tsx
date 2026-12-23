import ReadingText from "@/components/ReadingText";
import type { Locale } from "@/lib/i18n";
import { count, experiment, reduction, rounds, speedup } from "./measurements";
import styles from "./Optimizations.module.css";

type Props = { locale: Locale };

function Compare({ caption, headers, rows }: {
  caption: string;
  headers: string[];
  rows: string[][];
}) {
  return (
    <table className={styles.compare}>
      <caption>{caption}</caption>
      <thead>
        <tr>{headers.map(h => <th key={h} scope="col">{h}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map(([label, a, b]) => (
          <tr key={label}><th scope="row">{label}</th><td>{a}</td><td>{b}</td></tr>
        ))}
      </tbody>
    </table>
  );
}

function Windows({ locale }: Props) {
  const zh = locale === "zh";
  return (
    <figure className={styles.windows}>
      <ReadingText as="figcaption">{zh ? "相邻窗口下移一行时的输入来源" : "Input source as the window moves down one row"}</ReadingText>
      <div className={styles.window}>
        <strong>{zh ? "行号" : "Row"}</strong>
        <strong>{zh ? "直读" : "Direct DDR"}</strong><strong>CBUF</strong>
        {[1, 2, 3].map(n => (
          <div className={styles.row} key={n}>
            <span>{n}</span>
            <span>DDR</span>
            <span className={n < 3 ? styles.reuse : undefined}>
              {n < 3 ? (zh ? "复用旧行" : "Reused") : (zh ? "装入新行" : "New from DDR")}
            </span>
          </div>
        ))}
      </div>
      <ReadingText>{zh
        ? "示例中，窗口从第 0–2 行移到第 1–3 行，循环缓冲只需覆盖已移出的第 0 行。"
        : "Moving from rows 0–2 to 1–3 overwrites only the slot that held row 0."}</ReadingText>
    </figure>
  );
}

function ZeroFill({ locale }: Props) {
  const zh = locale === "zh";
  return (
    <figure className={styles.zeros}>
      <ReadingText as="figcaption">{zh ? "连续补入 8 个零字节" : "Filling eight consecutive zero bytes"}</ReadingText>
      {[1, 8].map(bytes => (
        <div key={bytes}>
          <div className={styles.label}>
            <span>{bytes === 1 ? (zh ? "逐字节" : "Byte by byte") : (zh ? "64 位拼接" : "64-bit packer")}</span>
            <span>{zh ? 8 / bytes + " 次填充" : (bytes === 1 ? "8 inserts" : "1 insert")}</span>
          </div>
          <div className={bytes === 1 ? styles.serial : styles.packed} aria-hidden="true">
            {Array.from({ length: 8 }, (_, i) => <span key={i}>00</span>)}
          </div>
        </div>
      ))}
    </figure>
  );
}

const addBefore = 70_372_320;
const addAfter = 6_727_488;

export default function Optimizations({ locale }: Props) {
  const t = (cn: string, en: string) => locale === "zh" ? cn : en;
  const [buffer, add, schedule, padding] = rounds;
  const cases = [
    {
      title: t("CBUF 复用输入行和权重", "Reusing input rows and weights in CBUF"),
      text: t(
        "直接读取时，相邻卷积窗口会重复访问 DDR。64 KiB 共享 SRAM 分为 16 个 Bank，每个 4 KiB。编译器逐层划分输入和权重空间，用循环行缓冲保留重叠区域。空间足够容纳两组权重时，计算当前组的同时预取下一组。",
        "Adjacent convolution windows repeatedly read the same data from DDR. For each layer the compiler divides a 64 KiB SRAM (16 banks of 4 KiB) between inputs and weights. A circular buffer retains overlapping rows. When two weight groups fit, loading the next group overlaps computation."
      ),
      result: t(
        `AXI 读拍减少 ${reduction(buffer.previous.reads, buffer.stage.reads)}，整网周期减少 ${buffer.drop}。双缓冲已隐藏部分读等待，分块又让卷积引擎的启动次数从 53 次升到 4,495 次。53 个卷积层中，29 个加速，24 个回退。`,
        `Read beats fell ${reduction(buffer.previous.reads, buffer.stage.reads)}, but cycles fell only ${buffer.drop}. Double buffering already hid part of the read latency, and tiling raised engine launches from 53 to 4,495. Of 53 convolutions, 29 sped up and 24 slowed down.`
      ),
      diagram: <Windows locale={locale} />,
      evidence: ["reference/conv_buf_resnet50_replay.csv", t("72 条命令的读拍与周期", "Counters for all 72 commands")],
    },
    {
      title: t("ADD Burst 合并残差读写", "Batching residual transfers with ADD Burst"),
      text: t(
        "原来每处理 4 个 INT8 元素，就要分别读 A、读 B、写 C，再等写响应。两个 16×32 位缓冲共 128 B，分别暂存输入 A 和结果 C。B 到达时做四路加法，C 累积成块后突发写回，写回期间可以预读下一块 A。",
        "Each group of four INT8 elements used to require two reads, a write and a wait for the response. Two 16×32-bit buffers hold A and C in 128 bytes total. Four lanes add B as it arrives. Writing a block of C can overlap the next read of A."
      ),
      result: t(
        `16 个残差 ADD 合计从 ${count(addBefore)} 降至 ${count(addAfter)} 周期，算子同频加速 ${speedup(addBefore, addAfter, 2)}。节省的 ${count(add.delta)} 个周期与整网减少量一致，整网周期降幅为 ${add.drop}。`,
        `The 16 residual ADDs fell from ${count(addBefore)} to ${count(addAfter)} cycles, a ${speedup(addBefore, addAfter, 2)} operator speedup at the same clock. The ${count(add.delta)} cycles saved account for the full ${add.drop} network cycle reduction.`
      ),
      diagram: <figure>
        <Compare caption={t("64 个 INT8 元素的数据搬运", "Transferring 64 INT8 elements")}
          headers={[t("AXI 计数", "AXI counter"), t("逐字", "Word"), "Burst"]}
          rows={[
            [t("读请求", "Read requests"), "32", "2"],
            [t("写请求", "Write requests"), "16", "1"],
            [t("读首拍等待（周期）", "First-beat wait (cycles)"), "640", "40"],
          ]} />
        <ReadingText as="figcaption">{t("各段首地址按 8 B 对齐，均不跨 4 KiB 边界。每个读请求等待首拍 20 周期，表中只统计数据搬运。", "Each segment starts on an 8-byte boundary and stays within one 4 KiB page. Each data read waits 20 cycles for its first beat.")}</ReadingText>
      </figure>,
      evidence: ["add_burst.md?plain=1#L3-L97", t("访问时序与逐层对照", "Transfer timing and ADD measurements")],
    },
    {
      title: t("编译器按预计周期选择数据路径", "Choosing a read path by estimated cycles"),
      text: t(
        "编译器联合搜索 CBUF 的 Bank 分配、卷积分块、A/B 驻留方式、循环顺序和 DDR 直读路径。它把尾块补齐、引擎重启和搬运等待计入成本，允许流量更大的方案胜出。",
        "The compiler searches bank partitions, tile shapes, A/B residency, loop order and direct DDR access together. It charges for partial tiles, engine restarts and transfer stalls. A schedule with more traffic can win."
      ),
      result: t(
        `序号 58 的卷积输出只有 7×7。原方案分成 7 个高度块和 64 个权重组，每行 7 个位置按 8 个执行。绕过 CBUF 后，引擎一次启动就能遍历 49 个位置，减少了尾块浪费。整网读拍从 ${count(schedule.previous.reads)} 增至 ${count(schedule.stage.reads)}，周期反而减少 ${schedule.drop}。`,
        `Command 58 produces a 7×7 map. Its seven height tiles and 64 weight groups rounded each row from seven positions to eight. Bypassing CBUF lets one launch cover all 49 positions, reducing work on partial tiles. Network reads rose from ${count(schedule.previous.reads)} to ${count(schedule.stage.reads)} beats while cycles fell ${schedule.drop}.`
      ),
      diagram: <figure>
        <Compare caption={t("命令 58 · 3×3 卷积，输出 7×7×512", "Command 58 · 3×3 kernel, 7×7×512 output")}
          headers={[t("单层指标", "Layer metric"), "CBUF", t("直读", "Direct DDR")]}
          rows={[
            [t("引擎启动", "Launches"), "448", "1"],
            [t("AXI 读拍", "Read beats"), "1,109,376", "4,663,042"],
            [t("执行周期", "Cycles"), "15,947,649", "11,044,362"],
          ]} />
        <ReadingText as="figcaption">{t("命令序号从 0 开始。四个输出为 7×7 的卷积层贡献了超过 98% 的新增读拍，合计节省 11,787,779 个周期。", "Commands are indexed from zero. Four layers with 7×7 outputs accounted for over 98% of the extra read beats and saved 11,787,779 cycles in total.")}</ReadingText>
      </figure>,
      evidence: ["reference/conv_schedule_resnet50.csv?plain=1#L46", t("卷积调度逐层记录", "Per-convolution schedule trace")],
    },
    {
      title: t("Padding 复用 64 位拼接通路", "Parallel padding with the 64-bit packer"),
      text: t(
        "卷积窗口越过图像边界时，原有逻辑逐字节补零。新逻辑先计算连续越界的长度，再复用已有的 64 位数据拼接通路，一次最多补入 8 个零字节。",
        "The old loader filled out-of-bounds positions one byte at a time. It now counts the contiguous run outside the image and uses the existing 64-bit packer to insert up to eight zero bytes at once."
      ),
      result: t(
        `AXI 读写拍数保持不变，节省的时间来自片上窗口构造。3×3 卷积合计少用 10.41% 的周期，整网周期减少 ${padding.drop}。`,
        `AXI read and write beats stayed constant. Faster on-chip window assembly cut 3×3 convolution cycles by 10.41% and total network cycles by ${padding.drop}.`
      ),
      diagram: <ZeroFill locale={locale} />,
    },
  ];

  return (
    <div className={styles.cases}>
      {cases.map(({ title, text, result, diagram, evidence }, index) => {
        const { anchor, delta } = rounds[index];
        return (
          <article key={anchor} id={"optimization-" + anchor} className={styles.case}>
            <div>
              <div className={styles.heading}>
                <span>0{index + 1}</span>
                <ReadingText as="h3">{title}</ReadingText>
              </div>
              <ReadingText>{text}</ReadingText>
              <ReadingText>{result}</ReadingText>
              <div className={styles.proof}>
                <strong>−{count(delta)} {t("周期", "cycles")}</strong>
                {evidence
                  ? <a href={experiment + evidence[0]} target="_blank" rel="noreferrer">{evidence[1]} ↗</a>
                  : <span>{t("本站 RTL 仿真记录", "Portfolio RTL simulation log")}</span>}
              </div>
            </div>
            {diagram}
          </article>
        );
      })}
    </div>
  );
}
