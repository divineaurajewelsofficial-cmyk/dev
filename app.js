(function(){
"use strict";
const STAGES=["New","Contacted","Quote sent","Negotiation","Won","Lost"];
const STAGE_PILL={"New":"p-info","Contacted":"","Quote sent":"p-amber","Negotiation":"p-warn","Won":"p-good","Lost":"p-bad"};
const SHIP_STATUS=["Booked","Dispatched","In transit","Delivered","POD received","Billed","Paid","Cancelled"];
const SHIP_PILL={"Booked":"p-info","Dispatched":"p-amber","In transit":"p-warn","Delivered":"p-good","POD received":"p-good","Billed":"","Paid":"p-good","Cancelled":"p-bad"};
const INV_STATUS=["Draft","Sent","Partly paid","Paid","Cancelled"];
const INV_PILL={"Draft":"","Sent":"p-info","Partly paid":"p-warn","Paid":"p-good","Cancelled":"p-bad"};
const MODES=["Road","Air","Sea","Rail","Courier"];
const ACTIVE_SHIP=["Booked","Dispatched","In transit"];
const KINDS=["leads","customers","shipments","invoices","settings","activities","expenses"];
const DATA_KINDS=["leads","customers","shipments","invoices","activities","expenses"];
const PAY_MODES=["Cash","UPI","NEFT / RTGS","Cheque","Card","Other"];
const EXP_CATS=["Truck hire","Fuel","Toll","Driver","Loading / unloading","Maintenance","Salary","Office","Other"];

const SCHEMA={
  leads:{one:"Deal",title:"Deals",fields:[
    ["company","Company name","text",{req:1}],["contact","Contact person","text"],
    ["phone","Phone / WhatsApp","tel"],["email","Email","email"],
    ["from","Route from (city)","text"],["to","Route to (city)","text"],
    ["mode","Mode","select",{opts:MODES}],["load","Load type","select",{opts:["FTL","PTL / LTL","Container","Parcel","Warehousing"]}],
    ["stage","Stage","select",{opts:STAGES}],["value","Expected value (₹ / month)","number"],
    ["source","Source","select",{opts:["Referral","Phone call","IndiaMART","Website","Walk-in","Existing customer","Other"]}],["followup","Next follow-up","date"],
    ["owner","Deal owner","text"],["tags","Tags (comma separated)","text"],["notes","Notes","textarea",{full:1}]]},
  customers:{one:"Customer",title:"Customers",fields:[
    ["company","Company name","text",{req:1}],["contact","Contact person","text"],
    ["phone","Phone / WhatsApp","tel"],["email","Email","email"],
    ["city","City","text"],["gstin","GSTIN","text"],
    ["address","Billing address","textarea",{full:1}],
    ["terms","Payment terms","select",{opts:["Advance","To pay","7 days","15 days","30 days","45 days","60 days"]}],["rate","Agreed rate / pricing notes","text"],["tags","Tags (comma separated)","text"],
    ["notes","Notes","textarea",{full:1}]]},
  shipments:{one:"Shipment",title:"Shipments",fields:[
    ["lr","LR / Docket no.","text",{req:1}],["customer","Customer","text",{list:"custList"}],
    ["from","From","text"],["to","To","text"],
    ["mode","Mode","select",{opts:MODES}],["status","Status","select",{opts:SHIP_STATUS}],
    ["vehicle","Vehicle no.","text"],["driver","Driver name","text"],["driverPhone","Driver phone","tel"],["weight","Weight / pkgs","text"],
    ["dispatch","Dispatch date","date"],["eta","Expected delivery","date"],
    ["freight","Freight (₹)","number"],["invoice","Invoice no.","text"],
    ["notes","Notes","textarea",{full:1}]]},
  invoices:{one:"Invoice",title:"Billing",fields:[
    ["no","Invoice no.","text",{req:1}],["date","Invoice date","date"],
    ["customer","Bill to (customer)","text",{list:"custList"}],["gstin","Customer GSTIN","text"],
    ["lrs","LR / Docket nos.","text"],["desc","Description","text",{hide:1}],
    ["amount","Freight amount (₹)","number",{hide:1}],["other","Other charges (₹)","number"],
    ["gstRate","GST","select",{opts:["0% (RCM / exempt)","5%","12%","18%"]}],["gstType","GST type","select",{opts:["CGST + SGST","IGST"]}],
    ["due","Due date","date"],["status","Status","select",{opts:INV_STATUS}],
    ["received","Amount received (₹)","number",{hide:1}],["payRef","Payment ref (UTR / cheque)","text",{hide:1}],
    ["notes","Notes","textarea",{full:1}],["items","","json"],["payments","","json"]]},
  expenses:{one:"Expense",title:"Expenses",fields:[
    ["date","Date","date"],["category","Category","select",{opts:EXP_CATS}],
    ["amount","Amount (₹)","number",{req:1}],["paidTo","Paid to","text"],
    ["mode","Payment mode","select",{opts:PAY_MODES}],["ref","Reference (UTR / bill no.)","text"],
    ["vehicle","Vehicle / LR no.","text"],["notes","Notes","textarea",{full:1}]]},
  settings:{one:"Company details",title:"Settings",fields:[
    ["name","Company name","text"],["gstin","GSTIN","text"],
    ["phone","Phone","tel"],["email","Email","email"],
    ["address","Address","textarea",{full:1}],
    ["pan","PAN","text"],["prefix","Invoice prefix","text"],
    ["bank","Bank details (A/c, IFSC, branch)","textarea",{full:1}],
    ["terms","Invoice terms / footer note","textarea",{full:1}]]},
  activities:{one:"Activity",title:"Activities",fields:[["parentKind","","text"],["parentId","","text"],["type","","text"],["text","","text"],["due","","date"],["done","","bool"],["by","","text"]]}
};
const ICON={
  dash:'<path d="M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-3H4zM14 7h6V4h-6z"/>',
  followups:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  leads:'<path d="M4 5h4v14H4zM10 5h4v9h-4zM16 5h4v12h-4z"/>',
  customers:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.6-3.6 3.3-5.5 7-5.5s6.4 1.9 7 5.5"/>',
  shipments:'<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7.5" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/>',
  invoices:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  team:'<circle cx="9" cy="8" r="3"/><path d="M3 19c.5-3 2.7-4.6 6-4.6s5.5 1.6 6 4.6"/><circle cx="17" cy="9" r="2.3"/><path d="M16.5 13.6c2.6.2 4.1 1.5 4.5 3.9"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>'};
const TABS=[["dash","Dashboard"],["followups","Follow-ups"],["leads","Deals"],["customers","Customers"],["shipments","Shipments"],["invoices","Billing"]];

const state={tab:"leads",leadView:"board",data:{leads:[],customers:[],shipments:[],invoices:[],settings:[],activities:[],expenses:[]},detail:null,q:"",filter:"",db:null,dl:true,mode:"demo",user:null,profile:null,team:[],canWrite:true,loaded:{},err:"",sync:"Connecting…"};
try{const v=localStorage.getItem("ts-leadview");if(v==="list"||v==="board")state.leadView=v}catch(_){}
let toastT=null,dragId=null;
const $=s=>document.querySelector(s);
const esc=v=>String(v==null?"":v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const iso=d=>{d=new Date(d);d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,10)};
const today=()=>iso(new Date());
const addDays=n=>{const d=new Date();d.setDate(d.getDate()+n);return iso(d)};
const num=v=>Number(v)||0;
const inr=n=>"₹"+num(n).toLocaleString("en-IN",{maximumFractionDigits:2});
const inrShort=n=>{n=num(n);if(n>=1e7)return "₹"+(n/1e7).toFixed(2)+" Cr";if(n>=1e5)return "₹"+(n/1e5).toFixed(1)+" L";return "₹"+n.toLocaleString("en-IN",{maximumFractionDigits:0})};
const fdate=s=>{if(!s)return"";const d=new Date(s+"T00:00:00");return isNaN(d)?esc(s):d.toLocaleDateString("en-IN",{day:"numeric",month:"short"})};
const fdateLong=s=>{if(!s)return"";const d=new Date(s+"T00:00:00");return isNaN(d)?s:d.toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})};
const pill=(t,m)=>t?`<span class="pill ${m[t]||""}">${esc(t)}</span>`:"";
const route=r=>(r.from||r.to)?`<span class="route">${esc(r.from||"?")} → ${esc(r.to||"?")}</span>`:"";
const ex=r=>r.example?'<span class="ex">Example</span>':"";
const waLink=p=>{let d=String(p||"").replace(/\D/g,"");if(d.length===10)d="91"+d;return d.length>=11?"https://wa.me/"+d:""};
const company=()=>state.data.settings.find(s=>s.id==="company")||{};
const isOpen=l=>!["Won","Lost"].includes(l.stage);

function toast(msg){let t=$("#toast");if(!t){t=document.createElement("div");t.id="toast";t.className="toast";document.body.appendChild(t)}t.textContent=msg;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,2600)}

/* ---------- billing maths ---------- */
function invCalc(i){const taxable=num(i.amount)+num(i.other);const rate=parseFloat(i.gstRate)||0;const gst=Math.round(taxable*rate)/100;const total=Math.round((taxable+gst)*100)/100;const received=num(i.received);return{taxable,rate,gst,total,received,balance:Math.max(0,Math.round((total-received)*100)/100)}}
const invOpen=i=>!["Paid","Cancelled","Draft"].includes(i.status);
function outstanding(){return state.data.invoices.filter(invOpen)}
function overdueInv(){const t=today();return outstanding().filter(i=>i.due&&i.due<t)}
function nextInvNo(){const c=company();const d=new Date();const y=d.getFullYear()%100;const fy=d.getMonth()>=3?`${y}-${y+1}`:`${y-1}-${y}`;const pre=(c.prefix||"TSL")+"/"+fy+"/";let max=0;state.data.invoices.forEach(i=>{if((i.no||"").startsWith(pre)){const n=parseInt(i.no.slice(pre.length),10);if(n>max)max=n}});return pre+String(max+1).padStart(3,"0")}
function words(n){n=Math.round(num(n));if(!n)return"Zero";const a=["","One","Two","Three","Four","Five","Six","Seven","Eight","Nine","Ten","Eleven","Twelve","Thirteen","Fourteen","Fifteen","Sixteen","Seventeen","Eighteen","Nineteen"],b=["","","Twenty","Thirty","Forty","Fifty","Sixty","Seventy","Eighty","Ninety"];
  const two=x=>x<20?a[x]:b[Math.floor(x/10)]+(x%10?" "+a[x%10]:"");const three=x=>(x>=100?a[Math.floor(x/100)]+" Hundred"+(x%100?" ":""):"")+(x%100?two(x%100):"");
  let s="";const cr=Math.floor(n/1e7);n%=1e7;const l=Math.floor(n/1e5);n%=1e5;const th=Math.floor(n/1e3);n%=1e3;
  if(cr)s+=three(cr)+" Crore ";if(l)s+=two(l)+" Lakh ";if(th)s+=two(th)+" Thousand ";if(n)s+=three(n);return s.trim()}

/* ---------- derived ---------- */
function dueFollowups(){const t=today();return state.data.leads.filter(l=>l.followup&&l.followup<=t&&isOpen(l)).sort((a,b)=>a.followup.localeCompare(b.followup))}
function upcomingFollowups(){const t=today();return state.data.leads.filter(l=>l.followup&&l.followup>t&&isOpen(l)).sort((a,b)=>a.followup.localeCompare(b.followup))}
function delayed(){const t=today();return state.data.shipments.filter(s=>ACTIVE_SHIP.includes(s.status)&&s.eta&&s.eta<t)}
function inTransit(){return state.data.shipments.filter(s=>ACTIVE_SHIP.includes(s.status))}
function toBill(){return state.data.shipments.filter(s=>["Delivered","POD received"].includes(s.status))}

/* ---------- render ---------- */
const isOwner=()=>state.mode!=="cloud"||(state.profile&&state.profile.role==="owner");
function renderSide(){
  const counts={followups:dueFollowups().length+dueTasks().length,leads:state.data.leads.filter(isOpen).length,customers:state.data.customers.length,shipments:inTransit().length,invoices:outstanding().length};
  const hot={followups:counts.followups>0};
  const tabs=TABS.concat(state.mode==="cloud"&&isOwner()?[["team","Team"]]:[]);
  renderTop();
  $("#side").innerHTML=
   tabs.map(([k,l])=>`<button class="nav" type="button" data-tab="${k}"${state.tab===k?' aria-current="page"':""}><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg><span>${l}</span>${counts[k]?`<span class="n${hot[k]?" hot":""}">${counts[k]}</span>`:""}</button>`).join("")+
   `<div class="grow"></div><button class="nav" type="button" data-act="settings"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON.settings}</svg><span>Company details</span></button><div class="status" id="sync">${esc(state.sync)}</div>`;
}
function teamView(){
  let h=head("Team",`<span class="chip">${state.team.length}</span>`);
  h+=`<div class="notice"><p>A new staff member creates their own account from <b>Create account</b> on the login page. They can see data only after you press <b>Approve</b> here.</p></div>`;
  if(!state.team.length)return h+`<div class="panel"><p class="empty">No team members yet.</p></div>`;
  return h+`<div class="tablebox"><table class="cards"><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Access</th><th></th></tr></thead><tbody>${state.team.map(p=>{const me=state.user&&p.id===state.user.id;
    return `<tr style="cursor:default"><td data-l="Name"><div><b>${esc(p.full_name||"—")}</b>${me?'<span class="ex">You</span>':""}</div></td><td data-l="Email"><div>${esc(p.email||"")}</div></td><td data-l="Role"><div>${me?"Owner":`<select data-role-id="${esc(p.id)}" aria-label="Role"><option value="staff"${p.role==="staff"?" selected":""}>Staff</option><option value="owner"${p.role==="owner"?" selected":""}>Owner</option></select>`}</div></td><td data-l="Access"><div>${p.active?'<span class="pill p-good">Active</span>':'<span class="pill p-warn">Waiting for approval</span>'}</div></td><td data-l=""><div>${me?"":`<button type="button" data-act="toggleActive" data-id="${esc(p.id)}">${p.active?"Block":"Approve"}</button>`}</div></td></tr>`}).join("")}</tbody></table></div>`;
}
function head(title,chips,right){return `<div class="phead"><h1>${title}</h1>${chips||""}<span class="spacer"></span>${right||""}</div>`}
const addBtn=(kind,label)=>state.canWrite?`<button class="primary" type="button" data-add="${kind}">+ ${label}</button>`:"";
function render(){renderSide();const m=$("#main");
  const exampleCount=DATA_KINDS.reduce((a,k)=>a+state.data[k].filter(r=>r.example).length,0);
  let html="";
  if(state.err)html+=`<div class="notice"><p>${esc(state.err)}</p></div>`;
  if(state.mode==="demo")html+=`<div class="notice"><p><b>Demo mode.</b> Data is saved only in this browser. To turn on login and the shared database, fill in <code>config.js</code> using the steps in the README.</p></div>`;
  if(exampleCount&&state.canWrite)html+=`<div class="notice"><p>Some <b>Example</b> entries are shown so you can see how the CRM works. Remove them before adding your own data.</p><button type="button" data-act="clearEx">Remove example data</button></div>`;
  let body=state.detail?detailView():null;
  if(body===null){
    if(state.tab==="dash")body=dash();
    else if(state.tab==="followups")body=followupsView();
    else if(state.tab==="team")body=teamView();
    else if(state.tab==="leads"&&state.leadView==="board")body=boardView();
    else if(state.tab==="invoices")body=billingView();
    else body=listView(state.tab);
  }
  html+=body;
  const keepVals={};if(!state._nokeep)m.querySelectorAll("[data-keep]").forEach(n=>{if(n.id)keepVals[n.id]=n.value});
  state._nokeep=false;
  const act=document.activeElement&&m.contains(document.activeElement)?document.activeElement.id:"";
  m.innerHTML=html;
  for(const id in keepVals){const n=document.getElementById(id);if(n)n.value=keepVals[id]}
  if(act){const n=document.getElementById(act);if(n&&n.focus){n.focus();if(n.setSelectionRange&&/^(text|search|textarea)$/.test(n.type||""))try{n.setSelectionRange(n.value.length,n.value.length)}catch(_){}}}
}
function miniLeads(rows,empty){if(!rows.length)return `<p class="empty">${empty}</p>`;const t=today();
  return `<ul class="mini">${rows.slice(0,8).map(l=>`<li data-open="leads" data-id="${esc(l.id)}"><div><div class="t">${esc(l.company)}${ex(l)}</div><div class="d">${esc(l.contact||"")}${l.phone?" · "+esc(l.phone):""} ${route(l)}</div></div><div style="text-align:right">${pill(l.stage,STAGE_PILL)}<div class="d ${l.followup<t?"due":""}">${l.followup===t?"Today":fdate(l.followup)}</div></div></li>`).join("")}</ul>`}
function miniShips(rows,empty){if(!rows.length)return `<p class="empty">${empty}</p>`;
  return `<ul class="mini">${rows.slice(0,8).map(s=>`<li data-open="shipments" data-id="${esc(s.id)}"><div><div class="t"><span class="lr">${esc(s.lr)}</span> · ${esc(s.customer||"")}${ex(s)}</div><div class="d">${route(s)} ${s.vehicle?" · "+esc(s.vehicle):""}</div></div><div style="text-align:right">${pill(s.status,SHIP_PILL)}<div class="d">ETA ${fdate(s.eta)||"—"}</div></div></li>`).join("")}</ul>`}
