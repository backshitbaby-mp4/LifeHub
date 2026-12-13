const STORE = "lifehub-v1";
const todayKey = () => new Date().toISOString().slice(0,10);
const monthKey = () => new Date().toISOString().slice(0,7);
const defaultData = {tasks:[],expenses:[],budget:0,savings:null,study:[],habits:[],habitChecks:{},journal:{},notes:[],focusMinutes:0};
let data;
try { data = {...defaultData, ...JSON.parse(localStorage.getItem(STORE) || "{}")}; } catch { data = {...defaultData}; }
function save(){ localStorage.setItem(STORE, JSON.stringify(data)); renderAll(); }
function money(n){ return new Intl.NumberFormat("sv-SE",{maximumFractionDigits:2}).format(n) + " kr"; }
function el(id){ return document.getElementById(id); }
function escapeHTML(s){ return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
let toastTimer;
function toast(message){ const t=el("toast"); t.textContent=message; t.classList.add("show"); clearTimeout(toastTimer); toastTimer=setTimeout(()=>t.classList.remove("show"),2200); }
function uid(){ return Date.now().toString(36)+Math.random().toString(36).slice(2,7); }

function switchView(name){
  document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id==="view-"+name));
  document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===name));
  window.scrollTo({top:0,behavior:"smooth"});
}
document.querySelectorAll(".nav-item").forEach(b=>b.addEventListener("click",()=>switchView(b.dataset.view)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>switchView(b.dataset.go)));

function renderTasks(filter="all"){
  const list=el("task-list"); list.innerHTML="";
  const tasks=data.tasks.filter(t=>filter==="all"||(filter==="open"&&!t.done)||(filter==="done"&&t.done));
  if(!tasks.length){list.innerHTML='<div class="empty-state">Inga uppgifter här ännu.</div>';return;}
  tasks.forEach(t=>{const row=document.createElement("div");row.className="list-item"+(t.done?" completed":"");row.innerHTML=`<button class="check-btn ${t.done?"done":""}" aria-label="Markera klar">${t.done?"✓":""}</button><div class="item-main"><strong>${escapeHTML(t.text)}</strong><small>${t.done?"Klar":"Att göra"}</small></div><button class="delete-btn" aria-label="Ta bort">×</button>`;row.querySelector(".check-btn").onclick=()=>{t.done=!t.done;save();};row.querySelector(".delete-btn").onclick=()=>{data.tasks=data.tasks.filter(x=>x.id!==t.id);save();};list.append(row);});
}
document.querySelectorAll("[data-filter]").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll("[data-filter]").forEach(x=>x.classList.toggle("active",x===b));renderTasks(b.dataset.filter);}));
el("task-form").addEventListener("submit",e=>{e.preventDefault();const text=el("task-input").value.trim();if(!text)return;data.tasks.unshift({id:uid(),text,done:false});el("task-input").value="";save();toast("Uppgift tillagd!");});

function renderMoney(){
  const monthExpenses=data.expenses.filter(x=>x.date.startsWith(monthKey()));
  const total=monthExpenses.reduce((s,x)=>s+x.amount,0);
  el("money-total").textContent=money(total);el("home-spent").textContent=money(total);
  const pct=data.budget>0?Math.min(100,Math.round(total/data.budget*100)):0;
  el("budget-percent").textContent=pct+"%";el("budget-ring").style.background=`conic-gradient(var(--green) ${pct}%,#3b4b46 ${pct}%)`;
  el("budget-input").value=data.budget||"";
  el("home-budget-note").textContent=data.budget?`Av budget ${money(data.budget)}`:"Registrerade utgifter";
  const list=el("expense-list");list.innerHTML="";
  if(!data.expenses.length)list.innerHTML='<div class="empty-state">Inga utgifter registrerade ännu.</div>';
  data.expenses.slice().sort((a,b)=>b.created-a.created).slice(0,20).forEach(x=>{const row=document.createElement("div");row.className="list-item";row.innerHTML=`<div class="item-main"><strong>${escapeHTML(x.name)}</strong><small>${escapeHTML(x.category)} · ${x.date}</small></div><strong>${money(x.amount)}</strong><button class="delete-btn" aria-label="Ta bort">×</button>`;row.querySelector(".delete-btn").onclick=()=>{data.expenses=data.expenses.filter(y=>y.id!==x.id);save();};list.append(row);});
  renderSavings();
}
el("budget-form").addEventListener("submit",e=>{e.preventDefault();data.budget=Math.max(0,Number(el("budget-input").value)||0);save();toast("Budget sparad!");});
el("expense-form").addEventListener("submit",e=>{e.preventDefault();const name=el("expense-name").value.trim(),amount=Number(el("expense-amount").value);if(!name||amount<=0)return;data.expenses.push({id:uid(),name,amount,category:el("expense-category").value,date:todayKey(),created:Date.now()});el("expense-form").reset();save();toast("Utgift sparad!");});
el("savings-form").addEventListener("submit",e=>{e.preventDefault();const name=el("savings-name").value.trim(),target=Number(el("savings-target").value);if(!name||target<=0)return;data.savings={name,target,saved:data.savings?.name===name?(data.savings.saved||0):0};save();toast("Sparmål sparat!");});
el("savings-add-form").addEventListener("submit",e=>{e.preventDefault();const amount=Number(el("savings-add").value);if(amount<=0||!data.savings)return;data.savings.saved+=amount;el("savings-add").value="";save();toast("Sparandet uppdaterat!");});
function renderSavings(){const d=el("savings-display"),f=el("savings-add-form");if(!data.savings){d.textContent="Inget sparmål ännu.";f.classList.add("hidden");return;}f.classList.remove("hidden");const pct=Math.min(100,Math.round(data.savings.saved/data.savings.target*100));d.innerHTML=`<strong>${escapeHTML(data.savings.name)}</strong><p class="muted">${money(data.savings.saved)} av ${money(data.savings.target)} (${pct}%)</p><div class="progress"><span style="width:${pct}%"></span></div>`;}

