"use client";

import { useState } from "react";
import ReadingText from "../../../components/ReadingText";
import type { Locale } from "../../../lib/i18n";
import styles from "./page.module.css";

const examples = [
  {
    label: { zh: "运算前递", en: "ALU bypass" },
    symbol: "putch",
    code: [
      ["a000550c", "addi", <><mark>a4</mark>, a4, 5</>],
      ["a0005510", "lbu", <>a5, 0(<mark>a4</mark>)</>],
    ],
    path: { zh: ["EXU 输出", "a4", "EXU 输入"], en: ["EXU output", "a4", "EXU input"] },
    title: { zh: "地址算好后，下一条指令就能用", en: "Using an address before writeback" },
    text: {
      zh: "addi 把串口状态寄存器的地址存入 a4，紧随其后的 lbu 用它读一个字节。若两条指令相邻进入执行级，EXU 可以直接取上条指令的运算结果，省去等待 a4 写回的时间。",
      en: "The addi computes the UART status address in a4. The lbu needs it as a base address. If the instructions reach execute back to back, the EXU can reuse its previous result before a4 is written back.",
    },
  },
  {
    label: { zh: "加载等待", en: "Load delay" },
    symbol: "putch",
    code: [
      ["a0005510", "lbu", <><mark>a5</mark>, 0(a4)</>],
      ["a0005514", "andi", <>a5, <mark>a5</mark>, 32</>],
    ],
    path: { zh: ["等待访存", "WBU 写回", "EXU 输入"], en: ["Wait for load", "WBU", "EXU input"] },
    title: { zh: "地址已经算好，数据还在路上", en: "The address is ready before the data" },
    text: {
      zh: "lbu 在执行级算出地址，andi 要用的却是这个地址里的状态字节。LSU 报告 a5 仍待写入时，EXU 暂停这条 andi。加载值到达 WBU 后，EXU 才能用它检查第 5 位。",
      en: "The lbu computes an address, but the andi needs the byte stored there. While the LSU flags a5 as pending, the EXU stalls the andi. Once the byte reaches writeback, the EXU can use it to test bit 5.",
    },
  },
  {
    label: { zh: "分支纠错", en: "Redirect" },
    symbol: "fs_bootloader",
    code: [
      ["30000048", "bnez", <>a5, <mark>30000034</mark></>],
      ["3000004c", "auipc", <>a5, 0xdf000</>],
    ],
    path: { zh: ["EXU 判定", "IDU 仲裁", "IFU 重取"], en: ["EXU resolves", "IDU selects", "IFU fetches"] },
    title: { zh: "循环退出时，取指地址如何纠正", en: "Correcting the PC on loop exit" },
    text: {
      zh: "启动程序用 bnez 判断是否继续复制。假设预测仍跳回 0x30000034，但 a5 已减到零，EXU 就会给出顺序地址 0x3000004c。IDU 选出这个地址交给 IFU，后者丢弃旧路径的响应，重新取指。",
      en: "The boot loop branches back to 0x30000034 while a5 is nonzero. If the predictor expects another iteration when a5 reaches zero, the EXU supplies 0x3000004c instead. The IDU selects this PC and the IFU discards stale responses before fetching again.",
    },
  },
] as const;

export default function InstructionTrace({ locale }: { locale: Locale }) {
  const [selected, setSelected] = useState(0);
  const example = examples[selected];
  return (
    <div>
      <div className={styles.switches} role="group" aria-label={locale === "zh" ? "选择指令示例" : "Choose an instruction pair"}>
        {examples.map(({ label }, i) => (
          <button key={label.en} type="button" aria-pressed={selected === i} aria-controls="instruction-pair"
            onClick={() => setSelected(i)}>{label[locale]}</button>
        ))}
      </div>
      <div className={styles.pair} id="instruction-pair" aria-live="polite" aria-atomic="true">
        <div className={styles.listing}>
          <code className={styles.symbol}>&lt;{example.symbol}&gt;</code>
          {example.code.map(([pc, op, operands]) => (
            <code key={pc} className={styles.instruction}>
              <span>{pc}</span><strong>{op}</strong><span>{operands}</span>
            </code>
          ))}
          <div className={styles.route}>
            {example.path[locale].map(step => <span key={step}>{step}</span>)}
          </div>
        </div>
        <div>
          <ReadingText as="h3">{example.title[locale]}</ReadingText>
          <ReadingText>{example.text[locale]}</ReadingText>
        </div>
      </div>
    </div>
  );
}
