# Handoff — 张宸语 Session 8 第 8–10 页

版本：2026-11-29 v2（按组长反馈修订）。交接给 Hua Yujing 整合。

---

## 1. 交付文件位置

```
张宸语_Session8/
  slides_8-10.pptx            # 第 8-10 页英文 PPT
  speech_8-10.md              # 逐页英文讲稿 + 中文理解 + 答问
  design/
    system-architecture.md    # 项目专属 Web2/Web3 架构
    web2-functions.md         # Web2 功能设计
    interaction-flows.md      # 两个交互流程（顺序图）
    validation-ai.md          # 验证计划 + AI 拓展
  diagrams/                   # 可编辑图源（Mermaid，见各 design 文档内嵌）
  references.md               # 实际采用来源
  handoff.md                  # 本文件
```

---

## 2. 完成情况（诚实分级）

| 层级 | 状态 |
|---|---|
| 设计完成 | ✅ 架构、功能、交互、验证、AI 方向均已设计 |
| 页面设计 | 页面清单已完成，尚未构建可运行页面 |
| 代码已运行 | ❌ 未运行（本模块无代码） |
| 测试已执行 | ❌ 未执行；validation-ai.md 中 V01–V15 为设计用例 |

不将「静态页面」表述为「系统已跑通」，不编造测试结果。

---

## 3. 待解决问题 / 需要下一位接手的事项

1. **后台技术栈未定**：Web/API 服务与数据库的具体选型（Node.js/托管方案、PostgreSQL 等）标为「待定」。需要与宋雯璟的后台鉴权能力对齐后确定。Hua 不替成员承诺技术栈。
2. **接口命名已定稿**（2026-11-27 龙源「接口与字段命名定稿」）：`approveService` **不改名**（保留），函数/事件清单与本模块 interaction-flows.md、web2-functions.md、slide 09 完全一致，无需改动。
3. **字段命名对齐**（龙源定稿第 2 节，以 ABI 为准）：本模块已正确使用 ABI 名（`resultHash`、`paid`、`patientRef` 等），无 `creator`/`reportHash`/`feePaid`/`testCompleted` 等旧命名残留。`patientRef` 为 markTransfused 写入的对虚构链下受血者编号的加盐承诺（不代表完全匿名）（bytes32，非身份原文）。
4. **页面原型图**：任务卡要求「原型截图/图源」。目前 slide 09 右侧为 **Planned pages**（规划页面清单），未产出可点击的静态 HTML 原型。若 Hua 整合需要视觉原型，需补做 Record Detail 静态原型。

---

## 4. 已对齐的口径（避免四人各一套）

- 付款医院 = 指定接收医院；receiver 直付 lab，记录级 feeWei 快照，无 treasury、无 Role.Payer。
- 新增 approveService（ServiceApproved），recordTest 前置 serviceApproved **且要求状态 InLab（须先 sendToLab）**。
- **完整流程**：create → QR → approve → send to lab → record test → pay → transfer → receive → use。
- 付款条件：`serviceApproved && status ≥ Tested && !paid`（不是 `status == Tested`）。
- 样本状态与支付状态分开展示；未付款不阻断转移/接收。
- 钱包连接 ≠ 后台登录；浏览器不直连私有数据库。
- **架构三条路径**：① 链上写 Frontend→MetaMask→RPC→Contract；② 公开读 Frontend→RPC→Contract；③ 链下身份 Frontend→Web/API→DB。
- **鉴权四要素**：session + institution + record assignment + field-level grant。
- QR 在创建交易确认后由**前端本地生成**（后台仅可托管标签模板），编码网络+合约+记录 id，不授权身份访问。
- 合约 v3 地址 `0x64D765c88fB6b7201f6026B60a4AEEAD00Bd98a2`（旧 0xdc67… 作废）。
- AI 仅链下异常提醒（状态停留异常、付款延迟、异常创建频率），人工复核，不改链上、不判血液安全。

---

## 5. 给 Hua 整合的提示

- 第 8 页讲「前端分三条路径」，第 9 页讲「两个交互 + Planned pages」，第 10 页讲「验证 + AI」。
- 口头预算：英文正文约 330 词，约 2 分 30 秒。
- 我的模块答问 5 条已备（钱包/后台、QR 关联、越权拒绝、AI 边界、实现状态）。