function miniInv(rows,empty){if(!rows.length)return `<p class="empty">${empty}</p>`;const t=today();
  return `<ul class="mini">${rows.slice(0,8).map(i=>{const c=invCalc(i);const late=i.due&&i.due<t;return `<li data-open="invoices" data-id="${esc(i.id)}"><div><div class="t"><span class="lr">${esc(i.no)}</span> · ${esc(i.customer||"")}${ex(i)}</div><div class="d ${late?"due":""}">${i.due?(late?"Overdue since ":"Due ")+fdate(i.due):"No due date"}</div></div><div style="text-align:right"><b>${inr(c.balance)}</b><div>${pill(i.status,INV_PILL)}</div></div></li>`}).join("")}</ul>`}
function followupsView(){
  return head("Follow-ups",`<span class="chip">${dueFollowups().length} due</span>`,addBtn("leads","Add deal"))+`<div class="grid2"><section class="panel"><h2>Due (today and overdue)</h2>${miniLeads(dueFollowups(),"All follow-ups are done.")}</section><section class="panel"><h2>Upcoming</h2>${miniLeads(upcomingFollowups(),"No upcoming follow-ups.")}</section><section class="panel" style="grid-column:1/-1"><h2>Tasks and meetings</h2>${openTasks().length?`<ul class="tl">${openTasks().map(a=>actItem(a,true)).join("")}</ul>`:`<p class="empty">No tasks pending. Open a deal or customer and use “Add task”.</p>`}</section></div>`}

function match(r,q){if(!q)return true;q=q.toLowerCase();return Object.values(r).some(v=>typeof v==="string"&&v.toLowerCase().includes(q))}
const viewSeg=()=>`<div class="seg" role="group" aria-label="View"><button type="button" data-view="board" aria-pressed="${state.leadView==="board"}">Pipeline</button><button type="button" data-view="list" aria-pressed="${state.leadView==="list"}">List</button></div>`;
function dealsHead(){const open=state.data.leads.filter(isOpen);return head("All deals",`<span class="chip">${state.data.leads.length}</span><span class="chip soft">${inrShort(open.reduce((a,l)=>a+num(l.value),0))} open / month</span>`,addBtn("leads","Add deal"))}
function boardView(){
  const t=today();const rows=state.data.leads.filter(r=>match(r,state.q));
  let h=dealsHead()+`<div class="toolbar">${viewSeg()}<input id="search" type="search" placeholder="Search deals…" value="${esc(state.q)}" aria-label="Search"><span class="spacer"></span><span class="status">Drag a card to change its stage</span></div>`;
  if(!state.loaded.leads)return h+`<div class="panel"><p class="empty">Loading data…</p></div>`;
  h+=`<div class="board">`+STAGES.map(s=>{const col=rows.filter(l=>(l.stage||"New")===s).sort((a,b)=>num(b.value)-num(a.value));const v=col.reduce((a,l)=>a+num(l.value),0);
    return `<section class="colm" data-stage="${s}"><div class="chead"><div class="r1"><span class="name">${s}</span><span class="chip soft">${col.length}</span>${state.canWrite?`<button type="button" class="ghost plus" data-add="leads" data-stage="${s}" aria-label="Add deal in ${s}">+</button>`:""}</div><div class="val">Deal value <b>${inrShort(v)}</b></div></div><div class="cbody">${col.length?col.map(l=>{const late=l.followup&&l.followup<=t&&isOpen(l);
      return `<article class="deal" draggable="${state.canWrite}" data-open="leads" data-id="${esc(l.id)}"><div class="nm">${esc(l.company)}${ex(l)}</div><div class="amt">${l.value?inr(l.value):"—"} <small>/ month</small></div><div class="meta">${route(l)}${l.mode?`<span class="tag">${esc(l.mode)}</span>`:""}${l.load?`<span class="tag">${esc(l.load)}</span>`:""}</div><div class="foot"><span class="${late?"due":""}">${l.followup?(late?"Follow-up due ":"Follow-up ")+fdate(l.followup):"No follow-up"}</span><span>${esc(l.owner||"")}</span></div></article>`}).join(""):`<div class="colempty">No deals</div>`}</div></section>`}).join("")+`</div>`;
  return h;
}
function listView(kind){
  const sc=SCHEMA[kind];let rows=state.data[kind].filter(r=>match(r,state.q));
  const f=state.filter;const t=today();
  if(kind==="leads"&&f)rows=f==="open"?rows.filter(isOpen):rows.filter(l=>l.stage===f);
  if(kind==="shipments"&&f){if(f==="active")rows=rows.filter(s=>ACTIVE_SHIP.includes(s.status));else if(f==="delayed")rows=rows.filter(s=>ACTIVE_SHIP.includes(s.status)&&s.eta&&s.eta<t);else if(f==="tobill")rows=rows.filter(s=>["Delivered","POD received"].includes(s.status));else rows=rows.filter(s=>s.status===f)}
  if(kind==="expenses"){rows=rows.filter(e=>inMonth(e.date,state.month));if(f)rows=rows.filter(e=>e.category===f)}
  if(kind==="invoices"&&f){if(f==="unpaid")rows=rows.filter(invOpen);else if(f==="overdue")rows=rows.filter(i=>invOpen(i)&&i.due&&i.due<t);else rows=rows.filter(i=>i.status===f)}
  rows.sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0));
  if(kind==="expenses"||kind==="invoices")rows.sort((a,b)=>(b.date||"").localeCompare(a.date||""));
  const opt=(v,l)=>`<option value="${v}"${f===v?" selected":""}>${l}</option>`;
  let filt="",hd;
  if(kind==="leads"){hd=dealsHead();filt=viewSeg()+`<select id="filter" aria-label="Filter by stage"><option value="">All stages</option>${opt("open","Open (not won/lost)")}${STAGES.map(s=>opt(s,s)).join("")}</select>`}
  else if(kind==="shipments"){hd=head("Shipments",`<span class="chip">${state.data.shipments.length}</span><span class="chip soft">${inTransit().length} active</span>`,addBtn("shipments","Add shipment"));filt=`<select id="filter" aria-label="Filter by status"><option value="">All statuses</option>${opt("active","Active")}${opt("delayed","Delayed")}${opt("tobill","To bill")}${SHIP_STATUS.map(s=>opt(s,s)).join("")}</select>`}
  else if(kind==="expenses"){hd=billHead(addBtn("expenses","Add expense"));filt=billSeg()+monthSel(true)+`<select id="filter" aria-label="Filter by category"><option value="">All categories</option>${EXP_CATS.map(c=>opt(c,c)).join("")}</select>`}
  else if(kind==="invoices"){hd=billHead(addBtn("invoices","New invoice"));filt=billSeg()+`<select id="filter" aria-label="Filter by status"><option value="">All invoices</option>${opt("unpaid","Payment pending")}${opt("overdue","Overdue")}${INV_STATUS.map(s=>opt(s,s)).join("")}</select>`}
  else hd=head("Customers",`<span class="chip">${state.data.customers.length}</span>`,addBtn("customers","Add customer"));
  let h=hd+`<div class="toolbar">${filt}<input id="search" type="search" placeholder="Search ${sc.title.toLowerCase()}…" value="${esc(state.q)}" aria-label="Search"><span class="spacer"></span>${state.dl?`<button type="button" data-act="csv">Export CSV</button>`:""}</div>`;
  if(kind==="invoices"&&!company().name&&state.canWrite)h+=`<div class="notice"><p>Fill in <b>Company details</b> to print your company name, GSTIN and bank details on invoices.</p><button type="button" data-act="settings">Company details</button></div>`;
  if(!state.loaded[kind])return h+`<div class="panel"><p class="empty">Loading data…</p></div>`;
  if(!state.data[kind].length)return h+`<div class="panel"><p class="empty">No ${sc.one.toLowerCase()}s yet. Use the button above to add the first one.</p></div>`;
  if(!rows.length)return h+`<div class="panel"><p class="empty">Nothing matches this search or filter.</p></div>`;
  let hcols,body;
  if(kind==="leads"){hcols=["Company","Route","Mode","Stage","Value / mo","Follow-up","Owner"];
    body=rows.map(l=>`<tr data-open="leads" data-id="${esc(l.id)}"><td data-l="Company"><div><b>${esc(l.company)}</b>${ex(l)}<span class="sub">${esc(l.contact||"")}${l.phone?" · "+esc(l.phone):""}</span></div></td><td data-l="Route"><div>${route(l)||"—"}</div></td><td data-l="Mode"><div>${esc(l.mode||"")}${l.load?`<span class="sub">${esc(l.load)}</span>`:""}</div></td><td data-l="Stage"><div>${pill(l.stage,STAGE_PILL)}</div></td><td data-l="Value"><div>${l.value?inr(l.value):"—"}</div></td><td data-l="Follow-up"><div class="${l.followup&&l.followup<=t&&isOpen(l)?"due":""}">${fdate(l.followup)||"—"}</div></td><td data-l="Owner"><div>${esc(l.owner||"—")}</div></td></tr>`)}
  else if(kind==="customers"){hcols=["Company","Contact","City","Terms","Shipments","Billed","Outstanding"];
    const same=(a,b)=>(a||"").trim().toLowerCase()===(b||"").trim().toLowerCase();
    body=rows.map(c=>{const sh=state.data.shipments.filter(s=>same(s.customer,c.company));const inv=state.data.invoices.filter(i=>same(i.customer,c.company)&&i.status!=="Cancelled"&&i.status!=="Draft");const bil=inv.reduce((a,i)=>a+invCalc(i).total,0);const bal=inv.filter(invOpen).reduce((a,i)=>a+invCalc(i).balance,0);
      return `<tr data-open="customers" data-id="${esc(c.id)}"><td data-l="Company"><div><b>${esc(c.company)}</b>${ex(c)}${c.gstin?`<span class="sub">${esc(c.gstin)}</span>`:""}</div></td><td data-l="Contact"><div>${esc(c.contact||"—")}${c.phone?`<span class="sub">${esc(c.phone)}</span>`:""}</div></td><td data-l="City"><div>${esc(c.city||"—")}</div></td><td data-l="Terms"><div>${esc(c.terms||"—")}</div></td><td data-l="Shipments"><div>${sh.length}</div></td><td data-l="Billed"><div>${bil?inr(bil):"—"}</div></td><td data-l="Outstanding"><div class="${bal?"due":""}">${bal?inr(bal):"—"}</div></td></tr>`})}
  else if(kind==="shipments"){hcols=["LR no.","Customer","Route","Vehicle","Dispatch","ETA","Status","Freight"];
    body=rows.map(s=>{const late=ACTIVE_SHIP.includes(s.status)&&s.eta&&s.eta<t;return `<tr data-open="shipments" data-id="${esc(s.id)}"><td data-l="LR no."><div><span class="lr">${esc(s.lr)}</span>${ex(s)}</div></td><td data-l="Customer"><div>${esc(s.customer||"—")}</div></td><td data-l="Route"><div>${route(s)||"—"}<span class="sub">${esc(s.mode||"")}</span></div></td><td data-l="Vehicle"><div>${esc(s.vehicle||"—")}${s.driver?`<span class="sub">${esc(s.driver)}</span>`:""}</div></td><td data-l="Dispatch"><div>${fdate(s.dispatch)||"—"}</div></td><td data-l="ETA"><div class="${late?"due":""}">${fdate(s.eta)||"—"}${late?" · late":""}</div></td><td data-l="Status"><div>${pill(s.status,SHIP_PILL)}${s.invoice?`<span class="sub">${esc(s.invoice)}</span>`:""}</div></td><td data-l="Freight"><div>${s.freight?inr(s.freight):"—"}</div></td></tr>`})}
  else if(kind==="expenses"){hcols=["Date","Category","Paid to","Vehicle / LR","Mode","Reference","Amount"];
    body=rows.map(x=>`<tr data-open="expenses" data-id="${esc(x.id)}"><td data-l="Date"><div>${fdate(x.date)||"—"}${ex(x)}</div></td><td data-l="Category"><div><b>${esc(x.category||"Other")}</b>${x.notes?`<span class="sub">${esc(x.notes)}</span>`:""}</div></td><td data-l="Paid to"><div>${esc(x.paidTo||"—")}</div></td><td data-l="Vehicle / LR"><div class="lr">${esc(x.vehicle||"—")}</div></td><td data-l="Mode"><div>${esc(x.mode||"—")}</div></td><td data-l="Reference"><div>${esc(x.ref||"—")}</div></td><td data-l="Amount"><div><b>${inr(x.amount)}</b></div></td></tr>`)}
  else{hcols=["Invoice no.","Date","Customer","LR nos.","Total","Received","Balance","Due","Status","PDF"];
    body=rows.map(i=>{const c=invCalc(i);const late=invOpen(i)&&i.due&&i.due<t;return `<tr data-open="invoices" data-id="${esc(i.id)}"><td data-l="Invoice"><div><span class="lr">${esc(i.no)}</span>${ex(i)}</div></td><td data-l="Date"><div>${fdate(i.date)||"—"}</div></td><td data-l="Customer"><div>${esc(i.customer||"—")}</div></td><td data-l="LR nos."><div class="lr">${esc(i.lrs||"—")}</div></td><td data-l="Total"><div><b>${inr(c.total)}</b>${c.gst?`<span class="sub">incl. GST ${inr(c.gst)}</span>`:""}</div></td><td data-l="Received"><div>${c.received?inr(c.received):"—"}</div></td><td data-l="Balance"><div class="${invOpen(i)&&c.balance?"due":""}">${i.status==="Cancelled"?"—":inr(c.balance)}</div></td><td data-l="Due"><div class="${late?"due":""}">${fdate(i.due)||"—"}${late?" · overdue":""}</div></td><td data-l="Status"><div>${pill(i.status,INV_PILL)}</div></td><td data-l="PDF"><div><button type="button" data-act="pdfInv" data-id="${esc(i.id)}" aria-label="Download PDF of ${esc(i.no)}">PDF</button></div></td></tr>`})}
  return h+`<div class="tablebox"><table class="cards"><thead><tr>${hcols.map(x=>`<th>${x}</th>`).join("")}</tr></thead><tbody>${body.join("")}</tbody></table></div><p class="status">${rows.length} of ${state.data[kind].length}${kind==="expenses"?" · "+inr(rows.reduce((a,x)=>a+num(x.amount),0))+" total":""}</p>`;
}

/* ---------- detail page: stage bar, tags, activity timeline, notes ---------- */
const AICON={note:'<path d="M5 4h14v12l-4 4H5z"/><path d="M9 9h6M9 13h4"/>',call:'<path d="M6 3h4l1.5 5-2.5 1.5a11 11 0 0 0 5.5 5.5L16 12.5l5 1.5v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',task:'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 12l3 3 5-6"/>',meeting:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',stage:'<path d="M4 12h14M13 6l6 6-6 6"/>'};
const ALABEL={note:"Note",call:"Call",task:"Task",meeting:"Meeting",stage:"Stage change"};
const isTodo=a=>a.type==="task"||a.type==="meeting";
const me=()=>state.mode==="cloud"?((state.profile&&state.profile.full_name)||(state.user&&state.user.email)||""):"You";
const sameCo=(a,b)=>!!(a||"").trim()&&(a||"").trim().toLowerCase()===(b||"").trim().toLowerCase();
function ago(ms){if(!ms)return"";const m=Math.floor((Date.now()-ms)/6e4);if(m<1)return"just now";if(m<60)return m+" min ago";const h=Math.floor(m/60);if(h<24)return h+(h===1?" hour ago":" hours ago");const dy=Math.floor(h/24);if(dy<30)return dy+(dy===1?" day ago":" days ago");return new Date(ms).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})}
function dueLabel(a){const w=ALABEL[a.type];if(!a.due)return w;const diff=Math.round((new Date(a.due+"T00:00:00")-new Date(today()+"T00:00:00"))/864e5);
  if(diff===0)return w+" due today";if(diff===1)return w+" due tomorrow";if(diff>1)return w+" due in "+diff+" days";return w+" overdue by "+(-diff)+(diff===-1?" day":" days")}
const tagsOf=r=>String(r.tags||"").split(",").map(s=>s.trim()).filter(Boolean);
const actsOf=(kind,id)=>state.data.activities.filter(a=>a.parentKind===kind&&a.parentId===id);
const openTasks=()=>state.data.activities.filter(a=>isTodo(a)&&!a.done).sort((a,b)=>(a.due||"9").localeCompare(b.due||"9"));
const dueTasks=()=>{const t=today();return openTasks().filter(a=>a.due&&a.due<=t)};
const ctxId=()=>editing?editing.id:(state.detail?state.detail.id:null);
function openDetail(kind,id){state.detail={kind,id,sec:"overview",compose:""};state._nokeep=true;render();window.scrollTo(0,0)}
async function logAct(kind,id,type,text,extra){const now=Date.now();
  const o=Object.assign({parentKind:kind,parentId:id,type,text:text||"",due:"",done:false,by:me(),createdAt:now,updatedAt:now},extra||{});
  const p=state.data[kind].find(r=>r.id===id);if(p&&p.example)o.example=true;
  await state.db.collection("activities").doc().set(o)}
function actItem(a,parent){const todo=isTodo(a);const late=todo&&!a.done&&a.due&&a.due<today();
  const kicker=todo?(a.done?ALABEL[a.type]+" complete":dueLabel(a)):ALABEL[a.type];
  const pa=parent?state.data[a.parentKind]&&state.data[a.parentKind].find(r=>r.id===a.parentId):null;
  return `<li class="act a-${esc(a.type)}${a.done?" done":""}"${pa?` data-open="${esc(a.parentKind)}" data-id="${esc(a.parentId)}" style="cursor:pointer"`:""}><div class="aicon"><svg viewBox="0 0 24 24" aria-hidden="true">${AICON[a.type]||AICON.note}</svg></div><div class="abody"><div class="akick${late?" due":""}">${esc(kicker)}${a.due&&todo?" · "+fdate(a.due):""}</div><div class="atext">${esc(a.text)}</div><div class="ameta">${pa?esc(pa.company)+" · ":""}${a.by?esc(a.by)+" · ":""}${ago(a.createdAt)}</div></div><div class="aact">${todo&&!a.done&&state.canWrite?`<button type="button" data-act="doneAct" data-id="${esc(a.id)}">✓ Mark complete</button>`:""}${state.canWrite&&a.type!=="stage"?`<button type="button" class="ghost" data-act="delAct" data-id="${esc(a.id)}" aria-label="Delete activity">✕</button>`:""}</div></li>`}
