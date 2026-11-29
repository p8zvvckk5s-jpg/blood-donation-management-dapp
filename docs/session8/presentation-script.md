# Session 8 全组逐页讲稿与中文理解

2026年12月2日设计展示。共10页。仅朗读英文正文，中文、逻辑和指图提示用于理解和练习。

本次以设计讲解为主，助教已确认无需现场操作钱包。计划讲解约9–10分钟，实际以排练为准；总时段10–15分钟，余下时间讨论。



## 第1页 Blood Donation Process Management

发言人：Hua Yujing；建议约45秒；英文约92词。

### 逻辑点

开场介绍项目，回应老师关于标签、隐私和付款的三点意见。

### English 英文朗读 第1段

Good evening, Professor and everyone. I'm Hua Yujing, and today I'll introduce Group Two's project, Blood Donation Process Management. Following your feedback from our last presentation, we have made three main improvements to our design.

### 中文对应 第1段

老师、同学们晚上好。我是Hua Yujing，今天由我开场介绍第二组的项目——血液捐赠流程管理。根据您在上次汇报中的反馈，我们对设计进行了三项主要改进。

### English 英文朗读 第2段

We plan to use QR labels to connect sample containers with their digital records. We have also clarified how to protect identity information and how the receiving hospital will pay the laboratory for testing. Our prototype uses Ethereum Sepolia and fictional data. Today, we'll take you through the business workflow, privacy controls, contract design and application architecture.

### 中文对应 第2段

我们计划用二维码标签关联样本容器与数字记录，同时明确了身份信息的保护方式，以及接收医院向实验室支付检测费的流程。原型使用Ethereum Sepolia和虚构数据。接下来，我们会依次介绍业务流程、隐私控制、合约设计和应用架构。

### 指图与衔接

先介绍主题，再依次指三项改进。讲完翻到第2页。



## 第2页 Business workflow and service payment

发言人：Hua Yujing；建议约65秒；英文约129词。

### 逻辑点

同一家医院付款和接收；讲清送检、检测分支和独立付款。

### English 英文朗读 第1段

To keep this prototype manageable, we assume that the hospital paying for the test is also the designated receiving hospital. The collection hospital creates a record and generates the QR label once the transaction succeeds. After the receiving hospital approves the service, the collection hospital sends the sample to the assigned lab for testing. A sample that passes can then move to that hospital for receipt and use. A sample that fails cannot be transferred normally.

### 中文对应 第1段

为了控制原型的复杂度，我们假设支付检测费的医院就是指定接收医院。采血机构先创建记录，交易成功后生成二维码。接收医院确认服务后，采血机构将样本送到指定实验室检测。合格样本可以转移到该医院，由其确认接收并登记使用；不合格样本不能正常调拨。

### English 英文朗读 第2段

Payment is handled separately. Once testing is complete, the hospital can pay the lab zero point zero zero one Sepolia test ETH, even if the sample fails. An unpaid qualified sample can still move, and the fee can only be paid once. I'll now hand over to Wenjing to explain permissions and privacy.

### 中文对应 第2段

付款单独处理。检测完成后，即使样本不合格，医院仍可向实验室支付0.001 Sepolia测试ETH。合格样本未付款也能流转，每条记录的费用只能成功支付一次。下面交给Wenjing介绍权限与隐私。

### 指图与衔接

主流程必须说出采血机构送检。付款分支另讲，不要暗示付款是转移门槛。



## 第3页 Who can update a sample record?

发言人：Song Wenjing；建议约50秒；英文约106词。

### 逻辑点

先讲机构角色，再讲该记录指定机构，最后讲流程状态。

### English 英文朗读 第1段

Thank you, Yujing. This table shows what each institution is allowed to do. The collection hospital creates the record, assigns the lab and receiving hospital, and sends the sample. The assigned lab submits the test result and transfers qualified samples. The designated receiving hospital approves the service, pays the fee, confirms receipt and records use.

### 中文对应 第1段

谢谢Yujing。这张表说明各机构可以执行的操作。采血机构负责创建记录、指定实验室和接收医院，并送检；指定实验室提交检测结果并转移合格样本；指定接收医院确认服务、付款、确认接收和登记使用。

### English 英文朗读 第2段

For every workflow update, the contract checks three things: the caller's role, whether that institution is assigned to this record, and whether the current state allows the action. The administrator manages institution roles, but access to identity information requires separate authorization. This keeps responsibility for each record clear throughout the process.

### 中文对应 第2段

每次更新流程时，合约都会检查三点：调用人的角色、该机构是否属于这条记录，以及当前状态是否允许操作。管理员负责机构角色管理，但查看身份信息需要另外授权。这样可以明确整个流程中每条记录的责任归属。

### 指图与衔接

按表格逐行指。不要将机构角色当作身份查询授权。



## 第4页 A scan opens the sample record

发言人：Song Wenjing；建议约60秒；英文约114词。

### 逻辑点

扫码定位后分两条路径：公开链上读取和后台授权身份查询。

### English 英文朗读 第1段

When someone scans the QR label, our planned frontend opens the sample's record page. Public status and events come from Sepolia through an RPC node, while staff approve updates using MetaMask. Access to identity information follows a separate route through the Web API.

