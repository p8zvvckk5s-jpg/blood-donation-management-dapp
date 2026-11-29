# System Architecture — Web2 + Web3 技术架构（张宸语 · Session 8 第 8 页）

版本：2026-11-27 初稿；对齐龙源合约接口 v3 与 Hua 业务基线。
状态：**设计文档**。本文档描述目标架构与责任划分，不代表所有组件已实现或已部署。

---

## 1. 一句话定位

本原型把「公开可核对的样本流转与付款顺序」放在 Sepolia 区块链上，把「页面、二维码、身份映射与访问日志」放在受保护的链下 Web 服务里。浏览器是工作人员的操作入口，MetaMask 是链上操作的签名身份，后台是链下隐私数据的授权网关。

---

## 2. 组件清单与职责

| 组件 | 技术选型 | 职责 | 状态 |
|---|---|---|---|
| 工作人员浏览器 | 现代浏览器（Chrome/Firefox） | 渲染页面、触发钱包签名、发起链下查询 | 拟实现 |
| 项目前端 | React + ethers.js | 表单、状态展示、调用合约读写、生成/下载二维码 | 拟实现（静态原型） |
| 钱包 | MetaMask | 持有机构私钥、对交易签名；私钥不离开浏览器扩展 | 已可用 |
| 区块链节点 | Sepolia RPC（如 Infura / Alchemy 公共节点） | 广播交易、返回回执、提供合约状态与事件查询 | 已可用（测试网） |
| 智能合约 | BloodDonation（v3，地址 `0x64D765c88fB6b7201f6026B60a4AEEAD00Bd98a2`） | 记录状态机、角色与归属校验、付款、发事件 | 已部署（v3） |
| Web/API 服务 | 待定（Node.js 或同类，自建或托管） | 登录会话、身份映射、接口鉴权、访问日志、二维码标签模板（可选） | 拟实现 |
| 链下数据库 | 待定（PostgreSQL 或同类，受保护） | 身份映射、账号-钱包关联、访问日志、可选事件缓存 | 拟实现 |

> 选型说明：Web/API 服务与数据库的**具体技术栈尚未最终选定**（Hua 不替成员承诺技术栈；宋雯璟的后台鉴权能力与我的选型需对齐）。本文档先给出**必须满足的能力**，具体栈标注为「待定」，不声称已实施。

---

## 3. 架构图（可编辑 Mermaid 源）

```mermaid
flowchart LR
    UI["React 前端页面\n（工作人员浏览器）"]

    subgraph Client["工作人员浏览器与钱包扩展"]
        MM["MetaMask 扩展\n（持有机构私钥）"]
    end
    subgraph Chain["Sepolia RPC 与区块链"]
        RPC["Sepolia RPC 节点"]
        SC["BloodDonation 合约 v3\n0x64D765…98a2"]
        MM -->|签名交易| RPC
        RPC --> SC
    end

    subgraph Server["受保护链下服务"]
        API["Web / API 服务\n（鉴权 + 会话 + 日志）"]
        DB[("链下数据库\n身份映射 · 账号关联 · 日志")]
        API --> DB
    end

    UI -->|"① 链上写：Frontend → MetaMask → RPC → Contract"| MM
    UI -->|"② 公开读：Frontend → RPC → Contract"| RPC
    UI -->|"③ 链下身份：Frontend → Web/API → DB"| API
```

**说明**：前端位于中心，分出三条路径——①链上写（经 MetaMask 签名、RPC 广播、合约执行）；②公开读（直连 RPC 读合约状态与事件，无需签名）；③链下身份（经 Web/API 鉴权后访问受保护数据库）。浏览器不直连私有数据库；私钥不发送到 Web 后台；链上合约是样本状态与付款状态的**唯一权威来源**。

---

## 4. 每条连接的用途与数据

| 编号 | 连接 | 方向 | 携带内容 | 安全要点 |
|---|---|---|---|---|
| ① | Frontend → MetaMask → RPC → Contract | 单向（写） | 交易构造、签名、广播、状态写入 + 事件 | 私钥留在扩展内；合约校验角色与状态 |
| ② | Frontend → RPC → Contract | 单向（读） | 合约只读调用（getDonation 等） | 公开数据，无需钱包签名 |
| ③ | Frontend → Web/API → DB | 双向 | 登录凭证、身份映射结果、访问日志 | HTTPS；后台验证 session + institution + record + field-level grant |

---

## 5. 三条关键路径（详图见 interaction-flows.md）

**路径 ① — 链上写路径**（写操作）：
Frontend → MetaMask 签名 → RPC 广播 → Contract 执行并 emit 事件 → 回执返回 → 前端刷新状态。

**路径 ② — 公开读路径**（读公开数据）：
Frontend → RPC → Contract，读取状态与事件，无需签名、无需登录。

**路径 ③ — 链下身份查询路径**（读隐私数据）：
工作人员登录 → 后台验证 `session + institution + record assignment + field-level grant` → 查询身份映射 → 返回允许字段 + 记访问日志。

> 关键区分：**钱包连接 ≠ 后台登录成功**。钱包证明「控制某个链上地址」，后台登录还要证明「该地址对应某授权机构身份」，且只放行该机构有权查看的记录范围与字段（field-level grant）。

---

## 6. 安全与隐私边界（对齐 Hua BR11 / 宋雯璟权限表）

- 私钥不进入 Web 后台；签名在浏览器扩展内完成。
- 浏览器不直连私有数据库；所有链下身份访问经服务端鉴权。
- 公开链上的字段（地址、哈希、状态、事件）**不能靠前端隐藏按钮变成私密**；真正的权限在合约校验（链上）与后台鉴权（链下）两层执行。
- 管理员可管理机构角色（链上），但**不因此自动获得**链下身份映射的查看权限（Hua 决策 E6）。

---

## 7. 与 Session 7 架构的变化

| 维度 | Session 7 | Session 8 |
|---|---|---|
| 付款模型 | Role.Payer + treasury + 全局 serviceFee | receiver 直付 lab + 记录级 feeWei 快照（无 treasury） |
| 服务确认 | 无 | 新增 approveService（事件 ServiceApproved） |
| 合约地址 | 0xdc67…（旧原型） | 0x64D765…（v3 已部署） |
| 架构重心 | 四层 + 预期 Demo 三步 | 项目专属架构 + 三条数据路径 + 鉴权设计 |

> 接口定稿（2026-11-27 龙源）：函数/事件清单已锁定，`approveService` 不改名；字段以链上 ABI 为准（`resultHash`、`paid`、`patientRef` 等）。本模块全部采用定稿口径，无旧命名残留。