function detailView(){
  const d=state.detail,kind=d.kind;const r=state.data[kind].find(x=>x.id===d.id);
  if(!r){state.detail=null;return null}
  const lead=kind==="leads",w=state.canWrite,t=today();
  const acts=actsOf(kind,r.id).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));
  const todos=acts.filter(a=>isTodo(a)&&!a.done).sort((a,b)=>(a.due||"9").localeCompare(b.due||"9"));
  const notes=acts.filter(a=>a.type==="note");
  const rest=acts.filter(a=>!(isTodo(a)&&!a.done)&&a.type!=="note");
  const ships=state.data.shipments.filter(s=>sameCo(s.customer,r.company));
  const invs=state.data.invoices.filter(i=>sameCo(i.customer,r.company));
  const live=invs.filter(i=>i.status!=="Cancelled"&&i.status!=="Draft");
  const billed=live.reduce((a,i)=>a+invCalc(i).total,0),bal=invs.filter(invOpen).reduce((a,i)=>a+invCalc(i).balance,0);
  const wa=waLink(r.phone);
  const initials=(r.company||"?").trim().split(/\s+/).slice(0,2).map(x=>x[0]||"").join("").toUpperCase();
  const fld=(l,v)=>`<div class="fld"><div class="l">${l}</div><div class="v">${v||"—"}</div></div>`;
  const cbtn=(type,label)=>w?`<button type="button" data-act="compose" data-type="${type}"><svg viewBox="0 0 24 24" aria-hidden="true">${AICON[type]}</svg>${label}</button>`:"";
  let top=`<div class="dtop"><button type="button" class="ghost back" data-act="back">‹ Back to ${lead?"deals":"customers"}</button><span class="spacer"></span>`;
  if(wa)top+=`<a class="btn" href="${wa}" target="_blank" rel="noopener">WhatsApp</a>`;
  top+=cbtn("call","Log call")+cbtn("task","Add task")+cbtn("meeting","Add meeting");
  if(w&&lead&&!state.data.customers.some(c=>sameCo(c.company,r.company)))top+=`<button type="button" data-act="convert">Won → Customer</button>`;
  if(w&&!lead)top+=`<button type="button" data-act="newShip">New shipment</button><button type="button" data-act="newInv">New invoice</button>`;
  if(!lead&&state.dl)top+=`<button type="button" data-act="pdfStmt">Statement PDF</button><button type="button" data-act="statement">Print statement</button>`;
  if(w)top+=`<button type="button" class="primary" data-act="editRec">Edit</button>`;
  top+=`</div>`;
  const secs=[["overview","Overview",""],["activities","Activities",acts.length],["shipments","Shipments",ships.length],["billing","Billing",invs.length],["details","All details",""]];
  const side=`<aside class="dside"><div class="dwho"><div class="avatar">${esc(initials)}</div><div><div class="dname">${esc(r.company)}${ex(r)}</div><div class="status">${esc(r.contact||(lead?"Deal":"Customer"))}</div></div></div>
   <div class="dstat">${lead?`<div><span class="l">Deal value</span><b>${r.value?inr(r.value):"—"}</b><span class="status">per month</span></div><div><span class="l">Stage</span>${pill(r.stage,STAGE_PILL)}</div>`:`<div><span class="l">Outstanding</span><b class="${bal?"due":""}">${inr(bal)}</b></div><div><span class="l">Total billed</span><b>${inrShort(billed)}</b></div>`}</div>
   <nav class="dmenu" aria-label="Sections">${secs.map(([k,l,n])=>`<button type="button" data-act="sec" data-sec="${k}"${d.sec===k?' aria-current="true"':""}>${l}${n!==""?`<span class="n">${n}</span>`:""}</button>`).join("")}</nav></aside>`;
  const composer=d.compose?`<form class="composer" id="actForm"><b>${d.compose==="call"?"Call notes":d.compose==="task"?"New task":"New meeting"}</b><textarea id="actText" data-keep placeholder="${d.compose==="call"?"What was discussed?":d.compose==="task"?"What needs to be done?":"What is the meeting about?"}" aria-label="Details"></textarea><div class="crow">${d.compose!=="call"?`<label for="actDue">When</label><input type="date" id="actDue" data-keep value="${addDays(1)}">`:""}<span class="spacer"></span><button type="button" data-act="cancelAct">Cancel</button><button type="submit" class="primary">Save</button></div></form>`:"";
  const tl=list=>list.length?`<ul class="tl">${list.map(a=>actItem(a)).join("")}</ul>`:`<p class="empty">No activity yet. Log a call or add a task or meeting above.</p>`;
  let main="";
  if(d.sec==="overview"){
    const idx=STAGES.indexOf(r.stage);
    const stage=lead?`<div class="l">Stage</div><div class="stagebar" role="group" aria-label="Stage">${STAGES.map((s,i)=>`<button type="button" class="stg${i<idx&&r.stage!=="Lost"?" past":""}${i===idx?" cur"+(s==="Lost"?" lost":s==="Won"?" won":""):""}" data-act="stageTo" data-stage="${s}"${w?"":" disabled"}>${s}</button>`).join("")}</div>`:"";
    const tags=`<div class="tags"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.3"/></svg>${tagsOf(r).map(x=>`<span class="tagchip">${esc(x)}${w?`<button type="button" data-act="rmTag" data-tag="${esc(x)}" aria-label="Remove tag ${esc(x)}">×</button>`:""}</span>`).join("")}${w?`<input id="tagInput" data-keep placeholder="Add tag…" aria-label="Add tag" maxlength="30">`:""}</div>`;
    const phone=r.phone?(wa?`<a href="${wa}" target="_blank" rel="noopener">${esc(r.phone)}</a>`:esc(r.phone)):"";
    const grid=lead?fld("Contact",esc(r.contact))+fld("Phone",phone)+fld("Email",esc(r.email))+fld("Route",route(r))+fld("Mode / load",esc([r.mode,r.load].filter(Boolean).join(" · ")))+fld("Next follow-up",r.followup?`<span class="${r.followup<=t&&isOpen(r)?"due":""}">${fdate(r.followup)}</span>`:"")+fld("Source",esc(r.source))+fld("Deal owner",esc(r.owner))+fld("Created",ago(r.createdAt))
      :fld("Contact",esc(r.contact))+fld("Phone",phone)+fld("Email",esc(r.email))+fld("City",esc(r.city))+fld("GSTIN",esc(r.gstin))+fld("Payment terms",esc(r.terms))+fld("Shipments",String(ships.length))+fld("Agreed rate",esc(r.rate))+fld("Created",ago(r.createdAt));
    main=`<section class="panel"><h2>Overview</h2>${stage}${tags}<div class="flds">${grid}</div>${r.notes?`<div class="l" style="margin-top:14px">Notes</div><div>${esc(r.notes)}</div>`:""}</section>${composer}<section class="panel"><h2>Activity</h2>${tl(todos.concat(rest).slice(0,8))}${todos.length+rest.length>8?`<button type="button" class="ghost" data-act="sec" data-sec="activities">Show all ${todos.length+rest.length}</button>`:""}</section>`;
  }else if(d.sec==="activities"){
    main=composer+`<section class="panel"><h2>All activities</h2>${tl(todos.concat(acts.filter(a=>!todos.includes(a))))}</section>`;
  }else if(d.sec==="shipments"){
    main=`<section class="panel"><h2>Shipments</h2>${ships.length?`<div class="tablebox" style="box-shadow:none"><table class="cards"><thead><tr><th>LR no.</th><th>Route</th><th>Dispatch</th><th>Status</th><th>Freight</th></tr></thead><tbody>${ships.map(s=>`<tr data-open="shipments" data-id="${esc(s.id)}"><td data-l="LR no."><div class="lr">${esc(s.lr)}</div></td><td data-l="Route"><div>${route(s)||"—"}</div></td><td data-l="Dispatch"><div>${fdate(s.dispatch)||"—"}</div></td><td data-l="Status"><div>${pill(s.status,SHIP_PILL)}</div></td><td data-l="Freight"><div>${s.freight?inr(s.freight):"—"}</div></td></tr>`).join("")}</tbody></table></div>`:`<p class="empty">No shipments for this company.</p>`}</section>`;
  }else if(d.sec==="billing"){
    main=`<section class="panel"><h2>Billing</h2>${invs.length?`<div class="tablebox" style="box-shadow:none"><table class="cards"><thead><tr><th>Invoice</th><th>Date</th><th>Total</th><th>Balance</th><th>Status</th></tr></thead><tbody>${invs.map(i=>{const c=invCalc(i);return `<tr data-open="invoices" data-id="${esc(i.id)}"><td data-l="Invoice"><div class="lr">${esc(i.no)}</div></td><td data-l="Date"><div>${fdate(i.date)||"—"}</div></td><td data-l="Total"><div>${inr(c.total)}</div></td><td data-l="Balance"><div class="${invOpen(i)&&c.balance?"due":""}">${inr(c.balance)}</div></td><td data-l="Status"><div>${pill(i.status,INV_PILL)}</div></td></tr>`}).join("")}</tbody></table></div>`:`<p class="empty">No invoices for this company.</p>`}</section>`;
  }else{
    main=`<section class="panel"><h2>All details</h2><div class="flds">${SCHEMA[kind].fields.map(f=>fld(f[1],f[2]==="date"?fdate(r[f[0]]):f[2]==="number"&&r[f[0]]!==""?inr(r[f[0]]):esc(r[f[0]]))).join("")}</div></section>`;
  }
  const notesBox=`<aside class="dnotes">${w?`<textarea id="noteText" data-keep placeholder="Add a note…" aria-label="Add a note"></textarea><button type="button" class="primary" data-act="addNote">Add note</button>`:""}<ul class="nlist">${notes.map(n=>`<li><div>${esc(n.text)}</div><div class="ameta">${n.by?esc(n.by)+" · ":""}${ago(n.createdAt)}${w?` · <button type="button" class="ghost" data-act="delAct" data-id="${esc(n.id)}" aria-label="Delete note">✕</button>`:""}</div></li>`).join("")||`<li class="status">No notes yet.</li>`}</ul></aside>`;
  return top+`<div class="detail">${side}<div class="dcontent"><div class="dmain">${main}</div>${notesBox}</div></div>`;
}
async function setTags(list){const d=state.detail;if(!d)return;try{await state.db.collection(d.kind).doc(d.id).update({tags:Array.from(new Set(list)).join(", "),updatedAt:Date.now()})}catch(e){handleWriteErr(e)}}
document.addEventListener("click",async e=>{const a=e.target.closest("[data-act]");if(!a)return;const k=a.dataset.act,d=state.detail;
  try{
    if(k==="doneAct"){e.stopPropagation();await state.db.collection("activities").doc(a.dataset.id).update({done:true,updatedAt:Date.now()});return toast("Marked complete")}
    if(k==="delAct"){e.stopPropagation();if(!a.dataset.sure){a.dataset.sure="1";a.textContent="Delete?";return}await state.db.collection("activities").doc(a.dataset.id).delete();return}
    if(!d||editing)return;
    if(k==="back"){state.detail=null;state._nokeep=true;render()}
    else if(k==="sec"){d.sec=a.dataset.sec;d.compose="";render();}
    else if(k==="compose"){d.compose=a.dataset.type;if(d.sec!=="activities")d.sec="overview";state._nokeep=true;render();const x=$("#actText");if(x){x.scrollIntoView({block:"center"});x.focus()}}
    else if(k==="cancelAct"){d.compose="";state._nokeep=true;render()}
    else if(k==="editRec")openForm(d.kind,d.id);
    else if(k==="addNote"){const x=$("#noteText");const v=x.value.trim();if(!v)return x.focus();x.value="";await logAct(d.kind,d.id,"note",v);toast("Note saved")}
    else if(k==="stageTo")await moveStage(d.id,a.dataset.stage);
    else if(k==="rmTag"){const r=state.data[d.kind].find(x=>x.id===d.id);if(r)await setTags(tagsOf(r).filter(x=>x!==a.dataset.tag))}
  }catch(err){handleWriteErr(err)}
},true);
document.addEventListener("submit",async e=>{if(e.target.id!=="actForm")return;e.preventDefault();const d=state.detail;if(!d)return;
  const x=$("#actText"),text=x.value.trim();if(!text)return x.focus();const due=$("#actDue")?$("#actDue").value:"";const type=d.compose;
  d.compose="";state._nokeep=true;try{await logAct(d.kind,d.id,type,text,{due});toast(ALABEL[type]+" saved")}catch(err){handleWriteErr(err)}});
document.addEventListener("keydown",async e=>{if(e.target.id!=="tagInput"||(e.key!=="Enter"&&e.key!==","))return;e.preventDefault();const v=e.target.value.replace(/,/g,"").trim();if(!v||!state.detail)return;
  const r=state.data[state.detail.kind].find(x=>x.id===state.detail.id);if(!r)return;e.target.value="";await setTags(tagsOf(r).concat(v));const n=$("#tagInput");if(n)n.focus()});

/* ---------- drawer form ---------- */
let editing=null,confirmDel=false;
function defaults(kind){const t=today();
  if(kind==="leads")return{stage:"New",followup:t};
  if(kind==="shipments")return{status:"Booked",dispatch:t,mode:"Road"};
  if(kind==="expenses")return{date:t,mode:"Cash"};
  if(kind==="invoices")return{no:nextInvNo(),date:t,due:addDays(30),status:"Sent",gstRate:"0% (RCM / exempt)",gstType:"CGST + SGST"};
  if(kind==="settings")return{name:"Tech Source Logistics",prefix:"TSL"};
  return{}}
function openForm(kind,id,preset,extra){
  const sc=SCHEMA[kind];const rec=id?state.data[kind].find(r=>r.id===id):null;
  if(id&&!rec&&kind!=="settings")return;
  editing=Object.assign({kind,id:id||null},extra||{});confirmDel=false;
  const v=Object.assign({},defaults(kind),preset||{},rec||{});
  const ro=!state.canWrite||(kind==="settings"&&!isOwner());
  if(kind==="invoices"){editing.items=itemsOf(v).map(x=>Object.assign({},x));if(v.lrs&&editing.items.length===1&&!editing.items[0].lr&&!rec)editing.items[0].lr=v.lrs;editing.payments=paymentsOf(v).map(x=>Object.assign({},x))}
  const fields=sc.fields.map(([k,l,type,o])=>{o=o||{};const val=v[k]==null?"":v[k];const idf="f_"+k;let input;
    if(type==="json")return "";
    if(o.hide)return `<input type="hidden" id="${idf}" name="${k}" value="${esc(val)}">`;
    if(type==="select")input=`<select id="${idf}" name="${k}"${ro?" disabled":""}><option value=""></option>${o.opts.map(x=>`<option${String(val)===x?" selected":""}>${esc(x)}</option>`).join("")}</select>`;
    else if(type==="textarea")input=`<textarea id="${idf}" name="${k}"${ro?" readonly":""}>${esc(val)}</textarea>`;
    else input=`<input id="${idf}" name="${k}" type="${type}"${type==="number"?' min="0" step="any" inputmode="decimal"':""}${o.list?` list="${o.list}"`:""} value="${esc(val)}"${o.req?" required":""}${ro?" readonly":""}>`;
    return `<div class="f${o.full?" full":""}"><label for="${idf}">${l}${o.req?" *":""}</label>${input}</div>`}).join("");
  const b=[];
  if(rec&&kind!=="settings"){const wa=waLink(rec.phone||rec.driverPhone);
    if(wa)b.push(`<a class="btn" href="${wa}" target="_blank" rel="noopener">WhatsApp</a>`);
    if(kind==="leads"&&state.canWrite){b.push(`<button type="button" data-act="fu" data-days="1">Follow up tomorrow</button>`,`<button type="button" data-act="fu" data-days="3">+3 days</button>`,`<button type="button" data-act="fu" data-days="7">+1 week</button>`);
      if(!state.data.customers.some(c=>(c.company||"").toLowerCase()===(rec.company||"").toLowerCase()))b.push(`<button type="button" data-act="convert">Won → Make customer</button>`)}
    if(kind==="customers"&&state.canWrite)b.push(`<button type="button" data-act="newShip">New shipment</button>`,`<button type="button" data-act="newInv">New invoice</button>`);
    if(kind==="shipments"&&state.canWrite&&!rec.invoice&&rec.status!=="Cancelled")b.push(`<button type="button" class="primary" data-act="billShip">Create invoice</button>`);
    if(kind==="invoices"){if(state.dl)b.push(`<button type="button" class="primary" data-act="pdfInv">Download PDF</button>`,`<button type="button" data-act="dlInv">Print</button>`);
      if(state.canWrite&&invOpen(rec))b.push(`<button type="button" data-act="markPaid">Mark fully paid</button>`)}}
  const quick=b.length?`<div class="quick">${b.join("")}</div>`:"";
  const meta=rec&&rec.updatedAt?`<p class="status">Last updated ${new Date(rec.updatedAt).toLocaleString("en-IN",{day:"numeric",month:"short",hour:"numeric",minute:"2-digit"})}</p>`:"";
  const ttl=kind==="settings"?"Company details":rec?esc(rec.company||rec.lr||rec.no||(kind==="expenses"?"Expense: "+(rec.category||""):sc.one)):"New "+sc.one.toLowerCase();
  const canDel=rec&&state.canWrite&&kind!=="settings"&&(kind!=="invoices"||isOwner());
  $("#layer").innerHTML=`<div class="scrim" data-act="close"></div><form class="drawer" id="form" novalidate aria-label="${sc.one} form"><div class="dhead"><h2>${ttl}</h2><button type="button" class="ghost" data-act="close" aria-label="Close">✕</button></div><div class="dbody">${quick}<div class="fgrid">${fields}</div>${kind==="invoices"?`<div id="itemsBox"></div><div class="calc" id="calc"></div><div id="payBox"></div>`:""}${kind==="settings"?`<p class="status" style="margin-top:14px">These details are printed at the top and bottom of every invoice.</p>`:""}${meta}<datalist id="custList">${state.data.customers.map(c=>`<option value="${esc(c.company)}"></option>`).join("")}</datalist></div><div class="dfoot">${canDel?`<button type="button" class="danger" data-act="del" id="delBtn">Delete</button>`:""}<span class="spacer"></span><button type="button" data-act="close">${ro?"Close":"Cancel"}</button>${ro?"":`<button type="submit" class="primary">Save</button>`}</div></form>`;
  if(kind==="invoices"){renderItems();renderPays();syncInvTotals()}
  const first=$("#form input:not([readonly]),#form select");if(first&&!rec)first.focus();
}
function closeForm(){$("#layer").innerHTML="";editing=null;render()}
function readForm(){const fd=new FormData($("#form"));const o={};SCHEMA[editing.kind].fields.forEach(([k,,type])=>{let v=(fd.get(k)||"").toString().trim();if(type==="number")v=v===""?"":Number(v);o[k]=v});return o}
function updateCalc(){const box=$("#calc");if(!box||!editing)return;const o=readForm();const c=invCalc(o);const half=inr(c.gst/2);
  box.innerHTML=`<div><span>Taxable value</span><span>${inr(c.taxable)}</span></div>`+(c.rate?(o.gstType==="IGST"?`<div><span>IGST ${c.rate}%</span><span>${inr(c.gst)}</span></div>`:`<div><span>CGST ${c.rate/2}%</span><span>${half}</span></div><div><span>SGST ${c.rate/2}%</span><span>${half}</span></div>`):`<div><span>GST</span><span>Nil / RCM</span></div>`)+`<div class="tot"><span>Invoice total</span><span>${inr(c.total)}</span></div><div><span>Received</span><span>${inr(c.received)}</span></div><div class="bal"><span>Balance</span><span>${inr(c.balance)}</span></div>`}

