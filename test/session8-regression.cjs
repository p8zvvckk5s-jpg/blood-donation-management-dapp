// Independent local regression against the exact bytecode supplied by Long Yuan.
// No Sepolia transaction, private key, API credential or external RPC is used.
const fs=require('fs'), path=require('path'), crypto=require('crypto'), assert=require('assert/strict');
const deps=process.env.SESSION8_DEPS;
const load=n=>deps?require(path.join(deps,n)):require(n);
const {ethers}=load('ethers'), ganache=load('ganache'), solc=load('solc');
const root=process.argv[2]||process.cwd();
const ABI=JSON.parse(fs.readFileSync(path.join(root,'build/BloodDonation.abi.json'),'utf8'));
const bytecode=fs.readFileSync(path.join(root,'build/BloodDonation_v3.bytecode.txt'),'utf8').trim();
const source=fs.readFileSync(path.join(root,'contracts/BloodDonation.sol'),'utf8');
const FEE=10n**15n, hash=s=>ethers.keccak256(ethers.toUtf8Bytes(s));
const evidence={schema:1,suite:'Independent v3 local bytecode regression',environment:'In-process Ganache, Shanghai hardfork, no public-network writes',startedAt:new Date().toISOString(),sourceSha256:crypto.createHash('sha256').update(source).digest('hex'),creationBytecodeKeccak256:ethers.keccak256(bytecode.startsWith('0x')?bytecode:'0x'+bytecode),artifactCompiler:'Supplied artifact reported as solc 0.8.20; main contract bytecode is not recompiled by this suite',fixtureCompiler:solc.version(),checks:[]};
let c,provider,g,owner,h,h2,lab,lab2,recv,recv2,outsider,serial=0;
async function tx(p){const r=await(await p).wait();assert.equal(r.status,1);return r;}
async function check(name,fn){try{const detail=await fn();evidence.checks.push({name,passed:true,detail:detail||null});console.log('PASS '+name);}catch(e){evidence.checks.push({name,passed:false,error:e.shortMessage||e.message});console.log('FAIL '+name+': '+(e.shortMessage||e.message));}}
async function reject(fn,reason){let caught;try{await fn();}catch(e){caught=e;}assert(caught,'Expected rejection: '+reason);const msg=[caught.reason,caught.shortMessage,caught.message,JSON.stringify(caught.info||{})].join(' ');assert(msg.includes(reason),'Wrong rejection: '+msg);return {expectedRevert:reason};}
async function create(overrides={}){await tx(c.connect(h).createDonation(hash('SYN-'+(++serial)),hash('synthetic-record'),overrides.lab||await lab.getAddress(),overrides.receiver||await recv.getAddress(),overrides.fee||FEE));return await c.donationCount();}
async function approved(id){await tx(c.connect(recv).approveService(id));}
async function tested(id,q=true){await approved(id);await tx(c.connect(h).sendToLab(id));await tx(c.connect(lab).recordTest(id,hash('synthetic-result'),q));}
async function balance(addr){return BigInt(await g.request({method:'eth_getBalance',params:[addr,'latest']}));}
async function main(){
 g=ganache.provider({logging:{quiet:true},wallet:{totalAccounts:10,defaultBalance:100},chain:{hardfork:'shanghai',chainId:1337}});
 const buffered={request:async args=>{const result=await g.request(args);return args.method==='eth_estimateGas'?ethers.toQuantity(BigInt(result)*2n+50000n):result;}};
 provider=new ethers.BrowserProvider(buffered);provider.pollingInterval=10;
 [owner,h,h2,lab,lab2,recv,recv2,outsider]=await Promise.all([...Array(8)].map((_,i)=>provider.getSigner(i)));
 c=await new ethers.ContractFactory(ABI,bytecode,owner).deploy();await c.waitForDeployment();
 const runtime=await provider.getCode(await c.getAddress());evidence.deployedRuntimeSha256=crypto.createHash('sha256').update(Buffer.from(runtime.slice(2),'hex')).digest('hex');
 for(const [w,r]of [[h,1],[h2,1],[lab,2],[lab2,2],[recv,3],[recv2,3]])await tx(c.setRole(await w.getAddress(),r));
 const a=await create();
 await check('Creation binds institutions and immutable fee',async()=>{const d=await c.getDonation(a);assert.equal(d.hospital,await h.getAddress());assert.equal(d.lab,await lab.getAddress());assert.equal(d.receiver,await recv.getAddress());assert.equal(d.feeWei,FEE);assert.equal(d.status,0n);assert(!d.paid);});
 await check('Getter ABI contains exactly 15 tuple fields',async()=>assert.equal(ABI.find(x=>x.name==='getDonation').outputs[0].components.length,15));
 await check('Unknown record rejected',()=>reject(()=>c.getDonation(999999),'no such donation'));
 await check('Unregistered caller cannot create',()=>reject(()=>c.connect(outsider).createDonation.staticCall(hash('unauth'),hash('r'),lab.address,recv.address,FEE),'not hospital'));
 await check('Duplicate business sample id rejected',()=>reject(()=>c.connect(h).createDonation.staticCall(hash('SYN-1'),hash('r'),lab.address,recv.address,FEE),'donation id already used'));
 await check('Zero business sample id rejected',()=>reject(()=>c.connect(h).createDonation.staticCall(ethers.ZeroHash,hash('r'),lab.address,recv.address,FEE),'donation id required'));
 await check('Zero record hash rejected',()=>reject(()=>c.connect(h).createDonation.staticCall(hash('z'),ethers.ZeroHash,lab.address,recv.address,FEE),'record hash required'));
 await check('Unregistered lab rejected',()=>reject(()=>c.connect(h).createDonation.staticCall(hash('z'),hash('r'),outsider.address,recv.address,FEE),'lab not registered'));
 await check('Unregistered receiver rejected',()=>reject(()=>c.connect(h).createDonation.staticCall(hash('z'),hash('r'),lab.address,outsider.address,FEE),'receiver not registered'));
 await check('Zero fee rejected',()=>reject(()=>c.connect(h).createDonation.staticCall(hash('z'),hash('r'),lab.address,recv.address,0),'fee required'));
 await check('Same-role wrong hospital cannot send another record',()=>reject(()=>c.connect(h2).sendToLab.staticCall(a),'not your donation'));
 await check('Same-role wrong receiver cannot approve',()=>reject(()=>c.connect(recv2).approveService.staticCall(a),'not your case'));
 await check('Testing before dispatch rejected',()=>reject(()=>c.connect(lab).recordTest.staticCall(a,hash('r'),true),'bad state'));
 await tx(c.connect(h).sendToLab(a));
 await check('Testing before service approval rejected',()=>reject(()=>c.connect(lab).recordTest.staticCall(a,hash('r'),true),'service not approved'));
 await check('Approval allowed after dispatch but before testing',async()=>{await approved(a);assert((await c.getDonation(a)).serviceApproved);});
 await check('Duplicate approval rejected',()=>reject(()=>c.connect(recv).approveService.staticCall(a),'already approved'));
 await check('Same-role wrong laboratory cannot submit a result',()=>reject(()=>c.connect(lab2).recordTest.staticCall(a,hash('r'),true),'not your lab task'));
 await check('Zero result commitment rejected',()=>reject(()=>c.connect(lab).recordTest.staticCall(a,ethers.ZeroHash,true),'result hash required'));
 await check('Payment before completed test rejected',()=>reject(()=>c.connect(recv).payServiceFee.staticCall(a,{value:FEE}),'test not completed'));
 await tx(c.connect(lab).recordTest(a,hash('qualified'),true));
 await check('Same-role wrong receiver payment hits record-assignment guard',async()=>{assert.equal(await c.roleOf(recv2.address),3n);const before=await c.getDonation(a);const labBefore=await balance(lab.address);await reject(()=>c.connect(recv2).payServiceFee.staticCall(a,{value:FEE}),'not your case');const after=await c.getDonation(a);assert.equal(after.paid,before.paid);assert.equal(await balance(lab.address),labBefore);return {callerRole:'ReceiverHospital',expectedRevert:'not your case',paidUnchanged:true,labBalanceUnchanged:true};});
 await check('Underpayment rejected',()=>reject(()=>c.connect(recv).payServiceFee.staticCall(a,{value:FEE-1n}),'wrong amount'));
 await check('Overpayment rejected',()=>reject(()=>c.connect(recv).payServiceFee.staticCall(a,{value:FEE+1n}),'wrong amount'));
 await check('Unpaid qualified sample can transfer to fixed receiver',async()=>{await tx(c.connect(lab).transferUnit(a));const d=await c.getDonation(a);assert.equal(d.status,3n);assert.equal(d.receiver,recv.address);assert(!d.paid);});
 await check('Same-role wrong receiver cannot confirm receipt',()=>reject(()=>c.connect(recv2).confirmReceipt.staticCall(a),'not your case'));
 await check('Use before receipt rejected',()=>reject(()=>c.connect(recv).markTransfused.staticCall(a,hash('p')),'receipt not confirmed'));
 await check('Receipt sets flag without advancing sample enum',async()=>{await tx(c.connect(recv).confirmReceipt(a));const d=await c.getDonation(a);assert(d.receiptConfirmed);assert.equal(d.status,3n);});
 await check('Duplicate receipt rejected',()=>reject(()=>c.connect(recv).confirmReceipt.staticCall(a),'receipt already confirmed'));
 await check('Zero patient reference rejected',()=>reject(()=>c.connect(recv).markTransfused.staticCall(a,ethers.ZeroHash),'patient ref required'));
 await check('Use stores a salted synthetic reference',async()=>{const salt=ethers.hexlify(crypto.randomBytes(32));const ref=ethers.keccak256(ethers.AbiCoder.defaultAbiCoder().encode(['bytes32','string'],[salt,'SYNTHETIC-RECIPIENT-04']));await tx(c.connect(recv).markTransfused(a,ref));const d=await c.getDonation(a);assert.equal(d.status,4n);assert.equal(d.patientRef,ref);return {commitmentScheme:'keccak256(abi.encode(bytes32 randomSalt,string syntheticAlias))',containsRealIdentity:false};});
 await check('Late payment after use settles exact fee once',async()=>{const before=await balance(lab.address);const receipt=await tx(c.connect(recv).payServiceFee(a,{value:FEE}));assert.equal(await balance(lab.address)-before,FEE);assert((await c.getDonation(a)).paid);assert(receipt.logs.some(l=>{try{return c.interface.parseLog(l)?.name==='ServiceFeePaid';}catch{return false;}}));assert.equal(await balance(await c.getAddress()),0n);return {feeWei:FEE.toString(),txHash:receipt.hash,network:'local'};});
 await check('Duplicate payment rejected with no double settlement',async()=>{const before=await balance(lab.address);await reject(()=>c.connect(recv).payServiceFee.staticCall(a,{value:FEE}),'fee already paid');assert.equal(await balance(lab.address),before);});
 await check('Duplicate use rejected',()=>reject(()=>c.connect(recv).markTransfused.staticCall(a,hash('p')),'bad state'));
 const failed=await create();await tested(failed,false);
 await check('Failed test blocks normal transfer',()=>reject(()=>c.connect(lab).transferUnit.staticCall(failed),'unit not qualified'));
 await check('Failed test remains payable without changing sample status',async()=>{const before=await balance(lab.address);await tx(c.connect(recv).payServiceFee(failed,{value:FEE}));const d=await c.getDonation(failed);assert.equal(d.status,2n);assert(!d.qualified&&d.paid);assert.equal(await balance(lab.address)-before,FEE);});
 await check('Only owner can manage institution roles',()=>reject(()=>c.connect(h).setRole.staticCall(outsider.address,3),'not owner'));
 await check('Role-filtered ids do not replace publicly readable records',async()=>{const ids=await c.connect(h).getDonationIdsByRole();assert(ids.includes(a));assert.equal((await c.connect(recv2).getDonationIdsByRole()).length,0);assert.equal((await c.connect(outsider).getDonation(a)).donationId,hash('SYN-1'));});
 const secondFee=await create({fee:FEE*2n});await tested(secondFee);
 await check('Per-record fee snapshot prevents using a different record fee',async()=>{await reject(()=>c.connect(recv).payServiceFee.staticCall(secondFee,{value:FEE}),'wrong amount');await tx(c.connect(recv).payServiceFee(secondFee,{value:FEE*2n}));assert((await c.getDonation(secondFee)).paid);assert.equal((await c.getDonation(a)).feeWei,FEE);});
 // A controlled receiving contract tests the external transfer failure and retry.
 const fixture='pragma solidity ^0.8.20; interface Target { function recordTest(uint256,bytes32,bool) external; } contract TestLab { bool public rejectFunds=true; function allowFunds() external {rejectFunds=false;} function report(address t,uint256 id) external {Target(t).recordTest(id,bytes32(uint256(1)),true);} receive() external payable {require(!rejectFunds,"fixture reject");} }';
 const input={language:'Solidity',sources:{'TestLab.sol':{content:fixture}},settings:{evmVersion:'shanghai',optimizer:{enabled:true,runs:200},outputSelection:{'*':{'*':['abi','evm.bytecode.object']}}}};
 const compiled=JSON.parse(solc.compile(JSON.stringify(input)));if(compiled.errors?.some(e=>e.severity==='error'))throw new Error(JSON.stringify(compiled.errors));
 const f=compiled.contracts['TestLab.sol'].TestLab;
 const fl=await new ethers.ContractFactory(f.abi,f.evm.bytecode.object,owner).deploy();await fl.waitForDeployment();await tx(c.setRole(await fl.getAddress(),2));
 const rejectId=await create({lab:await fl.getAddress()});await approved(rejectId);await tx(c.connect(h).sendToLab(rejectId));await tx(fl.report(await c.getAddress(),rejectId));
 await check('Failed external payment transaction rolls back paid, balances and events',async()=>{let receipt;try{await tx(c.connect(recv).payServiceFee(rejectId,{value:FEE,gasLimit:300000}));}catch(e){receipt=e.receipt;}assert(receipt,'Expected reverted transaction receipt');assert.equal(receipt.status,0);assert.equal(receipt.logs.length,0);assert(!(await c.getDonation(rejectId)).paid);assert.equal(await balance(await fl.getAddress()),0n);assert.equal(await balance(await c.getAddress()),0n);return {txHash:receipt.hash,status:0,logs:0,paid:false,network:'local'};});
 await check('Retry after receiver accepts funds succeeds',async()=>{await tx(fl.allowFunds());await tx(c.connect(recv).payServiceFee(rejectId,{value:FEE,gasLimit:300000}));assert((await c.getDonation(rejectId)).paid);assert.equal(await balance(await fl.getAddress()),FEE);});
 await check('Assigned hospital role revocation prevents later workflow actions',async()=>{const id=await create();await tx(c.setRole(h.address,0));await reject(()=>c.connect(h).sendToLab.staticCall(id),'not hospital');await tx(c.setRole(h.address,1));});
}
main().catch(e=>{evidence.fatal=e.shortMessage||e.message;console.error(evidence.fatal);process.exitCode=1;}).finally(async()=>{evidence.finishedAt=new Date().toISOString();evidence.passed=evidence.checks.filter(x=>x.passed).length;evidence.failed=evidence.checks.filter(x=>!x.passed).length;evidence.total=evidence.checks.length;const dir=path.join(root,'test/results');fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'local-v3-regression.json'),JSON.stringify(evidence,null,2)+'\n');console.log(JSON.stringify({passed:evidence.passed,failed:evidence.failed,total:evidence.total,fatal:evidence.fatal||null}));if(evidence.failed)process.exitCode=1;if(g)await g.disconnect();});
