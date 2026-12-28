(()=>{
"use strict";
const byId=id=>document.getElementById(id);
const names={maya:"Maya",omar:"Omar"};
const scopes={support:["order:read","ticket:create"],read:["order:read"]};
const reasons={"not-suitable":"Item not suitable",defect:"Item defective","changed-mind":"Changed mind"};
const simulationDate=Date.UTC(2025,0,15);
const day=86400000;
const policy={id:"POL-REFUND",revision:"2025-01-01",windowDays:30,keywords:["refund","return","eligibility","order"],text:"Delivered orders can request a review within 30 days of delivery, inclusive. Previously refunded and undelivered orders are ineligible. A review ticket may request at most the paid amount. Customer confirmation is required. A ticket does not issue a refund."};
const docs=[policy,{id:"POL-SHIPPING",revision:"2025-01-01",keywords:["shipping","delivery","tracking"],text:"Pending orders are not yet delivered. Use the current order record for delivery status."}];
const initialOrders=()=>[
{id:"A-1001",owner:"maya",item:"Travel mug",cents:8450,status:"delivered",delivered:"2025-01-08",refunded:false,revision:1},
{id:"A-1002",owner:"maya",item:"Canvas tote",cents:3200,status:"delivered",delivered:"2024-12-01",refunded:false,revision:1},
{id:"A-1003",owner:"maya",item:"Desk lamp",cents:6250,status:"pending",delivered:null,refunded:false,revision:1},
{id:"B-2001",owner:"omar",item:"Notebook set",cents:2600,status:"delivered",delivered:"2024-12-16",refunded:false,revision:1},
{id:"B-2002",owner:"omar",item:"Water bottle",cents:4200,status:"delivered",delivered:"2025-01-10",refunded:true,revision:1}
];
const currency=cents=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(cents/100);
const createMockServer=()=>{
let orders=initialOrders(),sessions=new Map(),tickets=new Map(),approvals=new Map(),operations=new Map(),serial=0,events=[];
const audit=(actor,stage,outcome,message)=>{events.push({actor,stage,outcome,message,number:events.length+1});if(events.length>160)events.shift()};
const reject=(actor,stage,message)=>{audit(actor,stage,"deny",message);return {ok:false,message}};
const sessionFor=token=>sessions.get(token);
const scoped=(token,scope,stage)=>{
const s=sessionFor(token);
if(!s||!s.scopes.includes(scope))return reject(s?.actor??null,stage,"Permission denied: required scope is not present.");
return {ok:true,session:s};
};
const owned=(token,id,scope,stage)=>{
const permission=scoped(token,scope,stage);
if(!permission.ok)return permission;
const s=permission.session;
if(typeof id!=="string"||!(/^[AB]-\d{4}$/.test(id)))return reject(s.actor,stage,"Invalid order identifier or inaccessible order.");
const order=orders.find(o=>o.id===id&&o.owner===s.actor);
if(!order)return reject(s.actor,stage,"Order unavailable: not found or outside this session's ownership scope.");
return {ok:true,s,order};
};
const eligible=o=>{
if(o.refunded)return {ok:false,message:"Order has already been refunded."};
if(o.status!=="delivered"||!o.delivered)return {ok:false,message:"Order is not delivered."};
const days=Math.floor((simulationDate-Date.parse(o.delivered+"T00:00:00Z"))/day);
if(!Number.isFinite(days)||days<0||days>policy.windowDays)return {ok:false,message:"Delivery is outside the 30-day eligibility window."};
return {ok:true,days,cents:o.cents};
};
const publicOrder=o=>({id:o.id,item:o.item,cents:o.cents,status:o.status,delivered:o.delivered,refunded:o.refunded,revision:o.revision});
return Object.freeze({
open(actor,mode){if(!Object.hasOwn(names,actor)||!Object.hasOwn(scopes,mode))throw new Error("Invalid demo session");const token="SESSION-"+(++serial);sessions.set(token,{actor,scopes:[...scopes[mode]]});return token},
close(token){sessions.delete(token);for(const [id,a] of approvals)if(a.token===token)approvals.delete(id)},
discard(token,approvalId){if(approvals.get(approvalId)?.token===token)approvals.delete(approvalId)},
read(token,id){const x=owned(token,id,"order:read","Order tool");if(!x.ok)return x;audit(x.s.actor,"Order tool","allow","Returned the current order in this customer's scope.");return {ok:true,order:publicOrder(x.order)}},
retrieve(token,query){const s=sessionFor(token);if(!s)return {ok:false,message:"Invalid demo session."};const terms=new Set(query.toLowerCase().split(/[^a-z]+/).filter(Boolean));const ranked=docs.map(d=>({id:d.id,revision:d.revision,text:d.text,score:d.keywords.filter(k=>terms.has(k)).length})).filter(d=>d.score>0).sort((a,b)=>b.score-a.score);audit(s.actor,"RAG retrieval","allow","Ranked public synthetic policy documents by matching keywords.");return {ok:true,docs:ranked}},
evaluate(token,id,reason){const x=owned(token,id,"order:read","Policy gate");if(!x.ok)return x;if(!Object.hasOwn(reasons,reason))return reject(x.s.actor,"Policy gate","Invalid request reason.");const check=eligible(x.order);if(!check.ok)return reject(x.s.actor,"Policy gate",check.message);audit(x.s.actor,"Policy gate","allow","Delivered "+check.days+" days ago; eligible for a review up to "+currency(check.cents)+".");if(!x.s.scopes.includes("ticket:create"))return reject(x.s.actor,"Write scope","Read allowed; ticket creation is not authorized.");const key=x.s.actor+":"+id+":refund";const approvalId="PROPOSAL-"+(++serial);const proposal={approvalId,token,actor:x.s.actor,orderId:id,reason,cents:check.cents,revision:x.order.revision,policyRevision:policy.revision,key,approved:false};approvals.set(approvalId,proposal);audit(x.s.actor,"Model proposal (simulated)","allow","Proposed a review ticket; waiting for an explicit confirmation.");return {ok:true,proposal:{approvalId,orderId:id,reason,cents:check.cents,revision:x.order.revision,days:check.days}}},
approve(token,approvalId){const a=approvals.get(approvalId),s=sessionFor(token);if(!s||!a||a.token!==token||a.actor!==s.actor)return reject(s?.actor??null,"Approval","Approval is missing or does not belong to this session.");a.approved=true;audit(s.actor,"Approval","allow","Confirmed this exact proposal only.");return {ok:true}},
create(token,approvalId){const a=approvals.get(approvalId),s=sessionFor(token);if(!s||!a||a.token!==token||a.actor!==s.actor||!a.approved)return reject(s?.actor??null,"Ticket tool","Explicit confirmation of this proposal is required.");const x=owned(token,a.orderId,"ticket:create","Ticket tool");if(!x.ok)return x;const prior=operations.get(a.key);if(prior){if(prior.reason!==a.reason||prior.cents!==a.cents||prior.revision!==a.revision)return reject(s.actor,"Idempotency","A review ticket already exists for this order with a different approved payload; no new ticket created.");audit(s.actor,"Idempotency","allow","Existing ticket returned; no second write.");return {ok:true,ticket:prior.ticket,duplicate:true}}const check=eligible(x.order);if(!check.ok||x.order.revision!==a.revision||check.cents!==a.cents||a.policyRevision!==policy.revision)return reject(s.actor,"Ticket tool","Order or eligibility changed after proposal; evaluate again before approving.");const ticket={id:"T-"+(tickets.size+1).toString().padStart(3,"0"),actor:s.actor,orderId:a.orderId,cents:a.cents,reason:a.reason,status:"Pending local review"};tickets.set(ticket.id,ticket);operations.set(a.key,{ticket,reason:a.reason,cents:a.cents,revision:a.revision});audit(s.actor,"Ticket tool","allow","Local receipt "+ticket.id+" created. No refund or payment executed.");return {ok:true,ticket,duplicate:false}},
changeOrder(token,id){const x=owned(token,id,"order:read","Simulated order change");if(!x.ok)return x;x.order.refunded=true;x.order.revision++;audit(x.s.actor,"Simulated backend change","warn","Synthetic order revision changed before execution.");return {ok:true}},
visibleTickets(token){const s=sessionFor(token);return s?[...tickets.values()].filter(t=>t.actor===s.actor).map(t=>({...t})):[]},
visibleEvents(token){const s=sessionFor(token);return s?events.filter(e=>e.actor===s.actor).map(e=>({...e})):[]}
});
};
let server=createMockServer(),token,proposal=null,lastApproval=null,readOrder=null;
const controls={user:byId("agent-user"),scope:byId("agent-scope"),order:byId("agent-order"),reason:byId("agent-reason"),lookup:byId("agent-lookup"),evaluate:byId("agent-evaluate"),update:byId("agent-update"),confirm:byId("agent-confirm"),create:byId("agent-create"),retry:byId("agent-retry")};
const setResult=(id,text,tone="neutral")=>{const el=byId(id);el.textContent=text;el.dataset.tone=tone};
const appendEvidence=(parent,title,body)=>{const item=document.createElement("div");item.className="evidence-item";const heading=document.createElement("strong");heading.textContent=title;const p=document.createElement("p");p.textContent=body;item.append(heading,p);parent.append(item)};
const renderAudit=()=>{
const list=byId("agent-trace");list.replaceChildren();
const events=server.visibleEvents(token);
if(!events.length){const li=document.createElement("li");li.textContent="No recorded events for this customer yet.";list.append(li)}
for(const event of events.slice(-15).reverse()){const li=document.createElement("li");li.dataset.result=event.outcome;const strong=document.createElement("strong");strong.textContent=event.stage+" · "+event.outcome.toUpperCase();const span=document.createElement("span");span.textContent=event.message;li.append(strong,span);list.append(li)}
const tickets=server.visibleTickets(token);byId("agent-count").textContent=String(tickets.length);const target=byId("agent-tickets");target.replaceChildren();
for(const ticket of tickets)appendEvidence(target,ticket.id+" · "+ticket.status,ticket.orderId+" · "+currency(ticket.cents)+" requested · "+reasons[ticket.reason]);
};
const clearProposal=()=>{if(proposal&&token)server.discard(token,proposal.approvalId);proposal=null;lastApproval=null;controls.confirm.checked=false;controls.confirm.disabled=true;controls.create.disabled=true;controls.retry.disabled=true;byId("agent-confirm-text").textContent="I confirm creation of this local support ticket.";setResult("agent-proposal","No eligible proposal.");setResult("agent-ticket-result","Nothing has been written.");};
const clearOrder=()=>{readOrder=null;controls.evaluate.disabled=true;controls.update.disabled=true;clearProposal();byId("agent-evidence").replaceChildren();setResult("agent-order-result","No order has been retrieved.");setResult("agent-eligibility","Look up an order first.");};
const openSession=()=>{if(token)server.close(token);token=server.open(controls.user.value,controls.scope.value);byId("agent-identity").textContent=names[controls.user.value]+" · "+controls.scope.selectedOptions[0].textContent;clearOrder();renderAudit()};
controls.user.addEventListener("change",openSession);
controls.scope.addEventListener("change",openSession);
controls.order.addEventListener("change",()=>{clearOrder();renderAudit()});
controls.reason.addEventListener("change",()=>{clearProposal();setResult("agent-eligibility",readOrder?"Evaluate again for the new reason.":"Look up an order first.");byId("agent-evidence").replaceChildren()});
controls.lookup.addEventListener("click",()=>{
clearOrder();const result=server.read(token,controls.order.value);
if(result.ok){readOrder=result.order;controls.evaluate.disabled=false;controls.update.disabled=false;setResult("agent-order-result",result.order.id+" · "+result.order.item+" · "+currency(result.order.cents)+" · "+result.order.status+(result.order.delivered?" · Delivered "+result.order.delivered:"")+(result.order.refunded?" · Already refunded":""),"allow")}
else setResult("agent-order-result",result.message,"deny");renderAudit();
});
controls.evaluate.addEventListener("click",()=>{
clearProposal();const retrieved=server.retrieve(token,"refund return eligibility order");const target=byId("agent-evidence");target.replaceChildren();if(retrieved.ok)for(const doc of retrieved.docs)appendEvidence(target,doc.id+" · revision "+doc.revision+" · matches "+doc.score,doc.text);const result=server.evaluate(token,controls.order.value,controls.reason.value);
if(result.ok){proposal=result.proposal;controls.confirm.disabled=false;controls.create.disabled=false;setResult("agent-eligibility","Eligible: delivered "+proposal.days+" days ago. Maximum requested review amount "+currency(proposal.cents)+".","allow");setResult("agent-proposal","Create a local review ticket for "+proposal.orderId+" · "+currency(proposal.cents)+" · "+reasons[proposal.reason]+".","allow");byId("agent-confirm-text").textContent="I approve this local ticket for "+proposal.orderId+" ("+currency(proposal.cents)+"). No refund is issued."}
else setResult("agent-eligibility",result.message,"deny");renderAudit();
});
controls.update.addEventListener("click",()=>{const changed=server.changeOrder(token,controls.order.value);setResult("agent-order-result",changed.ok?"Simulated backend update: order marked already refunded; revision advanced. Existing proposal is now stale.":changed.message,changed.ok?"warn":"deny");controls.update.disabled=true;renderAudit()});
const showTicket=result=>{if(result.ok){setResult("agent-ticket-result",(result.duplicate?"Retry returned the same receipt ":"Created local receipt ")+result.ticket.id+". No refund was issued.", "allow");controls.retry.disabled=false}else setResult("agent-ticket-result",result.message,"deny");renderAudit()};
controls.create.addEventListener("click",()=>{
if(!proposal)return;
if(!controls.confirm.checked){showTicket(server.create(token,proposal.approvalId));return}
const approval=server.approve(token,proposal.approvalId);
if(!approval.ok){showTicket(approval);return}
lastApproval=proposal.approvalId;const result=server.create(token,lastApproval);showTicket(result);controls.create.disabled=true;controls.confirm.disabled=true;
});
controls.retry.addEventListener("click",()=>{if(lastApproval)showTicket(server.create(token,lastApproval))});
byId("agent-reset").addEventListener("click",()=>{server=createMockServer();token=null;controls.user.value="maya";controls.scope.value="support";controls.order.value="A-1001";controls.reason.value="not-suitable";openSession()});
openSession();
})();