async function save(){
  const {kind,id}=editing;const sc=SCHEMA[kind];const o=readForm();
  const req=sc.fields.find(f=>f[3]&&f[3].req);if(req&&!o[req[0]]){toast(req[1]+" is required");$("#f_"+req[0]).focus();return}
  o.updatedAt=Date.now();
  const old=id?state.data[kind].find(r=>r.id===id):null;
  if(old){o.createdAt=old.createdAt||o.updatedAt;if(old.example)o.example=true}else o.createdAt=o.updatedAt;
  if(kind==="invoices"){
    o.items=editing.items.filter(x=>x.desc||num(x.rate)).map(x=>({desc:x.desc||"",lr:x.lr||"",qty:x.qty===""||x.qty==null?1:num(x.qty),rate:num(x.rate)}));
    o.payments=editing.payments.filter(p=>num(p.amount)).map(p=>({date:p.date||"",amount:num(p.amount),mode:p.mode||"",ref:p.ref||""}));
    o.amount=o.items.reduce((a,x)=>a+itemAmt(x),0);o.received=o.payments.reduce((a,p)=>a+p.amount,0)||"";o.desc=(o.items[0]||{}).desc||"";
    const c=invCalc(o);o.total=c.total;
    if(o.status!=="Cancelled"&&o.status!=="Draft"&&c.total>0){if(c.received>=c.total)o.status="Paid";else if(c.received>0)o.status="Partly paid";else if(o.status==="Paid"||o.status==="Partly paid")o.status="Sent"}
    if(!id&&state.data.invoices.some(i=>i.no===o.no)){toast("This invoice no. already exists");$("#f_no").focus();return}}
  const ship=editing.ship;
  try{
    const ref=id?state.db.collection(kind).doc(id):state.db.collection(kind).doc();
    await ref.set(o);
    if(kind==="leads"&&old&&old.stage!==o.stage)await logAct("leads",id,"stage",(old.stage||"New")+" → "+o.stage);
    if(kind==="invoices"&&ship&&!id){const s=state.data.shipments.find(r=>r.id===ship);if(s)await state.db.collection("shipments").doc(ship).update({status:"Billed",invoice:o.no,updatedAt:Date.now()})}
    if(kind==="invoices"&&o.status==="Paid"){for(const s of state.data.shipments.filter(s=>s.invoice===o.no&&s.status==="Billed"))await state.db.collection("shipments").doc(s.id).update({status:"Paid",updatedAt:Date.now()})}
    closeForm();toast(sc.one+" saved");
  }catch(e){handleWriteErr(e)}
}
function handleWriteErr(e){console.error(e);
  const m=(e&&e.message)||"";
  if(/row-level security|permission denied/i.test(m))return toast("You do not have permission to do this");
  if(/duplicate key/i.test(m))return toast("This number already exists");
  if(/fetch|network/i.test(m))return toast("Not saved. Check your internet connection");
  toast("Not saved: "+(m||"please try again"))}
async function del(){
  if(!confirmDel){confirmDel=true;const b=$("#delBtn");if(b)b.textContent="Confirm delete?";return}
  const {kind,id}=editing;try{await state.db.collection(kind).doc(id).delete();if(kind==="leads"||kind==="customers")for(const a of actsOf(kind,id))await state.db.collection("activities").doc(a.id).delete();closeForm();toast("Deleted")}catch(e){handleWriteErr(e)}
}
async function setFollowup(days){const id=ctxId();const v=addDays(days);
  const inp=$("#f_followup");if(inp)inp.value=v;const st=$("#f_stage");
  try{const patch={followup:v,updatedAt:Date.now()};const rec=state.data.leads.find(r=>r.id===id);if(rec&&rec.stage==="New"){patch.stage="Contacted";if(st)st.value="Contacted"}
    await state.db.collection("leads").doc(id).update(patch);toast("Next follow-up: "+fdate(v))}catch(e){handleWriteErr(e)}}
async function convert(){const id=ctxId();const l=state.data.leads.find(r=>r.id===id);if(!l)return;
  try{const now=Date.now();const c={company:l.company,contact:l.contact||"",phone:l.phone||"",email:l.email||"",city:l.from||"",gstin:"",address:"",terms:"",rate:"",notes:(l.notes||""),createdAt:now,updatedAt:now};if(l.example)c.example=true;
    await state.db.collection("customers").doc().set(c);
    if(l.stage!=="Won")await state.db.collection("leads").doc(id).update({stage:"Won",updatedAt:now});
    state.detail=null;closeForm();toast(l.company+" is now a customer");state.tab="customers";state.filter="";state.q="";render()}catch(e){handleWriteErr(e)}}
async function markPaid(){const i=state.data.invoices.find(r=>r.id===editing.id);if(!i)return;const c=invCalc(i);
  try{await state.db.collection("invoices").doc(i.id).update({received:c.total,payments:paymentsOf(i).concat(c.balance?[{date:today(),amount:c.balance,mode:"",ref:""}]:[]),status:"Paid",updatedAt:Date.now()});
    for(const s of state.data.shipments.filter(s=>s.invoice===i.no&&s.status==="Billed"))await state.db.collection("shipments").doc(s.id).update({status:"Paid",updatedAt:Date.now()});
    closeForm();toast(i.no+" paid")}catch(e){handleWriteErr(e)}}
async function moveStage(id,stage){const l=state.data.leads.find(r=>r.id===id);if(!l||l.stage===stage)return;
  const from=l.stage||"New";
  try{await state.db.collection("leads").doc(id).update({stage,updatedAt:Date.now()});await logAct("leads",id,"stage",from+" → "+stage);toast(l.company+" → "+stage)}catch(e){handleWriteErr(e)}}
async function clearExamples(){
  const btn=document.querySelector('[data-act="clearEx"]');if(btn&&!btn.dataset.sure){btn.dataset.sure="1";btn.textContent="Confirm remove?";return}
  try{for(const k of DATA_KINDS)for(const r of state.data[k].filter(r=>r.example))await state.db.collection(k).doc(r.id).delete();toast("Example data removed")}catch(e){handleWriteErr(e)}}
function saveFile(filename,text,type){const url=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement("a");a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)}
function exportCsv(){
  const kind=curKind();const sc=SCHEMA[kind];if(!sc)return;const flds=sc.fields.filter(f=>f[2]!=="json");const cols=flds.map(f=>f[0]);
  const q=v=>{v=v==null?"":String(v);if(/^[=+\-@]/.test(v))v="'"+v;return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
  const lines=[flds.map(f=>q(f[1])).join(",")].concat(state.data[kind].map(r=>cols.map(c=>q(r[c])).join(",")));
  saveFile(`tech-source-${kind}-${today()}.csv`,"﻿"+lines.join("\n"),"text/csv")}
function invoiceHtml(i){const co=company();const c=invCalc(i);const cust=state.data.customers.find(x=>(x.company||"").trim().toLowerCase()===(i.customer||"").trim().toLowerCase())||{};
  const nl=s=>esc(s).replace(/\n/g,"<br>");const m=n=>num(n).toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2});
  const tax=c.rate?(i.gstType==="IGST"?`<tr><td>IGST @ ${c.rate}%</td><td class="r">${m(c.gst)}</td></tr>`:`<tr><td>CGST @ ${c.rate/2}%</td><td class="r">${m(c.gst/2)}</td></tr><tr><td>SGST @ ${c.rate/2}%</td><td class="r">${m(c.gst/2)}</td></tr>`):`<tr><td>GST</td><td class="r">Nil</td></tr>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Invoice ${esc(i.no)}</title><style>
body{font:13px/1.5 Arial,Helvetica,sans-serif;color:#14213a;margin:0;background:#eef1f5}.pg{max-width:800px;margin:24px auto;background:#fff;padding:40px;border:1px solid #d5dbe3}
h1{font-size:24px;margin:0;letter-spacing:.04em}.top{display:flex;justify-content:space-between;gap:24px;border-bottom:3px solid #16305c;padding-bottom:16px}.co b{font-size:18px}
.muted{color:#5b6b82}.two{display:flex;justify-content:space-between;gap:24px;margin:20px 0}.two>div{flex:1}.lbl{font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:#5b6b82;margin-bottom:2px}
table{width:100%;border-collapse:collapse}th{background:#16305c;color:#fff;text-align:left;padding:8px 10px;font-size:11px;letter-spacing:.06em;text-transform:uppercase}td{padding:8px 10px;border-bottom:1px solid #d5dbe3;vertical-align:top}.r{text-align:right;white-space:nowrap}
.sum{width:320px;margin-left:auto;margin-top:8px}.sum .tot td{font-weight:bold;font-size:15px;border-top:2px solid #16305c;border-bottom:0}.foot{display:flex;justify-content:space-between;gap:24px;margin-top:28px}.sign{text-align:right;margin-top:56px}
.note{margin-top:14px;padding:8px 10px;background:#fdf3dc;border-left:3px solid #e8a317}
@media print{body{background:#fff}.pg{border:0;margin:0;max-width:none;padding:0}}</style></head><body><div class="pg">
<div class="top"><div class="co"><b>${esc(co.name||"Tech Source Logistics")}</b><div class="muted">${nl(co.address||"")}</div><div class="muted">${[co.phone,co.email].filter(Boolean).map(esc).join(" · ")}</div><div>${co.gstin?"GSTIN: "+esc(co.gstin):""}${co.pan?" &nbsp; PAN: "+esc(co.pan):""}</div></div>
<div style="text-align:right"><h1>TAX INVOICE</h1><div><b>${esc(i.no)}</b></div><div class="muted">Date: ${esc(fdateLong(i.date))}</div>${i.due?`<div class="muted">Due: ${esc(fdateLong(i.due))}</div>`:""}</div></div>
<div class="two"><div><div class="lbl">Bill to</div><b>${esc(i.customer||"")}</b><div class="muted">${nl(cust.address||cust.city||"")}</div>${i.gstin||cust.gstin?`<div>GSTIN: ${esc(i.gstin||cust.gstin)}</div>`:""}</div><div style="text-align:right">${i.lrs?`<div class="lbl">LR / Docket nos.</div><div>${esc(i.lrs)}</div>`:""}</div></div>
<table><thead><tr><th>#</th><th>Description</th><th>LR no.</th><th>SAC</th><th class="r">Qty</th><th class="r">Rate (₹)</th><th class="r">Amount (₹)</th></tr></thead><tbody>${itemsOf(i).map((x,n)=>`<tr><td>${n+1}</td><td>${esc(x.desc||"Freight / transportation charges")}</td><td>${esc(x.lr||"")}</td><td>9965</td><td class="r">${esc(x.qty==null||x.qty===""?1:x.qty)}</td><td class="r">${m(x.rate)}</td><td class="r">${m(itemAmt(x))}</td></tr>`).join("")}${num(i.other)?`<tr><td></td><td>Other charges</td><td></td><td></td><td></td><td></td><td class="r">${m(i.other)}</td></tr>`:""}</tbody></table>
<table class="sum"><tr><td>Taxable value</td><td class="r">${m(c.taxable)}</td></tr>${tax}<tr class="tot"><td>Total</td><td class="r">₹ ${m(c.total)}</td></tr>${c.received?`<tr><td>Received</td><td class="r">${m(c.received)}</td></tr><tr><td><b>Balance due</b></td><td class="r"><b>₹ ${m(c.balance)}</b></td></tr>`:""}</table>
<p><span class="lbl">Amount in words</span><br>Rupees ${esc(words(c.total))} Only</p>
${paymentsOf(i).length?`<p><span class="lbl">Payments received</span><br>${paymentsOf(i).map(p=>esc([fdateLong(p.date),p.mode,p.ref].filter(Boolean).join(" · "))+": ₹ "+m(p.amount)).join("<br>")}</p>`:""}
${c.rate?"":`<div class="note">GST payable by the recipient under reverse charge, where applicable.</div>`}
<div class="foot"><div>${co.bank?`<div class="lbl">Bank details</div><div>${nl(co.bank)}</div>`:""}${co.terms?`<div class="lbl" style="margin-top:12px">Terms</div><div class="muted">${nl(co.terms)}</div>`:""}${i.notes?`<div class="lbl" style="margin-top:12px">Notes</div><div class="muted">${nl(i.notes)}</div>`:""}</div><div class="sign">For <b>${esc(co.name||"Tech Source Logistics")}</b><br><br><br><span class="muted">Authorised signatory</span></div></div>
</div></body></html>`}
function downloadInvoice(){const i=state.data.invoices.find(r=>r.id===editing.id);if(!i)return;
  const html=invoiceHtml(i).replace("</body>","<scr"+"ipt>window.onload=function(){setTimeout(function(){window.print()},250)}</scr"+"ipt></body>");
  const w=window.open("","_blank");
  if(w){w.document.open();w.document.write(html);w.document.close()}
  else saveFile("Invoice-"+String(i.no).replace(/[^A-Za-z0-9_-]+/g,"-")+".html",invoiceHtml(i),"text/html")}

/* ---------- billing: line items, payments, expenses, reports ---------- */
const curMonth=()=>today().slice(0,7);
const inMonth=(d,m)=>!m||m==="all"||String(d||"").startsWith(m);
const monthName=m=>{const d=new Date(m+"-01T00:00:00");return isNaN(d)?m:d.toLocaleDateString("en-IN",{month:"long",year:"numeric"})};
function monthOptions(sel,all){const out=[];const d=new Date();d.setDate(1);for(let i=0;i<18;i++){const m=iso(d).slice(0,7);out.push(`<option value="${m}"${sel===m?" selected":""}>${monthName(m)}</option>`);d.setMonth(d.getMonth()-1)}
  return (all?`<option value="all"${sel==="all"?" selected":""}>All time</option>`:"")+out.join("")}
const monthSel=all=>`<select id="monthSel" aria-label="Month">${monthOptions(state.month,all)}</select>`;
function itemsOf(i){if(Array.isArray(i.items)&&i.items.length)return i.items;return [{desc:i.desc||"",lr:"",qty:1,rate:i.amount===""||i.amount==null?"":num(i.amount)}]}
function paymentsOf(i){if(Array.isArray(i.payments)&&i.payments.length)return i.payments;return num(i.received)?[{date:i.date||"",amount:num(i.received),mode:"",ref:i.payRef||""}]:[]}
const liveInv=i=>i.status!=="Cancelled"&&i.status!=="Draft";
function allPayments(){const out=[];state.data.invoices.forEach(i=>{if(i.status==="Cancelled")return;paymentsOf(i).forEach(p=>out.push({date:p.date||"",amount:num(p.amount),mode:p.mode||"",ref:p.ref||"",no:i.no,customer:i.customer||"",id:i.id}))});return out.sort((a,b)=>(b.date||"").localeCompare(a.date||""))}
const curKind=()=>state.tab==="invoices"?(state.billView==="expenses"?"expenses":"invoices"):state.tab;
const billSeg=()=>`<div class="seg" role="group" aria-label="Billing section">${[["invoices","Invoices"],["payments","Payments"],["expenses","Expenses"],["reports","Reports"]].map(([k,l])=>`<button type="button" data-bill="${k}" aria-pressed="${state.billView===k}">${l}</button>`).join("")}</div>`;
function monthTotals(m){
  const inv=state.data.invoices.filter(i=>liveInv(i)&&inMonth(i.date,m));
  const c=inv.map(invCalc);
  const sales=c.reduce((a,x)=>a+x.total,0),taxable=c.reduce((a,x)=>a+x.taxable,0),gst=c.reduce((a,x)=>a+x.gst,0);
  let cgst=0,igst=0;inv.forEach((i,n)=>{if(i.gstType==="IGST")igst+=c[n].gst;else cgst+=c[n].gst/2});
  const collected=allPayments().filter(p=>inMonth(p.date,m)).reduce((a,p)=>a+p.amount,0);
  const exps=state.data.expenses.filter(e=>inMonth(e.date,m));
  const expenses=exps.reduce((a,e)=>a+num(e.amount),0);
  return{sales,taxable,gst,cgst,sgst:cgst,igst,collected,expenses,count:inv.length,expCount:exps.length}}
