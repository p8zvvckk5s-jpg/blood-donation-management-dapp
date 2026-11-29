# Session 8 全组逐页讲稿与中文理解

2026年12月2日设计展示。共10页。仅朗读英文正文，中文、逻辑和指图提示用于理解和练习。

计划讲解约9分20秒，包含换人时间需以全组实测为准。展示总时段10–15分钟，余下时间讨论。



## 第1页 Blood Donation Process Management

发言人：Hua Yujing；建议约45秒；英文约87词。

### 逻辑点

开场介绍项目，回应老师关于标签、隐私和付款的三点意见。

### 英文朗读

Good evening, Professor and everyone. I am Hua Yujing from Group Two. Our project is Blood Donation Process Management. Following your feedback, we have refined three parts of our design. A QR label will link a sample container to its digital record. Identity information will stay off chain, with access limited to authorized staff. The designated receiving hospital will pay the assigned laboratory for an approved testing service. We will use Ethereum Sepolia. Today we will explain the workflow, privacy controls, smart contract design and application architecture.

### 对应中文

老师、同学们晚上好。我是第二组的Hua Yujing，我们的项目是血液捐赠流程管理。根据您的反馈，我们细化了三部分设计：二维码标签关联样本容器与数字记录；身份信息保存在链下，仅向授权员工开放；指定接收医院向指定实验室支付已确认的检测服务费。我们使用Ethereum Sepolia，接下来介绍业务流程、隐私控制、合约设计和应用架构。

### 指图与衔接

先介绍主题，再依次指三项改进。讲完翻到第2页。



## 第2页 Business workflow and service payment

发言人：Hua Yujing；建议约65秒；英文约119词。

### 逻辑点

同一家医院付款和接收；讲清送检、检测分支和独立付款。

### 英文朗读

For this prototype, the payer and designated receiving hospital are the same institution. The collection hospital creates a record and generates a QR label after confirmation. The designated hospital approves the service. The collection hospital sends the sample to the assigned lab, which records the test result. A qualified sample can move to the designated hospital for receipt and use. A failed sample cannot be transferred normally. Payment follows a separate path. After testing, the hospital can pay zero point zero zero one Sepolia test ETH, whether the result passes or fails. Unpaid qualified samples can still move, and successful payment cannot repeat. We use synthetic data and do not support reassignment. Wenjing will now explain permissions and privacy.

### 对应中文

本轮原型的付款医院就是指定接收医院。采血机构创建记录，交易确认后生成二维码；指定医院确认服务；采血机构将样本送到指定实验室，实验室提交检测结果。合格样本可转移至指定医院，由其确认接收并登记使用；不合格样本禁止正常调拨。付款独立处理：检测完成后，无论合格与否，医院均可支付0.001 Sepolia测试ETH。合格样本未付款也能流转，成功付款不能重复。全部使用虚构数据，不支持改派。接下来由Wenjing介绍权限和隐私。

### 指图与衔接

主流程必须说出采血机构送检。付款分支另讲，不要暗示付款是转移门槛。



## 第3页 Who can update a sample record?

发言人：Song Wenjing；建议约50秒；英文约102词。

### 逻辑点

先讲机构角色，再讲该记录指定机构，最后讲流程状态。

### 英文朗读

Each institution has a different responsibility. The collection hospital creates the record, binds the lab and receiving hospital, and sends its own sample for testing. The assigned laboratory records the result after service approval and transfers only qualified samples. The designated receiving hospital approves the service, pays after testing, confirms receipt and records use. The contract checks the caller's role, the institution assigned to that record and the workflow state. The administrator manages organization roles. This does not automatically grant access to identity information. A failed test blocks normal transfer, while completed testing remains payable. Payment and sample movement are tracked separately.

### 对应中文

每类机构承担不同责任：采血机构建档、绑定实验室和接收医院并送检；指定实验室在服务确认后录入结果，只转移合格样本；指定接收医院确认服务、检测后付款、确认收货并登记使用。合约同时检查调用人角色、该记录指定机构和流程状态。管理员管理机构角色，但不会自动获得身份访问权。不合格样本不能正常调拨，完成的检测仍可付款，支付与样本流转分别记录。

### 指图与衔接

按表格逐行指。不要将机构角色当作身份查询授权。



## 第4页 A scan opens the sample record

发言人：Song Wenjing；建议约60秒；英文约108词。

### 逻辑点

扫码定位后分两条路径：公开链上读取和后台授权身份查询。

### 英文朗读

