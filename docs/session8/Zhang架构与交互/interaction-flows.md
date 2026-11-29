# Interaction Flows — 两个项目专属交互流程（张宸语 · Session 8 第 9 页）

版本：2026-11-29 修订；对齐龙源合约接口 v3 定稿。
状态：**设计文档**。函数名采用龙源 v3 定稿（`approveService` 等）。

---

## 流程 1：创建记录 → 生成二维码 → 扫码查询

```mermaid
sequenceDiagram
    participant W as 采血机构浏览器
    participant M as MetaMask
    participant C as BloodDonation 合约 v3

    W->>M: 请求签名 createDonation(id, hash, lab, receiver, feeWei)
    M->>C: 广播交易
    C-->>W: 交易回执（检查是否成功）
    alt 交易失败 / 回滚
        W-->>W: 不生成正式二维码，提示重试
    else 创建成功
        W-->>W: 前端本地生成二维码（网络 + 合约地址 + 记录 id）
    end
    Note over W: 后台仅提供标签模板，二维码内容由前端本地生成
```

**扫码查询路径**：
持码人扫码 → 解析出网络/合约/记录 id → 前端校验网络与合约地址 → 只读调用 `getDonation(id)` 展示最小流程信息。
- 错误网络 / 无效链接 / 未知 id → 给出提示，不进入身份数据。
- 扫码**不授予**身份映射访问权（UC10 / UC11）。

---

## 流程 2：指定医院确认服务 → 送检 → 实验室检测 → 同医院付款 → 显示结果

```mermaid
sequenceDiagram
    participant B as 采血机构（记录创建方）
    participant H as 指定接收医院
    participant L as 指定实验室
    participant C as BloodDonation 合约 v3

    H->>C: approveService(id)  → ServiceApproved
    Note over C: 也可在 Created / InLab 阶段确认，但必早于 recordTest
    B->>C: sendToLab(id)  → SentToLab（状态 → InLab）
    Note over C: 前置：调用人为记录创建采血机构，Created 且 lab 已绑定
    L->>C: recordTest(id, hash, qualified)  → TestResultRecorded
    Note over C: 前置：InLab && serviceApproved && 指定实验室
    H->>C: payServiceFee(id){value: feeWei} → ServiceFeePaid
    Note over C: 条件 serviceApproved && status>=Tested && !paid
    alt 付款成功
        C-->>H: paid=true，实验室收款，禁止重复付款
    else 金额错误 / 收款失败
        C-->>H: 回滚，paid 保持 false，允许重试
    end
```

> 关键：`recordTest` 要求状态已是 `InLab`，因此流程**必须**经过 `sendToLab` 才可执行。完整顺序为
> create → QR → approve → send to lab → record test → pay → transfer → receive → use。

**页面显示结果**（对齐 Hua 场景 A–D）：
- 样本状态与支付状态**分开显示**。
- 场景 A：合格样本正常流转 + 付款成功。
- 场景 B：不合格 → 转移失败，但已完成检测仍可付款。
- 场景 C：另一家医院付款/接收被拒；重复付款被拒。
- 场景 D：合格样本未付款仍可转移，页面显示「Transferred · Unpaid」。

---

## 两个流程的失败处理对照

| 流程 | 失败点 | 处理 |
|---|---|---|
| 流程 1 | 交易失败 / 回滚 | 不生成正式 QR，可重试 |
| 流程 1 | 错误网络 / 无效链接 | 提示，不进入身份数据 |
| 流程 2 | 医院确认前检测 | recordTest 回滚（缺 serviceApproved） |
| 流程 2 | 未送检（非 InLab）就检测 | recordTest 回滚（需先 sendToLab） |
| 流程 2 | 付款金额错误 / 收款失败 | 回滚，paid=false，允许重试 |
| 流程 2 | 重复付款 | 回滚，仅成功一次 |

---

## 与接口 v3 的对应关系（张宸语前端调用点）

| 前端动作 | 调用函数 | 事件 | 关键前置条件 |
|---|---|---|---|
| 创建记录 | `createDonation(id, hash, lab, receiver, feeWei)` | DonationCreated | 唯一 id、机构有效 |
| 服务确认 | `approveService(id)` | ServiceApproved | 未确认、未检测 |
| 送检 | `sendToLab(id)` | SentToLab | Created、lab 已绑定 |
| 录入结果 | `recordTest(id, resultHash, qualified)` | TestResultRecorded | InLab && serviceApproved |
| 转移 | `transferUnit(id)` | SentToHospital | Tested && qualified |
| 接收确认 | `confirmReceipt(id)` | ReceiptConfirmed | Transferred |
| 使用 | `markTransfused(id, patientRef)` | Transfused | receiptConfirmed |
| 付款 | `payServiceFee(id) payable` | ServiceFeePaid | approved && ≥Tested && !paid |
| 查询 | `getDonation(id)` 等 | — | 公开只读 |

> 接口已定稿（2026-11-27 龙源「接口与字段命名定稿」）：`approveService` **不改名**，上表函数/事件清单为最终口径，与部署的 v3 合约一致。字段以 ABI 为准：`resultHash`、`paid`、`patientRef`。