function barChart(vals,labels){if(!vals.some(v=>v>0))return `<p class="empty">No transactions of this type in this month.</p>`;const W=760,H=220,L=52,R=8,T=12,B=30;const max=Math.max(1,...vals);const pow=Math.pow(10,Math.floor(Math.log10(max)));const top=Math.ceil(max/pow)*pow;const n=vals.length;const bw=(W-L-R)/n;
  const y=v=>T+(H-T-B)*(1-v/top);let g="";
  [0,.5,1].forEach(f=>{const yy=y(top*f);g+=`<line x1="${L}" x2="${W-R}" y1="${yy}" y2="${yy}"/><text x="${L-6}" y="${yy+3}" text-anchor="end">${inrShort(top*f).replace("₹","")}</text>`});
  vals.forEach((v,i)=>{const x=L+i*bw;if(v>0)g+=`<rect class="bar" x="${(x+bw*.18).toFixed(1)}" y="${y(v).toFixed(1)}" width="${(bw*.64).toFixed(1)}" height="${(y(0)-y(v)).toFixed(1)}" rx="2"><title>${esc(labels[i])}: ${inr(v)}</title></rect>`;g+=`<text x="${(x+bw/2).toFixed(1)}" y="${H-12}" text-anchor="middle">${esc(labels[i])}</text>`});
  return `<div class="chartbox"><svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Daily amounts">${g}</svg></div>`}
function hbars(rows,empty){if(!rows.length)return `<p class="empty">${empty}</p>`;const max=Math.max(1,...rows.map(r=>r[1]));
  return `<div class="funnel">${rows.map(([l,v])=>`<div class="frow wide"><span title="${esc(l)}">${esc(l)}</span><div class="ftrack"><div class="ffill" style="width:${(v/max*100).toFixed(1)}%"></div></div><span class="num">${inr(v)}</span></div>`).join("")}</div>`}
function dash(){
  const m=state.month==="all"?curMonth():state.month;const t=monthTotals(m);
  const open=state.data.leads.filter(isOpen);const pipe=open.reduce((a,l)=>a+num(l.value),0);
  const due=dueFollowups(),dl=delayed(),it=inTransit(),tb=toBill(),out=outstanding(),od=overdueInv();
  const outAmt=out.reduce((a,i)=>a+invCalc(i).balance,0);
  const kc=(cls,icon,v,l,go)=>`<button type="button" class="kcard ${cls}" data-go="${go}"><svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg><div><div class="v">${v}</div><div>${l}</div></div></button>`;
  let h=head("Dashboard","",`<label class="status" for="monthSel">Month</label>${monthSel(false)}${addBtn("leads","Add deal")}`);
  h+=`<section class="panel"><h2>Billing summary · ${monthName(m)}</h2><div class="kcards">
   ${kc("k-green",'<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',inr(t.sales),"Total sales ("+t.count+" invoices)","invoices")}
   ${kc("k-blue",'<path d="M4 7h16v11H4zM4 11h16M8 15h3"/>',inr(t.collected),"Payments received","invoices:payments")}
   ${kc("k-orange",'<path d="M4 6h2l2 10h10l2-7H8"/><circle cx="10" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>',inr(t.expenses),"Expenses ("+t.expCount+")","invoices:expenses")}
   ${kc("k-purple",'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',inr(outAmt),"Outstanding now ("+od.length+" overdue)","invoices:unpaid")}
  </div></section>`;
  const days=new Date(+m.slice(0,4),+m.slice(5,7),0).getDate();const vals=new Array(days).fill(0);const ct=state.chartType;
  const add=(d,v)=>{if(inMonth(d,m)){const n=+String(d).slice(8,10);if(n>=1&&n<=days)vals[n-1]+=v}};
  if(ct==="collections")allPayments().forEach(p=>add(p.date,p.amount));
  else if(ct==="expenses")state.data.expenses.forEach(e=>add(e.date,num(e.amount)));
  else state.data.invoices.filter(liveInv).forEach(i=>add(i.date,invCalc(i).total));
  h+=`<section class="panel" style="margin-top:16px"><div class="phead" style="margin-bottom:8px"><h2 style="margin:0">Daily transactions</h2><span class="spacer"></span><select id="chartType" aria-label="Chart type"><option value="sales"${ct==="sales"?" selected":""}>Sales</option><option value="collections"${ct==="collections"?" selected":""}>Payments received</option><option value="expenses"${ct==="expenses"?" selected":""}>Expenses</option></select></div>${barChart(vals,vals.map((_,i)=>String(i+1)))}</section>`;
  const byCust={};state.data.invoices.filter(i=>liveInv(i)&&inMonth(i.date,m)).forEach(i=>{const k=i.customer||"(no name)";byCust[k]=(byCust[k]||0)+invCalc(i).total});
  const top=Object.entries(byCust).sort((a,b)=>b[1]-a[1]).slice(0,6);
  const k=(l,v,s,go,alert)=>`<button type="button" class="kpi${alert?" alert":""}" data-go="${go}"><div class="l">${l}</div><div class="v">${v}</div><div class="s">${s}</div></button>`;
  h+=`<div class="kpis" style="margin-top:16px">
   ${k("Follow-ups due",due.length+dueTasks().length,"today or earlier","followups",due.length>0)}
   ${k("Open deals",open.length,inrShort(pipe)+" pipeline / month","leads")}
   ${k("Active shipments",it.length,dl.length+" delayed","shipments:active",dl.length>0)}
   ${k("To bill",tb.length,"delivered, not yet invoiced","shipments:tobill",tb.length>0)}
  </div><div class="grid2">`;
  h+=`<section class="panel"><h2>Top customers · ${monthName(m)}</h2>${hbars(top,"No invoices in this month.")}</section>`;
  h+=`<section class="panel"><h2>Payment pending</h2>${miniInv(out.slice().sort((a,b)=>(a.due||"9").localeCompare(b.due||"9")),"No payments pending.")}</section>`;
  h+=`<section class="panel"><h2>Today's follow-ups</h2>${miniLeads(due,"No follow-ups due. Set a “Next follow-up” date on a deal and it will appear here.")}</section>`;
  const max=Math.max(1,...STAGES.map(s=>state.data.leads.filter(l=>l.stage===s).length));
  const won=state.data.leads.filter(l=>l.stage==="Won").length,lost=state.data.leads.filter(l=>l.stage==="Lost").length;
  h+=`<section class="panel"><h2>Sales pipeline</h2><div class="funnel">${STAGES.map(s=>{const rows=state.data.leads.filter(l=>l.stage===s);const v=rows.reduce((a,l)=>a+num(l.value),0);return `<div class="frow"><span>${s}</span><div class="ftrack"><div class="ffill" style="width:${rows.length/max*100}%"></div></div><span class="num">${rows.length} · ${inrShort(v)}</span></div>`}).join("")}</div><p class="status" style="margin:12px 0 0">Win rate: ${won+lost?Math.round(won/(won+lost)*100)+"%":"—"} (${won} won, ${lost} lost)</p></section>`;
  h+=`<section class="panel"><h2>Delayed shipments</h2>${miniShips(dl,"All shipments are on time.")}</section>`;
  return h+"</div>";
}
function billingView(){const v=state.billView;
  if(v==="expenses")return listView("expenses");
  if(v==="payments")return paymentsView();
  if(v==="reports")return reportsView();
  return listView("invoices")}
function billHead(right){const out=outstanding();return head("Billing",`<span class="chip">${state.data.invoices.length} invoices</span><span class="chip soft">${inrShort(out.reduce((a,i)=>a+invCalc(i).balance,0))} outstanding</span>`,right||"")}
function paymentsView(){const m=state.month;const rows=allPayments().filter(p=>inMonth(p.date,m)&&match(p,state.q));const tot=rows.reduce((a,p)=>a+p.amount,0);
  let h=billHead(addBtn("invoices","New invoice"))+`<div class="toolbar">${billSeg()}${monthSel(true)}<input id="search" type="search" placeholder="Search payments…" value="${esc(state.q)}" aria-label="Search"><span class="spacer"></span><span class="chip soft">${inr(tot)} received</span></div>`;
  if(!rows.length)return h+`<div class="panel"><p class="empty">No payments ${m==="all"?"recorded yet":"in "+monthName(m)}. Open an invoice and add a payment to record one.</p></div>`;
  return h+`<div class="tablebox"><table class="cards"><thead><tr><th>Date</th><th>Invoice</th><th>Customer</th><th>Mode</th><th>Reference</th><th>Amount</th></tr></thead><tbody>${rows.map(p=>`<tr data-open="invoices" data-id="${esc(p.id)}"><td data-l="Date"><div>${fdate(p.date)||"—"}</div></td><td data-l="Invoice"><div class="lr">${esc(p.no)}</div></td><td data-l="Customer"><div>${esc(p.customer||"—")}</div></td><td data-l="Mode"><div>${esc(p.mode||"—")}</div></td><td data-l="Reference"><div>${esc(p.ref||"—")}</div></td><td data-l="Amount"><div><b>${inr(p.amount)}</b></div></td></tr>`).join("")}</tbody></table></div><p class="status">${rows.length} payments</p>`}
function agingRows(){const t=new Date(today()+"T00:00:00");const by={};
  outstanding().forEach(i=>{const c=invCalc(i);if(!c.balance)return;const ref=i.due||i.date||today();const d=Math.floor((t-new Date(ref+"T00:00:00"))/864e5);const k=i.customer||"(no name)";const r=by[k]||(by[k]={name:k,cur:0,a:0,b:0,c:0,total:0});
    if(d<=0)r.cur+=c.balance;else if(d<=30)r.a+=c.balance;else if(d<=60)r.b+=c.balance;else r.c+=c.balance;r.total+=c.balance});
  return Object.values(by).sort((x,y)=>y.total-x.total)}
function reportsView(){const m=state.month==="all"?curMonth():state.month;const t=monthTotals(m);const ag=agingRows();
  const sum=k=>ag.reduce((a,r)=>a+r[k],0);const cell=v=>v?inr(v):"—";
  const cats={};state.data.expenses.filter(e=>inMonth(e.date,m)).forEach(e=>{const k=e.category||"Other";cats[k]=(cats[k]||0)+num(e.amount)});
  const row=(l,v,cls)=>`<div class="${cls||""}"><span>${l}</span><span>${v}</span></div>`;
  let h=billHead()+`<div class="toolbar">${billSeg()}${monthSel(false)}<span class="spacer"></span><button type="button" data-act="pdfAging">Outstanding PDF</button><button type="button" data-act="agingCsv">Export outstanding CSV</button></div><div class="grid2">`;
  h+=`<section class="panel"><h2>Profit and loss · ${monthName(m)}</h2><div class="calc" style="margin:0">${row("Sales (before GST)",inr(t.taxable))}${row("Expenses","− "+inr(t.expenses))}${row("Net for the month",inr(t.taxable-t.expenses),"tot")}${row("Payments received",inr(t.collected))}</div><p class="status">Net is sales before GST minus recorded expenses. It is not an audited figure.</p></section>`;
  h+=`<section class="panel"><h2>GST summary · ${monthName(m)}</h2><div class="calc" style="margin:0">${row("Taxable value",inr(t.taxable))}${row("CGST",inr(t.cgst))}${row("SGST",inr(t.sgst))}${row("IGST",inr(t.igst))}${row("Total GST on invoices",inr(t.gst),"tot")}${row("Invoice value",inr(t.sales))}</div><p class="status">${t.count} invoices dated in this month, excluding drafts and cancelled.</p></section>`;
  h+=`<section class="panel"><h2>Expenses by category · ${monthName(m)}</h2>${hbars(Object.entries(cats).sort((a,b)=>b[1]-a[1]),"No expenses in this month.")}</section>`;
  h+=`<section class="panel" style="grid-column:1/-1"><h2>Outstanding by customer (ageing)</h2>${ag.length?`<div class="tablebox" style="box-shadow:none"><table class="cards"><thead><tr><th>Customer</th><th>Not due</th><th>1-30 days</th><th>31-60 days</th><th>Over 60 days</th><th>Total</th></tr></thead><tbody>${ag.map(r=>`<tr style="cursor:default"><td data-l="Customer"><div><b>${esc(r.name)}</b></div></td><td data-l="Not due"><div>${cell(r.cur)}</div></td><td data-l="1-30"><div>${cell(r.a)}</div></td><td data-l="31-60"><div>${cell(r.b)}</div></td><td data-l="Over 60"><div class="${r.c?"due":""}">${cell(r.c)}</div></td><td data-l="Total"><div><b>${inr(r.total)}</b></div></td></tr>`).join("")}<tr style="cursor:default"><td data-l=""><div><b>Total</b></div></td><td data-l="Not due"><div>${cell(sum("cur"))}</div></td><td data-l="1-30"><div>${cell(sum("a"))}</div></td><td data-l="31-60"><div>${cell(sum("b"))}</div></td><td data-l="Over 60"><div>${cell(sum("c"))}</div></td><td data-l="Total"><div><b>${inr(sum("total"))}</b></div></td></tr></tbody></table></div>`:`<p class="empty">Nothing outstanding.</p>`}<p class="status">Days are counted from the due date, or the invoice date when no due date is set.</p></section>`;
  return h+"</div>"}