A QR label opens our project's record page. The browser reads public status and events through a Sepolia RPC node. Staff authorize updates through MetaMask. Identity lookup follows a separate route. The Web API checks the staff session, active institution membership, record assignment and field-level grant. It then queries the protected database and returns only permitted fields. Collection staff may receive an authorized donor alias, while receiving-hospital staff may receive an authorized recipient alias. Denied requests return no identity fields. Both outcomes are logged. QR possession and wallet connection alone grant no identity access. This is our proposed backend design. Next, Long Yuan will explain the contract-level rules.

### 对应中文

二维码打开项目记录页，浏览器通过Sepolia RPC读取公开状态和事件，员工通过MetaMask授权更新。身份查询走另一条路线：Web API检查员工会话、有效机构成员资格、记录归属及字段级授权，再查询受保护数据库，只返回允许字段。采血员工可按授权查看供者别名，接收医院员工可按授权查看受血者别名。拒绝请求不返回身份字段，成功和拒绝均记日志。持有二维码或连接钱包都不能单独获得身份访问权。这是拟实现的后台设计，下面由Long Yuan讲合约规则。

### 指图与衔接

先指公开路径，再指身份查询路径。末句交给龙源。



## 第5页 Sample and payment states

发言人：Long Yuan；建议约55秒；英文约108词。

### 逻辑点

五个样本状态，接收为标志；检测结果限制流转，付款另行记录。

### 英文朗读

We track sample movement and payment as separate dimensions. The sample has five states: Created, InLab, Tested, Transferred and Transfused. The collection hospital sends the sample. The assigned lab records the result and transfers a qualified unit. The designated hospital confirms receipt and records use. Receipt confirmation sets a flag rather than adding another state. A failed result leaves the sample in Tested and blocks normal transfer. The completed test can still be paid for. The payment view shows pending approval, approved, payable and paid. These are derived conditions, not a second stored enum. Unpaid qualified records may move, and payment remains possible after transfer, receipt or use.

### 对应中文

样本流转和付款分开记录。样本有Created、InLab、Tested、Transferred、Transfused五个状态。采血机构送检，指定实验室提交结果并转移合格样本，指定医院确认接收和登记使用。接收确认是布尔标志，不新增状态。不合格样本停留在Tested并禁止正常调拨，但完成的检测仍可付款。付款展示待确认、已确认、可付款和已付款，这是派生条件而非另存枚举。合格记录欠付也可流转，转移、接收或使用后仍能补付。

### 指图与衔接

左边讲样本，右边讲付款。明确receiptConfirmed不改变样本枚举。



## 第6页 Contract records and operations

发言人：Long Yuan；建议约55秒；英文约109词。

### 逻辑点

创建时固定双方和费用，其余字段按流程更新；说明函数调用人。

### 英文朗读

Each record binds its collection hospital, lab, receiver and fee. The lab, receiver and fee stay fixed after creation. Workflow fields change as authorized actions succeed. The collection hospital calls createDonation and sendToLab. The designated receiver calls approveService before the lab can call recordTest. Only the assigned lab can transfer a qualified sample. Only the designated receiver can confirm receipt and record use. Payment requires completed testing, prior approval, an unpaid record and the exact fee. The receiver pays the lab directly. A record lookup returns fifteen fields. The internal numeric index is different from the business donation identifier. Frontend buttons follow these rules, and the contract enforces them.

### 对应中文

每条记录绑定采血机构、实验室、接收医院和费用，实验室、接收医院及费用在创建后固定，其余流程字段随合法操作更新。采血机构调用建档和送检；指定接收医院先确认服务，实验室才能提交检测。只有指定实验室可转移合格样本，只有指定医院可确认接收和使用。付款要求已经确认、检测完成、未付和金额准确，由医院直接付给实验室。查询返回15个字段，内部数字索引不同于业务编号。前端按条件显示按钮，真正限制由合约执行。

### 指图与衔接

先讲固定字段，再按函数表说明调用人。不说整条记录永不修改。



## 第7页 Contract patterns and validation

发言人：Long Yuan；建议约60秒；英文约109词。

### 逻辑点

设计模式对应业务约束，准确说明已有测试和待验证范围。

### 英文朗读

Four design patterns support these rules. The state machine controls sequence. Role and record assignment control updates. Events provide an auditable history. Checks-effects-interactions sets paid before transferring the fee. Failure reverts the transaction and permits retry. We independently ran forty local checks against the supplied v3 bytecode. All passed, including same-role institution rejection, payment rollback and retry. A read-only check confirmed that the live Sepolia runtime matches the locally tested runtime. The earlier fifteen-check smoke report is retained separately. The public RPC did not return the historical receipt, so runtime verification and receipt verification remain distinct. Next, Zhang Chenyu will explain how the web application connects to the contract.

### 对应中文

