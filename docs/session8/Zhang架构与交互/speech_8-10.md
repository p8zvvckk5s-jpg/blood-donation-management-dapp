# 张宸语 · 第 8–10 页逐页讲稿（Session 8 详细设计）

12月2日 Session 8 设计展示。英文正文约 320 词，约 2 分 30 秒，按实际练习调整。
口径对齐：龙源合约接口 v3 定稿、Hua 业务基线。讲的是**设计**，不说功能已实现。

---

## 第 8 页：Project-specific Web3 architecture

### 英文朗读

This is our project-specific architecture. The frontend sits in the middle and splits into three paths. The on-chain write path goes frontend to MetaMask, which signs without exposing the private key, then to the Sepolia RPC node, then to the contract, which enforces role and state and emits an event. The public read path goes frontend to the RPC node to the contract. The off-chain identity path goes frontend to the Web/API service, which verifies the session, the institution, the record assignment and a field-level grant before returning allowed fields from the protected database and writing an access log. The browser never reaches the database directly, and a wallet connection alone is not a backend login.

### 中文理解

这是项目专属架构。前端位于中心，分出三条路径。链上写路径：前端 → MetaMask（签名，私钥不暴露）→ Sepolia RPC → 合约（校验角色和状态并发出事件）。公开读路径：前端 → RPC → 合约。链下身份路径：前端 → Web/API 服务，校验会话、机构、记录归属和字段级授权，之后才从受保护数据库返回允许字段并写访问日志。浏览器不直连数据库；钱包连接本身不等于后台登录。

**指图提示**：先指中心前端，再指三条路径（①写、②公开读、③身份），最后强调底部边界。

---

## 第 9 页：Web application and user interactions

### 英文朗读

This page shows the two interactions. First, create-then-label. A collection hospital submits createDonation, MetaMask signs it, and only after confirmation does the frontend generate the QR label locally. The QR encodes the network, the contract address and the record id — nothing more; scanning locates the record, but is not an authorization token.

Second, the service-and-payment loop. The hospital approves the service, the collection hospital sends the sample to the assigned lab, the lab records the result, then the same hospital pays the lab zero point zero zero one Sepolia ETH. On the right are the planned pages. One detail page serves every role, with buttons enabled only when their conditions hold, and sample and payment status shown separately.

### 中文理解

这页讲两个交互。第一个是「创建→贴标签」：采血医院提交 createDonation，MetaMask 签名，只有确认后才由前端本地生成二维码标签。二维码只编码网络、合约地址和记录 id，没有别的。扫码只定位记录，不是授权凭证。

第二个是「服务与付款」循环：指定医院确认服务 → 送检 → 实验室记录结果 → 同一家医院支付 0.001 Sepolia ETH。右侧是规划页面。一个详情页服务所有角色，按钮只在条件满足时开放。样本状态与支付状态分开展示，未付款记录仍可转移和接收。

**指图提示**：先指左侧两个交互流程，再指右侧「Planned pages」，最后强调底部「状态分离」。

---

## 第 10 页：Validation and future improvement

### 英文朗读

Finally, how we validate this, and one optional AI direction. We verify the normal flow — create, QR, approve, send to lab, test, pay, transfer, receive, use — and the failures: a wrong hospital or laboratory acting, a test recorded too early, an invalid QR, a duplicate or overpaid payment, and an unauthorized identity query.

On the right is one optional AI idea: from de-identified event sequences, flag abnormal dwell times, payment delays, or unusual creation rates for staff to review. It never sees identity plaintext, never changes on-chain state, never approves payment, and never judges whether blood is safe.

### 中文理解

最后是验证和一个可选 AI 方向。我们验证正常流程（创建、二维码、确认、送检、检测、付款、转移、接收、使用）和各类失败：错误医院付款或确认接收、错误实验室记录结果、未确认或未送检就记录结果、无效二维码、重复或超额付款、越权身份查询。

右侧是一个可选 AI 想法：从脱敏的事件序列标记异常停留时长、付款延迟或异常创建频率，供工作人员复核。AI 不见身份原文、不改链上状态、不批准付款、不判断血液是否安全。

**指图提示**：先指左侧验证目标，再指右侧 AI 框（蓝框输入输出、红框边界）。

---

## 答问准备（至少 3 项）

**Q1: What does the wallet do versus the backend? 钱包和后台各做什么？**
The wallet only signs transactions; it never sends the private key anywhere. The backend manages login sessions and verifies the session, the institution, the record assignment and a field-level grant before returning any identity field. They are two different trust boundaries.
钱包只签名，私钥不发给任何地方；后台管理登录会话，并在返回任何身份字段前校验会话、机构、记录归属和字段级授权。这是两个不同的信任边界。

**Q2: How does the QR code link to a record? 二维码怎样关联记录？**
After createDonation is confirmed, the frontend generates the QR locally. It encodes the network, the contract address and the record id. Scanning it fetches the public record state; it does not grant identity access.
创建确认后前端本地生成二维码，编码网络、合约地址和记录 id；扫码读取公开记录状态，但不授予身份访问权。

**Q3: How does the backend reject unauthorized access? 后台怎样拒绝越权？**
The backend verifies the session, the institution, the record assignment and a field-level grant. If any check fails, it denies the query and logs the attempt. Hidden buttons cannot replace this check.
后台校验会话、机构、记录归属和字段级授权，任一不通过就拒绝并记日志。隐藏按钮不能替代这一校验。

**Q4: Why is the AI only for off-chain suggestions? 为什么 AI 只用于链下建议？**
Because AI output is advisory. It flags dwell-time or payment anomalies from de-identified events for a human to review. It must not touch on-chain state, approve payments, or judge blood safety.
因为 AI 输出只是参考，从脱敏事件标记停留或付款异常供人工复核，不能改链上状态、不能批准付款、不能判断血液安全。

**Q5: Is this already implemented? 已经做完了吗？**
The architecture and flows are designed. The pages are planned, not built, and the validation cases are written but not executed. We will not call a static page a running system.
架构和流程已完成设计；页面是规划而非已构建，验证用例已写但未执行。不会把静态页面说成系统已跑通。

---

## 给自己的练习清单

- 0.001 读作 zero point zero zero one；Sepolia 读 se-PO-lee-uh；ethers.js 读 ee-thers dot j-s。
- 完整流程顺序务必背熟：create → QR → approve → **send to lab** → record test → pay → transfer → receive → use（recordTest 需要 InLab，不能漏 sendToLab）。
- 每页只讲自己内容，不提前展开龙源的函数细节或宋雯璟的权限表；遇到合约细节说 "As Long Yuan explained earlier, the contract enforces these checks."
- 鉴权条件四要素：session + institution + record assignment + field-level grant。
- 交接：讲完交给 Hua 做总结，不说「整个项目已完成」。
- 反复练「诚实边界」句型：designed, not implemented / pages planned, not built / written, not executed / wallet connection is not a login。