function agingCsv(){const q=v=>{v=String(v==null?"":v);if(/^[=+\-@]/.test(v))v="'"+v;return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
  const lines=["Customer,Not due,1-30 days,31-60 days,Over 60 days,Total"].concat(agingRows().map(r=>[r.name,r.cur,r.a,r.b,r.c,r.total].map(q).join(",")));
  saveFile(`tech-source-outstanding-${today()}.csv`,"﻿"+lines.join("\n"),"text/csv")}
/* invoice form: line items and payments editors */
const itemAmt=x=>Math.round(num(x.qty===""||x.qty==null?1:x.qty)*num(x.rate)*100)/100;
function syncInvTotals(){const a=$("#f_amount"),r=$("#f_received");if(a)a.value=editing.items.reduce((s,x)=>s+itemAmt(x),0);if(r)r.value=editing.payments.reduce((s,p)=>s+num(p.amount),0);updateCalc()}
function renderItems(){const box=$("#itemsBox");if(!box||!editing)return;const ro=!state.canWrite;
  box.innerHTML=`<div class="subhead"><b>Line items</b>${ro?"":`<button type="button" data-act="addItem">+ Add line</button>`}</div><div class="edtable"><table><thead><tr><th>Description</th><th>LR no.</th><th>Qty</th><th>Rate (₹)</th><th>Amount</th><th></th></tr></thead><tbody>${editing.items.map((x,i)=>`<tr><td><input data-item="${i}" data-k="desc" value="${esc(x.desc||"")}" placeholder="Freight charges: Mumbai to Delhi" aria-label="Description"${ro?" readonly":""}></td><td><input data-item="${i}" data-k="lr" value="${esc(x.lr||"")}" aria-label="LR no." class="sm"${ro?" readonly":""}></td><td><input data-item="${i}" data-k="qty" type="number" min="0" step="any" value="${esc(x.qty==null?1:x.qty)}" aria-label="Quantity" class="xs"${ro?" readonly":""}></td><td><input data-item="${i}" data-k="rate" type="number" min="0" step="any" value="${esc(x.rate==null?"":x.rate)}" aria-label="Rate" class="sm"${ro?" readonly":""}></td><td class="r" id="itemAmt${i}">${inr(itemAmt(x))}</td><td>${ro||editing.items.length<2?"":`<button type="button" class="ghost" data-act="rmItem" data-i="${i}" aria-label="Remove line">✕</button>`}</td></tr>`).join("")}</tbody></table></div>`}
function renderPays(){const box=$("#payBox");if(!box||!editing)return;const ro=!state.canWrite;
  box.innerHTML=`<div class="subhead"><b>Payments received</b>${ro?"":`<button type="button" data-act="addPay">+ Add payment</button>`}</div>${editing.payments.length?`<div class="edtable"><table><thead><tr><th>Date</th><th>Amount (₹)</th><th>Mode</th><th>Reference (UTR / cheque)</th><th></th></tr></thead><tbody>${editing.payments.map((p,i)=>`<tr><td><input data-pay="${i}" data-k="date" type="date" value="${esc(p.date||"")}" aria-label="Payment date"${ro?" readonly":""}></td><td><input data-pay="${i}" data-k="amount" type="number" min="0" step="any" value="${esc(p.amount==null?"":p.amount)}" aria-label="Payment amount" class="sm"${ro?" readonly":""}></td><td><select data-pay="${i}" data-k="mode" aria-label="Payment mode"${ro?" disabled":""}><option value=""></option>${PAY_MODES.map(x=>`<option${p.mode===x?" selected":""}>${x}</option>`).join("")}</select></td><td><input data-pay="${i}" data-k="ref" value="${esc(p.ref||"")}" aria-label="Reference"${ro?" readonly":""}></td><td>${ro?"":`<button type="button" class="ghost" data-act="rmPay" data-i="${i}" aria-label="Remove payment">✕</button>`}</td></tr>`).join("")}</tbody></table></div>`:`<p class="status">No payments recorded for this invoice yet.</p>`}`}
function onInvEditorInput(el){const k=el.dataset.k;
  if(el.dataset.item!=null){const i=+el.dataset.item,x=editing.items[i];if(!x)return;x[k]=(k==="qty"||k==="rate")?(el.value===""?"":Number(el.value)):el.value;const c=$("#itemAmt"+i);if(c)c.textContent=inr(itemAmt(x))}
  else if(el.dataset.pay!=null){const p=editing.payments[+el.dataset.pay];if(!p)return;p[k]=k==="amount"?(el.value===""?"":Number(el.value)):el.value}
  syncInvTotals()}
function invEditorAct(a,el){if(!editing||editing.kind!=="invoices")return false;
  if(a==="addItem"){editing.items.push({desc:"",lr:"",qty:1,rate:""});renderItems()}
  else if(a==="rmItem"){editing.items.splice(+el.dataset.i,1);renderItems()}
  else if(a==="addPay"){const bal=invCalc(readForm()).balance;editing.payments.push({date:today(),amount:bal||"",mode:"",ref:""});renderPays()}
  else if(a==="rmPay"){editing.payments.splice(+el.dataset.i,1);renderPays()}
  else return false;
  syncInvTotals();return true}
function statementHtml(c){const co=company();const rows=[];
  state.data.invoices.filter(i=>liveInv(i)&&sameCo(i.customer,c.company)).forEach(i=>{rows.push({date:i.date||"",text:"Invoice "+i.no+(i.lrs?" (LR "+i.lrs+")":""),debit:invCalc(i).total,credit:0});paymentsOf(i).forEach(p=>rows.push({date:p.date||i.date||"",text:"Payment for "+i.no+(p.mode?" by "+p.mode:"")+(p.ref?" ("+p.ref+")":""),debit:0,credit:num(p.amount)}))});
  rows.sort((a,b)=>a.date.localeCompare(b.date)||(b.debit-a.debit));let bal=0;const m=n=>num(n).toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2});
  const body=rows.map(r=>{bal+=r.debit-r.credit;return `<tr><td>${esc(fdateLong(r.date))}</td><td>${esc(r.text)}</td><td class="r">${r.debit?m(r.debit):""}</td><td class="r">${r.credit?m(r.credit):""}</td><td class="r">${m(bal)}</td></tr>`}).join("");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Statement ${esc(c.company)}</title><style>body{font:13px/1.5 Arial,Helvetica,sans-serif;color:#14213a;margin:0;background:#eef1f5}.pg{max-width:800px;margin:24px auto;background:#fff;padding:40px;border:1px solid #d5dbe3}h1{font-size:22px;margin:0;letter-spacing:.04em}.top{display:flex;justify-content:space-between;gap:24px;border-bottom:3px solid #16305c;padding-bottom:16px;margin-bottom:18px}.muted{color:#5b6b82}table{width:100%;border-collapse:collapse;margin-top:16px}th{background:#16305c;color:#fff;text-align:left;padding:8px 10px;font-size:11px;letter-spacing:.06em;text-transform:uppercase}td{padding:8px 10px;border-bottom:1px solid #d5dbe3}.r{text-align:right;white-space:nowrap}.tot td{font-weight:bold;border-top:2px solid #16305c}@media print{body{background:#fff}.pg{border:0;margin:0;max-width:none;padding:0}}</style></head><body><div class="pg"><div class="top"><div><b style="font-size:18px">${esc(co.name||"Tech Source Logistics")}</b><div class="muted">${esc(co.address||"").replace(/\n/g,"<br>")}</div><div>${co.gstin?"GSTIN: "+esc(co.gstin):""}</div></div><div style="text-align:right"><h1>ACCOUNT STATEMENT</h1><div class="muted">As on ${esc(fdateLong(today()))}</div></div></div><div><b>${esc(c.company)}</b><div class="muted">${esc(c.address||c.city||"")}</div>${c.gstin?`<div>GSTIN: ${esc(c.gstin)}</div>`:""}</div><table><thead><tr><th>Date</th><th>Particulars</th><th class="r">Billed (₹)</th><th class="r">Received (₹)</th><th class="r">Balance (₹)</th></tr></thead><tbody>${body||`<tr><td colspan="5">No transactions.</td></tr>`}<tr class="tot"><td colspan="4">Balance due</td><td class="r">₹ ${m(bal)}</td></tr></tbody></table></div></body></html>`}
function openPrint(html,fallbackName){const doc=html.replace("</body>","<scr"+"ipt>window.onload=function(){setTimeout(function(){window.print()},250)}</scr"+"ipt></body>");const w=window.open("","_blank");
  if(w){w.document.open();w.document.write(doc);w.document.close()}else saveFile(fallbackName,html,"text/html")}
/* ---------- top bar, theme, side menu ---------- */
function getTheme(){return document.documentElement.dataset.theme==="dark"?"dark":"light"}
function renderTop(){const el=$("#top");if(!el)return;const dark=getTheme()==="dark";
  el.innerHTML=`<button type="button" class="icon" data-act="toggleSide" aria-label="Show or hide menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button><div class="brand"><div class="mark">TS</div><div><b>Tech Source</b><small>Logistics CRM</small></div></div><span class="spacer"></span><button type="button" data-act="theme" aria-pressed="${dark}" title="Switch between light and dark"><svg viewBox="0 0 24 24" aria-hidden="true">${dark?'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>':'<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>'}</svg><span>${dark?"Light mode":"Dark mode"}</span></button>${state.mode==="cloud"&&state.user?`<span class="who2"><span>${esc(state.user.email||"")}</span><small>${isOwner()?"Owner":"Staff"}</small></span><button type="button" data-act="signout">Sign out</button>`:""}`}
document.addEventListener("click",e=>{const b=e.target.closest("[data-bill]");if(b){state.billView=b.dataset.bill;state.filter="";state.q="";state._nokeep=true;return render()}
  const a=e.target.closest("[data-act]");if(!a)return;const k=a.dataset.act;
  if(k==="theme"){const t=getTheme()==="dark"?"light":"dark";document.documentElement.dataset.theme=t;try{localStorage.setItem("ts-theme",t)}catch(_){}renderTop()}
  else if(k==="toggleSide"){const s=$("#shell");const c=s.classList.toggle("collapsed");try{localStorage.setItem("ts-side",c?"1":"0")}catch(_){}}
  else if(k==="agingCsv")agingCsv();
  else if(k==="statement"){const c=state.detail&&state.data.customers.find(r=>r.id===state.detail.id);if(c)openPrint(statementHtml(c),"Statement.html")}
  else invEditorAct(k,a)});
document.addEventListener("input",e=>{if(editing&&editing.kind==="invoices"&&(e.target.dataset.item!=null||e.target.dataset.pay!=null))onInvEditorInput(e.target)});
document.addEventListener("change",e=>{if(e.target.id==="monthSel"){state.month=e.target.value;render()}else if(e.target.id==="chartType"){state.chartType=e.target.value;render()}
  else if(editing&&editing.kind==="invoices"&&e.target.dataset.pay!=null)onInvEditorInput(e.target)});
state.month=curMonth();state.billView="invoices";state.chartType="sales";
try{if(localStorage.getItem("ts-side")==="1")$("#shell").classList.add("collapsed")}catch(_){}


/* ---------- PDF files (jsPDF, loaded only when first needed) ---------- */
let pdfLib=null;
function loadScript(src){return new Promise((ok,no)=>{const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=()=>no(new Error("Could not load "+src));document.head.appendChild(s)})}
function loadPdfLib(){if(!pdfLib)pdfLib=loadScript("vendor/jspdf.umd.min.js").then(()=>loadScript("vendor/jspdf.plugin.autotable.min.js")).catch(e=>{pdfLib=null;throw e});return pdfLib}
/* The built-in PDF fonts only cover Latin letters, so the rupee sign and arrows are written out. */
const px=v=>String(v==null?"":v).replace(/₹\s?/g,"Rs. ").replace(/→/g,"to").replace(/[–—]/g,"-").replace(/[“”]/g,'"').replace(/[‘’]/g,"'").replace(/[^\x09\x0A\x20-\x7E\xA0-\xFF]/g,"?");
const pm=n=>num(n).toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2});
const safeName=s=>String(s||"").replace(/[^A-Za-z0-9_-]+/g,"-").replace(/^-+|-+$/g,"")||"file";
/* PDF colours: change these few lines to restyle every document. */
const NAVY=[22,48,92],ACCENT=[42,95,181],HILITE=[232,163,23],INK=[20,33,58],MUTED=[91,107,130],LINE=[208,217,230],TINT=[241,245,251],GREEN=[23,122,77],GREENSOFT=[224,243,233],RED=[176,42,42],WARN=[150,90,0],WARNSOFT=[253,240,210];
const PM=36;
/* Page head: company block on the left, document title and key facts on the right, then a rule. */
function pdfStart(title,sub,kv){const doc=new window.jspdf.jsPDF({unit:"pt",format:"a4"});const co=company();const W=doc.internal.pageSize.getWidth(),M=PM;const name=co.name||"Tech Source Logistics";
  doc.setFont("helvetica","bold");doc.setFontSize(20);doc.setTextColor(...NAVY);doc.text(px(name).toUpperCase(),M,52);
  doc.setFont("helvetica","normal");doc.setFontSize(9);doc.setTextColor(...MUTED);let ly=66;
  doc.splitTextToSize(px(String(co.address||"").replace(/\s*\n\s*/g,", ")),300).filter(Boolean).slice(0,3).forEach(t=>{doc.text(t,M,ly);ly+=12});
  const contact=[co.phone?"Mob: "+co.phone:"",co.email?"Email: "+co.email:""].filter(Boolean).join("   |   ");if(contact){doc.text(px(contact),M,ly);ly+=12}
  let x=M;[["GSTIN",co.gstin],["PAN",co.pan]].filter(a=>a[1]).forEach(([k,v],n)=>{if(n){doc.setTextColor(...MUTED);doc.text("|",x,ly+1);x+=10}
    doc.setFont("helvetica","bold");doc.setTextColor(...INK);doc.text(k+":",x,ly+1);x+=doc.getTextWidth(k+": ");doc.setFont("helvetica","normal");doc.text(px(v),x,ly+1);x+=doc.getTextWidth(px(v))+8});
  if(co.gstin||co.pan)ly+=13;
  doc.setFont("helvetica","bold");doc.setFontSize(20);doc.setTextColor(...NAVY);doc.text(title,W-M,52,{align:"right"});
  let ry=66;if(sub){doc.setFontSize(8.5);doc.setTextColor(...ACCENT);doc.text(px(sub).toUpperCase(),W-M,ry,{align:"right"});ry+=16}
  doc.setFontSize(9.5);(kv||[]).forEach(([k,v])=>{doc.setFont("helvetica","normal");doc.setTextColor(...MUTED);doc.text(px(k),W-M-100,ry,{align:"right"});doc.setFont("helvetica","bold");doc.setTextColor(...INK);doc.text(px(v||"-"),W-M,ry,{align:"right"});ry+=14});
  const y=Math.max(ly,ry)+2;doc.setDrawColor(...NAVY);doc.setLineWidth(1.4);doc.line(M,y,W-M,y);doc.setTextColor(...INK);return{doc,W,M,y:y+12}}
function pdfRoom(p,h){if(p.y+h>p.doc.internal.pageSize.getHeight()-46){p.doc.addPage();p.y=44}}
function pdfSection(p,t){pdfRoom(p,60);const d=p.doc;d.setFont("helvetica","bold");d.setFontSize(9);d.setTextColor(...NAVY);d.text(t.toUpperCase(),p.M,p.y+9,{charSpace:.5});p.y+=15}
/* A row of boxed facts: [label, value, colour]. */
function pdfCells(p,cells){const{doc,M,W}=p;const w=(W-2*M)/cells.length,h=42;doc.setFillColor(...TINT);doc.setDrawColor(...LINE);doc.setLineWidth(.6);doc.roundedRect(M,p.y,W-2*M,h,3,3,"FD");
  cells.forEach(([l,v,col],i)=>{const x=M+i*w;doc.setFont("helvetica","bold");doc.setFontSize(7.5);doc.setTextColor(...ACCENT);doc.text(l.toUpperCase(),x+10,p.y+15,{charSpace:.4});
    doc.setFontSize(11);doc.setTextColor(...(col||INK));doc.text(px(v||"-"),x+10,p.y+31);if(i)doc.line(x,p.y+8,x,p.y+h-8)});
  doc.setTextColor(...INK);p.y+=h+12}
/* A tinted, titled box. rows: strings, {t,b,m} for bold / muted lines, or [key,value] pairs (value right aligned). */
function pdfBox(p,x,y,w,title,rows,minH,draw,bar){const doc=p.doc;const out=[];
  rows.forEach(r=>{if(Array.isArray(r)){doc.setFont("helvetica","bold");doc.setFontSize(9.5);const ls=doc.splitTextToSize(px(r[1]||"-"),w-24-(r[0]?100:0));ls.forEach((l,i)=>out.push({k:i?"":r[0],t:l}))}
    else{const o=typeof r==="string"?{t:r}:r;doc.setFontSize(o.b?10.5:9.5);doc.setFont("helvetica",o.b?"bold":"normal");doc.splitTextToSize(px(o.t||""),w-24).filter(Boolean).forEach(l=>out.push({t:l,b:o.b,m:o.m,h:o.h}))}});
  const h=Math.max(minH||0,(title?27:14)+out.reduce((a,o)=>a+(o.b?14:13),0)+5);if(!draw)return h;
  doc.setFillColor(...TINT);doc.setDrawColor(...LINE);doc.setLineWidth(.6);doc.roundedRect(x,y,w,draw,3,3,"FD");
  if(bar){doc.setFillColor(...HILITE);doc.rect(x,y,3,draw,"F")}
  let yy=y+17;if(title){doc.setFont("helvetica","bold");doc.setFontSize(8);doc.setTextColor(...ACCENT);doc.text(title.toUpperCase(),x+12,yy,{charSpace:.4});yy+=15}else yy+=2;
  out.forEach(o=>{if(o.k!==undefined){doc.setFont("helvetica","normal");doc.setFontSize(9.5);doc.setTextColor(...MUTED);doc.text(px(o.k),x+12,yy);doc.setFont("helvetica","bold");doc.setTextColor(...INK);doc.text(o.t,x+w-12,yy,{align:"right"})}
    else{doc.setFont("helvetica",o.b?"bold":"normal");doc.setFontSize(o.h?8:o.b?10.5:9.5);doc.setTextColor(...(o.h?MUTED:o.m?MUTED:INK));doc.text(o.h?o.t.toUpperCase():o.t,x+12,yy)}yy+=o.b?14:13});
  doc.setTextColor(...INK);return h}
function pdfPair(p,a,b,gap,wa){const{M,W}=p;const full=W-2*M;const w1=b?(wa||(full-gap)/2):full,w2=full-w1-gap;
  const h=Math.max(pdfBox(p,0,0,w1,a[0],a[1]),b?pdfBox(p,0,0,w2,b[0],b[1]):0);pdfRoom(p,h+10);
  pdfBox(p,M,p.y,w1,a[0],a[1],0,h);if(b)pdfBox(p,M+w1+gap,p.y,w2,b[0],b[1],0,h);p.y+=h+12}
function pdfPara(p,label,text,w){if(!text)return;const d=p.doc;d.setFontSize(9);d.setFont("helvetica","bold");const lw=d.getTextWidth(label+" ");d.setFont("helvetica","normal");
  const t=px(String(text).replace(/\s*\n\s*/g," "));const first=d.splitTextToSize(t,w-lw)[0]||"";const rest=t.slice(first.length).trim();const more=rest?d.splitTextToSize(rest,w):[];
  d.setFont("helvetica","bold");d.setTextColor(...INK);d.text(label,p.M,p.y);d.setFont("helvetica","normal");d.setTextColor(...MUTED);d.text(first,p.M+lw,p.y);p.y+=12;more.forEach(l=>{d.text(l,p.M,p.y);p.y+=12});p.y+=5;d.setTextColor(...INK)}
function pdfFooter(doc){const n=doc.getNumberOfPages(),W=doc.internal.pageSize.getWidth(),H=doc.internal.pageSize.getHeight();const co=company();
  for(let i=1;i<=n;i++){doc.setPage(i);doc.setDrawColor(...LINE);doc.setLineWidth(.6);doc.line(PM,H-34,W-PM,H-34);doc.setFont("helvetica","normal");doc.setFontSize(7.5);doc.setTextColor(...MUTED);
    doc.text(px(co.name||"Tech Source Logistics")+"  |  This is a computer generated document",PM,H-22);doc.text("Page "+i+" of "+n,W-PM,H-22,{align:"right"})}}