function renderStudy(){const list=el("study-list");list.innerHTML="";if(!data.study.length){list.innerHTML='<div class="empty-state">Din studieplan är tom. Lägg till något du vill plugga.</div>';return;}data.study.slice().sort((a,b)=>(a.date||"9999").localeCompare(b.date||"9999")).forEach(x=>{const row=document.createElement("div");row.className="list-item"+(x.done?" completed":"");row.innerHTML=`<button class="check-btn ${x.done?"done":""}">${x.done?"✓":""}</button><div class="item-main"><strong>${escapeHTML(x.text)}</strong><small>${escapeHTML(x.subject||"Eget plugg")} · ${x.date||"Ingen deadline"}</small></div><button class="delete-btn">×</button>`;row.querySelector(".check-btn").onclick=()=>{x.done=!x.done;save();};row.querySelector(".delete-btn").onclick=()=>{data.study=data.study.filter(y=>y.id!==x.id);save();};list.append(row);});}
el("study-form").addEventListener("submit",e=>{e.preventDefault();const text=el("study-input").value.trim();if(!text)return;data.study.push({id:uid(),text,date:el("study-date").value,subject:el("study-subject").value.trim(),done:false});el("study-form").reset();save();toast("Studieuppgift tillagd!");});

function renderHabits(){const list=el("habit-list"),mini=el("home-habit-list");list.innerHTML="";mini.innerHTML="";if(!data.habits.length){list.innerHTML='<div class="empty-state">Lägg till din första vana ovan.</div>';mini.textContent="Lägg till en vana, till exempel läsa eller promenera.";return;}let count=0;data.habits.forEach(h=>{const checked=(data.habitChecks[todayKey()]||[]).includes(h.id);if(checked)count++;const row=document.createElement("div");row.className="list-item habit-row";row.innerHTML=`<input type="checkbox" ${checked?"checked":""} aria-label="Markera vana"><div class="item-main"><strong>${escapeHTML(h.text)}</strong><small>${checked?"Avklarad idag":"Dagens vana"}</small></div><button class="delete-btn">×</button>`;row.querySelector("input").onchange=e=>{let arr=data.habitChecks[todayKey()]||[];data.habitChecks[todayKey()]=e.target.checked?[...arr,h.id]:arr.filter(id=>id!==h.id);save();};row.querySelector(".delete-btn").onclick=()=>{data.habits=data.habits.filter(x=>x.id!==h.id);save();};list.append(row);const chip=document.createElement("span");chip.className="habit-chip";chip.textContent=(checked?"✓ ":"○ ")+h.text;mini.append(chip);});el("home-habits").textContent=count+"/"+data.habits.length;}
el("habit-form").addEventListener("submit",e=>{e.preventDefault();const text=el("habit-input").value.trim();if(!text)return;data.habits.push({id:uid(),text});el("habit-input").value="";save();toast("Vana tillagd!");});