### 中文对应 第1段

用户扫描二维码后，规划中的前端会打开样本记录页。公开状态和事件通过RPC节点从Sepolia读取，员工使用MetaMask批准更新。身份信息查询则通过另一条路线进入Web API。

### English 英文朗读 第2段

Before returning any identity field, the API checks the staff session, institution membership, record assignment and permission for that specific field. For example, collection staff may be authorized to see a donor alias, while receiving-hospital staff may see a recipient alias. Both successful and denied requests are logged. Simply scanning a label or connecting a wallet grants no identity access. Long Yuan will now explain how the contract enforces the workflow.

### 中文对应 第2段

API在返回任何身份字段前，会检查员工会话、机构成员资格、记录归属和该字段的访问权限。例如，采血员工可获准查看供者别名，接收医院员工可获准查看受血者别名。成功和被拒的查询都会记入日志。仅扫描标签或连接钱包并不能获得身份访问权。下面由Long Yuan介绍合约如何执行流程规则。

### 指图与衔接

先指公开路径，再指身份查询路径。末句交给龙源。



## 第5页 Sample and payment states

发言人：Long Yuan；建议约55秒；英文约116词。

### 逻辑点

五个样本状态，接收为标志；检测结果限制流转，付款另行记录。

### English 英文朗读 第1段

Thank you, Wenjing. This slide shows how we keep sample movement and payment separate. The sample moves through five states: Created, InLab, Tested, Transferred and Transfused. The collection hospital sends it to the lab, the assigned lab tests and transfers it, and the receiving hospital confirms receipt before recording use. Receipt confirmation is stored as a flag, so we do not need an extra state.

### 中文对应 第1段

谢谢Wenjing。这页展示样本流转与付款如何分别记录。样本依次经历Created、InLab、Tested、Transferred和Transfused五个状态。采血机构送检，指定实验室检测并转移样本，接收医院确认接收后再登记使用。接收确认保存为一个标志，因此不需要额外新增状态。

### English 英文朗读 第2段

If the sample fails testing, it stays in Tested and cannot move further through the normal workflow. However, the completed testing service is still payable. On the payment side, we derive the labels pending approval, approved, payable and paid from the record. Payment can therefore happen after transfer, receipt or use.

### 中文对应 第2段

如果检测不合格，样本停留在Tested，不能继续正常流转，但已经完成的检测服务仍可付款。在付款这一侧，我们根据记录推导出待确认、已确认、可付款和已付款等标签。因此，费用可以在转移、接收或使用之后补付。

### 指图与衔接

左边讲样本，右边讲付款。明确receiptConfirmed不改变样本枚举。



## 第6页 Contract records and operations

发言人：Long Yuan；建议约55秒；英文约112词。

### 逻辑点

创建时固定双方和费用，其余字段按流程更新；说明函数调用人。

### English 英文朗读 第1段

This table connects the business actions to the contract functions. When a record is created, its lab, receiving hospital and fee are fixed. Other fields, such as the result, status and payment flag, change as the workflow progresses.

### 中文对应 第1段

这张表把业务操作与合约函数对应起来。创建记录时，实验室、接收医院和费用就会固定下来；结果、状态和付款标志等其他字段，则随着流程推进而更新。

### English 英文朗读 第2段

The collection hospital calls createDonation and sendToLab. The receiving hospital calls approveService before the lab can submit a result through recordTest. Only the assigned lab can transfer a qualified sample, and only the designated hospital can confirm receipt and record use. To pay, the hospital must provide the exact fee after approval and testing, and the record must still be unpaid. These conditions guide the frontend buttons, while the contract performs the actual checks.

### 中文对应 第2段

采血机构调用createDonation和sendToLab；接收医院先调用approveService，实验室才能通过recordTest提交结果。只有指定实验室可转移合格样本，只有指定医院可确认接收并登记使用。付款时必须已确认服务、已完成检测、尚未付款，并支付准确金额。前端按照这些条件显示按钮，真正的检查由合约执行。

### 指图与衔接

先讲固定字段，再按函数表说明调用人。不说整条记录永不修改。



## 第7页 Contract patterns and validation

发言人：Long Yuan；建议约60秒；英文约119词。

### 逻辑点

设计模式对应业务约束，准确说明已有测试和待验证范围。

### English 英文朗读 第1段

Our design uses a state machine to control the order of actions, role and record checks to control updates, and events to provide a shared audit history. For payment, the contract marks the record as paid before transferring the fee. If the transfer fails, the whole transaction rolls back and the hospital can try again.

### 中文对应 第1段

我们的设计使用状态机控制操作顺序，通过角色和记录归属检查控制更新，并用事件提供共享审计历史。付款时，合约先将记录标记为已付，再转出费用。如果转账失败，整笔交易会回退，医院可以重试。

### English 英文朗读 第2段

We independently ran forty local checks against the supplied v3 bytecode, and all passed. These included a different hospital with the same role being rejected, as well as payment rollback and retry. A read-only check also confirmed that the live Sepolia code matches the code tested locally. The historical receipt was unavailable from the public node. Next, Zhang Chenyu will explain the application architecture.