const TBL={theme:"plain",styles:{font:"helvetica",fontSize:9.5,textColor:INK,cellPadding:{top:5.5,bottom:5.5,left:8,right:8},lineColor:LINE,lineWidth:{bottom:.6},valign:"middle"},headStyles:{fillColor:NAVY,textColor:255,fontSize:9,fontStyle:"bold"},footStyles:{fillColor:TINT,textColor:INK,fontStyle:"bold",lineWidth:{bottom:1,top:.6},lineColor:NAVY}};
function pdfBadge(doc,cell,text,fg,bg){doc.setFont("helvetica","bold");doc.setFontSize(7.5);const w=doc.getTextWidth(text)+14,h=14;const x=cell.x+cell.width-8-w,y=cell.y+(cell.height-h)/2;doc.setFillColor(...bg);doc.roundedRect(x,y,w,h,3,3,"F");doc.setTextColor(...fg);doc.text(text,x+7,y+10)}
function invoicePdfDoc(i){const co=company();const c=invCalc(i);const cust=state.data.customers.find(x=>sameCo(x.company,i.customer))||{};const igst=i.gstType==="IGST";const pays=paymentsOf(i);
  const p=pdfStart("TAX INVOICE","Original for recipient",[["Invoice No.:",i.no],["Invoice Date:",fdateLong(i.date)],["Due Date:",fdateLong(i.due)]]);const{doc,W,M}=p;const full=W-2*M;
  const g=i.gstin||cust.gstin;
  const billTo=[{t:String(i.customer||"-").toUpperCase(),b:1}].concat(cust.contact?["Contact: "+cust.contact+(cust.phone?"  |  "+cust.phone:"")]:cust.phone?["Phone: "+cust.phone]:[],cust.address||cust.city?[{t:String(cust.address||cust.city).replace(/\s*\n\s*/g,", "),m:1}]:[],g?[{t:"GSTIN: "+g,b:1}]:[]);
  const det=[["LR / Docket No.:",i.lrs||"-"],["Supply Type:",c.rate?(igst?"Inter-State":"Intra-State"):"Exempt / RCM"],["GST:",c.rate?c.rate+"% "+(igst?"IGST":"CGST + SGST"):"Nil"],["Reverse Charge:",c.rate?"No":"Yes"],["Payment Terms:",cust.terms||"-"]];
  pdfPair(p,["Bill to / Ship to (customer details)",billTo],["Tax & supply details",det],10,Math.round(full*.56));
  pdfSection(p,"Service & GST breakdown");
  const tax=a=>Math.round(a*c.rate)/100;const gcols=c.rate?(igst?["IGST ("+c.rate+"%)"]:["CGST ("+c.rate/2+"%)","SGST ("+c.rate/2+"%)"]):["GST"];
  const gv=a=>c.rate?(igst?[pm(tax(a))]:[pm(tax(a)/2),pm(tax(a)/2)]):["Nil"];
  const rows=itemsOf(i).map(x=>({d:x.desc||"Freight / transportation charges",s:"("+(x.lr?"LR: "+x.lr+", ":"")+"Qty: "+(x.qty==null||x.qty===""?1:x.qty)+" x Rs. "+pm(x.rate)+")",a:itemAmt(x)}));
  if(num(i.other))rows.push({d:"Other charges",s:"",a:num(i.other)});
  const body=rows.map((r,n)=>[String(n+1),px(r.d)+(r.s?"\n"+px(r.s):""),"9965",pm(r.a)].concat(gv(r.a),[pm(r.a+tax(r.a))]));const last=4+gcols.length;
  const cs={0:{cellWidth:30,halign:"center"},2:{cellWidth:40,halign:"center"},3:{halign:"right",cellWidth:80}};gcols.forEach((_,n)=>cs[4+n]={halign:"right",cellWidth:gcols.length>1?60:78});cs[last]={halign:"right",cellWidth:84,fontStyle:"bold"};
  doc.autoTable(Object.assign({},TBL,{startY:p.y,margin:{left:M,right:M,bottom:60},head:[["Sr.","Description of Service","SAC","Taxable Value"].concat(gcols,["Total (Rs.)"])],body,
    foot:[[{content:"Total Invoice Value",colSpan:3},pm(c.taxable)].concat(c.rate?(igst?[pm(c.gst)]:[pm(c.gst/2),pm(c.gst/2)]):["Nil"],[pm(c.total)])],showFoot:"lastPage",columnStyles:cs,
    didParseCell:d=>{if(d.section!=="body"&&d.column.index>=3)d.cell.styles.halign="right";if(d.section==="head"&&(d.column.index===0||d.column.index===2))d.cell.styles.halign="center"},
    willDrawCell:d=>{if(d.section==="body"&&d.column.index===1){d.cell._l=d.cell.text.slice();d.cell.text=[]}},
    didDrawCell:d=>{if(d.section!=="body"||d.column.index!==1||!d.cell._l)return;const ls=d.cell._l;let sub=ls.findIndex(t=>/^\((LR|Qty):/.test(t));if(sub<0)sub=ls.length;let yy=d.cell.y+(d.cell.height-ls.length*11.5)/2+9;
      ls.forEach((t,n)=>{doc.setFont("helvetica",n<sub?"bold":"normal");doc.setFontSize(n<sub?9.5:8.5);doc.setTextColor(...(n<sub?INK:MUTED));doc.text(t,d.cell.x+8,yy);yy+=11.5})}}));
  p.y=doc.lastAutoTable.finalY+12;
  const tw=252,lw=full-tw-10;
  const sum=[["Taxable Value",pm(c.taxable)]];if(c.rate){if(igst)sum.push(["Add: IGST @ "+c.rate+"%",pm(c.gst)]);else sum.push(["Add: CGST @ "+c.rate/2+"%",pm(c.gst/2)],["Add: SGST @ "+c.rate/2+"%",pm(c.gst/2)])}else sum.push(["GST (reverse charge / exempt)","Nil"]);
  sum.push(["Gross Invoice Total","Rs. "+pm(c.total)]);if(c.received)sum.push(["Less: Paid ("+pays.length+(pays.length===1?" payment)":" payments)"),"- "+pm(c.received)]);sum.push(["Balance Payable","Rs. "+pm(c.balance)]);
  const wordRows=[{t:"Invoice value (in words)",h:1,b:1},{t:"Rupees "+words(c.total)+" Only",b:1}].concat(c.received&&c.balance?[{t:"Balance payable (in words)",h:1,b:1},{t:"Rupees "+words(c.balance)+" Only",b:1}]:[]);
  const bankRows=co.bank?String(co.bank).split(/\n/).filter(Boolean).map(t=>{const m=t.match(/^\s*([^:]{2,26}):\s*(.+)$/);return m?[m[1].trim()+":",m[2].trim()]:t}):[{t:"Add bank details in Company details.",m:1}];
  const hW=pdfBox(p,0,0,lw,"",wordRows),hB=pdfBox(p,0,0,lw,"Bank details for payment",bankRows);
  pdfRoom(p,Math.max(sum.length*25,hW+hB+8)+8);const top=p.y;
  doc.autoTable(Object.assign({},TBL,{startY:top,margin:{left:W-M-tw,right:M,bottom:60},tableWidth:tw,body:sum,styles:Object.assign({},TBL.styles,{lineWidth:{bottom:.6,left:.6,right:.6,top:.6}}),columnStyles:{1:{halign:"right",fontStyle:"bold",cellWidth:104}},didParseCell:d=>{const t=d.row.raw[0];const s=d.cell.styles;
    if(t==="Gross Invoice Total"){s.fillColor=TINT;s.fontStyle="bold"}
    if(/^Less:/.test(t))s.textColor=GREEN;
    if(t==="Balance Payable"){s.fillColor=NAVY;s.textColor=255;s.fontStyle="bold";s.fontSize=10.5;s.lineColor=NAVY}}}));
  const tEnd=doc.lastAutoTable.finalY;pdfBox(p,M,top,lw,"",wordRows,0,hW,true);pdfBox(p,M,top+hW+8,lw,"Bank details for payment",bankRows,0,hB);
  p.y=Math.max(tEnd,top+hW+8+hB)+14;
  if(pays.length){pdfSection(p,"Payments received");
    doc.autoTable(Object.assign({},TBL,{startY:p.y,margin:{left:M,right:M,bottom:60},head:[["Sr.","Date","Mode","Reference (UTR / Cheque)","Amount (Rs.)","Status"]],body:pays.map((x,n)=>[String(n+1),fdateLong(x.date)||"-",px(x.mode||"-"),px(x.ref||"-"),pm(x.amount),""]),
      foot:[[{content:"Total received: Rs. "+pm(c.received),colSpan:4},pm(c.received),""]],showFoot:"lastPage",columnStyles:{0:{cellWidth:30,halign:"center"},4:{halign:"right",fontStyle:"bold",cellWidth:96},5:{cellWidth:86}},
      didParseCell:d=>{if(d.column.index===4)d.cell.styles.halign="right";if(d.section==="head"&&d.column.index===5)d.cell.styles.halign="right"},
      didDrawCell:d=>{if(d.column.index!==5)return;if(d.section==="body")pdfBadge(doc,d.cell,"RECEIVED",GREEN,GREENSOFT);else if(d.section==="foot")pdfBadge(doc,d.cell,c.balance?"BAL: "+pm(c.balance):"PAID IN FULL",c.balance?WARN:GREEN,c.balance?WARNSOFT:GREENSOFT)}}));
    p.y=doc.lastAutoTable.finalY+14}
  const sw=170,pw=full-sw-24;doc.setFontSize(9);const need=30+[co.terms,i.notes].filter(Boolean).reduce((a,t)=>a+doc.splitTextToSize(px(t),pw).length*12+8,0)+30;pdfRoom(p,Math.max(need,84));
  const sy=p.y;doc.setDrawColor(...LINE);doc.setLineWidth(.6);doc.line(M,sy-6,W-M,sy-6);p.y=sy+8;
  pdfPara(p,"Payment Terms:",co.terms,pw);pdfPara(p,"Notes:",i.notes,pw);if(!c.rate)pdfPara(p,"GST:","Payable by the recipient under reverse charge, where applicable.",pw);
  pdfPara(p,"Declaration:","Certified that the particulars given above are true and correct.",pw);
  doc.setFont("helvetica","bold");doc.setFontSize(9.5);doc.setTextColor(...NAVY);doc.text("For "+px(co.name||"Tech Source Logistics").toUpperCase(),W-M,sy+10,{align:"right",maxWidth:sw+20});
  doc.setDrawColor(...INK);doc.setLineWidth(.8);doc.line(W-M-sw,sy+56,W-M,sy+56);doc.setTextColor(...MUTED);doc.setFontSize(9);doc.text("Authorised Signatory",W-M-sw/2,sy+69,{align:"center"});
  p.y=Math.max(p.y,sy+76);pdfFooter(doc);return doc}
function ledgerRows(c){const rows=[];
  state.data.invoices.filter(i=>liveInv(i)&&sameCo(i.customer,c.company)).forEach(i=>{rows.push({date:i.date||"",text:"Invoice "+i.no+(i.lrs?" (LR "+i.lrs+")":""),debit:invCalc(i).total,credit:0});paymentsOf(i).forEach(x=>rows.push({date:x.date||i.date||"",text:"Payment for "+i.no+(x.mode?" by "+x.mode:"")+(x.ref?" ("+x.ref+")":""),debit:0,credit:num(x.amount)}))});
  return rows.sort((a,b)=>a.date.localeCompare(b.date)||(b.debit-a.debit))}
function statementPdfDoc(c){let bal=0,bil=0,rec=0;const led=ledgerRows(c);const body=led.map(r=>{bal+=r.debit-r.credit;bil+=r.debit;rec+=r.credit;return[fdateLong(r.date),px(r.text),r.debit?pm(r.debit):"",r.credit?pm(r.credit):"",pm(bal)]});
  const p=pdfStart("ACCOUNT STATEMENT","Customer ledger",[["Statement Date:",fdateLong(today())],["Entries:",String(led.length)]]);const{doc,M}=p;
  pdfPair(p,["Customer details",[{t:String(c.company||"-").toUpperCase(),b:1}].concat(c.contact?["Contact: "+c.contact+(c.phone?"  |  "+c.phone:"")]:[],c.address||c.city?[{t:String(c.address||c.city).replace(/\s*\n\s*/g,", "),m:1}]:[],c.gstin?[{t:"GSTIN: "+c.gstin,b:1}]:[])],["Account summary",[["Total Billed:","Rs. "+pm(bil)],["Total Received:","Rs. "+pm(rec)],["Balance Due:","Rs. "+pm(bal)],["Payment Terms:",c.terms||"-"]]],10,Math.round((p.W-2*M)*.56));
  pdfSection(p,"Transactions");
  if(!body.length)body.push(["","No transactions.","","",""]);
  doc.autoTable(Object.assign({},TBL,{startY:p.y,margin:{left:M,right:M,bottom:60},head:[["Date","Particulars","Billed (Rs.)","Received (Rs.)","Balance (Rs.)"]],body,foot:[["","Total",pm(bil),pm(rec),"Rs. "+pm(bal)]],showFoot:"lastPage",columnStyles:{0:{cellWidth:74},2:{halign:"right",cellWidth:84},3:{halign:"right",cellWidth:84,textColor:GREEN},4:{halign:"right",cellWidth:94,fontStyle:"bold"}},didParseCell:d=>{if(d.section!=="body"&&d.column.index>=2)d.cell.styles.halign="right"}}));
  pdfFooter(doc);return doc}
function agingPdfDoc(){const ag=agingRows();const s=k=>ag.reduce((a,r)=>a+r[k],0);const v=n=>n?pm(n):"-";
  const p=pdfStart("OUTSTANDING REPORT","Receivables ageing",[["Report Date:",fdateLong(today())],["Customers:",String(ag.length)]]);const{doc,M}=p;
  pdfCells(p,[["Not yet due","Rs. "+pm(s("cur"))],["Overdue","Rs. "+pm(s("a")+s("b")+s("c")),s("a")+s("b")+s("c")?RED:GREEN],["Total outstanding","Rs. "+pm(s("total")),NAVY]]);
  pdfSection(p,"Outstanding by customer");
  doc.autoTable(Object.assign({},TBL,{startY:p.y,margin:{left:M,right:M,bottom:60},head:[["Customer","Not due","1-30 days","31-60 days","Over 60 days","Total (Rs.)"]],body:ag.length?ag.map(r=>[px(r.name),v(r.cur),v(r.a),v(r.b),v(r.c),pm(r.total)]):[["Nothing outstanding.","","","","",""]],foot:[["Total",v(s("cur")),v(s("a")),v(s("b")),v(s("c")),pm(s("total"))]],showFoot:"lastPage",columnStyles:{5:{fontStyle:"bold"}},didParseCell:d=>{if(d.column.index>=1)d.cell.styles.halign="right"}}));
  pdfFooter(doc);return doc}
async function makePdf(build,name,btn){const old=btn?btn.textContent:"";if(btn){btn.disabled=true;btn.textContent="Preparing PDF…"}
  try{await loadPdfLib();const doc=build();if(window.__pdfTest)window.__pdfTest={name,bytes:doc.output("arraybuffer").byteLength,pages:doc.getNumberOfPages()};doc.save(name);toast("PDF downloaded")}
  catch(e){console.error(e);toast("Could not make the PDF. Use Print instead.")}
  finally{if(btn&&btn.isConnected){btn.disabled=false;btn.textContent=old}}}
document.addEventListener("click",e=>{const a=e.target.closest("[data-act]");if(!a)return;const k=a.dataset.act;
  if(k==="pdfInv"){const i=state.data.invoices.find(r=>r.id===(a.dataset.id||(editing&&editing.id)));if(i){e.stopPropagation();makePdf(()=>invoicePdfDoc(i),"Invoice-"+safeName(i.no)+".pdf",a)}}
  else if(k==="pdfStmt"){const c=state.detail&&state.data.customers.find(r=>r.id===state.detail.id);if(c)makePdf(()=>statementPdfDoc(c),"Statement-"+safeName(c.company)+"-"+today()+".pdf",a)}
  else if(k==="pdfAging")makePdf(agingPdfDoc,"Outstanding-"+today()+".pdf",a)},true);

/* ---------- events ---------- */
function go(tab,filter){state.detail=null;state._nokeep=true;state.tab=tab;state.filter=filter||"";state.q="";if(tab==="invoices"){if(["payments","expenses","reports"].includes(filter)){state.billView=filter;state.filter=""}else state.billView="invoices"}if(tab==="leads"&&filter)state.leadView="list";render();window.scrollTo(0,0)}
document.addEventListener("click",e=>{
  const tab=e.target.closest("[data-tab]");if(tab)return go(tab.dataset.tab);
  const g=e.target.closest("[data-go]");if(g){const [t,f]=g.dataset.go.split(":");return go(t,f)}
  const vw=e.target.closest("[data-view]");if(vw){state.leadView=vw.dataset.view;state.filter="";try{localStorage.setItem("ts-leadview",state.leadView)}catch(_){}return render()}
  const add=e.target.closest("[data-add]");if(add)return openForm(add.dataset.add,null,add.dataset.stage?{stage:add.dataset.stage}:null);
  const act=e.target.closest("[data-act]");if(act){const a=act.dataset.act;
    if(a==="close")return closeForm();if(a==="del")return del();if(a==="fu")return setFollowup(+act.dataset.days);if(a==="convert")return convert();
    if(a==="clearEx")return clearExamples();if(a==="csv")return exportCsv();if(a==="settings")return openForm("settings","company");
    if(a==="dlInv")return downloadInvoice();if(a==="signout")return signOut();if(a==="toggleActive")return setProfile(act.dataset.id,{active:!((state.team.find(p=>p.id===act.dataset.id)||{}).active)});if(a==="markPaid")return markPaid();
    if(a==="newShip"||a==="newInv"){const cid=ctxId();const c=state.data.customers.find(r=>r.id===cid);if(editing)closeForm();if(!c)return;
      return a==="newShip"?openForm("shipments",null,{customer:c.company}):openForm("invoices",null,{customer:c.company,gstin:c.gstin||""})}
    if(a==="billShip"){const s=state.data.shipments.find(r=>r.id===editing.id);closeForm();if(!s)return;const c=state.data.customers.find(x=>(x.company||"").toLowerCase()===(s.customer||"").toLowerCase())||{};
      const days=parseInt(c.terms,10);
      return openForm("invoices",null,{customer:s.customer||"",gstin:c.gstin||"",lrs:s.lr,amount:s.freight||"",desc:"Freight charges"+(s.from||s.to?`: ${s.from||""} to ${s.to||""}`:"")+(s.vehicle?`, vehicle ${s.vehicle}`:""),due:addDays(isNaN(days)?30:days)},{ship:s.id})}
    return}
  const op=e.target.closest("[data-open]");if(op){const k=op.dataset.open;if(k==="leads"||k==="customers")openDetail(k,op.dataset.id);else openForm(k,op.dataset.id)}
});
document.addEventListener("submit",e=>{if(e.target.id==="form"){e.preventDefault();save()}});
document.addEventListener("input",e=>{
  if(e.target.id==="search"){state.q=e.target.value;render();return}
  if(editing&&editing.kind==="invoices"&&e.target.closest("#form")){
    if(e.target.id==="f_customer"){const c=state.data.customers.find(x=>(x.company||"").toLowerCase()===e.target.value.trim().toLowerCase());const g=$("#f_gstin");if(c&&c.gstin&&g&&!g.value)g.value=c.gstin}
    updateCalc()}
});
document.addEventListener("change",e=>{if(e.target.dataset&&e.target.dataset.roleId)return setProfile(e.target.dataset.roleId,{role:e.target.value});if(e.target.id==="filter"){state.filter=e.target.value;render()}else if(editing&&editing.kind==="invoices"&&e.target.closest("#form"))updateCalc()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&editing)closeForm()});
/* drag and drop between pipeline stages */
document.addEventListener("dragstart",e=>{const d=e.target.closest&&e.target.closest(".deal");if(!d)return;dragId=d.dataset.id;d.classList.add("dragging");try{e.dataTransfer.setData("text/plain",dragId);e.dataTransfer.effectAllowed="move"}catch(_){}});
document.addEventListener("dragend",()=>{dragId=null;document.querySelectorAll(".dragging,.over").forEach(n=>n.classList.remove("dragging","over"))});
document.addEventListener("dragover",e=>{const c=e.target.closest&&e.target.closest(".colm");if(!c||!dragId)return;e.preventDefault();document.querySelectorAll(".colm.over").forEach(n=>n!==c&&n.classList.remove("over"));c.classList.add("over")});
document.addEventListener("drop",e=>{const c=e.target.closest&&e.target.closest(".colm");if(!c||!dragId)return;e.preventDefault();const id=dragId;dragId=null;moveStage(id,c.dataset.stage)});

