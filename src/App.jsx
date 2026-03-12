import { useState, useEffect, useRef } from "react";
import {
  Plus, X, ChevronRight, Wrench, Calendar,
  ShoppingCart, CheckCircle, Bell, Trash2, User,
  AlertCircle, Home, LayoutGrid, CheckSquare, Square,
  MessageSquare, Camera, Zap, Copy, BarChart2, Car,
  Star, Download, Upload, Settings
} from "lucide-react";

// ─── CONSTANTS ────────────────────────────────────────────────────────────────

const STAGES = [
  { id:"lead",        label:"New Lead",        color:"#6B7280", accent:"#9CA3AF" },
  { id:"estimate",    label:"Estimate Sent",   color:"#3B82F6", accent:"#60A5FA" },
  { id:"scheduled",   label:"Scheduled",       color:"#8B5CF6", accent:"#A78BFA" },
  { id:"in_progress", label:"In Progress",     color:"#F59E0B", accent:"#FCD34D" },
  { id:"invoicing",   label:"Invoice Pending", color:"#EF4444", accent:"#F87171" },
  { id:"paid",        label:"Paid ✓",          color:"#10B981", accent:"#34D399" },
  { id:"followup",    label:"Follow-Up Due",   color:"#EC4899", accent:"#F472B6" },
];

const STORES  = ["Lowes","Menards","Home Depot","Amazon","Local Hardware","Other"];
const MONTHS  = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const NOW     = Date.now();
const dAgo    = n => new Date(NOW - n*86400000).toISOString().split("T")[0];
const dFwd    = n => new Date(NOW + n*86400000).toISOString().split("T")[0];

const EMPTY_JOB = {
  id:null, clientName:"", phone:"", email:"",
  jobTitle:"", description:"", status:"lead",
  estimateAmount:"", invoiceAmount:"",
  scheduledDate:"", estimateSentDate:"", completedDate:"", followUpDate:"",
  materials:[], notes:"", photos:[], mileage:"",
  isTemplate:false, templateName:"",
  createdAt:null, updatedAt:null,
};

const SAMPLES = [
  { id:"s1", clientName:"Rick Johnson", phone:"4025550192", email:"rick@email.com",
    jobTitle:"Deck Repair", description:"Replace 6 rotted boards, re-stain entire deck",
    status:"scheduled", estimateAmount:"480", invoiceAmount:"",
    scheduledDate:dFwd(1), estimateSentDate:dAgo(3), completedDate:"", followUpDate:"",
    mileage:"8", photos:[],
    materials:[
      {id:"m1",item:"Cedar deck boards (6)",store:"Menards",cost:"72",purchased:false},
      {id:"m2",item:"Deck stain (1 gal)",   store:"Lowes",  cost:"38",purchased:false},
      {id:"m3",item:"Screws & hardware",    store:"Menards",cost:"18",purchased:true},
    ],
    notes:"Gate on left side. Dog is friendly.", isTemplate:false, templateName:"",
    createdAt:new Date(NOW-5*86400000).toISOString(), updatedAt:new Date().toISOString() },
  { id:"s2", clientName:"Sandra Garcia", phone:"4025550847", email:"",
    jobTitle:"Bathroom Faucet + Leaky Pipe", description:"Replace master bath faucet, fix p-trap",
    status:"invoicing", estimateAmount:"220", invoiceAmount:"235",
    scheduledDate:dAgo(2), estimateSentDate:dAgo(8), completedDate:dAgo(1), followUpDate:dFwd(180),
    mileage:"4", photos:[],
    materials:[
      {id:"m4",item:"Moen faucet #7425",store:"Lowes",  cost:"89",purchased:true},
      {id:"m5",item:"P-trap kit",        store:"Menards",cost:"12",purchased:true},
    ],
    notes:"She wants a quote on painting the bathroom too.", isTemplate:false, templateName:"",
    createdAt:new Date(NOW-10*86400000).toISOString(), updatedAt:new Date().toISOString() },
  { id:"s3", clientName:"Tom & Wendy Briggs", phone:"4025553310", email:"tbriggs@work.com",
    jobTitle:"Basement Drywall Patch", description:"3 water damage patches, texture match",
    status:"lead", estimateAmount:"", invoiceAmount:"",
    scheduledDate:"", estimateSentDate:"", completedDate:"", followUpDate:"",
    mileage:"", photos:[], materials:[],
    notes:"Tom called Tuesday. Wants estimate this week.", isTemplate:false, templateName:"",
    createdAt:new Date(NOW-1*86400000).toISOString(), updatedAt:new Date().toISOString() },
  { id:"s4", clientName:"Mike Pavelka", phone:"4025557741", email:"",
    jobTitle:"Fence Gate Repair", description:"Fix sagging gate, replace 2 posts",
    status:"paid", estimateAmount:"310", invoiceAmount:"310",
    scheduledDate:dAgo(14), estimateSentDate:dAgo(20), completedDate:dAgo(10), followUpDate:dFwd(5),
    mileage:"12", photos:[],
    materials:[
      {id:"m6",item:"4x4 cedar posts (2)",store:"Menards",cost:"28",purchased:true},
      {id:"m7",item:"Gate hardware kit", store:"Lowes",  cost:"45",purchased:true},
    ],
    notes:"Mentioned pergola quote in spring.", isTemplate:false, templateName:"",
    createdAt:new Date(NOW-22*86400000).toISOString(), updatedAt:new Date().toISOString() },
  { id:"r1", clientName:"Dave Olson", phone:"4025550001", email:"", jobTitle:"Window Caulking",
    description:"Re-caulk 8 windows", status:"paid", estimateAmount:"180", invoiceAmount:"180",
    scheduledDate:dAgo(45), estimateSentDate:"", completedDate:dAgo(44), followUpDate:"",
    mileage:"6", photos:[], materials:[], notes:"", isTemplate:false, templateName:"",
    createdAt:new Date(NOW-47*86400000).toISOString(), updatedAt:new Date().toISOString() },
  { id:"r2", clientName:"Pat & Linda Hess", phone:"4025550002", email:"", jobTitle:"Gutter Repair",
    description:"Reattach 2 sections, patch seam", status:"paid", estimateAmount:"260", invoiceAmount:"260",
    scheduledDate:dAgo(50), estimateSentDate:"", completedDate:dAgo(49), followUpDate:"",
    mileage:"9", photos:[],
    materials:[{id:"rm1",item:"Gutter sealant",store:"Lowes",cost:"14",purchased:true}],
    notes:"", isTemplate:false, templateName:"",
    createdAt:new Date(NOW-52*86400000).toISOString(), updatedAt:new Date().toISOString() },
  { id:"r3", clientName:"Carol Westby", phone:"4025550003", email:"", jobTitle:"Door Weatherstripping",
    description:"Replace all exterior door seals", status:"paid", estimateAmount:"140", invoiceAmount:"140",
    scheduledDate:dAgo(75), estimateSentDate:"", completedDate:dAgo(74), followUpDate:"",
    mileage:"5", photos:[], materials:[], notes:"", isTemplate:false, templateName:"",
    createdAt:new Date(NOW-77*86400000).toISOString(), updatedAt:new Date().toISOString() },
];

// ─── STORAGE (localStorage) ───────────────────────────────────────────────────

const lsGet = key => { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : null; } catch { return null; } };
const lsSet = (key, val) => { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} };

// ─── EXPORT / IMPORT ──────────────────────────────────────────────────────────

