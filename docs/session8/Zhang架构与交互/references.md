# References — 张宸语 Session 8 第 8–10 页

版本：2026-11-27。本模块主要基于组内交接材料，外部来源较少。

## 组内交接材料（实际采用）

| 材料 | 提供者 | 采用点 |
|---|---|---|
| Hua_Session8_完整交接包_v2（docs/business-rules.md、decisions.md、use-cases.md、payment-spec.md、00_全组详细任务与交付标准.md、成员任务卡） | Hua Yujing | 业务基线、付款规则、用例约束、交付标准、任务卡 |
| 发给张宸语_接口初稿v3.md | 龙源 | 函数/事件清单、改名对照、合约地址、按钮开放条件、gas 提示 |

## 关键事实来源（对齐口径）

- 合约 v3 地址：`0x64D765c88fB6b7201f6026B60a4AEEAD00Bd98a2`（龙源 v3 初稿）
- 函数清单：createDonation / approveService / sendToLab / recordTest / transferUnit / confirmReceipt / markTransfused / payServiceFee
- 付款规则：receiver 付 lab、feeWei 快照、`serviceApproved && status ≥ Tested && !paid`

## 外部来源

- 本模块（Web2/Web3 架构、页面交互、验证计划）主要依据上述组内材料与课程要求撰写，未新增外部参考资料。
- 技术选型（React + ethers.js、MetaMask、Sepolia）沿用 Session 7 既有方案，未引用新的外部来源。

## 说明

未编造引用；未把老师口头例子写成合规认证；未把「设计」表述为「已验证」。