/* ---------- data layer ---------- */
/* Two backends behind one small API: "demo" keeps data in this browser, "cloud" uses Supabase (Postgres + login). */
let sb=null;
const DEMO_KEY="ts-crm-demo-v3";
const COL={activities:{by:"author",text:"body",type:"kind"},leads:{from:"origin",to:"destination"},shipments:{from:"origin",to:"destination"},invoices:{no:"invoice_no",desc:"description"}};
const snake=k=>k.replace(/[A-Z]/g,m=>"_"+m.toLowerCase());
const colName=(kind,k)=>(COL[kind]&&COL[kind][k])||snake(k);
const uid=()=>(crypto.randomUUID?crypto.randomUUID():"id-"+Date.now().toString(36)+Math.random().toString(36).slice(2,10));
function setSync(t){state.sync=t;const s=$("#sync");if(s)s.textContent=t}
function refresh(){if(!editing)render();else renderSide()}

function toRow(kind,o){const types={};SCHEMA[kind].fields.forEach(f=>types[f[0]]=f[2]);const r={};
  for(const k in o){
    if(k==="createdAt"||k==="updatedAt"){r[snake(k)]=new Date(o[k]).toISOString();continue}
    if(k==="total"&&kind==="invoices"){r.total=num(o[k]);continue}
    if(!(k in types))continue;
    let v=o[k];if(types[k]==="json")v=Array.isArray(v)?v:null;else if(types[k]==="bool")v=!!v;else if(v===""||v==null)v=null;else if(types[k]==="number")v=Number(v);
    r[colName(kind,k)]=v}
  return r}
function fromRow(kind,row){const o={id:row.id};
  SCHEMA[kind].fields.forEach(f=>{const v=row[colName(kind,f[0])];o[f[0]]=f[2]==="json"?(Array.isArray(v)?v:[]):f[2]==="bool"?!!v:v==null?"":(f[2]==="number"?Number(v):v)});
  o.createdAt=row.created_at?Date.parse(row.created_at):0;o.updatedAt=row.updated_at?Date.parse(row.updated_at):0;
  if(kind==="invoices"&&row.total!=null)o.total=Number(row.total);
  return o}

function applyLocal(kind,id,o,merge){const arr=state.data[kind];const i=arr.findIndex(r=>r.id===id);
  if(o===null){if(i>=0)arr.splice(i,1)}
  else if(i>=0)arr[i]=merge?Object.assign({},arr[i],o):Object.assign({id},o);
  else arr.push(Object.assign({id},o));
  if(state.mode==="demo"){try{localStorage.setItem(DEMO_KEY,JSON.stringify(state.data))}catch(_){}}
  refresh()}
const demoBackend={
  async set(kind,id,o){applyLocal(kind,id,o,false)},
  async update(kind,id,p){applyLocal(kind,id,p,true)},
  async remove(kind,id){applyLocal(kind,id,null)}};
const cloudBackend={
  async set(kind,id,o){const {error}=await sb.from(kind).upsert(Object.assign({id},toRow(kind,o)));if(error)throw error;applyLocal(kind,id,o,false)},
  async update(kind,id,p){const {error}=await sb.from(kind).update(toRow(kind,p)).eq("id",id);if(error)throw error;applyLocal(kind,id,p,true)},
  async remove(kind,id){const {error}=await sb.from(kind).delete().eq("id",id);if(error)throw error;applyLocal(kind,id,null)}};
function makeDb(backend){return{collection(kind){return{doc(id){id=id||uid();return{
  set:o=>backend.set(kind,id,o),update:p=>backend.update(kind,id,p),delete:()=>backend.remove(kind,id)}}}}}}

/* ---------- demo mode ---------- */
function demoSeed(){const now=Date.now(),t=today();const e=(o,i)=>Object.assign({example:true,createdAt:now-i*1000,updatedAt:now-i*1000},o);
  const act=(i,pk,pid,type,text,x)=>Object.assign({id:"ex-a"+i,example:true,parentKind:pk,parentId:pid,type,text,due:"",done:false,by:"Sales",createdAt:now-i*36e5*7,updatedAt:now-i*36e5*7},x||{});
  return{settings:[],expenses:[
    e({id:"ex-x1",date:addDays(-6),category:"Truck hire",amount:28000,paidTo:"Om Sai Roadlines",mode:"NEFT / RTGS",ref:"UTR884213",vehicle:"TSL-24860",notes:""},11),
    e({id:"ex-x2",date:addDays(-4),category:"Fuel",amount:9200,paidTo:"HP Petrol Pump",mode:"UPI",ref:"",vehicle:"MH04 AB 1234",notes:""},12),
    e({id:"ex-x3",date:addDays(-2),category:"Toll",amount:3150,paidTo:"FASTag",mode:"Other",ref:"",vehicle:"MH04 AB 1234",notes:""},13),
    e({id:"ex-x4",date:addDays(-1),category:"Loading / unloading",amount:1800,paidTo:"",mode:"Cash",ref:"",vehicle:"TSL-24871",notes:""},14)],activities:[
    act(1,"leads","ex-l1","task","Send revised rate quote",{due:addDays(1)}),
    act(2,"leads","ex-l1","call","Spoke to Ramesh. Needs 6-8 trucks a month. Rate to be discussed again."),
    act(3,"leads","ex-l1","stage","Contacted → Quote sent"),
    act(4,"leads","ex-l1","note","Wants 30-day payment terms."),
    act(5,"leads","ex-l2","meeting","Office meeting about cold chain requirement",{due:addDays(-1)}),
    act(6,"customers","ex-c1","note","Pays on the 5th of every month.")],
   leads:[
    e({id:"ex-l1",company:"Shree Ganesh Textiles",contact:"Ramesh Patel",phone:"9800000001",from:"Surat",to:"Delhi",mode:"Road",load:"FTL",stage:"Quote sent",value:180000,source:"IndiaMART",followup:t,owner:"Sales",tags:"Textile, High value",notes:"6-8 trucks a month."},1),
    e({id:"ex-l2",company:"Apex Pharma Distributors",contact:"Neha Sharma",phone:"9800000002",from:"Ahmedabad",to:"Bengaluru",mode:"Air",load:"Parcel",stage:"Negotiation",value:95000,source:"Referral",followup:addDays(-2),owner:"Sales",notes:"Needs cold chain."},2),
    e({id:"ex-l3",company:"Metro Auto Parts",contact:"Imran Khan",phone:"9800000003",from:"Pune",to:"Chennai",mode:"Road",load:"PTL / LTL",stage:"New",value:60000,source:"Phone call",followup:addDays(2),owner:"Sales",notes:""},3),
    e({id:"ex-l4",company:"Sunrise Electronics",contact:"Anil Mehta",phone:"9800000006",from:"Delhi",to:"Kolkata",mode:"Rail",load:"Container",stage:"Contacted",value:220000,source:"Website",followup:addDays(1),owner:"Sales",notes:""},4),
    e({id:"ex-l5",company:"Kaveri Foods Pvt Ltd",contact:"Suresh Iyer",phone:"9800000004",from:"Mumbai",to:"Delhi",mode:"Road",load:"FTL",stage:"Won",value:168000,source:"Referral",followup:"",owner:"Sales",notes:""},5)],
   customers:[e({id:"ex-c1",company:"Kaveri Foods Pvt Ltd",contact:"Suresh Iyer",phone:"9800000004",email:"",city:"Mumbai",gstin:"27ABCDE1234F1Z5",address:"Andheri East, Mumbai",terms:"30 days",rate:"₹42,000 per FTL Mumbai-Delhi",notes:""},6)],
   shipments:[
    e({id:"ex-s1",lr:"TSL-24871",customer:"Kaveri Foods Pvt Ltd",from:"Mumbai",to:"Delhi",mode:"Road",status:"In transit",vehicle:"MH04 AB 1234",driver:"Rajesh",driverPhone:"9800000005",weight:"9 MT",dispatch:addDays(-5),eta:addDays(-1),freight:42000,invoice:"",notes:""},7),
    e({id:"ex-s2",lr:"TSL-24860",customer:"Kaveri Foods Pvt Ltd",from:"Mumbai",to:"Jaipur",mode:"Road",status:"Delivered",vehicle:"MH04 CD 5678",driver:"Mahesh",driverPhone:"",weight:"7 MT",dispatch:addDays(-8),eta:addDays(-5),freight:36000,invoice:"",notes:"POD not received yet"},8)],
   invoices:[
    e({id:"ex-i1",no:"TSL/DEMO/001",date:addDays(-23),customer:"Kaveri Foods Pvt Ltd",gstin:"27ABCDE1234F1Z5",lrs:"TSL-24790",desc:"Freight charges: Mumbai to Delhi",amount:42000,other:1500,gstRate:"12%",gstType:"CGST + SGST",due:addDays(-3),status:"Partly paid",received:20000,payRef:"",notes:"",total:48720,payments:[{date:addDays(-10),amount:20000,mode:"NEFT / RTGS",ref:"UTR552190"}]},9),
    e({id:"ex-i2",no:"TSL/DEMO/002",date:addDays(-7),customer:"Kaveri Foods Pvt Ltd",gstin:"27ABCDE1234F1Z5",lrs:"TSL-24833",desc:"Freight charges: Mumbai to Pune",amount:18000,other:"",gstRate:"0% (RCM / exempt)",gstType:"CGST + SGST",due:addDays(23),status:"Sent",received:"",payRef:"",notes:"",total:18000},10)]}}
function startDemo(){state.mode="demo";let d=null;
  try{d=JSON.parse(localStorage.getItem(DEMO_KEY)||"null")}catch(_){}
  if(!d||!d.leads)d=demoSeed();
  KINDS.forEach(k=>{state.data[k]=Array.isArray(d[k])?d[k]:[];state.loaded[k]=true});
  state.db=makeDb(demoBackend);setSync("Demo mode");showApp();render()}

/* ---------- cloud mode: login, team, live data ---------- */
const gate=()=>$("#gate");
function showApp(){gate().hidden=true;$("#app").hidden=false}
function showGate(view,msg){$("#app").hidden=true;const g=gate();g.hidden=false;
  if(view==="pending"){g.innerHTML=`<div class="gbox"><div class="brand"><div class="mark">TS</div><div><b>Tech Source</b><small>Logistics CRM</small></div></div><h2>Waiting for approval</h2><p>Your account has been created. You will see the CRM as soon as the owner approves it.</p><p class="status">${esc(state.user?state.user.email:"")}</p><div class="grow2"><button type="button" class="primary" data-act="recheck">Check again</button><button type="button" data-act="signout">Sign out</button></div></div>`;return}
  const up=view==="signup";
  g.innerHTML=`<form class="gbox" id="authForm" novalidate><div class="brand"><div class="mark">TS</div><div><b>Tech Source</b><small>Logistics CRM</small></div></div><h2>${up?"Create an account":"Sign in"}</h2>${up?`<div class="f"><label for="a_name">Your name</label><input id="a_name" name="name" autocomplete="name"></div>`:""}<div class="f"><label for="a_email">Email</label><input id="a_email" name="email" type="email" autocomplete="email" required></div><div class="f"><label for="a_pass">Password</label><input id="a_pass" name="password" type="password" autocomplete="${up?"new-password":"current-password"}" minlength="8" required></div><p class="gmsg" id="gmsg" role="status">${esc(msg||"")}</p><button type="submit" class="primary">${up?"Create account":"Sign in"}</button><button type="button" class="ghost" data-act="${up?"toLogin":"toSignup"}">${up?"Already have an account? Sign in":"New staff? Create account"}</button></form>`;
  const f=$("#a_email");if(f)f.focus()}
async function onAuthSubmit(form){const fd=new FormData(form);const email=(fd.get("email")||"").toString().trim(),password=(fd.get("password")||"").toString();const msg=$("#gmsg");
  if(!email||password.length<8){msg.textContent="Enter your email and a password of at least 8 characters.";return}
  msg.textContent="Please wait…";
  try{
    if(form.querySelector("#a_name")){const {data,error}=await sb.auth.signUp({email,password,options:{data:{full_name:(fd.get("name")||"").toString().trim()}}});if(error)throw error;
      if(data.session)await enter(data.session.user);else showGate("login","Account created. Confirm it using the link sent to your email, then sign in.")}
    else{const {data,error}=await sb.auth.signInWithPassword({email,password});if(error)throw error;await enter(data.user)}
  }catch(e){const m=$("#gmsg");if(m)m.textContent=/invalid login/i.test(e.message||"")?"Wrong email or password.":(e.message||"Could not sign in.")}}
async function signOut(){try{await sb.auth.signOut()}catch(_){}location.reload()}
async function loadKind(k){const {data,error}=await sb.from(k).select("*");if(error)throw error;state.data[k]=data.map(r=>fromRow(k,r));state.loaded[k]=true}
async function loadTeam(){if(!isOwner())return;const {data,error}=await sb.from("profiles").select("*").order("created_at");if(!error)state.team=data||[]}
async function setProfile(id,patch){try{const {error}=await sb.from("profiles").update(patch).eq("id",id);if(error)throw error;await loadTeam();render();toast("Team updated")}catch(e){handleWriteErr(e);await loadTeam();render()}}
const reloadT={};
function queueReload(k){clearTimeout(reloadT[k]);reloadT[k]=setTimeout(async()=>{try{if(k==="profiles")await loadTeam();else await loadKind(k);refresh()}catch(_){}} ,400)}
async function enter(user){state.user=user;
  const {data:p,error}=await sb.from("profiles").select("*").eq("id",user.id).maybeSingle();
  if(error){showGate("login","Could not connect to the database: "+error.message);return}
  state.profile=p;
  if(!p||!p.active){showGate("pending");return}
  state.db=makeDb(cloudBackend);showApp();setSync("Loading…");render();
  try{await Promise.all(KINDS.map(loadKind));await loadTeam();state.err="";setSync("Synced")}
  catch(e){state.err="Could not load data: "+(e.message||"");setSync("Error");KINDS.forEach(k=>state.loaded[k]=true)}
  render();
  sb.channel("crm-changes").on("postgres_changes",{event:"*",schema:"public"},pl=>{const k=pl.table;if(KINDS.includes(k)||k==="profiles")queueReload(k)}).subscribe(st=>{if(st==="SUBSCRIBED")setSync("Live")});
}
document.addEventListener("submit",e=>{if(e.target.id==="authForm"){e.preventDefault();onAuthSubmit(e.target)}});
document.addEventListener("click",e=>{const a=e.target.closest("#gate [data-act]");if(!a)return;const k=a.dataset.act;
  if(k==="toSignup")showGate("signup");else if(k==="toLogin")showGate("login");else if(k==="recheck"&&state.user)enter(state.user)});
window.addEventListener("online",()=>{if(state.mode==="cloud"&&state.profile)KINDS.forEach(queueReload)});

(async function boot(){
  const cfg=window.CRM_CONFIG||{};
  if(!cfg.supabaseUrl||!cfg.supabaseAnonKey||!window.supabase)return startDemo();
  state.mode="cloud";
  try{sb=window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey);
    const {data}=await sb.auth.getSession();
    if(data&&data.session)await enter(data.session.user);else showGate("login")}
  catch(e){showGate("login","Setup problem: "+(e.message||e))}
})();
})();