四个模式支持这些规则：状态机控制顺序；角色与记录归属控制更新；事件提供可审计历史；检查、更新、交互顺序先置paid再转账，失败则回退并允许重试。我们针对交付的v3字节码独立执行40项本地检查，全部通过，包含同角色错机构、付款回退与重试。只读核对确认Sepolia运行字节码与本地测试对象一致。原15项冒烟报告另外保留。公开RPC未返回历史回执，因此运行字节码验证与回执验证要分开。下面由Zhang Chenyu介绍网页如何连接合约。

### 指图与衔接

区分40项本地测试与原15项Sepolia混合检查。不要把本地交易哈希说成Sepolia交易。末句交给张宸语。



## 第8页 Project-specific Web3 architecture

发言人：Zhang Chenyu；建议约55秒；英文约111词。

### 逻辑点

从浏览器前端分出链上写、公开读和链下身份查询三条路径。

### 英文朗读

The frontend connects three paths. For on-chain updates, it requests a MetaMask signature, sends the transaction through a Sepolia RPC node, and waits for the contract result. Public reads go directly from the frontend through RPC, without a transaction signature. Protected identity requests go from the frontend to our Web API. The backend checks the session, institution, record assignment and field-level grant before querying the database and returning allowed fields. The browser never connects directly to the private database. MetaMask stays in the browser environment, and private keys never enter our backend. A wallet connection alone is not a backend login. The contract remains the authority for workflow and payment state.

### 对应中文

前端连接三条路径。链上更新先请求MetaMask签名，通过Sepolia RPC提交交易并等待结果；公开读取直接通过RPC，无需交易签名；身份查询走Web API，后台检查会话、机构、记录归属和字段授权后再访问数据库。浏览器不能直连私有数据库。MetaMask在浏览器端，私钥不进入后台；连接钱包本身不等于后台登录。流程和付款状态以合约为准。

### 指图与衔接

分别指三条连接，不画成合约连接后台的串行流程。



## 第9页 Web application and user interactions

发言人：Zhang Chenyu；建议约60秒；英文约113词。

### 逻辑点

建档成功再生成标签；区分采血送检、实验室检测、医院付款。

### 英文朗读

The first interaction is create and label. After the collection hospital's creation transaction succeeds, the frontend generates the QR locally. It contains the network, contract address and numeric record index. A scan locates the public record and grants no identity access. The second interaction is approve, send, test and pay. The designated receiving hospital approves the service. The collection hospital sends the sample to the assigned lab. That lab records the result, and the receiving hospital may then pay the fee. Our planned detail page shows sample and payment status separately. Other planned views cover labels, lab operations, hospital actions and authorized identity lookup. These are page designs, not a connected running frontend.

### 对应中文

第一个交互是建档和标签：采血机构创建交易成功后，前端本地生成二维码，内容是网络、合约地址和数字记录索引。扫码定位公开记录，不授予身份访问权。第二个交互是确认、送检、检测、付款：指定接收医院确认，采血机构送检，指定实验室提交结果，接收医院随后可付款。规划详情页分开展示样本与付款状态，另有标签、实验室操作、医院操作和授权身份查询页面。它们目前是设计，还没有联通运行前端。

### 指图与衔接

必须区分两家医院：采血机构送检，接收医院确认服务和付款。



## 第10页 Validation and future improvement

发言人：Zhang Chenyu；建议约55秒；英文约111词。

### 逻辑点

前端端到端验证待做；AI只提供链下提示，结尾总结并邀请讨论。

### 英文朗读

Our next validation will connect the frontend and backend to the contract. We will test the normal workflow, wrong institutions, early actions, invalid QR links, incorrect or repeated payments and unauthorized identity requests. We will also verify that unpaid qualified samples can move and that failed tests remain payable. One optional AI extension would flag unusual state durations, payment delays or creation rates using synthetic event histories. Staff would review each alert. AI would not judge blood safety, approve payments or change chain state. The contract package is available, while web integration and end-to-end tests remain future work. This completes our detailed design. We welcome your feedback before the implementation review.

### 对应中文

下一步验证将前端和后台与合约连接，测试正常流程、错误机构、提前操作、无效二维码、错误或重复付款、身份越权，并检查欠付合格样本可流转和不合格检测仍可付款。可选AI方向是根据虚构事件历史提示异常停留时间、付款延迟或创建频率，由员工复核。AI不判断血液安全，不批准付款，不改变链上状态。合约交付包已有，网页联调和端到端测试待做。详细设计介绍完毕，欢迎老师在实现检查前提出建议。

### 指图与衔接

先指测试，再讲AI边界，最后停下邀请讨论。无需再交回Hua另加重复总结。