### 中文对应 第2段

我们针对交付的v3字节码独立执行了40项本地检查，全部通过。其中包括拒绝另一家具有相同角色的医院操作，以及付款回退与重试。只读核对也确认，Sepolia上的运行代码与本地测试代码一致。公开节点未返回历史交易回执。下面由Zhang Chenyu介绍应用架构。

### 指图与衔接

区分40项本地测试与原15项Sepolia混合检查。不要把本地交易哈希说成Sepolia交易。末句交给张宸语。



## 第8页 Project-specific Web3 architecture

发言人：Zhang Chenyu；建议约55秒；英文约115词。

### 逻辑点

从浏览器前端分出链上写、公开读和链下身份查询三条路径。

### English 英文朗读 第1段

Thank you, Long Yuan. Our frontend connects to the rest of the system through three paths. For an on-chain update, it asks MetaMask to sign the transaction and sends it through a Sepolia RPC node to the contract. For public information, it reads through RPC without requiring a transaction signature.

### 中文对应 第1段

谢谢Long Yuan。我们的前端通过三条路径连接系统其他部分。更新链上记录时，前端请求MetaMask签名，再通过Sepolia RPC节点把交易发送到合约。读取公开信息时，则直接通过RPC查询，无需交易签名。

### English 英文朗读 第2段

Identity queries go through the Web API instead. The backend checks the session, institution, record assignment and field permission before accessing the protected database. The browser never connects directly to that database, and private keys stay in the wallet. Connecting a wallet alone does not log someone into the backend. Throughout these interactions, the contract remains the source of truth for workflow and payment status.

### 中文对应 第2段

身份查询走Web API。后台检查会话、机构、记录归属和字段权限后，才访问受保护数据库。浏览器不能直接连接这个数据库，私钥始终留在钱包里。仅连接钱包也不等于登录后台。在这些交互中，流程与付款状态始终以合约记录为准。

### 指图与衔接

分别指三条连接，不画成合约连接后台的串行流程。



## 第9页 Web application and user interactions

发言人：Zhang Chenyu；建议约60秒；英文约121词。

### 逻辑点

建档成功再生成标签；区分采血送检、实验室检测、医院付款。

### English 英文朗读 第1段

Here are the two main interactions we plan to build. First, the collection hospital creates a record. Once the transaction succeeds, the frontend generates a QR label locally. It contains the network, contract address and numeric record index, so scanning it locates the public record without granting identity access.

### 中文对应 第1段

这里展示我们计划实现的两个主要交互。首先，采血机构创建记录。交易成功后，前端在本地生成二维码标签，其中包含网络、合约地址和数字记录索引，因此扫码可以定位公开记录，但不会授予身份访问权。

### English 英文朗读 第2段

The second interaction covers service approval, dispatch, testing and payment. The receiving hospital approves the service, the collection hospital sends the sample, and the assigned lab records the result. The receiving hospital can then pay the fee. The planned detail page displays sample status and payment status separately. The other pages support labels, lab operations, hospital actions and authorized identity queries. These pages are currently planned, and integration is our next step.

### 中文对应 第2段

第二个交互包含服务确认、送检、检测和付款：接收医院确认服务，采血机构送出样本，指定实验室提交结果，之后接收医院可以付款。规划中的详情页会分别显示样本状态与付款状态，其他页面支持标签、实验室操作、医院操作及授权身份查询。目前这些页面仍处于规划阶段，下一步是完成联调。

### 指图与衔接

必须区分两家医院：采血机构送检，接收医院确认服务和付款。



## 第10页 Validation and future improvement

发言人：Zhang Chenyu；建议约55秒；英文约119词。

### 逻辑点

前端端到端验证待做；AI只提供链下提示，结尾总结并邀请讨论。

### English 英文朗读 第1段

Finally, we plan to validate the complete application once the web components are connected. We will check the normal workflow and cases such as an incorrect institution, an early action, an invalid QR link, a repeated payment or an unauthorized identity request. We will also check that payment and sample movement remain independent.

### 中文对应 第1段

最后，在网页组件连接完成后，我们计划验证完整应用。除了正常流程，还会检查错误机构操作、提前操作、无效二维码链接、重复付款及身份越权等情况，并确认付款与样本流转仍然保持独立。

### English 英文朗读 第2段

As a future extension, AI could use fictional event histories to flag long delays, unusual payment timing or unusual creation rates. Staff would review the alerts. AI would not judge blood safety, approve payments or change blockchain records. Our contract tests are complete for the forty-check suite, while web integration and end-to-end testing remain ahead. Thank you for listening. We welcome your feedback on the design.

### 中文对应 第2段

作为后续扩展，AI可以根据虚构事件历史提示长时间延迟、异常付款时间或异常创建频率，再由员工复核。AI不会判断血液安全、批准付款或修改区块链记录。目前40项套件的合约测试已完成，网页联调和端到端测试仍需继续。感谢聆听，欢迎老师对设计提出建议。

### 指图与衔接

先指测试，再讲AI边界，最后停下邀请讨论。无需再交回Hua另加重复总结。