function exportData(jobs, templates) {
  const payload = {
    version: "2.0",
    exportedAt: new Date().toISOString(),
    jobs,
    templates,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement("a");
  const date = new Date().toISOString().split("T")[0];
  a.href     = url;
  a.download = `handytrack-backup-${date}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function importData(file, onSuccess, onError) {
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const data = JSON.parse(e.target.result);
      if (!data.jobs || !Array.isArray(data.jobs)) throw new Error("Invalid file format");
      onSuccess(data.jobs, data.templates || []);
    } catch {
      onError("That file doesn't look like a valid HandyTrack backup.");
    }
  };
  reader.readAsText(file);
}

// ─── UTILS ────────────────────────────────────────────────────────────────────

const genId     = () => Date.now().toString(36) + Math.random().toString(36).slice(2);
const msPerDay  = 86400000;
const daysAgo   = d => d ? Math.floor((Date.now()-new Date(d).getTime())/msPerDay) : null;
const daysUntil = d => d ? Math.ceil((new Date(d).getTime()-Date.now())/msPerDay) : null;
const fmtDate   = d => d ? new Date(d+"T12:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"}) : "—";
const fmtPhone  = p => { if(!p)return""; const d=p.replace(/\D/g,""); return d.length===10?`(${d.slice(0,3)}) ${d.slice(3,6)}-${d.slice(6)}`:p; };

function getMonthlyRevenue(jobs) {
  const n = new Date();
  return Array.from({length:6},(_,i)=>{
    const d = new Date(n.getFullYear(), n.getMonth()-(5-i), 1);
    const label = MONTHS[d.getMonth()]+" '"+String(d.getFullYear()).slice(2);
    const mj = jobs.filter(j=>{
      if(j.status!=="paid"||!j.completedDate) return false;
      const cd=new Date(j.completedDate);
      return cd.getFullYear()===d.getFullYear()&&cd.getMonth()===d.getMonth();
    });
    return { label, revenue:mj.reduce((s,j)=>s+parseFloat(j.invoiceAmount||0),0), jobs:mj.length, miles:mj.reduce((s,j)=>s+parseFloat(j.mileage||0),0) };
  });
}

function getReminders(jobs) {
  const rem=[], today=new Date().toISOString().split("T")[0];
  jobs.filter(j=>!j.isTemplate).forEach(j=>{
    const da=daysAgo(j.estimateSentDate);
    if(j.status==="estimate"&&da>=3) rem.push({jobId:j.id,label:`Follow up with ${j.clientName}`,sub:`Estimate sent ${da} days ago`,urgency:da>=7?"high":"med"});
    if(j.status==="invoicing") rem.push({jobId:j.id,label:`Send invoice to ${j.clientName}`,sub:`Job: ${j.jobTitle}`,urgency:"high"});
    if(j.status==="paid"&&j.followUpDate){
      const du=daysUntil(j.followUpDate);
      if(du!==null&&du<0)  rem.push({jobId:j.id,label:`Overdue follow-up: ${j.clientName}`,sub:`Was due ${fmtDate(j.followUpDate)}`,urgency:"high"});
      else if(du!==null&&du<=7) rem.push({jobId:j.id,label:`Check in with ${j.clientName}`,sub:`Follow-up due ${fmtDate(j.followUpDate)}`,urgency:"med"});
    }
    if(j.status==="scheduled"&&j.scheduledDate===today) rem.push({jobId:j.id,label:`Today: ${j.jobTitle||"Job"}`,sub:`@ ${j.clientName}`,urgency:"high"});
    const unp=(j.materials||[]).filter(m=>!m.purchased);
    if(j.status==="scheduled"&&unp.length>0&&j.scheduledDate){
      const du=daysUntil(j.scheduledDate);
      if(du!==null&&du<=2) rem.push({jobId:j.id,label:`Buy materials for ${j.clientName}`,sub:`${unp.length} item(s) still needed`,urgency:"high"});
    }
  });
  return rem;
}

function compressImage(file) {
  return new Promise((res,rej)=>{
    const reader=new FileReader();
    reader.onload=e=>{
      const img=new Image();
      img.onload=()=>{
        const scale=Math.min(1,600/Math.max(img.width,img.height));
        const w=Math.round(img.width*scale), h=Math.round(img.height*scale);
        const canvas=document.createElement("canvas");
        canvas.width=w; canvas.height=h;
        canvas.getContext("2d").drawImage(img,0,0,w,h);
        res(canvas.toDataURL("image/jpeg",0.65));
      };
      img.onerror=rej; img.src=e.target.result;
    };
    reader.onerror=rej; reader.readAsDataURL(file);
  });
}

// ─── CSS ──────────────────────────────────────────────────────────────────────

const CSS = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg:#0f1419; --surf:#1a2332; --surf2:#212d3d; --border:#2a3a52;
    --orange:#f97316; --cream:#ede8da; --muted:#7a8fa8; --text:#ddd8ca;
    --green:#22c55e; --red:#ef4444; --purple:#a78bfa; --yellow:#fbbf24; --teal:#2dd4bf;
  }
  html, body, #root { height: 100%; }
  body { background:var(--bg); color:var(--text); font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif; overflow:hidden; }
  ::-webkit-scrollbar { width:4px; height:4px; }
  ::-webkit-scrollbar-track { background:var(--bg); }
  ::-webkit-scrollbar-thumb { background:var(--border); border-radius:2px; }

  /* ── LAYOUT ── */
  .app { display:flex; height:100vh; height:100dvh; overflow:hidden; }
  .sidebar { width:200px; min-width:200px; background:var(--surf); border-right:1px solid var(--border); display:flex; flex-direction:column; }
  .main { flex:1; display:flex; flex-direction:column; overflow:hidden; min-width:0; }

  /* ── SIDEBAR ── */
  .sb-logo { padding:16px 14px 12px; border-bottom:1px solid var(--border); }
  .sb-logo-name { font-size:19px; font-weight:800; color:var(--orange); letter-spacing:-.3px; }
  .sb-logo-sub { font-size:9px; color:var(--muted); letter-spacing:2px; text-transform:uppercase; margin-top:1px; }
  .sb-nav { padding:6px 5px; flex:1; overflow-y:auto; }
  .sb-group { font-size:9px; text-transform:uppercase; letter-spacing:2px; color:var(--muted); padding:10px 8px 3px; font-weight:700; }
  .nav-btn { display:flex; align-items:center; gap:8px; padding:9px 10px; border-radius:7px; font-size:13px; font-weight:500; cursor:pointer; color:var(--muted); transition:all .14s; border:none; background:none; width:100%; text-align:left; margin-bottom:1px; }
  .nav-btn:hover { background:var(--surf2); color:var(--text); }
  .nav-btn.active { background:rgba(249,115,22,.15); color:var(--orange); }
  .nb-badge { margin-left:auto; background:var(--red); color:#fff; font-size:10px; font-weight:700; padding:1px 6px; border-radius:10px; min-width:18px; text-align:center; }
  .sb-foot { padding:10px 12px; border-top:1px solid var(--border); font-size:9px; color:var(--muted); }

  /* ── BOTTOM NAV (mobile) ── */
  .bottom-nav { display:none; position:fixed; bottom:0; left:0; right:0; background:var(--surf); border-top:1px solid var(--border); z-index:50; padding-bottom:env(safe-area-inset-bottom); }
  .bn-items { display:flex; }
  .bn-btn { flex:1; display:flex; flex-direction:column; align-items:center; gap:3px; padding:10px 4px 8px; border:none; background:none; cursor:pointer; color:var(--muted); font-size:9px; font-weight:600; letter-spacing:.3px; text-transform:uppercase; transition:color .14s; position:relative; }
  .bn-btn.active { color:var(--orange); }
  .bn-dot { position:absolute; top:8px; right:calc(50% - 14px); width:7px; height:7px; background:var(--red); border-radius:50%; }

  /* ── TOP BAR ── */
  .topbar { padding:12px 18px 10px; border-bottom:1px solid var(--border); display:flex; align-items:center; justify-content:space-between; background:var(--surf); flex-shrink:0; gap:8px; }
  .pg-title { font-size:20px; font-weight:800; color:var(--cream); letter-spacing:-.3px; }
  .pg-sub { font-size:10px; color:var(--muted); margin-top:1px; }
  .tb-actions { display:flex; gap:6px; flex-shrink:0; }

  /* ── CONTENT ── */
  .content { flex:1; overflow-y:auto; padding:16px 18px; padding-bottom:80px; }

  /* ── BUTTONS ── */
  .btn { display:inline-flex; align-items:center; gap:5px; padding:9px 14px; border-radius:8px; font-size:13px; font-weight:600; cursor:pointer; border:none; transition:all .14s; white-space:nowrap; font-family:inherit; touch-action:manipulation; }
  .btn-primary { background:var(--orange); color:#fff; }
  .btn-primary:hover { background:#e8650d; }
  .btn-primary:disabled { opacity:.5; cursor:not-allowed; }
  .btn-ghost { background:transparent; color:var(--muted); border:1px solid var(--border); }
  .btn-ghost:hover { background:var(--surf2); color:var(--text); }
  .btn-teal { background:rgba(45,212,191,.12); color:var(--teal); border:1px solid rgba(45,212,191,.25); }
  .btn-teal:hover { background:rgba(45,212,191,.22); }
  .btn-danger { background:rgba(239,68,68,.12); color:var(--red); border:1px solid rgba(239,68,68,.25); }
  .btn-danger:hover { background:rgba(239,68,68,.22); }
  .btn-sm { padding:6px 11px; font-size:11px; }

  /* ── STATS ── */
  .stat-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:10px; margin-bottom:18px; }
  .stat-card { background:var(--surf); border:1px solid var(--border); border-radius:10px; padding:12px 14px; }
  .stat-lbl { font-size:9px; text-transform:uppercase; letter-spacing:1.5px; color:var(--muted); margin-bottom:4px; font-weight:700; }
  .stat-val { font-family:'Courier New',monospace; font-size:22px; font-weight:700; color:var(--cream); }
  .stat-sub { font-size:10px; color:var(--muted); margin-top:2px; }

  /* ── MISC ── */
  .sec-title { font-size:11px; font-weight:700; letter-spacing:1px; text-transform:uppercase; color:var(--muted); margin-bottom:10px; display:flex; align-items:center; gap:6px; }
  .divider { height:1px; background:var(--border); margin:2px 0; }
  .empty { text-align:center; padding:28px 14px; color:var(--muted); }
  .chip { display:inline-flex; align-items:center; padding:2px 8px; border-radius:5px; font-size:10px; font-weight:700; letter-spacing:.5px; text-transform:uppercase; }

  /* ── REMINDERS ── */
  .rem-list { display:flex; flex-direction:column; gap:6px; margin-bottom:18px; }
  .rem-card { background:var(--surf); border:1px solid var(--border); border-radius:9px; padding:11px 13px; display:flex; align-items:center; gap:10px; cursor:pointer; transition:all .14s; }
  .rem-card:hover, .rem-card:active { border-color:var(--orange); background:var(--surf2); }
  .rdot { width:8px; height:8px; border-radius:50%; flex-shrink:0; }
  .rdot.high { background:var(--red); box-shadow:0 0 5px var(--red); }
  .rdot.med { background:var(--yellow); }

  /* ── TODAY JOB ── */
  .today-job { background:var(--surf); border:1px solid var(--border); border-left:3px solid var(--orange); border-radius:9px; padding:12px 14px; display:flex; align-items:center; gap:12px; cursor:pointer; transition:all .14s; margin-bottom:7px; }
  .today-job:hover, .today-job:active { background:var(--surf2); }

  /* ── PIPELINE ── */
  .pipeline-wrap { flex:1; overflow:hidden; display:flex; flex-direction:column; }
  .pipeline-scroll { overflow-x:auto; flex:1; -webkit-overflow-scrolling:touch; }
  .pipeline-board { display:flex; gap:12px; min-width:max-content; align-items:flex-start; padding:16px 18px; }
  .p-col { width:230px; background:var(--surf); border:1px solid var(--border); border-radius:10px; overflow:hidden; }
  .col-hdr { padding:10px 12px 9px; border-bottom:1px solid var(--border); display:flex; align-items:center; gap:6px; }
  .col-dot { width:7px; height:7px; border-radius:50%; flex-shrink:0; }
  .col-lbl { font-size:11px; font-weight:700; letter-spacing:.5px; flex:1; }
  .col-cnt { font-size:10px; color:var(--muted); background:var(--surf2); padding:1px 6px; border-radius:9px; font-family:'Courier New',monospace; }
  .col-body { padding:7px; display:flex; flex-direction:column; gap:6px; min-height:50px; }

  /* ── JOB CARD ── */
  .jcard { background:var(--surf2); border:1px solid var(--border); border-radius:8px; padding:10px 12px; cursor:pointer; transition:all .14s; }
  .jcard:hover, .jcard:active { border-color:var(--orange); }
  .jc-name { font-size:12px; font-weight:600; color:var(--cream); margin-bottom:2px; }
  .jc-title { font-size:11px; color:var(--muted); margin-bottom:6px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .jc-tags { display:flex; gap:4px; flex-wrap:wrap; }
  .tag { font-size:9px; font-weight:700; letter-spacing:.5px; padding:2px 6px; border-radius:3px; text-transform:uppercase; }
  .t-date { background:rgba(167,139,250,.15); color:var(--purple); }
  .t-money { background:rgba(34,197,94,.15); color:var(--green); }
  .t-warn { background:rgba(251,191,36,.15); color:var(--yellow); }
  .t-alert { background:rgba(239,68,68,.15); color:var(--red); }
  .t-teal { background:rgba(45,212,191,.15); color:var(--teal); }
  .t-purple { background:rgba(167,139,250,.15); color:var(--purple); }

  /* ── MOBILE PIPELINE (stacked list) ── */
  .mob-pipeline { display:none; }
  .mob-stage-section { margin-bottom:18px; }
  .mob-stage-hdr { display:flex; align-items:center; gap:7px; margin-bottom:8px; }
  .mob-stage-label { font-size:12px; font-weight:700; letter-spacing:.5px; text-transform:uppercase; }
  .mob-stage-cnt { font-size:10px; color:var(--muted); background:var(--surf2); padding:1px 7px; border-radius:9px; }
  .mob-jcard { background:var(--surf); border:1px solid var(--border); border-left:3px solid; border-radius:9px; padding:11px 14px; cursor:pointer; margin-bottom:6px; display:flex; align-items:center; gap:10px; transition:all .14s; }
  .mob-jcard:active { background:var(--surf2); }
  .mob-jcard-info { flex:1; min-width:0; }

  /* ── MODAL ── */
  .overlay { position:fixed; inset:0; background:rgba(0,0,0,.75); z-index:100; display:flex; align-items:flex-start; justify-content:center; padding:20px 12px; overflow-y:auto; -webkit-overflow-scrolling:touch; }
  .modal { background:var(--surf); border:1px solid var(--border); border-radius:14px; width:100%; max-width:640px; overflow:hidden; }
  .modal-sm { max-width:380px; }
  .modal-hdr { padding:16px 18px 12px; border-bottom:1px solid var(--border); display:flex; align-items:flex-start; gap:8px; }
  .modal-title { font-size:18px; font-weight:800; color:var(--cream); flex:1; }
  .modal-body { padding:16px 18px; display:flex; flex-direction:column; gap:14px; }
  .modal-foot { padding:12px 18px; border-top:1px solid var(--border); display:flex; justify-content:space-between; align-items:center; }
  .modal-tabs { display:flex; border-bottom:1px solid var(--border); padding:0 18px; overflow-x:auto; }
  .m-tab { padding:9px 12px; background:none; border:none; cursor:pointer; font-size:12px; font-weight:600; border-bottom:2px solid transparent; font-family:inherit; white-space:nowrap; transition:all .14s; flex-shrink:0; }

  /* ── FORM ── */
  .f-row { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
  .f-grp { display:flex; flex-direction:column; gap:4px; }
  .f-grp.full { grid-column:1/-1; }
  label { font-size:10px; text-transform:uppercase; letter-spacing:1px; color:var(--muted); font-weight:700; }
  input, textarea, select { background:var(--surf2); border:1px solid var(--border); border-radius:8px; color:var(--text); font-family:inherit; font-size:16px; padding:10px 12px; outline:none; width:100%; transition:border-color .14s; -webkit-appearance:none; }
  input:focus, textarea:focus, select:focus { border-color:var(--orange); }
  textarea { resize:vertical; min-height:70px; font-size:14px; }
  select option { background:var(--surf2); }

  /* ── STAGE PILLS ── */
  .s-pills { display:flex; gap:4px; flex-wrap:wrap; }
  .s-pill { padding:5px 11px; border-radius:14px; font-size:11px; font-weight:700; cursor:pointer; border:1px solid transparent; transition:all .14s; letter-spacing:.5px; background:none; font-family:inherit; touch-action:manipulation; }

  /* ── MATERIALS ── */
  .mat-list { display:flex; flex-direction:column; gap:6px; }
  .mat-row { display:grid; grid-template-columns:auto 1fr auto 32px; gap:8px; align-items:center; background:var(--surf2); border:1px solid var(--border); border-radius:8px; padding:9px 10px; }
  .mat-row.faded { opacity:.5; }
  .mat-store { font-size:10px; color:var(--muted); }
  .icon-btn { background:none; border:none; cursor:pointer; display:flex; align-items:center; padding:4px; color:var(--muted); transition:color .14s; min-width:28px; min-height:28px; justify-content:center; }
  .icon-btn.checked { color:var(--green); }
  .icon-btn.del:hover { color:var(--red); }
  .add-mat { display:grid; grid-template-columns:1fr 1fr 70px auto; gap:8px; align-items:end; }

  /* ── PHOTOS ── */
  .photo-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:7px; }
  .photo-thumb { position:relative; aspect-ratio:1; border-radius:8px; overflow:hidden; background:var(--surf2); border:1px solid var(--border); }
  .photo-thumb img { width:100%; height:100%; object-fit:cover; cursor:pointer; }
  .photo-del { position:absolute; top:4px; right:4px; background:rgba(0,0,0,.75); border:none; cursor:pointer; border-radius:5px; padding:4px; color:#fff; display:flex; align-items:center; }
  .photo-add { aspect-ratio:1; border-radius:8px; border:2px dashed var(--border); display:flex; flex-direction:column; align-items:center; justify-content:center; gap:5px; cursor:pointer; color:var(--muted); transition:all .14s; background:none; width:100%; font-family:inherit; }
  .photo-add:hover, .photo-add:active { border-color:var(--orange); color:var(--orange); }
  .fullphoto { position:fixed; inset:0; background:rgba(0,0,0,.93); z-index:200; display:flex; align-items:center; justify-content:center; cursor:pointer; }
  .fullphoto img { max-width:95vw; max-height:90vh; border-radius:8px; object-fit:contain; }

  /* ── INVOICE ── */
  .inv-box { background:var(--surf2); border:1px solid var(--border); border-radius:10px; padding:14px 18px; }
  .inv-line { display:flex; justify-content:space-between; align-items:center; padding:5px 0; font-size:12px; border-bottom:1px solid var(--border); }
  .inv-line:last-child { border-bottom:none; }
  .inv-total { font-family:'Courier New',monospace; font-size:18px; font-weight:700; color:var(--green); }

  /* ── CLIENTS ── */
  .c-row { background:var(--surf); border:1px solid var(--border); border-radius:10px; padding:12px 16px; display:flex; align-items:center; gap:12px; cursor:pointer; transition:all .14s; margin-bottom:7px; }
  .c-row:hover, .c-row:active { border-color:var(--orange); }
  .c-avatar { width:38px; height:38px; border-radius:50%; background:rgba(249,115,22,.2); display:flex; align-items:center; justify-content:center; font-size:15px; font-weight:800; color:var(--orange); flex-shrink:0; }
  .search-bar { background:var(--surf2); border:1px solid var(--border); border-radius:9px; padding:8px 12px; display:flex; align-items:center; gap:8px; margin-bottom:14px; }
  .search-bar input { background:none; border:none; flex:1; padding:0; font-size:16px; outline:none; }

  /* ── SHOPPING ── */
  .shop-row { display:grid; grid-template-columns:auto 1fr auto auto; gap:9px; align-items:center; background:var(--surf); border:1px solid var(--border); border-radius:8px; padding:10px 12px; margin-bottom:5px; }
  .shop-row.bought { opacity:.4; }
  .job-ref { font-size:10px; color:var(--muted); margin-top:1px; }

  /* ── REVENUE ── */
  .rev-card { background:var(--surf); border:1px solid var(--border); border-radius:11px; padding:18px 20px; margin-bottom:18px; }
  .bars { display:flex; align-items:flex-end; gap:7px; height:130px; }
  .bar-col { flex:1; display:flex; flex-direction:column; align-items:center; gap:4px; height:100%; }
  .bar-outer { flex:1; display:flex; align-items:flex-end; width:100%; }
  .bar-fill { width:100%; border-radius:4px 4px 0 0; min-height:2px; transition:height .4s ease; }
  .bar-lbl { font-size:9px; color:var(--muted); text-align:center; white-space:nowrap; }
  .bar-val { font-size:9px; color:var(--orange); text-align:center; white-space:nowrap; }
  .rev-stats { display:grid; grid-template-columns:repeat(3,1fr); gap:10px; margin-top:16px; }
  .rev-stat { background:var(--surf2); border:1px solid var(--border); border-radius:9px; padding:11px 13px; }
  .rs-lbl { font-size:9px; text-transform:uppercase; letter-spacing:1px; color:var(--muted); font-weight:700; margin-bottom:4px; }
  .rs-val { font-family:'Courier New',monospace; font-size:17px; color:var(--cream); font-weight:700; }
  .rs-sub { font-size:10px; color:var(--muted); margin-top:1px; }

  /* ── TEMPLATES ── */
  .tpl-row { background:var(--surf); border:1px solid var(--border); border-radius:10px; padding:12px 14px; display:flex; align-items:center; gap:12px; margin-bottom:7px; }
  .tpl-row:hover { border-color:var(--orange); }
  .tpl-icon { width:36px; height:36px; border-radius:8px; background:rgba(249,115,22,.15); display:flex; align-items:center; justify-content:center; flex-shrink:0; }

  /* ── MESSAGES ── */
  .msg-tpl { background:var(--surf2); border:1px solid var(--border); border-radius:9px; padding:11px 13px; margin-bottom:7px; }
  .msg-lbl { font-size:10px; font-weight:700; text-transform:uppercase; letter-spacing:1px; color:var(--teal); margin-bottom:4px; }
  .msg-txt { font-size:12px; color:var(--text); line-height:1.5; }
  .msg-acts { display:flex; gap:6px; margin-top:8px; flex-wrap:wrap; }

  /* ── SETTINGS ── */
  .settings-card { background:var(--surf); border:1px solid var(--border); border-radius:11px; padding:16px 18px; margin-bottom:14px; }
  .settings-title { font-size:13px; font-weight:700; color:var(--cream); margin-bottom:4px; }
  .settings-desc { font-size:11px; color:var(--muted); margin-bottom:14px; line-height:1.5; }
  .settings-row { display:flex; align-items:center; justify-content:space-between; gap:12px; }

  @keyframes fadein { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
  .fadein { animation:fadein .18s ease; }

  /* ─── RESPONSIVE ──────────────────────────────────────────────────────────── */
  @media (max-width: 768px) {
    .sidebar { display:none; }
    .bottom-nav { display:block; }
    .content { padding-bottom:90px; padding-left:14px; padding-right:14px; }
    .topbar { padding:10px 14px 8px; }
    .pg-title { font-size:18px; }
    .tb-actions .btn-ghost { display:none; }
    .tb-actions .btn-teal { padding:8px 10px; font-size:11px; }
    .tb-actions .btn-primary { padding:8px 12px; font-size:12px; }
    .stat-grid { grid-template-columns:repeat(2,1fr); gap:8px; }
    .stat-val { font-size:19px; }
    .pipeline-board { padding:12px 14px; }
    .pipeline-wrap .pipeline-scroll { display:none; }
    .mob-pipeline { display:block; }
    .f-row { grid-template-columns:1fr; }
    .modal-body { padding:14px 16px; }
    .modal-hdr { padding:14px 16px 12px; }
    .modal-foot { padding:10px 16px; flex-wrap:wrap; gap:8px; }
    .modal-tabs { padding:0 14px; }
    .add-mat { grid-template-columns:1fr 1fr; gap:7px; }
    .add-mat .f-grp:last-of-type { display:none; }
    .rev-stats { grid-template-columns:repeat(3,1fr); gap:7px; }
    .rs-val { font-size:15px; }
    .overlay { padding:0; align-items:flex-end; }
    .modal { border-radius:16px 16px 0 0; max-width:100%; max-height:92vh; display:flex; flex-direction:column; }
    .modal-body { overflow-y:auto; flex:1; }
    .shop-row { grid-template-columns:auto 1fr auto; }
    .shop-row .btn-sm { display:none; }
    .settings-row { flex-direction:column; align-items:flex-start; }
  }

  @media (max-width: 380px) {
    .stat-grid { grid-template-columns:repeat(2,1fr); }
    .bn-btn { font-size:8px; }
  }
`;

// ─── SMALL SHARED COMPONENTS ──────────────────────────────────────────────────

function StatusChip({ status }) {
  const s = STAGES.find(x => x.id === status);
  if (!s) return null;
  return <span className="chip" style={{ background:s.color+"22", color:s.accent, border:`1px solid ${s.color}44` }}>{s.label}</span>;
}

function JobCard({ job, onClick }) {
  const d = daysUntil(job.scheduledDate);
  const unp = (job.materials||[]).filter(m=>!m.purchased).length;
  return (
    <div className="jcard" onClick={onClick}>
      <div className="jc-name">{job.clientName}</div>
      <div className="jc-title">{job.jobTitle || job.description?.slice(0,38) || "No description"}</div>
      <div className="jc-tags">
        {job.scheduledDate && <span className={`tag ${d!==null&&d<0?"t-alert":d!==null&&d<=1?"t-warn":"t-date"}`}>{d===0?"TODAY":d===1?"TMRW":d!==null&&d<0?`${Math.abs(d)}d ago`:fmtDate(job.scheduledDate)}</span>}
        {(job.invoiceAmount||job.estimateAmount) && <span className="tag t-money">${parseFloat(job.invoiceAmount||job.estimateAmount).toFixed(0)}</span>}
        {unp>0 && <span className="tag t-warn">{unp} buy</span>}
        {(job.photos||[]).length>0 && <span className="tag t-teal">📷{job.photos.length}</span>}
        {job.mileage && <span className="tag t-purple">{job.mileage}mi</span>}
      </div>
    </div>
  );
}

// ─── MODALS ───────────────────────────────────────────────────────────────────

function QuickAddModal({ onClose, onSave }) {
  const [name,setName]=useState(""); const [phone,setPhone]=useState(""); const [note,setNote]=useState("");
  const ref=useRef();
  useEffect(()=>{setTimeout(()=>ref.current?.focus(),100);},[]);
  const submit=()=>{ if(!name.trim())return; onSave({...EMPTY_JOB,id:genId(),clientName:name.trim(),phone:phone.trim(),notes:note.trim(),status:"lead",createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()}); };
  return (
    <div className="overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="modal modal-sm fadein">
        <div className="modal-hdr"><Zap size={18} color="var(--yellow)"/><div className="modal-title">Quick Add Lead</div><button className="btn btn-ghost btn-sm" onClick={onClose}><X size={14}/></button></div>
        <div className="modal-body">
          <p style={{fontSize:12,color:"var(--muted)"}}>Capture the call fast — fill details in later.</p>
          <div className="f-grp"><label>Client Name *</label><input ref={ref} value={name} onChange={e=>setName(e.target.value)} placeholder="Full name" onKeyDown={e=>e.key==="Enter"&&submit()}/></div>
          <div className="f-grp"><label>Phone</label><input type="tel" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="402-555-0000" onKeyDown={e=>e.key==="Enter"&&submit()}/></div>
          <div className="f-grp"><label>What do they need?</label><input value={note} onChange={e=>setNote(e.target.value)} placeholder="e.g. Deck repair, leaky faucet..." onKeyDown={e=>e.key==="Enter"&&submit()}/></div>
        </div>
        <div className="modal-foot"><button className="btn btn-ghost" onClick={onClose}>Cancel</button><button className="btn btn-primary" onClick={submit} disabled={!name.trim()}><Zap size={13}/> Add Lead</button></div>
      </div>
    </div>
  );
}

function MessageModal({ job, onClose }) {
  const [copied,setCopied]=useState(null);
  const first=job.clientName.split(" ")[0];
  const templates=[
    {label:"Estimate Follow-Up", text:`Hi ${first}, just following up on the estimate I sent for the ${job.jobTitle||"job"} at your place. Let me know if you have questions or want to get scheduled!`},
    {label:"Job Reminder",       text:`Hi ${first}! Quick reminder I'm scheduled to come out${job.scheduledDate?` on ${fmtDate(job.scheduledDate)}`:""} for the ${job.jobTitle||"work"}. See you then!`},
    {label:"Invoice / Payment",  text:`Hi ${first}, sending your invoice for the ${job.jobTitle||"job"}${job.invoiceAmount?` — total is $${parseFloat(job.invoiceAmount).toFixed(2)}`:""}. Thanks so much!`},
    {label:"Follow-Up Check-In", text:`Hi ${first}! Just checking in to make sure everything is holding up well since the ${job.jobTitle||"work"}. Happy to help with anything else!`},
    {label:"Schedule Estimate",  text:`Hi ${first}, thanks for reaching out! I'd love to come take a look and put together an estimate. What day works best this week?`},
  ];
  const copy=(text,i)=>{ navigator.clipboard.writeText(text).then(()=>{setCopied(i);setTimeout(()=>setCopied(null),2000);}); };
  const smsLink=text=>`sms:${(job.phone||"").replace(/\D/g,"")}?&body=${encodeURIComponent(text)}`;
  return (
    <div className="overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="modal fadein" style={{maxWidth:520}}>
        <div className="modal-hdr"><MessageSquare size={18} color="var(--teal)"/><div><div className="modal-title">Message {job.clientName}</div>{job.phone&&<div style={{fontSize:11,color:"var(--muted)",marginTop:1}}>{fmtPhone(job.phone)}</div>}</div><button className="btn btn-ghost btn-sm" onClick={onClose}><X size={14}/></button></div>
        <div className="modal-body">
          <p style={{fontSize:11,color:"var(--muted)"}}>Copy a message or open directly in your SMS app.</p>
          {templates.map((t,i)=>(
            <div key={i} className="msg-tpl">
              <div className="msg-lbl">{t.label}</div>
              <div className="msg-txt">{t.text}</div>
              <div className="msg-acts">
                <button className="btn btn-ghost btn-sm" onClick={()=>copy(t.text,i)}>{copied===i?<><CheckCircle size={12}/>Copied!</>:<><Copy size={12}/>Copy</>}</button>
                {job.phone&&<a href={smsLink(t.text)} className="btn btn-teal btn-sm" style={{textDecoration:"none"}}><MessageSquare size={12}/>Open SMS</a>}
              </div>
            </div>
          ))}
        </div>
        <div className="modal-foot" style={{justifyContent:"flex-end"}}><button className="btn btn-ghost" onClick={onClose}>Done</button></div>
      </div>
    </div>
  );
}

function TemplatePickerModal({ templates, onClose, onPick }) {
  return (
    <div className="overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="modal modal-sm fadein">
        <div className="modal-hdr"><Star size={18} color="var(--yellow)"/><div className="modal-title">Start from Template</div><button className="btn btn-ghost btn-sm" onClick={onClose}><X size={14}/></button></div>
        <div className="modal-body">
          {templates.length===0?(<div className="empty"><div style={{fontSize:34,marginBottom:8}}>📋</div><div style={{fontSize:12}}>No templates yet.<br/>Open any job → Save as Template.</div></div>)
          :templates.map(t=>(
            <div key={t.id} className="tpl-row" style={{cursor:"pointer"}} onClick={()=>onPick(t)}>
              <div className="tpl-icon"><Wrench size={16} color="var(--orange)"/></div>
              <div style={{flex:1}}>
                <div style={{fontWeight:600,fontSize:13,color:"var(--cream)"}}>{t.templateName||t.jobTitle}</div>
                <div style={{fontSize:11,color:"var(--muted)",marginTop:1}}>{t.description?.slice(0,55)||"No description"}</div>
                {t.estimateAmount&&<div style={{fontSize:10,color:"var(--green)",marginTop:2}}>${parseFloat(t.estimateAmount).toFixed(0)} typical</div>}
              </div>
              <ChevronRight size={15} color="var(--muted)"/>
            </div>
          ))}
        </div>
        <div className="modal-foot" style={{justifyContent:"flex-end"}}><button className="btn btn-ghost" onClick={onClose}>Cancel</button></div>
      </div>
    </div>
  );
}

function JobModal({ job, onClose, onSave, onDelete, onMessage, onSaveTemplate }) {
  const isNew=!job.id;
  const [form,setForm]=useState({...job});
  const [newMat,setNewMat]=useState({item:"",store:"Lowes",cost:""});
  const [tab,setTab]=useState("info");
  const [fullPhoto,setFullPhoto]=useState(null);
  const fileRef=useRef();
  const set=(k,v)=>setForm(f=>({...f,[k]:v}));
  const addMat=()=>{ if(!newMat.item.trim())return; setForm(f=>({...f,materials:[...(f.materials||[]),{id:genId(),...newMat,purchased:false}]})); setNewMat({item:"",store:"Lowes",cost:""}); };
  const toggleMat=id=>setForm(f=>({...f,materials:f.materials.map(m=>m.id===id?{...m,purchased:!m.purchased}:m)}));
  const delMat=id=>setForm(f=>({...f,materials:f.materials.filter(m=>m.id!==id)}));
  const addPhoto=async e=>{ const files=[...e.target.files]; const c=await Promise.all(files.slice(0,6-(form.photos||[]).length).map(f=>compressImage(f))); setForm(f=>({...f,photos:[...(f.photos||[]),...c]})); e.target.value=""; };
  const delPhoto=i=>setForm(f=>({...f,photos:f.photos.filter((_,idx)=>idx!==i)}));
  const handleSave=()=>{ if(!form.clientName.trim())return; onSave({...form,id:form.id||genId(),updatedAt:new Date().toISOString(),createdAt:form.createdAt||new Date().toISOString()}); };
  const saveAsTemplate=()=>{ const name=window.prompt("Name this template:"); if(!name)return; onSaveTemplate({...form,id:genId(),isTemplate:true,templateName:name,clientName:"",phone:"",email:"",scheduledDate:"",estimateSentDate:"",completedDate:"",followUpDate:"",photos:[],notes:"",status:"lead",mileage:"",createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()}); alert(`Template "${name}" saved!`); };
  const totalMat=(form.materials||[]).reduce((s,m)=>s+(parseFloat(m.cost)||0),0);
  const unpurchased=(form.materials||[]).filter(m=>!m.purchased);
  const TABS=[{id:"info",label:"Job Info"},{id:"materials",label:`Materials${(form.materials||[]).length?` (${form.materials.length})`:""}`},{id:"photos",label:`Photos${(form.photos||[]).length?` (${form.photos.length})`:""}`},{id:"invoice",label:"Invoice"}];
  return (
    <>
    <div className="overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="modal fadein">
        <div className="modal-hdr">
          <div style={{flex:1}}>
            <div className="modal-title">{isNew?"New Job":(form.clientName||"Job Details")}</div>
            {!isNew&&<div style={{display:"flex",alignItems:"center",gap:7,marginTop:3,flexWrap:"wrap"}}><StatusChip status={form.status}/>{form.mileage&&<span style={{fontSize:10,color:"var(--muted)",display:"flex",alignItems:"center",gap:2}}><Car size={10}/>{form.mileage}mi</span>}{(form.photos||[]).length>0&&<span style={{fontSize:10,color:"var(--muted)",display:"flex",alignItems:"center",gap:2}}><Camera size={10}/>{form.photos.length}📷</span>}</div>}
          </div>
          <div style={{display:"flex",gap:5}}>
            {!isNew&&form.phone&&<button className="btn btn-teal btn-sm" onClick={()=>onMessage(form)}><MessageSquare size={12}/> Msg</button>}
            <button className="btn btn-ghost btn-sm" onClick={onClose}><X size={14}/></button>
          </div>
        </div>
        <div className="modal-tabs">{TABS.map(t=><button key={t.id} className="m-tab" onClick={()=>setTab(t.id)} style={{color:tab===t.id?"var(--orange)":"var(--muted)",borderBottomColor:tab===t.id?"var(--orange)":"transparent"}}>{t.label}</button>)}</div>
        <div className="modal-body">
          {tab==="info"&&<>
            <div className="f-grp"><label>Stage</label><div className="s-pills">{STAGES.map(s=><button key={s.id} className="s-pill" style={{background:form.status===s.id?s.color+"30":"var(--surf2)",color:form.status===s.id?s.accent:"var(--muted)",borderColor:form.status===s.id?s.color:"var(--border)"}} onClick={()=>set("status",s.id)}>{s.label}</button>)}</div></div>
            <div className="divider"/>
            <div className="f-row">
              <div className="f-grp"><label>Client Name *</label><input value={form.clientName} onChange={e=>set("clientName",e.target.value)} placeholder="Full name"/></div>
              <div className="f-grp"><label>Phone</label><input type="tel" value={form.phone} onChange={e=>set("phone",e.target.value)} placeholder="402-555-0000"/></div>
              <div className="f-grp"><label>Email</label><input type="email" value={form.email} onChange={e=>set("email",e.target.value)} placeholder="optional"/></div>
              <div className="f-grp"><label>Job Title</label><input value={form.jobTitle} onChange={e=>set("jobTitle",e.target.value)} placeholder="e.g. Deck Repair"/></div>
              <div className="f-grp full"><label>Description</label><textarea value={form.description} onChange={e=>set("description",e.target.value)} placeholder="What needs to be done..." rows={2}/></div>
            </div>
            <div className="divider"/>
            <div className="f-row">
              <div className="f-grp"><label>Estimate ($)</label><input type="number" inputMode="decimal" value={form.estimateAmount} onChange={e=>set("estimateAmount",e.target.value)} placeholder="0.00"/></div>
              <div className="f-grp"><label>Estimate Sent</label><input type="date" value={form.estimateSentDate} onChange={e=>set("estimateSentDate",e.target.value)}/></div>
              <div className="f-grp"><label>Scheduled Date</label><input type="date" value={form.scheduledDate} onChange={e=>set("scheduledDate",e.target.value)}/></div>
              <div className="f-grp"><label>Completed Date</label><input type="date" value={form.completedDate} onChange={e=>set("completedDate",e.target.value)}/></div>
              <div className="f-grp"><label>Invoice Amount ($)</label><input type="number" inputMode="decimal" value={form.invoiceAmount} onChange={e=>set("invoiceAmount",e.target.value)} placeholder={form.estimateAmount||"0.00"}/></div>
              <div className="f-grp"><label>Follow-Up Date</label><input type="date" value={form.followUpDate} onChange={e=>set("followUpDate",e.target.value)}/></div>
            </div>
            <div className="divider"/>
            <div className="f-row">
              <div className="f-grp"><label>Mileage (round trip)</label><input type="number" inputMode="numeric" value={form.mileage} onChange={e=>set("mileage",e.target.value)} placeholder="miles driven"/></div>
              <div className="f-grp"><label>Notes / Site Info</label><input value={form.notes} onChange={e=>set("notes",e.target.value)} placeholder="Gate code, dog, parking..."/></div>
            </div>
          </>}
          {tab==="materials"&&<>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div style={{fontSize:11,color:unpurchased.length>0?"var(--yellow)":"var(--green)"}}>{unpurchased.length>0?`⚠ ${unpurchased.length} item(s) still to buy`:"✓ All materials accounted for"}</div>
              {totalMat>0&&<span style={{fontFamily:"'Courier New',monospace",fontSize:14,color:"var(--green)"}}>${totalMat.toFixed(2)}</span>}
            </div>
            {(form.materials||[]).length>0&&<div className="mat-list">{form.materials.map(m=><div key={m.id} className={`mat-row ${m.purchased?"faded":""}`}><button className={`icon-btn ${m.purchased?"checked":""}`} onClick={()=>toggleMat(m.id)}>{m.purchased?<CheckSquare size={17}/>:<Square size={17}/>}</button><div><div style={{fontSize:12,color:"var(--text)",textDecoration:m.purchased?"line-through":"none"}}>{m.item}</div><div className="mat-store">{m.store}</div></div><span style={{fontFamily:"'Courier New',monospace",fontSize:12,color:"var(--green)"}}>{m.cost?`$${m.cost}`:"—"}</span><button className="icon-btn del" onClick={()=>delMat(m.id)}><X size={13}/></button></div>)}</div>}
            <div className="divider"/>
            <div style={{fontSize:10,color:"var(--muted)",fontWeight:700,textTransform:"uppercase",letterSpacing:1,marginBottom:5}}>Add Item</div>
            <div className="add-mat">
              <div className="f-grp"><label>Item</label><input value={newMat.item} onChange={e=>setNewMat(n=>({...n,item:e.target.value}))} placeholder="e.g. Cedar boards" onKeyDown={e=>e.key==="Enter"&&addMat()}/></div>
              <div className="f-grp"><label>Store</label><select value={newMat.store} onChange={e=>setNewMat(n=>({...n,store:e.target.value}))}>{STORES.map(s=><option key={s}>{s}</option>)}</select></div>
              <div className="f-grp"><label>Cost ($)</label><input type="number" inputMode="decimal" value={newMat.cost} onChange={e=>setNewMat(n=>({...n,cost:e.target.value}))} placeholder="0.00" onKeyDown={e=>e.key==="Enter"&&addMat()}/></div>
              <button className="btn btn-primary" onClick={addMat} style={{marginBottom:1}}><Plus size={15}/></button>
            </div>
          </>}
          {tab==="photos"&&<>
            <p style={{fontSize:11,color:"var(--muted)"}}>Before/after photos saved with this job — great for proof of work.</p>
            <div className="photo-grid">
              {(form.photos||[]).map((src,i)=><div key={i} className="photo-thumb"><img src={src} alt="" onClick={()=>setFullPhoto(src)}/><button className="photo-del" onClick={()=>delPhoto(i)}><X size={12}/></button></div>)}
              {(form.photos||[]).length<6&&<button className="photo-add" onClick={()=>fileRef.current?.click()}><Camera size={22}/><span style={{fontSize:11}}>Add Photo</span></button>}
            </div>
            <input ref={fileRef} type="file" accept="image/*" multiple style={{display:"none"}} onChange={addPhoto}/>
            {(form.photos||[]).length===0&&<p style={{fontSize:11,color:"var(--muted)",lineHeight:1.6}}>💡 <strong style={{color:"var(--text)"}}>Pro tip:</strong> Snap a "before" on arrival and "after" when done.</p>}
          </>}
          {tab==="invoice"&&<>
            <div className="inv-box">
              <div style={{fontSize:15,fontWeight:800,color:"var(--cream)",marginBottom:12}}>INVOICE SUMMARY</div>
              <div className="inv-line"><span style={{color:"var(--muted)"}}>Client</span><span style={{fontWeight:600}}>{form.clientName||"—"}</span></div>
              <div className="inv-line"><span style={{color:"var(--muted)"}}>Job</span><span>{form.jobTitle||form.description?.slice(0,36)||"—"}</span></div>
              <div className="inv-line"><span style={{color:"var(--muted)"}}>Completed</span><span>{fmtDate(form.completedDate)}</span></div>
              {(form.materials||[]).length>0&&<>{<div className="inv-line" style={{borderBottom:"none",marginTop:4}}><span style={{color:"var(--muted)",fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:1}}>Materials</span></div>}{form.materials.map(m=><div key={m.id} className="inv-line" style={{paddingLeft:10}}><span style={{color:"var(--muted)",fontSize:11}}>{m.item}</span><span style={{fontFamily:"'Courier New',monospace",fontSize:11}}>${parseFloat(m.cost||0).toFixed(2)}</span></div>)}<div className="inv-line"><span style={{color:"var(--muted)"}}>Materials Total</span><span style={{fontFamily:"'Courier New',monospace"}}>${totalMat.toFixed(2)}</span></div></>}
              {form.mileage&&<div className="inv-line"><span style={{color:"var(--muted)"}}>Mileage</span><span style={{fontSize:11,color:"var(--muted)"}}>{form.mileage} miles</span></div>}
              <div className="inv-line" style={{marginTop:6}}><span style={{fontWeight:700,fontSize:13}}>TOTAL CHARGED</span><span className="inv-total">${parseFloat(form.invoiceAmount||form.estimateAmount||0).toFixed(2)}</span></div>
            </div>
            <p style={{fontSize:11,color:"var(--muted)",lineHeight:1.6}}>💡 Screenshot this or reference in your invoicing app. Once paid, mark <strong style={{color:"var(--green)"}}>Paid ✓</strong> and set a follow-up date.</p>
            <div className="f-row"><div className="f-grp"><label>Invoice Amount ($)</label><input type="number" inputMode="decimal" value={form.invoiceAmount} onChange={e=>set("invoiceAmount",e.target.value)} placeholder={form.estimateAmount||"0.00"}/></div></div>
          </>}
        </div>
        <div className="modal-foot">
          <div style={{display:"flex",gap:6}}>
            {!isNew&&<button className="btn btn-danger btn-sm" onClick={()=>{if(window.confirm("Delete this job?"))onDelete(form.id)}}><Trash2 size={12}/> Del</button>}
            {!isNew&&<button className="btn btn-ghost btn-sm" onClick={saveAsTemplate}><Star size={12}/> Template</button>}
          </div>
          <div style={{display:"flex",gap:6}}>
            <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave}>{isNew?<><Plus size={13}/> Add Job</>:<><CheckCircle size={13}/> Save</>}</button>
          </div>
        </div>
      </div>
    </div>
    {fullPhoto&&<div className="fullphoto" onClick={()=>setFullPhoto(null)}><img src={fullPhoto} alt=""/></div>}
    </>
  );
}

// ─── PAGES ────────────────────────────────────────────────────────────────────

function Dashboard({ jobs, onOpenJob, reminders }) {
  const real=jobs.filter(j=>!j.isTemplate);
  const today=new Date().toISOString().split("T")[0];
  const todayJobs=real.filter(j=>j.scheduledDate===today);
  const inv=real.filter(j=>j.status==="invoicing");
  const totalRev=real.filter(j=>j.status==="paid").reduce((s,j)=>s+parseFloat(j.invoiceAmount||0),0);
  const totalMiles=real.reduce((s,j)=>s+parseFloat(j.mileage||0),0);
  return (
    <div className="content">
      <div className="stat-grid">
        <div className="stat-card"><div className="stat-lbl">Active Jobs</div><div className="stat-val">{real.filter(j=>j.status!=="paid").length}</div><div className="stat-sub">in pipeline</div></div>
        <div className="stat-card"><div className="stat-lbl">Invoices Out</div><div className="stat-val" style={{color:inv.length>0?"var(--red)":"var(--cream)"}}>{inv.length}</div><div className="stat-sub">{inv.length>0?"needs attention":"all clear"}</div></div>
        <div className="stat-card"><div className="stat-lbl">Total Earned</div><div className="stat-val" style={{color:"var(--orange)"}}>${totalRev.toLocaleString()}</div><div className="stat-sub">{real.filter(j=>j.status==="paid").length} paid</div></div>
        <div className="stat-card"><div className="stat-lbl">Miles Driven</div><div className="stat-val">{totalMiles.toFixed(0)}</div><div className="stat-sub">all jobs</div></div>
      </div>
      {todayJobs.length>0&&<><div className="sec-title"><Calendar size={12}/> Today's Jobs</div>{todayJobs.map(j=><div key={j.id} className="today-job" onClick={()=>onOpenJob(j)}><Wrench size={18} color="var(--orange)"/><div><div style={{fontWeight:600,fontSize:13}}>{j.jobTitle||j.description?.slice(0,38)}</div><div style={{fontSize:11,color:"var(--muted)"}}>{j.clientName} · {fmtPhone(j.phone)}</div></div><ChevronRight size={15} color="var(--muted)" style={{marginLeft:"auto"}}/></div>)}</>}
      {reminders.length>0&&<><div className="sec-title" style={{marginTop:todayJobs.length>0?16:0}}><Bell size={12}/> Action Needed</div><div className="rem-list">{reminders.map((r,i)=><div key={i} className="rem-card" onClick={()=>{const j=jobs.find(j=>j.id===r.jobId);if(j)onOpenJob(j);}}><div className={`rdot ${r.urgency}`}/><div><div style={{fontSize:12,fontWeight:600,color:"var(--text)"}}>{r.label}</div><div style={{fontSize:11,color:"var(--muted)",marginTop:1}}>{r.sub}</div></div><ChevronRight size={14} color="var(--muted)" style={{marginLeft:"auto"}}/></div>)}</div></>}
      {reminders.length===0&&todayJobs.length===0&&<div className="empty" style={{marginTop:60}}><div style={{fontSize:40,marginBottom:8}}>🔧</div><div style={{fontSize:14,fontWeight:600,color:"var(--text)",marginBottom:4}}>All caught up!</div><div style={{fontSize:12}}>No reminders or jobs today.</div></div>}
    </div>
  );
}

function Pipeline({ jobs, onOpenJob, onNewJob }) {
  const real=jobs.filter(j=>!j.isTemplate);
  return (
    <div className="pipeline-wrap">
      {/* Desktop kanban */}
      <div className="pipeline-scroll">
        <div className="pipeline-board">
          {STAGES.map(stage=>{
            const sj=real.filter(j=>j.status===stage.id);
            return (
              <div key={stage.id} className="p-col">
                <div className="col-hdr"><div className="col-dot" style={{background:stage.color}}/><div className="col-lbl" style={{color:stage.accent}}>{stage.label}</div><div className="col-cnt">{sj.length}</div></div>
                <div className="col-body">
                  {sj.map(j=><JobCard key={j.id} job={j} onClick={()=>onOpenJob(j)}/>)}
                  {sj.length===0&&<div className="empty" style={{padding:"12px 8px"}}><div style={{fontSize:11}}>No jobs</div></div>}
                  {stage.id==="lead"&&<button className="btn btn-ghost btn-sm" style={{width:"100%",justifyContent:"center"}} onClick={onNewJob}><Plus size={12}/> Add Lead</button>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {/* Mobile stacked list */}
      <div className="mob-pipeline content">
        {STAGES.map(stage=>{
          const sj=real.filter(j=>j.status===stage.id);
          if(sj.length===0) return null;
          return (
            <div key={stage.id} className="mob-stage-section">
              <div className="mob-stage-hdr">
                <div style={{width:8,height:8,borderRadius:"50%",background:stage.color,flexShrink:0}}/>
                <div className="mob-stage-label" style={{color:stage.accent}}>{stage.label}</div>
                <div className="mob-stage-cnt">{sj.length}</div>
              </div>
              {sj.map(j=>(
                <div key={j.id} className="mob-jcard" style={{borderLeftColor:stage.color}} onClick={()=>onOpenJob(j)}>
                  <div className="mob-jcard-info">
                    <div style={{fontWeight:600,fontSize:13,color:"var(--cream)"}}>{j.clientName}</div>
                    <div style={{fontSize:11,color:"var(--muted)",marginTop:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{j.jobTitle||j.description?.slice(0,40)||"No description"}</div>
                    <div style={{display:"flex",gap:4,flexWrap:"wrap",marginTop:5}}>
                      {j.scheduledDate&&<span className="tag t-date">{fmtDate(j.scheduledDate)}</span>}
                      {(j.invoiceAmount||j.estimateAmount)&&<span className="tag t-money">${parseFloat(j.invoiceAmount||j.estimateAmount).toFixed(0)}</span>}
                    </div>
                  </div>
                  <ChevronRight size={15} color="var(--muted)"/>
                </div>
              ))}
            </div>
          );
        })}
        <button className="btn btn-primary" style={{width:"100%",justifyContent:"center",marginTop:8}} onClick={onNewJob}><Plus size={14}/> Add New Job</button>
      </div>
    </div>
  );
}

function Clients({ jobs, onOpenJob }) {
  const [search,setSearch]=useState("");
  const real=jobs.filter(j=>!j.isTemplate);
  const filtered=real.filter(j=>j.clientName.toLowerCase().includes(search.toLowerCase())||(j.phone||"").includes(search)||(j.jobTitle||"").toLowerCase().includes(search.toLowerCase()));
  return (
    <div className="content">
      <div className="search-bar"><User size={14} color="var(--muted)"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by name, phone, or job..."/>{search&&<button style={{background:"none",border:"none",cursor:"pointer",color:"var(--muted)"}} onClick={()=>setSearch("")}><X size={13}/></button>}</div>
      {filtered.map(j=>(
        <div key={j.id} className="c-row" onClick={()=>onOpenJob(j)}>
          <div className="c-avatar">{j.clientName.charAt(0)}</div>
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontWeight:600,fontSize:13,color:"var(--cream)"}}>{j.clientName}</div>
            <div style={{fontSize:11,color:"var(--muted)",marginTop:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{fmtPhone(j.phone)}{j.phone&&j.jobTitle?" · ":""}{j.jobTitle}</div>
          </div>
          <div style={{textAlign:"right",flexShrink:0}}>
            <StatusChip status={j.status}/>
            {(j.invoiceAmount||j.estimateAmount)&&<div style={{fontFamily:"'Courier New',monospace",fontSize:11,color:"var(--green)",marginTop:2}}>${parseFloat(j.invoiceAmount||j.estimateAmount||0).toFixed(0)}</div>}
          </div>
        </div>
      ))}
      {filtered.length===0&&<div className="empty" style={{marginTop:36}}><div style={{fontSize:28,marginBottom:7}}>🔍</div><div style={{fontSize:12}}>No clients found</div></div>}
    </div>
  );
}

function RemindersPage({ jobs, reminders, onOpenJob }) {
  if(reminders.length===0) return <div className="content"><div className="empty" style={{marginTop:80}}><div style={{fontSize:40,marginBottom:8}}>✅</div><div style={{fontSize:14,fontWeight:600,color:"var(--text)",marginBottom:4}}>No reminders right now</div><div style={{fontSize:12}}>You're on top of everything.</div></div></div>;
  const high=reminders.filter(r=>r.urgency==="high"), med=reminders.filter(r=>r.urgency==="med");
  const RCard=({r})=>(<div className="rem-card" onClick={()=>{const j=jobs.find(j=>j.id===r.jobId);if(j)onOpenJob(j);}}><div className={`rdot ${r.urgency}`}/><div><div style={{fontSize:12,fontWeight:600,color:"var(--text)"}}>{r.label}</div><div style={{fontSize:11,color:"var(--muted)",marginTop:1}}>{r.sub}</div></div><ChevronRight size={14} color="var(--muted)" style={{marginLeft:"auto"}}/></div>);
  return (
    <div className="content">
      {high.length>0&&<><div className="sec-title"><AlertCircle size={12} color="var(--red)"/> Urgent ({high.length})</div><div className="rem-list">{high.map((r,i)=><RCard key={i} r={r}/>)}</div></>}
      {med.length>0&&<><div className="sec-title" style={{marginTop:high.length>0?16:0}}><Bell size={12}/> Upcoming ({med.length})</div><div className="rem-list">{med.map((r,i)=><RCard key={i} r={r}/>)}</div></>}
    </div>
  );
}

function ShoppingList({ jobs, onOpenJob }) {
  const [showDone,setShowDone]=useState(false);
  const items=[];
  jobs.filter(j=>!j.isTemplate&&j.status!=="paid").forEach(j=>{(j.materials||[]).forEach(m=>{items.push({...m,jobId:j.id,jobName:j.clientName,jobTitle:j.jobTitle,scheduledDate:j.scheduledDate});});});
  const visible=showDone?items:items.filter(m=>!m.purchased);
  const byStore={};
  visible.forEach(m=>{if(!byStore[m.store])byStore[m.store]=[];byStore[m.store].push(m);});
  const totalUnp=items.filter(m=>!m.purchased).reduce((s,m)=>s+(parseFloat(m.cost)||0),0);
  const sortedStores=Object.keys(byStore).sort((a,b)=>byStore[b].filter(m=>!m.purchased).length-byStore[a].filter(m=>!m.purchased).length);
  return (
    <div className="content">
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}>
        <div>
          <div style={{fontSize:12,color:"var(--muted)"}}>{items.filter(m=>!m.purchased).length} item{items.filter(m=>!m.purchased).length!==1?"s":""} to buy</div>
          <div style={{fontFamily:"'Courier New',monospace",fontSize:19,color:"var(--green)",marginTop:2}}>${totalUnp.toFixed(2)} <span style={{fontSize:12,color:"var(--muted)"}}>to spend</span></div>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={()=>setShowDone(s=>!s)}>{showDone?"Hide Done":"Show All"}</button>
      </div>
      {items.length===0&&<div className="empty" style={{marginTop:60}}><div style={{fontSize:40,marginBottom:8}}>🛒</div><div style={{fontSize:14,fontWeight:600,color:"var(--text)",marginBottom:4}}>Shopping list is empty</div><div style={{fontSize:12}}>Add materials to scheduled jobs.</div></div>}
      {sortedStores.map(store=>{
        const si=byStore[store]; const storeUnp=si.filter(m=>!m.purchased).length; const storeTotal=si.reduce((s,m)=>s+(parseFloat(m.cost)||0),0);
        return (
          <div key={store} style={{marginBottom:20}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:8}}>
              <div style={{fontSize:15,fontWeight:800,color:"var(--cream)",display:"flex",alignItems:"center",gap:7}}><ShoppingCart size={14} color={storeUnp>0?"var(--orange)":"var(--muted)"}/>{store}{storeUnp>0&&<span style={{fontSize:10,background:"rgba(249,115,22,.2)",color:"var(--orange)",padding:"2px 7px",borderRadius:9,fontWeight:700}}>{storeUnp} needed</span>}</div>
              <span style={{fontFamily:"'Courier New',monospace",fontSize:12,color:"var(--green)"}}>${storeTotal.toFixed(2)}</span>
            </div>
            {si.map((m,i)=>{
              const j=jobs.find(j=>j.id===m.jobId);
              return (
                <div key={i} className={`shop-row ${m.purchased?"bought":""}`}>
                  <span style={{fontSize:14}}>{m.purchased?"✅":"🔲"}</span>
                  <div><div style={{fontSize:12,fontWeight:500,color:"var(--text)",textDecoration:m.purchased?"line-through":"none"}}>{m.item}</div><div className="job-ref">{m.jobName}{m.jobTitle?" — "+m.jobTitle:""}{m.scheduledDate?" · "+fmtDate(m.scheduledDate):""}</div></div>
                  <span style={{fontFamily:"'Courier New',monospace",fontSize:12,color:"var(--green)"}}>{m.cost?`$${parseFloat(m.cost).toFixed(2)}`:"—"}</span>
                  <button className="btn btn-ghost btn-sm" onClick={()=>{if(j)onOpenJob(j);}}>View</button>
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

function Revenue({ jobs }) {
  const real=jobs.filter(j=>!j.isTemplate);
  const monthly=getMonthlyRevenue(real);
  const maxRev=Math.max(...monthly.map(m=>m.revenue),1);
  const totalRev=monthly.reduce((s,m)=>s+m.revenue,0);
  const totalMiles=real.reduce((s,j)=>s+parseFloat(j.mileage||0),0);
  const paidJobs=real.filter(j=>j.status==="paid"&&j.invoiceAmount);
  const avgPerJob=paidJobs.length>0?paidJobs.reduce((s,j)=>s+parseFloat(j.invoiceAmount),0)/paidJobs.length:0;
  const allPaid=real.filter(j=>j.status==="paid"&&j.completedDate);
  const byMonth={};
  allPaid.forEach(j=>{const d=new Date(j.completedDate);const key=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;if(!byMonth[key])byMonth[key]={revenue:0,jobs:0,miles:0};byMonth[key].revenue+=parseFloat(j.invoiceAmount||0);byMonth[key].jobs++;byMonth[key].miles+=parseFloat(j.mileage||0);});
  return (
    <div className="content">
      <div className="rev-card">
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14}}>
          <div style={{fontWeight:800,fontSize:14,color:"var(--cream)"}}>Revenue — Last 6 Months</div>
          <div style={{fontFamily:"'Courier New',monospace",fontSize:13,color:"var(--green)"}}>${totalRev.toLocaleString()}</div>
        </div>
        <div className="bars">
          {monthly.map((m,i)=>(
            <div key={i} className="bar-col">
              <div className="bar-val">{m.revenue>0?`$${m.revenue>=1000?(m.revenue/1000).toFixed(1)+"k":m.revenue}`:""}</div>
              <div className="bar-outer"><div className="bar-fill" title={`${m.label}: $${m.revenue}`} style={{height:`${(m.revenue/maxRev)*100}%`,background:i===monthly.length-1?"linear-gradient(180deg,#f97316,#c2550e)":"linear-gradient(180deg,#3a4a60,#2a3545)",border:i===monthly.length-1?"1px solid #f97316":"1px solid var(--border)"}}/></div>
              <div className="bar-lbl">{m.label}</div>
              <div style={{fontSize:9,color:"var(--muted)",textAlign:"center"}}>{m.jobs>0?`${m.jobs}j`:""}</div>
            </div>
          ))}
        </div>
        <div className="rev-stats">
          <div className="rev-stat"><div className="rs-lbl">Paid Jobs</div><div className="rs-val">{real.filter(j=>j.status==="paid").length}</div><div className="rs-sub">completed</div></div>
          <div className="rev-stat"><div className="rs-lbl">Avg/Job</div><div className="rs-val">${avgPerJob.toFixed(0)}</div><div className="rs-sub">avg invoice</div></div>
          <div className="rev-stat"><div className="rs-lbl">Miles</div><div className="rs-val">{totalMiles.toFixed(0)}</div><div className="rs-sub">total driven</div></div>
        </div>
      </div>
      {Object.keys(byMonth).length>0&&<>
        <div className="sec-title"><BarChart2 size={12}/> Monthly Breakdown</div>
        <div style={{background:"var(--surf)",border:"1px solid var(--border)",borderRadius:10,overflow:"hidden"}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",padding:"8px 14px",borderBottom:"1px solid var(--border)"}}>
            {["Month","Revenue","Jobs","Miles"].map(h=><div key={h} style={{fontSize:9,fontWeight:700,textTransform:"uppercase",letterSpacing:1,color:"var(--muted)"}}>{h}</div>)}
          </div>
          {Object.keys(byMonth).sort((a,b)=>b.localeCompare(a)).map(k=>{
            const [yr,mo]=k.split("-"); const label=MONTHS[parseInt(mo)-1]+" '"+yr.slice(2); const d=byMonth[k];
            return <div key={k} style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",padding:"8px 14px",borderBottom:"1px solid var(--border)"}}><div style={{fontSize:12,color:"var(--text)"}}>{label}</div><div style={{fontFamily:"'Courier New',monospace",fontSize:12,color:"var(--green)"}}>${d.revenue.toFixed(0)}</div><div style={{fontSize:12,color:"var(--muted)"}}>{d.jobs}</div><div style={{fontSize:12,color:"var(--muted)"}}>{d.miles.toFixed(0)}</div></div>;
          })}
        </div>
      </>}
    </div>
  );
}

function Templates({ templates, onUseTemplate, onDeleteTemplate }) {
  return (
    <div className="content">
      <p style={{fontSize:12,color:"var(--muted)",marginBottom:14,lineHeight:1.6}}>Start a job with materials and pricing pre-filled. Open any job → <strong style={{color:"var(--text)"}}>Save as Template</strong>.</p>
      {templates.length===0&&<div className="empty" style={{marginTop:60}}><div style={{fontSize:40,marginBottom:8}}>📋</div><div style={{fontSize:14,fontWeight:600,color:"var(--text)",marginBottom:4}}>No templates yet</div><div style={{fontSize:12}}>Open a job → Save as Template to start your library.</div></div>}
      {templates.map(t=>(
        <div key={t.id} className="tpl-row">
          <div className="tpl-icon"><Wrench size={16} color="var(--orange)"/></div>
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontWeight:600,fontSize:13,color:"var(--cream)"}}>{t.templateName||t.jobTitle}</div>
            <div style={{fontSize:11,color:"var(--muted)",marginTop:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{t.description?.slice(0,55)||"No description"}</div>
            <div style={{display:"flex",gap:8,marginTop:2}}>
              {t.estimateAmount&&<span style={{fontSize:10,color:"var(--green)"}}>${parseFloat(t.estimateAmount).toFixed(0)} typical</span>}
              {(t.materials||[]).length>0&&<span style={{fontSize:10,color:"var(--muted)"}}>{t.materials.length} materials</span>}
            </div>
          </div>
          <div style={{display:"flex",gap:5,flexShrink:0}}>
            <button className="btn btn-primary btn-sm" onClick={()=>onUseTemplate(t)}><Plus size={12}/> Use</button>
            <button className="btn btn-danger btn-sm" onClick={()=>{if(window.confirm("Delete this template?"))onDeleteTemplate(t.id)}}><Trash2 size={12}/></button>
          </div>
        </div>
      ))}
    </div>
  );
}

function SettingsPage({ jobs, templates, onImport }) {
  const importRef=useRef();
  const [importMsg,setImportMsg]=useState(null);
  const handleImport=e=>{
    const file=e.target.files[0];
    if(!file) return;
    importData(file,(newJobs,newTemplates)=>{
      if(window.confirm(`This will replace all your current data with ${newJobs.length} jobs and ${newTemplates.length} templates from the backup. Continue?`)){
        onImport(newJobs,newTemplates);
        setImportMsg({ok:true,text:`✓ Imported ${newJobs.length} jobs and ${newTemplates.length} templates successfully.`});
      }
    }, err=>setImportMsg({ok:false,text:`✗ ${err}`}));
    e.target.value="";
  };
  const realJobs=jobs.filter(j=>!j.isTemplate);
  const totalRevenue=realJobs.filter(j=>j.status==="paid").reduce((s,j)=>s+parseFloat(j.invoiceAmount||0),0);
  return (
    <div className="content">
      {/* EXPORT */}
      <div className="settings-card">
        <div className="settings-title">📦 Export / Backup Data</div>
        <div className="settings-desc">Download all your jobs, templates, and data as a JSON file. Save it somewhere safe — your email, Google Drive, or iCloud. Do this regularly as a backup.</div>
        <div className="settings-row">
          <div style={{fontSize:12,color:"var(--muted)"}}>
            <strong style={{color:"var(--text)"}}>{realJobs.length}</strong> jobs · <strong style={{color:"var(--text)"}}>{templates.length}</strong> templates · <strong style={{color:"var(--green)"}}>$</strong>{totalRevenue.toLocaleString()} total revenue
          </div>
          <button className="btn btn-primary" onClick={()=>exportData(jobs,templates)}><Download size={14}/> Download Backup</button>
        </div>
      </div>

      {/* IMPORT */}
      <div className="settings-card">
        <div className="settings-title">📂 Import / Restore Data</div>
        <div className="settings-desc">Restore from a previous backup file. <strong style={{color:"var(--red)"}}>Warning:</strong> this will replace ALL your current data with the backup. Make sure to export first if you want to keep what you have.</div>
        {importMsg&&<div style={{fontSize:12,padding:"8px 12px",borderRadius:7,marginBottom:12,background:importMsg.ok?"rgba(34,197,94,.1)":"rgba(239,68,68,.1)",color:importMsg.ok?"var(--green)":"var(--red)",border:`1px solid ${importMsg.ok?"rgba(34,197,94,.3)":"rgba(239,68,68,.3)"}`}}>{importMsg.text}</div>}
        <div className="settings-row">
          <div style={{fontSize:12,color:"var(--muted)"}}>Select a <code style={{background:"var(--surf2)",padding:"1px 5px",borderRadius:4}}>handytrack-backup-*.json</code> file</div>
          <button className="btn btn-ghost" onClick={()=>importRef.current?.click()}><Upload size={14}/> Choose File</button>
        </div>
        <input ref={importRef} type="file" accept=".json,application/json" style={{display:"none"}} onChange={handleImport}/>
      </div>

      {/* INFO */}
      <div className="settings-card">
        <div className="settings-title">ℹ️ About HandyTrack</div>
        <div style={{fontSize:12,color:"var(--muted)",lineHeight:1.8}}>
          <div><strong style={{color:"var(--text)"}}>Version:</strong> 2.0</div>
          <div><strong style={{color:"var(--text)"}}>Storage:</strong> Browser localStorage (stays on this device/browser)</div>
          <div><strong style={{color:"var(--text)"}}>Photos:</strong> Compressed and stored locally with your jobs</div>
          <div style={{marginTop:10,padding:"10px 12px",background:"var(--surf2)",borderRadius:8,border:"1px solid var(--border)"}}>
            💡 <strong style={{color:"var(--text)"}}>Tip:</strong> Your data is stored in this browser only. If you switch browsers or devices, use Export/Import to move your data. Set a reminder to back up monthly.
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── APP ROOT ─────────────────────────────────────────────────────────────────

export default function App() {
  const [jobs,setJobs]         = useState([]);
  const [templates,setTemplates] = useState([]);
  const [loaded,setLoaded]     = useState(false);
  const [view,setView]         = useState("dashboard");
  const [modal,setModal]       = useState(null);
  const [quickAdd,setQuickAdd] = useState(false);
  const [msgJob,setMsgJob]     = useState(null);
  const [tplPicker,setTplPicker] = useState(false);

  useEffect(()=>{
    const sj=lsGet("ht_jobs_v2"); const st=lsGet("ht_templates");
    setJobs(sj&&sj.length>0?sj:SAMPLES);
    setTemplates(st||[]);
    setLoaded(true);
  },[]);

  useEffect(()=>{if(loaded)lsSet("ht_jobs_v2",jobs);},[jobs,loaded]);
  useEffect(()=>{if(loaded)lsSet("ht_templates",templates);},[templates,loaded]);

  const reminders=getReminders(jobs);
  const unpCount=jobs.filter(j=>!j.isTemplate&&j.status!=="paid").reduce((s,j)=>s+(j.materials||[]).filter(m=>!m.purchased).length,0);
  const urgentCount=reminders.filter(r=>r.urgency==="high").length;

  const openJob=job=>setModal({...job});
  const newJob=()=>setModal({...EMPTY_JOB});
  const saveJob=job=>{ setJobs(js=>{const ex=js.find(j=>j.id===job.id);return ex?js.map(j=>j.id===job.id?job:j):[...js,job];}); setModal(null); };
  const deleteJob=id=>{ setJobs(js=>js.filter(j=>j.id!==id)); setModal(null); };
  const saveTemplate=tpl=>setTemplates(ts=>[...ts,tpl]);
  const deleteTemplate=id=>setTemplates(ts=>ts.filter(t=>t.id!==id));
  const useTemplate=tpl=>{ setTplPicker(false); setModal({...tpl,id:null,clientName:"",phone:"",email:"",scheduledDate:"",estimateSentDate:"",completedDate:"",followUpDate:"",photos:[],notes:"",status:"lead",mileage:"",isTemplate:false,createdAt:null,updatedAt:null}); };
  const handleImport=(newJobs,newTemplates)=>{ setJobs(newJobs); setTemplates(newTemplates); lsSet("ht_jobs_v2",newJobs); lsSet("ht_templates",newTemplates); };

  const DESKTOP_NAV=[
    {group:"Work",items:[
      {id:"dashboard",label:"Dashboard",icon:Home},
      {id:"pipeline", label:"Pipeline", icon:LayoutGrid},
      {id:"reminders",label:"Reminders",icon:Bell,badge:urgentCount},
    ]},
    {group:"Tools",items:[
      {id:"shopping", label:"Shopping List",icon:ShoppingCart,badge:unpCount},
      {id:"revenue",  label:"Revenue",      icon:BarChart2},
      {id:"clients",  label:"Clients",      icon:User},
      {id:"templates",label:"Templates",    icon:Star},
      {id:"settings", label:"Settings",     icon:Settings},
    ]},
  ];

  // Bottom nav shows 5 most important views on mobile
  const MOBILE_NAV=[
    {id:"dashboard",label:"Home",    icon:Home,    badge:0},
    {id:"pipeline", label:"Jobs",    icon:LayoutGrid,badge:0},
    {id:"reminders",label:"Alerts",  icon:Bell,    badge:urgentCount},
    {id:"shopping", label:"Shop",    icon:ShoppingCart,badge:unpCount},
    {id:"settings", label:"Settings",icon:Settings,badge:0},
  ];

  const meta={
    dashboard:{title:"Dashboard",    sub:new Date().toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"})},
    pipeline: {title:"Job Pipeline", sub:`${jobs.filter(j=>!j.isTemplate&&j.status!=="paid").length} active jobs`},
    reminders:{title:"Reminders",    sub:`${reminders.length} action item${reminders.length!==1?"s":""}`},
    shopping: {title:"Shopping List",sub:"Materials needed for active jobs"},
    revenue:  {title:"Revenue",      sub:"Earnings & mileage tracking"},
    clients:  {title:"Clients",      sub:`${jobs.filter(j=>!j.isTemplate).length} total jobs`},
    templates:{title:"Templates",    sub:`${templates.length} saved template${templates.length!==1?"s":""}`},
    settings: {title:"Settings",     sub:"Backup, restore, and app info"},
  }[view]||{title:"",sub:""};

  if(!loaded) return <div style={{height:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:"#0f1419",color:"#7a8fa8",gap:10,fontFamily:"sans-serif"}}><Wrench size={18} color="#f97316"/> Loading...</div>;

  return (
    <>
      <style>{CSS}</style>
      <div className="app">
        {/* DESKTOP SIDEBAR */}
        <aside className="sidebar">
          <div style={{padding:"16px 14px 12px",borderBottom:"1px solid var(--border)"}}>
            <div style={{fontSize:19,fontWeight:800,color:"var(--orange)",letterSpacing:"-.3px"}}>HandyTrack</div>
            <div style={{fontSize:9,color:"var(--muted)",letterSpacing:"2px",textTransform:"uppercase",marginTop:1}}>Job Manager Pro</div>
          </div>
          <nav style={{padding:"6px 5px",flex:1,overflowY:"auto"}}>
            {DESKTOP_NAV.map(g=>(
              <div key={g.group}>
                <div style={{fontSize:9,textTransform:"uppercase",letterSpacing:"2px",color:"var(--muted)",padding:"10px 8px 3px",fontWeight:700}}>{g.group}</div>
                {g.items.map(n=>(
                  <button key={n.id} className={`nav-btn ${view===n.id?"active":""}`} onClick={()=>setView(n.id)}>
                    <n.icon size={14}/>{n.label}
                    {n.badge>0&&<span className="nb-badge">{n.badge}</span>}
                  </button>
                ))}
              </div>
            ))}
          </nav>
          <div style={{padding:"10px 12px",borderTop:"1px solid var(--border)",fontSize:9,color:"var(--muted)"}}>HandyTrack v2.0 · Data saves automatically</div>
        </aside>

        {/* MAIN CONTENT */}
        <div className="main">
          <div className="topbar">
            <div><div className="pg-title">{meta.title}</div><div className="pg-sub">{meta.sub}</div></div>
            <div className="tb-actions">
              <button className="btn btn-teal btn-sm" onClick={()=>setQuickAdd(true)}><Zap size={12}/> Quick Add</button>
              <button className="btn btn-ghost btn-sm" onClick={()=>setTplPicker(true)}><Star size={12}/> Template</button>
              <button className="btn btn-primary" onClick={newJob}><Plus size={14}/> New Job</button>
            </div>
          </div>
          {view==="dashboard"&&<Dashboard  jobs={jobs} onOpenJob={openJob} reminders={reminders}/>}
          {view==="pipeline" &&<Pipeline   jobs={jobs} onOpenJob={openJob} onNewJob={newJob}/>}
          {view==="reminders"&&<RemindersPage jobs={jobs} reminders={reminders} onOpenJob={openJob}/>}
          {view==="shopping" &&<ShoppingList jobs={jobs} onOpenJob={openJob}/>}
          {view==="revenue"  &&<Revenue    jobs={jobs}/>}
          {view==="clients"  &&<Clients    jobs={jobs} onOpenJob={openJob}/>}
          {view==="templates"&&<Templates  templates={templates} onUseTemplate={useTemplate} onDeleteTemplate={deleteTemplate}/>}
          {view==="settings" &&<SettingsPage jobs={jobs} templates={templates} onImport={handleImport}/>}
        </div>

        {/* MOBILE BOTTOM NAV */}
        <nav className="bottom-nav">
          <div className="bn-items">
            {MOBILE_NAV.map(n=>(
              <button key={n.id} className={`bn-btn ${view===n.id?"active":""}`} onClick={()=>setView(n.id)}>
                <n.icon size={20}/>
                {n.badge>0&&<span className="bn-dot"/>}
                {n.label}
              </button>
            ))}
          </div>
        </nav>
      </div>

      {modal     &&<JobModal job={modal} onClose={()=>setModal(null)} onSave={saveJob} onDelete={deleteJob} onMessage={j=>setMsgJob(j)} onSaveTemplate={saveTemplate}/>}
      {quickAdd  &&<QuickAddModal onClose={()=>setQuickAdd(false)} onSave={j=>{saveJob(j);setQuickAdd(false);}}/>}
      {msgJob    &&<MessageModal job={msgJob} onClose={()=>setMsgJob(null)}/>}
      {tplPicker &&<TemplatePickerModal templates={templates} onClose={()=>setTplPicker(false)} onPick={useTemplate}/>}
    </>
  );
}