function renderJournal(){el("journal-text").value=data.journal[todayKey()]||"";}
el("journal-form").addEventListener("submit",e=>{e.preventDefault();data.journal[todayKey()]=el("journal-text").value;localStorage.setItem(STORE,JSON.stringify(data));el("journal-status").textContent="Sparat för idag ✓";toast("Journalanteckning sparad!");});
el("note-form").addEventListener("submit",e=>{e.preventDefault();const title=el("note-title").value.trim(),body=el("note-body").value.trim();if(!title||!body)return;data.notes.unshift({id:uid(),title,body,date:todayKey()});el("note-form").reset();save();toast("Anteckning sparad!");});
function renderNotes(){const list=el("notes-list");list.innerHTML="";if(!data.notes.length){list.innerHTML='<div class="empty-state">Inga anteckningar ännu.</div>';return;}data.notes.forEach(n=>{const row=document.createElement("article");row.className="list-item note-card";row.innerHTML=`<div class="item-main"><strong>${escapeHTML(n.title)}</strong><small>${n.date}</small><p>${escapeHTML(n.body)}</p></div><button class="delete-btn" aria-label="Ta bort anteckning">×</button>`;row.querySelector(".delete-btn").onclick=()=>{data.notes=data.notes.filter(x=>x.id!==n.id);save();};list.append(row);});}

let timerDuration=25*60,timerRemaining=timerDuration,timerInterval=null,focusSessionStarted=null;
function updateTimer(){el("timer").textContent=String(Math.floor(timerRemaining/60)).padStart(2,"0")+":"+String(timerRemaining%60).padStart(2,"0");}
function stopTimer(){if(timerInterval){clearInterval(timerInterval);timerInterval=null;}}
el("timer-start").onclick=()=>{if(timerInterval){stopTimer();el("timer-start").textContent="Fortsätt";el("timer-status").textContent="Pausad";return;}if(timerRemaining<=0)timerRemaining=timerDuration;focusSessionStarted=Date.now();el("timer-start").textContent="Pausa";el("timer-status").textContent="Fokusläge – du fixar det!";timerInterval=setInterval(()=>{timerRemaining--;updateTimer();if(timerRemaining<=0){stopTimer();const mins=Math.round(timerDuration/60);data.focusMinutes+=mins;localStorage.setItem(STORE,JSON.stringify(data));el("timer-start").textContent="Starta igen";el("timer-status").textContent="Snyggt jobbat! Fokuspass klart 🎉";renderHome();toast("Fokuspass klart! Bra jobbat.");}},1000);};
el("timer-reset").onclick=()=>{stopTimer();timerRemaining=timerDuration;updateTimer();el("timer-start").textContent="Starta";el("timer-status").textContent="Redo när du är.";};
document.querySelectorAll("[data-minutes]").forEach(b=>b.onclick=()=>{stopTimer();timerDuration=Number(b.dataset.minutes)*60;timerRemaining=timerDuration;document.querySelectorAll("[data-minutes]").forEach(x=>x.classList.toggle("active",x===b));el("timer-start").textContent="Starta";el("timer-status").textContent="Redo när du är.";updateTimer();});

function renderHome(){const open=data.tasks.filter(t=>!t.done);el("home-tasks").textContent=open.length;el("home-focus").textContent=(data.focusMinutes||0)+" min";const list=el("home-task-list");list.innerHTML="";if(!open.length){list.textContent="Inga uppgifter ännu. Lägg till något du vill få gjort!";list.className="compact-list empty-state";}else{list.className="compact-list";open.slice(0,4).forEach(t=>{const r=document.createElement("div");r.className="compact-row";r.innerHTML=`<span class="dot"></span><span>${escapeHTML(t.text)}</span>`;list.append(r);});}renderHabits();}
function renderAll(){renderTasks(document.querySelector(".filter.active")?.dataset.filter||"all");renderMoney();renderStudy();renderHabits();renderNotes();renderHome();}
const date=new Date();el("today-label").textContent=date.toLocaleDateString("sv-SE",{weekday:"long",day:"numeric",month:"long"}).toUpperCase();el("day-name").textContent=date.toLocaleDateString("sv-SE",{weekday:"long"});
renderAll();renderJournal();updateTimer();

let deferredInstallPrompt=null;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstallPrompt=e;el("install-btn").hidden=false;});
el("install-btn").addEventListener("click",async()=>{if(!deferredInstallPrompt)return;deferredInstallPrompt.prompt();await deferredInstallPrompt.userChoice;deferredInstallPrompt=null;el("install-btn").hidden=true;});
if("serviceWorker" in navigator && location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));}
