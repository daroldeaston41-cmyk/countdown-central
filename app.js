const $=s=>document.querySelector(s);
let active=null, timer=null;
function safe(s){return String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function getSaved(){try{return JSON.parse(localStorage.getItem("cc-countdowns")||"[]")}catch{return []}}
function setSaved(a){try{localStorage.setItem("cc-countdowns",JSON.stringify(a))}catch{}}
function renderSaved(){const box=$("#saved-list");if(!box)return;const arr=getSaved();box.innerHTML=arr.length?arr.map((x,i)=>`<div class="saved-item"><div><strong>${safe(x.icon)} ${safe(x.title)}</strong><div class="note">${new Date(x.date).toLocaleString()}</div></div><div><button class="secondary" data-open="${i}">Open</button> <button data-delete="${i}" class="secondary">Delete</button></div></div>`).join(""):'<p class="note">Your saved countdowns will appear here on this device.</p>'}
function show(c){active=c;const title=$("#display-title"),note=$("#display-note"),date=$("#display-date");if(title)title.textContent=(c.icon||"✨")+" "+c.title;if(note)note.textContent=c.note||"Your moment is coming.";if(date)date.textContent=new Date(c.date).toLocaleString();if(timer)clearInterval(timer);tick();timer=setInterval(tick,1000)}
function tick(){if(!active)return;let ms=Math.max(0,new Date(active.date).getTime()-Date.now());let sec=Math.floor(ms/1000);let vals=[Math.floor(sec/86400),Math.floor(sec%86400/3600),Math.floor(sec%3600/60),sec%60];["days","hours","minutes","seconds"].forEach((id,i)=>{const el=$("#"+id);if(el)el.textContent=String(vals[i]).padStart(2,"0")});if(ms===0){const n=$("#display-note");if(n)n.textContent="It's time! Enjoy your moment."}}
function share(c){const u=new URL(location.href);u.search="";u.hash="";u.searchParams.set("event",btoa(unescape(encodeURIComponent(JSON.stringify(c)))));return u.toString()}
function decodeShare(){const v=new URLSearchParams(location.search).get("event");if(!v)return null;try{return JSON.parse(decodeURIComponent(escape(atob(v))))}catch{return null}}
function localInputDate(d){const pad=n=>String(n).padStart(2,"0");return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`}
document.addEventListener("DOMContentLoaded",()=>{
 const form=$("#countdown-form");
 if(form){const title=$("#event-title"),date=$("#event-date"),icon=$("#event-icon"),preset=form.dataset.presetTitle,defaultDate=form.dataset.defaultDate,defaultIcon=form.dataset.defaultIcon;
  if(preset&&title&&!title.value)title.value=preset;
  if(defaultDate&&date&&!date.value)date.value=defaultDate;
  if(defaultIcon&&icon)icon.value=defaultIcon;
  const shared=decodeShare();if(shared){if(title)title.value=shared.title||"";if(date)date.value=shared.date||"";const note=$("#event-note");if(note)note.value=shared.note||"";if(icon)icon.value=shared.icon||"✨";show(shared)}
  else if(defaultDate&&title&&date&&date.value){show({title:title.value,date:date.value,note:"Your countdown is on!",icon:icon?.value||"✨"})}
  form.addEventListener("submit",e=>{e.preventDefault();const c={title:$("#event-title").value.trim(),date:$("#event-date").value,note:$("#event-note")?.value.trim()||"",icon:$("#event-icon").value};if(!c.title||!c.date)return;if(new Date(c.date).getTime()<=Date.now()){alert("Please choose a future date and time.");return}show(c);const arr=getSaved();arr.unshift(c);setSaved(arr.slice(0,50));renderSaved();const status=$("#save-status");if(status)status.textContent="Saved on this device.";});
  const copy=$("#copy-link");if(copy)copy.addEventListener("click",async()=>{if(!active){alert("Create a countdown first.");return}try{await navigator.clipboard.writeText(share(active));copy.textContent="Link copied!";setTimeout(()=>copy.textContent="Copy share link",1800)}catch{prompt("Copy this countdown link:",share(active))}});
 }
 const saved=$("#saved-list");if(saved)saved.addEventListener("click",e=>{const o=e.target.dataset.open,d=e.target.dataset.delete;if(o!==undefined)show(getSaved()[+o]);if(d!==undefined){const a=getSaved();a.splice(+d,1);setSaved(a);renderSaved()}});
 renderSaved();
});