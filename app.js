{
/* ---------- utilità ---------- */
const FACES=[['N',0],['NE',45],['E',90],['SE',135],['S',180],['SO',225],['O',270],['NO',315]];
const $=s=>document.getElementById(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=(v,d=1)=>v==null||isNaN(v)?'–':Number(v).toLocaleString('it-IT',{maximumFractionDigits:d,minimumFractionDigits:0});
const hm=d=>d.toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const DAYS=['dom','lun','mar','mer','gio','ven','sab'];
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}};

let prefs=Object.assign({spot:'Marina di Ravenna',mode:'riva',tech:{riva:'spin',kayak:'traina'},depth:20,pass:5,drogue:'0'},store.get('pa-prefs-v1',{}));
let custom=store.get('pa-spots-v1',[]);
let gear=Object.assign({rods:[],lures:[]},store.get('pa-gear-v1',{}));
let log=store.get('pa-diario-v1',[]);
let data=null,an=null,sel=null;
const savePrefs=()=>store.set('pa-prefs-v1',prefs);

const spots=()=>SPOTS.concat(custom);
const spot=()=>spots().find(s=>s.id===prefs.spot)||SPOTS[9];
const tech=()=>TECH[prefs.mode].find(t=>t.id===prefs.tech[prefs.mode])||TECH[prefs.mode][0];
const kayak=()=>prefs.mode==='kayak';

function parseLocal(s){const[d,t]=s.split('T');const[y,mo,da]=d.split('-').map(Number);const[h,mi]=(t||'00:00').split(':').map(Number);return new Date(y,mo-1,da,h,mi)}
function angDiff(a,b){return Math.abs(((a-b)%360+540)%360-180)}
function windName(d,lat,lon){if(d==null)return'';const i=Math.round(d/45)%8;if(i===1&&lat>=42.3&&(lon==null||ADR(zoneOf(lat,lon))))return'Bora';return['Tramontana','Grecale','Levante','Scirocco','Ostro','Libeccio','Ponente','Maestrale'][i]}
function dirAbbr(d){return d==null?'':['N','NE','E','SE','S','SO','O','NO'][Math.round(d/45)%8]}
function moon(date){const p=(((date.getTime()/864e5-10962.76)/29.530588853)%1+1)%1;const k=(1-Math.cos(2*Math.PI*p))/2;const n=p<.03||p>.97?'Luna nuova':p<.22?'Luna crescente':p<.28?'Primo quarto':p<.47?'Gibbosa crescente':p<.53?'Luna piena':p<.72?'Gibbosa calante':p<.78?'Ultimo quarto':'Luna calante';return{p,k,n}}
const gfmt=g=>g<10?nf(Math.round(g*2)/2):g<40?nf(Math.round(g),0):nf(Math.round(g/5)*5,0);

/* ---------- dati ---------- */
function urls(s){
 const q=`latitude=${s.lat}&longitude=${s.lon}&timezone=Europe%2FRome&past_days=1&forecast_days=7`;
 return['https://api.open-meteo.com/v1/forecast?'+q+'&hourly=temperature_2m,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m&daily=sunrise,sunset&wind_speed_unit=kn',
 'https://marine-api.open-meteo.com/v1/marine?'+q+'&hourly=wave_height,wave_direction,wave_period,swell_wave_height,sea_surface_temperature,sea_level_height_msl,ocean_current_velocity,ocean_current_direction&cell_selection=sea'];
}
async function getJ(u){const r=await fetch(u);if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}
function build(f,m){
 const t=f.hourly.time,fh=f.hourly,mh=m&&m.hourly,mi={};
 if(mh)mh.time.forEach((x,i)=>mi[x]=i);
 const g=(k,x)=>{if(!mh||!mh[k])return null;const j=mi[x];return j==null?null:mh[k][j]};
 const hours=t.map((x,i)=>({ts:x,T:fh.temperature_2m[i],pr:fh.precipitation[i],wc:fh.weather_code[i],cc:fh.cloud_cover[i],P:fh.pressure_msl[i],W:fh.wind_speed_10m[i],WD:fh.wind_direction_10m[i],G:fh.wind_gusts_10m[i],H:g('wave_height',x),HD:g('wave_direction',x),HP:g('wave_period',x),SH:g('swell_wave_height',x),SST:g('sea_surface_temperature',x),Z:g('sea_level_height_msl',x),CV:g('ocean_current_velocity',x),CD:g('ocean_current_direction',x)}));
 const sun={};f.daily.time.forEach((d,i)=>sun[d]={sr:f.daily.sunrise[i],ss:f.daily.sunset[i]});
 return{hours,sun,at:Date.now(),demo:false};
}
function demo(){
 const now=new Date();const start=new Date(now.getFullYear(),now.getMonth(),now.getDate()-1);const hours=[],sun={};const p=x=>String(x).padStart(2,'0');
 for(let i=0;i<192;i++){const d=new Date(start.getTime()+i*36e5);const ts=`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:00`;
  const storm=Math.exp(-(((i-70)/14)**2));
  hours.push({ts,T:9+4*Math.sin((d.getHours()-9)/24*2*Math.PI),pr:storm>.6?2:0,wc:storm>.6?61:storm>.3?3:1,cc:Math.round(90*storm+10),P:1018-12*storm+(i>70?3*storm:0),W:5+20*storm+3*Math.sin(i/5),WD:storm>.2?45:250,G:8+30*storm,H:.2+1.8*Math.exp(-(((i-75)/18)**2)),HD:60,HP:3+3*storm,SH:.1,SST:13.4-.005*i,Z:.35*Math.sin(i/12.42*2*Math.PI)+.15*Math.sin(i/24*2*Math.PI),CV:.6+storm,CD:160});
  const ds=ts.slice(0,10);if(!sun[ds])sun[ds]={sr:ds+'T07:28',ss:ds+'T16:24'}}
 return{hours,sun,at:Date.now(),demo:true};
}

/* ---------- analisi ---------- */
const zoneS=s=>s.z||(s.z=zoneOf(s.lat,s.lon));
const spI=(id,s=spot())=>spInfo(id,zoneS(s));
function speciesScore(id,month,sst,sp=spot()){const s=spI(id,sp);let f=(s.m.includes(month)?1:.3)*Math.max(.05,s.ab);if(sst!=null){if(sst>=s.o[0]&&sst<=s.o[1])f*=1;else if(sst>=s.t[0]&&sst<=s.t[1])f*=.65;else f*=.15}return f}
function driftAt(h){
 const lee=prefs.drogue==='1'?.012:.03,toR=d=>d*Math.PI/180;
 const wkn=(h.W||0)*lee,wdTo=((h.WD||0)+180)%360,ckn=h.CV==null?0:h.CV/1.852,cdTo=h.CD||0;
 const vx=wkn*Math.sin(toR(wdTo))+ckn*Math.sin(toR(cdTo)),vy=wkn*Math.cos(toR(wdTo))+ckn*Math.cos(toR(cdTo));
 return{wkn,wdTo,ckn,cdTo,sp:Math.hypot(vx,vy),dir:(Math.atan2(vx,vy)*180/Math.PI+360)%360};
}
function contexts(D=data,s=spot()){
 const H=D.hours,n=H.length;
 let maxRate=0;for(let i=1;i<n-1;i++){if(H[i+1].Z!=null&&H[i-1].Z!=null)maxRate=Math.max(maxRate,Math.abs(H[i+1].Z-H[i-1].Z)/2)}
 return H.map((h,i)=>{
  const d=parseLocal(h.ts),mid=new Date(d.getTime()+18e5),su=D.sun[h.ts.slice(0,10)];
  let ph='giorno',mm=999,which='';
  if(su){const sr=parseLocal(su.sr),ss=parseLocal(su.ss),a=(mid-sr)/6e4,b=(mid-ss)/6e4;mm=Math.min(Math.abs(a),Math.abs(b));which=Math.abs(a)<Math.abs(b)?'alba':'tramonto';ph=mm<=75?'tw':(mid<sr||mid>ss)?'notte':'giorno'}
  const back=k=>H.slice(Math.max(0,i-k),i);
  const prevH=back(24).map(x=>x.H).filter(v=>v!=null),prevMax=prevH.length?Math.max(...prevH):null;
  const prev36=back(36).map(x=>x.H).filter(v=>v!=null),max36=prev36.length?Math.max(...prev36):0;
  const rain24=back(24).reduce((a,x)=>a+(x.pr||0),0);
  const dP=i>=3?h.P-H[i-3].P:0,hTr=i>=3&&h.H!=null&&H[i-3].H!=null?h.H-H[i-3].H:0;
  const zr=i>0&&i<n-1&&H[i+1].Z!=null&&H[i-1].Z!=null?(H[i+1].Z-H[i-1].Z)/2:null;
  const rel=h.WD==null?90:angDiff(h.WD,s.f);
  return{d,ph,mm,which,prevMax,murky:max36>1.2||rain24>8,rain24,dP,hTr,zr,maxRate,rel,on:rel<=60,off:rel>=120,mo:moon(mid),month:d.getMonth()+1};
 });
}
function scoreP(P,h,c,s=spot()){
 const kay=kayak(),f={};
 if(h.H==null)f.mare=.7;else{const[lo,hi]=P.w;f.mare=h.H>=lo&&h.H<=hi?1:h.H<lo?Math.max(.4,1-(lo-h.H)/Math.max(lo,.1)*.6):Math.max(0,1-(h.H-hi)/(P.wM-hi))}
 f.vento=h.W<=P.wo?1:h.W>=P.wx?0:1-.9*(h.W-P.wo)/(P.wx-P.wo);
 if(P.id==='spin'&&h.W<3)f.vento*=.85;
 if(!kay&&c.on&&h.W>=5&&h.W<=15&&P.sc>=1)f.vento=Math.min(1,f.vento+.1);
 if(kay&&c.off&&h.W>5)f.vento*=Math.max(.1,1-(h.W-5)/6);
 f.luce=c.ph==='tw'?P.L.tw*(1-.12*c.mm/75):c.ph==='notte'?P.L.night:Math.min(1,P.L.day+(h.cc>65?.2:0));
 f.pressione=c.dP<-2.5?.45:c.dP<=-.4?1:c.dP<.5?.75:c.dP<2?.6:.45;
 f.marea=c.zr==null||c.maxRate<.005?.8:.6+.4*Math.min(1,Math.abs(c.zr)/c.maxRate);
 const ss=P.sp.map(id=>({id,v:speciesScore(id,c.month,h.SST,s)})).sort((a,b)=>b.v-a.v);
 f.stagione=Math.max(.15,(ss[0].v+(ss[1]?ss[1].v:ss[0].v))/2);
 for(const k in f)f[k]=clamp(f[k],.05,1);
 const W={mare:.22,vento:.2,luce:.22,pressione:.1,marea:.1,stagione:.16};
 let sc=1;for(const k in W)sc*=f[k]**W[k];
 const scad=!!(P.sc&&c.prevMax!=null&&h.H!=null&&c.prevMax-h.H>=.3&&c.hTr<=0&&h.H<=P.w[1]+.2);
 if(scad)sc*=1+.22*P.sc;
 if(c.murky)sc*=.8+.4*P.mu;
 sc*=.88+.12*Math.abs(2*c.mo.k-1);
 if(!kay&&P.bt)sc*=P.bt[s.b]??1;
 if(h.pr>4)sc*=.7;
 if((h.H!=null&&h.H>P.wM)||h.W>P.wx)sc*=.2;
 if(h.wc>=95)sc*=.2;
 const sf=safety(h,c,s,kay);
 sc=Math.round(Math.min(100,sc*100));
 if(kay&&sf.l===2)sc=Math.min(sc,5);
 return{f,sc,ss,scad,sf};
}
function safety(h,c,s,kay){
 const m=[];let l=0;const up=(x,t)=>{l=Math.max(l,x);m.push(t)};
 if(h.wc>=95)up(2,'Temporale previsto: fulmini e raffiche improvvise.');
 if(kay){
  if(h.W>=15||h.G>=20)up(2,`Vento ${nf(h.W,0)} kn, raffiche ${nf(h.G,0)} kn: troppo per il kayak.`);
  else if(h.W>=10||h.G>=15)up(1,`Vento ${nf(h.W,0)} kn con raffiche ${nf(h.G,0)} kn: resta vicino alla costa.`);
  if(c.off&&h.W>=8)up(2,'Vento da terra: ti spinge al largo e il rientro diventa difficile.');
  else if(c.off&&h.W>=5)up(1,'Vento da terra in aumento: pagaia controvento all\'andata.');
  if(h.H!=null&&h.H>=.8)up(2,`Onda di ${nf(h.H)} m: uscita e rientro dalla spiaggia pericolosi.`);
  else if(h.H!=null&&h.H>=.5)up(1,`Onda di ${nf(h.H)} m: attenzione in uscita e in rientro.`);
  if(h.wc===45||h.wc===48)up(1,'Nebbia: rischio di non essere visto dalle barche.');
  if(c.ph==='notte')up(1,'Buio: luce bianca a 360° obbligatoria, sconsigliato da soli.');
  if(h.SST!=null&&h.SST<15)up(1,`Acqua a ${nf(h.SST,0)} °C: muta o abbigliamento stagno.`);
  if(h.CV!=null&&h.CV>2)up(1,`Corrente sostenuta (${nf(h.CV/1.852)} nodi).`);
 }else{
  if(h.H!=null&&h.H>=2&&s.b!=='s')up(1,`Onda di ${nf(h.H)} m: non stare sugli scogli bassi o bagnati.`);
  if(h.G>=35)up(1,`Raffiche di ${nf(h.G,0)} kn.`);
 }
 return{l,m};
}
function analyze(){const T=tech();return contexts().map((c,i)=>Object.assign(c,scoreP(T,data.hours[i],c)))}

/* ---------- esche, colori, grammature ---------- */
function colorPref(c){return c.ph==='notte'?['scuro','glow']:c.murky?['fluo']:c.ph==='tw'?['argento','naturale']:['naturale','argento']}
function colorText(c){return c.ph==='notte'?'Colori scuri (nero, viola) o glow':c.murky?'Colori fluo, chartreuse o bianco, meglio con rattle':c.ph==='tw'?'Argento, sardina, dorso blu':'Naturali e trasparenti, acciuga e cefalo'}
function itemOk(it,h,c){if(it.when==='calm')return h.H==null||h.H<=.8;if(it.when==='rough')return(h.H!=null&&h.H>.6)||h.W>12;if(it.when==='night')return c.ph!=='giorno';return true}
function recW(it,h){
 if(!it.g)return null;
 let g;
 if(it.depth){const dr=driftAt(h).sp,d=Math.max(1,+prefs.depth||20);g=d*(dr<.4?1.5:dr<.8?2.2:dr<1.2?3:4)}
 else{const k=clamp(.5*((h.W||0)-3)/17+.5*((h.H||0)/1.5),0,1);g=it.g[0]+(it.g[1]-it.g[0])*k}
 return clamp(g,it.g[0],it.g[1]);
}
function matchLure(it,g,c){
 if(it.t==='esca'||!gear.lures.length)return null;
 const cp=colorPref(c);
 const ok=gear.lures.filter(l=>l.t===it.t&&l.g>=Math.min(it.g[0],g*.75)&&l.g<=Math.max(it.g[1]*1.1,g*1.25));
 ok.sort((a,b)=>(cp.includes(b.col)-cp.includes(a.col))||Math.abs(a.g-g)-Math.abs(b.g-g));
 return ok[0]||null;
}
function matchRod(g,useId){
 const ok=gear.rods.filter(r=>r.min<=g&&r.max>=g);
 ok.sort((a,b)=>((b.use===useId)-(a.use===useId))||((a.max-a.min)-(b.max-b.min)));
 return ok[0]||null;
}
function lureName(l){return`${TYPES[l.t]}${l.n?' '+l.n:''} ${nf(l.g)} g${l.cm?', '+nf(l.cm)+' cm':''}, ${l.col}`}
function itemHtml(it,h,c,useId){
 const g=recW(it,h),l=g!=null?matchLure(it,g,c):null,r=g!=null&&it.t!=='esca'?matchRod(g,useId):null;
 let mine='';
 if(it.t!=='esca'&&gear.lures.length)mine=l?`<span class="have">Nella tua scatola: ${esc(lureName(l))}</span>`:`<span class="miss">Non hai ${TYPES[it.t].toLowerCase()} adatti</span>`;
 if(r&&gear.rods.length)mine+=`<span class="have">Canna: ${esc(r.n)} (${nf(r.min)}-${nf(r.max)} g)</span>`;
 else if(g!=null&&gear.rods.length&&it.t!=='esca')mine+=`<span class="miss">Nessuna tua canna lancia ${gfmt(g)} g</span>`;
 return`<li class="sp"><b>${esc(it.n)}${g!=null?` <span class="pill">${gfmt(g)} g</span>`:''}</b><span>${esc(it.x)}${it.g?` · da ${gfmt(it.g[0])} a ${gfmt(it.g[1])} g`:''}</span>${mine}</li>`;
}

/* ---------- rendering principale ---------- */
function renderControls(){
 setTimeout(updateDriftBtns,0);
 $('spotName').textContent=spot().n;
 for(const m of['riva','kayak'])$('m-'+m).setAttribute('aria-pressed',prefs.mode===m);
 $('techs').innerHTML=TECH[prefs.mode].map(t=>`<button class="chip" type="button" data-t="${t.id}" aria-pressed="${t.id===tech().id}">${t.n}</button>`).join('');
 $('lgNo').style.display=kayak()?'':'none';
 $('driftSec').style.display=kayak()?'':'none';
 document.body.classList.toggle('kay',kayak());
}
function cellColor(sc){return sc>=78?'var(--buoy)':`color-mix(in srgb,var(--sea2) ${Math.round(Math.max(0,sc-15)/63*100)}%,var(--cell0))`}
function nowIndex(){const now=new Date();let best=0;data.hours.forEach((h,i)=>{if(parseLocal(h.ts)<=now)best=i});return best}
function firstToday(){const t=new Date(),p=x=>String(x).padStart(2,'0');const k=`${t.getFullYear()}-${p(t.getMonth()+1)}-${p(t.getDate())}`;const i=data.hours.findIndex(h=>h.ts.startsWith(k));return i<0?0:i}
function renderHeat(){
 const s0=firstToday(),ni=nowIndex(),H=data.hours,kay=kayak();
 let html='<div></div>'+Array.from({length:24},(_,h)=>`<div class="h">${h%3===0?h:''}</div>`).join('');
 for(let r=s0;r<H.length;r+=24){
  const d=parseLocal(H[r].ts),fut=an.slice(r,r+24).filter((_,j)=>r+j>=ni).map(a=>a.sc),rowMax=fut.length?Math.max(...fut):0;
  html+=`<div class="d">${DAYS[d.getDay()]} ${d.getDate()}<small>max ${rowMax}</small></div>`.replace('<small>max ','<small><span class="mx">max </span>');
  for(let j=0;j<24;j++){const i=r+j;if(i>=H.length){html+='<div></div>';continue}const a=an[i];
   html+=`<button type="button" class="c${i<ni?' past':''}${i===sel?' sel':''}${kay&&a.sf.l===2?' no':''}" data-i="${i}" style="background-color:${cellColor(a.sc)}" aria-label="${DAYS[a.d.getDay()]} ${a.d.getDate()} ore ${a.d.getHours()}: punteggio ${a.sc}"></button>`}
 }
 $('heat').innerHTML=html;
 $('heatTitle').textContent=`${tech().n} a ${spot().n}`;
}
const VERD=sc=>sc>=75?'Ottima':sc>=60?'Buona':sc>=45?'Discreta':sc>=30?'Scarsa':'Pessima';
function reasons(h,a,P){
 const r=[],s=spot();P=P||tech();
 if(a.scad)r.push(`Mare in scaduta dopo ${nf(a.prevMax)} m nelle ultime 24 ore: pesce in movimento sotto costa.`);
 if(a.murky)r.push(P.mu>=.6?'Acqua probabilmente torbida dopo mare mosso o pioggia: buona per spigole, orate e pesca a fondo.':'Acqua probabilmente torbida: meno adatta a questa pesca.');
 if(a.ph==='tw')r.push(`Vicino ${a.which==='alba'?'all\'alba':'al tramonto'}: il momento di attività più forte.`);
 if(a.dP<=-.4&&a.dP>=-2.5)r.push(`Pressione in calo lento (${nf(a.dP)} hPa in 3 ore): di solito il pesce mangia.`);
 else if(a.dP<-2.5)r.push(`Pressione in calo rapido (${nf(a.dP)} hPa in 3 ore): perturbazione in arrivo.`);
 else if(a.dP>=.5)r.push(`Pressione in aumento (+${nf(a.dP)} hPa in 3 ore): spesso il pesce è più apatico.`);
 if(a.zr!=null)r.push(Math.abs(a.zr)<.01?'Marea quasi ferma: cambio di marea vicino.':`Marea ${a.zr>0?'crescente':'calante'}: acqua in movimento.`);
 if(h.W>=3)r.push(`${windName(h.WD,s.lat,s.lon)} ${nf(h.W,0)} kn, ${a.on?'dal mare verso terra':a.off?'da terra verso il largo':'parallelo alla costa'}.`);
 if(h.H!=null&&h.H>P.wM)r.push(`Mare troppo formato (${nf(h.H)} m) per questa pesca.`);
 if(h.W>P.wx)r.push('Vento troppo forte per pescare bene.');
 return r;
}
function renderDetail(){
 const h=data.hours[sel],a=an[sel],s=spot(),kay=kayak(),su=data.sun[h.ts.slice(0,10)];
 const tiles=[
  ['Vento',`${nf(h.W,0)} kn ${dirAbbr(h.WD)}`,`${windName(h.WD,s.lat,s.lon)}, raffiche ${nf(h.G,0)} kn`],
  ['Mare',h.H==null?'–':`${nf(h.H)} m`,h.H==null?'dati non disponibili':`periodo ${nf(h.HP,0)} s, ${a.hTr>.05?'in aumento':a.hTr<-.05?'in calo':'stabile'}`],
  ['Pressione',`${nf(h.P,0)} hPa`,`${a.dP>0?'+':''}${nf(a.dP)} in 3 ore`],
  ['Acqua',h.SST==null?'–':`${nf(h.SST)} °C`,a.murky?'probabilmente torbida':'probabilmente limpida'],
  ['Marea',h.Z==null?'–':`${nf(h.Z*100,0)} cm`,a.zr==null?'':Math.abs(a.zr)<.01?'quasi ferma':a.zr>0?'crescente':'calante'],
  ['Luce',su?`${hm(parseLocal(su.sr))} · ${hm(parseLocal(su.ss))}`:'–','alba · tramonto'],
  ['Luna',`${Math.round(a.mo.k*100)}%`,a.mo.n],
  ['Cielo',`${nf(h.cc,0)}% nuvole`,h.pr>0?`pioggia ${nf(h.pr)} mm`:`aria ${nf(h.T,0)} °C`]
 ];
 const sf=a.sf,lbl=['Condizioni regolari','Attenzione','Uscita sconsigliata'];
 const safeHtml=(kay||sf.l>0)?`<div class="safe l${sf.l}"><strong>${kay?'Kayak: ':''}${lbl[sf.l]}</strong>${sf.m.length?'<ul class="why">'+sf.m.map(x=>`<li>${esc(x)}</li>`).join('')+'</ul>':'Vento e mare entro limiti prudenti.'}</div>`:'';
 $('detail').innerHTML=`
  <div class="step"><button type="button" class="ghost" data-step="-1" aria-label="Ora precedente">‹</button><div class="when">${DAYS[a.d.getDay()]} ${a.d.getDate()}/${a.d.getMonth()+1} · ore ${a.d.getHours()}:00${sel===nowIndex()?' · adesso':''}</div><button type="button" class="ghost" data-step="1" aria-label="Ora successiva">›</button></div>
  <div class="big"><div class="score" style="color:${a.sc>=78?'var(--buoy)':'var(--sea2)'}">${a.sc}</div><div class="verdict">${VERD(a.sc)}</div></div>
  ${safeHtml}
  <ul class="why">${reasons(h,a).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
  <div class="tiles">${tiles.map(t=>`<div class="tile"><span>${t[0]}</span><b>${esc(t[1])}</b><span>${esc(t[2])}</span></div>`).join('')}</div>
  <div class="bars">${Object.entries(a.f).map(([k,v])=>`<div class="bar"><span>${k[0].toUpperCase()+k.slice(1)}</span><div><i style="width:${Math.round(v*100)}%"></i></div><span>${Math.round(v*100)}</span></div>`).join('')}</div>`;
 renderSide();renderGroups();renderDrift();renderGear();
}
function bestWindows(scores,sfs,from,count){
 const c=[];for(let i=from;i<scores.length-2;i++){if(kayak()&&[0,1,2].some(k=>sfs[i+k].l===2))continue;c.push({i,v:(scores[i]+scores[i+1]+scores[i+2])/3})}
 c.sort((a,b)=>b.v-a.v);const pick=[];for(const x of c){if(pick.every(p=>Math.abs(p.i-x.i)>=4))pick.push(x);if(pick.length===count)break}
 return pick;
}
function renderWins(){
 const pick=bestWindows(an.map(a=>a.sc),an.map(a=>a.sf),nowIndex(),4);
 $('wins').innerHTML=pick.length?pick.map((p,k)=>{const a=an[p.i],e=new Date(a.d.getTime()+3*36e5);return`<button type="button" class="w${k===0?' top':''}" data-i="${p.i+1}"><b>${Math.round(p.v)}</b><span><strong>${DAYS[a.d.getDay()]} ${a.d.getDate()}, ${hm(a.d)}–${hm(e)}</strong><br><span class="note">${esc(reasons(data.hours[p.i+1],an[p.i+1])[0]||'')}</span></span></button>`}).join(''):'<p>Nessuna finestra sicura nei prossimi giorni.</p>';
}
function renderSide(){
 const a=an[sel],h=data.hours[sel],T=tech();
 $('species').innerHTML=a.ss.slice(0,4).map(x=>`<li class="sp"><b>${spI(x.id).n}</b><span class="pill">${x.v>=.9?'in stagione':x.v>=.5?'possibile':spI(x.id).ab<.3?'raro qui':'fuori stagione'}</span><span>${spI(x.id).x}</span></li>`).join('');
 $('lures').innerHTML=T.it.filter(it=>itemOk(it,h,a)).map(it=>itemHtml(it,h,a,T.id)).join('')+`<li class="sp"><b>Colori adesso</b><span>${colorText(a)}</span></li>`+(gear.lures.length||gear.rods.length?'':'<li class="note">Inserisci canne ed esche in Attrezzatura per vedere cosa usare tra le tue.</li>');
}

/* ---------- bersagli ---------- */
function renderGroups(){
 const ctx=an,H=data.hours,ni=nowIndex(),s0=firstToday(),mode=prefs.mode,h=H[sel],c=an[sel];
 $('groups').innerHTML=GROUPS.map(G=>{
  const P=Object.assign({},G);
  const res=H.map((hh,i)=>scoreP(P,hh,ctx[i]));
  const sc=res.map(r=>r.sc),cur=res[sel];
  const days=[];for(let r=s0;r<H.length&&days.length<7;r+=24){const v=sc.slice(Math.max(r,ni),r+24);days.push({d:parseLocal(H[r].ts),v:v.length?Math.max(...v):0})}
  const mx=Math.max(...days.map(d=>d.v),1);
  const bw=bestWindows(sc,res.map(r=>r.sf),ni,1)[0];
  const bwTxt=bw?(()=>{const a=an[bw.i];return`${DAYS[a.d.getDay()]} ${a.d.getDate()}, ${hm(a.d)}–${hm(new Date(a.d.getTime()+3*36e5))}`})():'nessuna finestra sicura';
  const items=G.it[mode].filter(it=>itemOk(it,h,c));
  return`<article class="gcard${cur.sc>=75?' hot':''}">
   <div class="ghead"><div><h3>${G.n}</h3><div class="gsub">${G.x}</div></div><div class="score" style="color:${cur.sc>=78?'var(--buoy)':'var(--sea2)'}">${cur.sc}</div></div>
   <div class="days" aria-label="Massimo giornaliero">${days.map(d=>`<div class="${bw&&d.v===Math.max(...days.map(x=>x.v))?'top':''}" style="height:${Math.round(d.v/mx*100)}%" title="${d.v}"></div>`).join('')}</div>
   <div class="dlab">${days.map(d=>`<span>${DAYS[d.d.getDay()]}</span>`).join('')}</div>
   <p><strong>${VERD(cur.sc)} ora.</strong> Finestra migliore: ${bwTxt}. ${G.tech[mode]}.</p>
   <ul class="plain">${cur.ss.slice(0,3).map(x=>`<li class="sp"><b>${spI(x.id).n}</b><span class="pill">${x.v>=.9?'in stagione':x.v>=.5?'possibile':spI(x.id).ab<.3?'raro qui':'fuori stagione'}</span></li>`).join('')}</ul>
   <details><summary>Esche e grammature</summary><ul class="plain">${items.map(it=>itemHtml(it,h,c,null)).join('')}<li class="sp"><b>Filo</b><span>${G.line}</span></li><li class="sp"><b>Colori adesso</b><span>${colorText(c)}</span></li></ul></details>
  </article>`}).join('');
}

/* ---------- scarroccio ---------- */
function renderDrift(){
 if(!kayak())return;
 const h=data.hours[sel],D=driftAt(h),drog=prefs.drogue==='1',toR=d=>d*Math.PI/180;
 const sp=D.sp,dir=D.dir,mps=sp*.5144,pass=Math.max(1,+prefs.pass||5),depth=Math.max(1,+prefs.depth||20);
 const lead=mps*pass*60,startDir=(dir+180)%360,per100=mps>0?100/mps/60:null;
 const g=Math.round(depth*(sp<.4?1.5:sp<.8?2.2:sp<1.2?3:4)/5)*5;
 const arrow=(deg,len,col,w,lab)=>{const r=toR(deg),x=Math.sin(r)*len,y=-Math.cos(r)*len,hx=Math.sin(r)*(len-14),hy=-Math.cos(r)*(len-14),px=Math.cos(r)*6,py=Math.sin(r)*6;
  return`<line x1="0" y1="0" x2="${x}" y2="${y}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/><polygon points="${x},${y} ${hx+px},${hy+py} ${hx-px},${hy-py}" fill="${col}"/><text x="${Math.sin(r)*(len+14)}" y="${-Math.cos(r)*(len+14)+5}" text-anchor="middle" font-size="13" fill="${col}">${lab}</text>`};
 const mx=Math.max(D.wkn,D.ckn,sp,.1),L=v=>20+76*v/mx;
 let svg=`<circle r="118" fill="var(--bg)" stroke="var(--line)"/>`+['N','E','S','O'].map((t,k)=>`<text x="${[0,108,0,-108][k]}" y="${[-100,5,112,5][k]}" text-anchor="middle" font-size="13" fill="var(--mute)">${t}</text>`).join('');
 if(D.wkn>.01)svg+=arrow(D.wdTo,L(D.wkn),'var(--mute)',3,'vento');
 if(D.ckn>.01)svg+=arrow(D.cdTo,L(D.ckn),'var(--sea2)',3,'corrente');
 if(sp>.01)svg+=arrow(dir,L(sp),'var(--buoy)',6,'deriva');
 svg+=`<circle r="5" fill="var(--ink)"/>`;
 $('compass').innerHTML=svg;
 $('driftOut').innerHTML=sp<.05?'<p>Deriva quasi nulla: puoi pescare fermo sul punto.</p>':`
  <div class="tiles">
   <div class="tile"><span>Deriva</span><b>${nf(sp)} nodi verso ${dirAbbr(dir)}</b><span>${Math.round(dir)}°</span></div>
   <div class="tile"><span>Posizionati</span><b>${Math.round(lead)} m a ${dirAbbr(startDir)}</b><span>del punto, poi lasciati andare</span></div>
   <div class="tile"><span>100 m di deriva</span><b>${per100?nf(per100)+' min':'–'}</b><span>tempo per passare</span></div>
   <div class="tile"><span>Peso jig indicativo</span><b>${g} g</b><span>a ${depth} m di fondo</span></div>
  </div>
  <ul class="why">
   <li>Vento ${nf(h.W,0)} kn da ${dirAbbr(h.WD)} (spinge il kayak di circa ${nf(D.wkn)} nodi${drog?' con l\'ancora galleggiante':''}); corrente ${h.CV==null?'non disponibile':nf(D.ckn)+' nodi verso '+dirAbbr(D.cdTo)}.</li>
   ${sp>.8&&!drog?'<li>Deriva veloce: con l\'ancora galleggiante la spinta del vento scende a circa un terzo.</li>':''}
   ${D.ckn>.05&&D.wkn>.05&&angDiff(D.wdTo,D.cdTo)>120?'<li>Vento e corrente opposti: la lenza può andare sotto il kayak, usa un jig più pesante.</li>':''}
   <li>Stima: il kayak scarroccia circa il ${drog?'1,2':'3'}% della velocità del vento; la corrente del modello sotto costa è approssimativa. Controlla col GPS dopo la prima passata e correggi.</li>
  </ul>`;
}

/* ---------- attrezzatura ---------- */
function rodFit(r,T){
 const I=T.ide,tips=[];let s=100;
 if(r.len<I.len[0]-.15){s-=15;tips.push(`È più corta dell'ideale (${nf(I.len[0])}-${nf(I.len[1])} m): lanci più corti, ${T.id==='surf'?'meno distanza dalla risacca':'meno controllo della lenza'}.`)}
 else if(r.len>I.len[1]+.25){s-=kayak()?25:12;tips.push(`È più lunga dell'ideale (${nf(I.len[0])}-${nf(I.len[1])} m)${kayak()?': scomoda in kayak':': più pesante da usare per ore'}.`)}
 if(r.max<I.cw[0]){s-=45;tips.push(`Troppo leggera: lancia fino a ${nf(r.max)} g, qui servono ${nf(I.cw[0])}-${nf(I.cw[1])} g.`)}
 else if(r.min>I.cw[1]){s-=45;tips.push(`Troppo potente: parte da ${nf(r.min)} g, qui si usano ${nf(I.cw[0])}-${nf(I.cw[1])} g.`)}
 else{const lo=Math.max(r.min,I.cw[0]),hi=Math.min(r.max,I.cw[1]),cov=(hi-lo)/(I.cw[1]-I.cw[0]);if(cov<.6){s-=15}tips.push(`Usala con esche da ${nf(lo)} a ${nf(hi)} g.`)}
 if(r.reel){if(r.reel<I.reel[0]){s-=8;tips.push(`Mulinello ${r.reel} piccolo: ideale ${I.reel[0]}-${I.reel[1]}.`)}else if(r.reel>I.reel[1]){s-=8;tips.push(`Mulinello ${r.reel} grande: ideale ${I.reel[0]}-${I.reel[1]}, più leggero si pesca meglio.`)}}
 if(I.pe&&r.pe){if(r.pe>I.pe[1]*1.3){s-=10;tips.push(`PE ${nf(r.pe)} grosso: con PE ${nf(I.pe[0])}-${nf(I.pe[1])} lanci più lontano e senti di più.`)}else if(r.pe<I.pe[0]*.7){s-=10;tips.push(`PE ${nf(r.pe)} sottile per questa pesca: meglio PE ${nf(I.pe[0])}-${nf(I.pe[1])}.`)}}
 if(r.lead){if(r.lead<I.lead[0]-.03){s-=5;tips.push(`Terminale ${nf(r.lead,2)} mm sottile: ideale ${nf(I.lead[0],2)}-${nf(I.lead[1],2)}.`)}else if(r.lead>I.lead[1]+.05){s-=5;tips.push(`Terminale ${nf(r.lead,2)} mm grosso: in acqua limpida scendi a ${nf(I.lead[0],2)}-${nf(I.lead[1],2)}.`)}}
 return{s:clamp(s,0,100),tips};
}
function renderGear(){
 const T=tech(),I=T.ide,h=data?data.hours[sel]:null,c=an?an[sel]:null;
 $('idealTitle').textContent=`Attrezzatura ideale: ${T.n.toLowerCase()}`;
 $('ideal').innerHTML=`<div class="ideal">
  <div><span>Canna</span><span>${nf(I.len[0])}-${nf(I.len[1])} m, lancio ${nf(I.cw[0])}-${nf(I.cw[1])} g</span></div>
  <div><span>Mulinello</span><span>taglia ${I.reel[0]}-${I.reel[1]}</span></div>
  <div><span>Filo</span><span>${I.pe?`PE ${nf(I.pe[0])}-${nf(I.pe[1])}`:'Nylon'}</span></div>
  <div><span>Terminale</span><span>${nf(I.lead[0],2)}-${nf(I.lead[1],2)} mm</span></div>
  <div><span>Nota</span><span>${I.x}</span></div></div>`;
 // canne dell'utente per questa tecnica
 let useHtml='';
 if(!gear.rods.length)useHtml='<p class="note">Aggiungi le tue canne qui accanto: ti dirò quale usare per ogni tecnica e come sistemarla.</p>';
 else{
  const fits=gear.rods.map(r=>({r,...rodFit(r,T)})).sort((a,b)=>b.s-a.s),b=fits[0];
  useHtml=`<div class="fit"><strong>${esc(b.r.n)}</strong> <span class="pill">${b.s>=85?'adatta':b.s>=60?'va bene con accorgimenti':'poco adatta'}</span><ul>${b.tips.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></div>`;
  if(fits[1]&&fits[1].s>=60)useHtml+=`<p class="note">Alternativa: ${esc(fits[1].r.n)}.</p>`;
 }
 if(h&&gear.lures.length){
  const picks=T.it.filter(it=>it.t!=='esca'&&itemOk(it,h,c)).map(it=>{const g=recW(it,h),l=matchLure(it,g,c);return l?`<li>${esc(it.n)}: <strong>${esc(lureName(l))}</strong></li>`:''}).join('');
  if(picks)useHtml+=`<p>Dalla tua scatola, per l'ora selezionata:</p><ul class="why">${picks}</ul>`;
 }
 $('useNow').innerHTML=useHtml;
 // acquisti
 const month=new Date().getMonth()+1,sst=h?h.SST:null,need=[],seen=new Set();
 const techs=TECH[prefs.mode].filter(t=>t.id===T.id||Math.max(...t.sp.map(id=>speciesScore(id,month,sst)))>=.9);
 for(const t of techs){
  const best=gear.rods.length?Math.max(...gear.rods.map(r=>rodFit(r,t).s)):0;
  if(best<60&&!seen.has('rod'+t.id)){seen.add('rod'+t.id);need.push([t.id===T.id?0:1,`Canna da ${t.n.toLowerCase()}`,`${nf(t.ide.len[0])}-${nf(t.ide.len[1])} m, ${nf(t.ide.cw[0])}-${nf(t.ide.cw[1])} g, mulinello ${t.ide.reel[0]}-${t.ide.reel[1]}${gear.rods.length?'':'. Inserisci le tue canne per un confronto.'}`])}
  for(const it of t.it){if(it.t==='esca')continue;const k=it.t+it.g.join('-');if(seen.has(k))continue;
   const have=gear.lures.some(l=>l.t===it.t&&l.g>=it.g[0]*.85&&l.g<=it.g[1]*1.15);
   if(!have){seen.add(k);need.push([t.id===T.id?0:1,`${TYPES[it.t]} ${gfmt(it.g[0])}-${gfmt(it.g[1])} g`,`${it.n} per ${t.n.toLowerCase()}. ${it.x}.`])}}
 }
 need.sort((a,b)=>a[0]-b[0]);
 $('buy').innerHTML=need.length?need.slice(0,8).map(n=>`<li class="sp"><b>${esc(n[1])}</b><span>${esc(n[2])}</span></li>`).join(''):'<li class="note">Per le tecniche in stagione hai già quello che serve.</li>';
 // liste
 $('rods').innerHTML=gear.rods.map(r=>{const best=TECH.riva.concat(TECH.kayak).map(t=>({t,s:rodFit(r,t).s})).sort((a,b)=>b.s-a.s).filter(x=>x.s>=80).slice(0,3).map(x=>x.t.n.toLowerCase());
  return`<li><div><strong>${esc(r.n)}</strong><small>${nf(r.len,2)} m · ${nf(r.min)}-${nf(r.max)} g${r.reel?' · mulinello '+r.reel:''}${r.pe?' · PE '+nf(r.pe):''}${r.lead?' · terminale '+nf(r.lead,2):''}</small><small>${best.length?'Ideale per: '+best.join(', '):'Non ideale per le tecniche in elenco'}</small></div><button class="ghost" type="button" data-delrod="${esc(r.id)}">Elimina</button></li>`}).join('');
 $('luresBox').innerHTML=gear.lures.slice().sort((a,b)=>a.t.localeCompare(b.t)||a.g-b.g).map(l=>`<li><div>${esc(lureName(l))}</div><button class="ghost" type="button" data-dellure="${esc(l.id)}">Elimina</button></li>`).join('');
}

/* ---------- mappa e batimetria ---------- */
let map=null,sonarLayer=null,pin=null;
let sonar=store.get('pa-sonar-v1',[]);/* [ki,kj,somma,conteggio] */
const CELL=5000;
function depthColor(d){const t=clamp(d/40,0,1);return`hsl(${195-t*20},${70}%,${78-t*55}%)`}
function initMap(){
 if(map||!window.L)return;
 const s=spot();
 map=L.map('map',{tap:true}).setView([s.lat,s.lon],13);
 L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'© OpenStreetMap · fondali <a href="https://emodnet.ec.europa.eu/en/bathymetry">EMODnet</a>'}).addTo(map);
 const sea=L.tileLayer('https://tiles.openseamap.org/seamark/{z}/{x}/{y}.png',{maxZoom:18,attribution:'© OpenSeaMap'});
 sonarLayer=L.layerGroup().addTo(map);
 const ov=attachBathy(map);
 L.control.layers(null,Object.assign(ov,{'Segnalamenti nautici':sea,'Mie misure ecoscandaglio':sonarLayer}),{collapsed:true}).addTo(map);
 map.on('click',onMapClick);
 drawSonar();
}
function drawSonar(){
 if(!sonarLayer)return;sonarLayer.clearLayers();
 const r=L.canvas({padding:.5});
 for(const c of sonar.slice(-30000)){const d=c[2]/c[3];L.circleMarker([c[0]/CELL,c[1]/CELL],{renderer:r,radius:4,stroke:false,fillOpacity:.9,fillColor:depthColor(d)}).bindTooltip(nf(d)+' m').addTo(sonarLayer)}
}
function mySonarAt(lat,lon){
 const ki=Math.round(lat*CELL),kj=Math.round(lon*CELL);let best=null;
 for(const c of sonar){if(Math.abs(c[0]-ki)<=1&&Math.abs(c[1]-kj)<=2){const d=c[2]/c[3];if(!best||Math.abs(c[0]-ki)+Math.abs(c[1]-kj)<best.k)best={d,k:Math.abs(c[0]-ki)+Math.abs(c[1]-kj),n:c[3]}}}
 return best;
}
async function onMapClick(e){
 const{lat,lng}=e.latlng;
 if(pin)pin.setLatLng(e.latlng);else pin=L.circleMarker(e.latlng,{radius:8,color:'#ff5b2e',weight:3,fillOpacity:.2}).addTo(map);
 const mine=mySonarAt(lat,lng);
 const out=$('depthOut');
 out.innerHTML=`${nf(lat,4)}, ${nf(lng,4)}: ${mine?`<strong>${nf(mine.d)} m</strong> dalle tue misure (${mine.n} letture)`:'cerco la profondità…'}`;
 let emo=null;
 try{const r=await fetch(`https://rest.emodnet-bathymetry.eu/depth_sample?geom=POINT(${lng.toFixed(5)}%20${lat.toFixed(5)})`);if(r.ok){const j=await r.json();const v=j.avg??j.mean??j.depth;if(v!=null&&isFinite(v))emo=Math.abs(v)}}catch(err){}
 const d=mine?mine.d:emo;
 out.innerHTML=`${nf(lat,4)}, ${nf(lng,4)}: `+(mine?`<strong>${nf(mine.d)} m</strong> dalle tue misure (${mine.n} letture)${emo!=null?`, modello EMODnet ${nf(emo)} m`:''}`:emo!=null?`<strong>circa ${nf(emo)} m</strong> (modello EMODnet)`:'profondità non disponibile qui')+(d!=null?` <button class="ghost" type="button" id="useDepth" data-d="${Math.round(d)}">Usa per scarroccio e pesi</button>`:'');
}
function parseSonar(text,name){
 const pts=[],low=(name||'').toLowerCase();
 if(low.endsWith('.gpx')||text.trimStart().startsWith('<')){
  const doc=new DOMParser().parseFromString(text,'application/xml');
  for(const p of doc.querySelectorAll('trkpt,wpt,rtept')){const lat=+p.getAttribute('lat'),lon=+p.getAttribute('lon');let dep=null;for(const e of p.getElementsByTagName('*')){if(/depth/i.test(e.localName)){dep=parseFloat(e.textContent);break}}if(isFinite(lat)&&isFinite(lon)&&dep!=null&&isFinite(dep))pts.push([lat,lon,Math.abs(dep)])}
  return pts;
 }
 if(/\$[A-Z]{2}(RMC|GGA|DPT|DBT)/.test(text)){
  let lat=null,lon=null;const ll=(v,hh)=>{if(!v)return null;const d=v.indexOf('.')-2;const x=parseFloat(v.slice(0,d))+parseFloat(v.slice(d))/60;return hh==='S'||hh==='W'?-x:x};
  for(const line of text.split(/\r?\n/)){const i=line.indexOf('$');if(i<0)continue;const f=line.slice(i+1).split('*')[0].split(','),t=f[0].slice(2);
   if(t==='RMC'&&f[2]==='A'){lat=ll(f[3],f[4]);lon=ll(f[5],f[6])}
   else if(t==='GGA'&&f[6]&&f[6]!=='0'){lat=ll(f[2],f[3]);lon=ll(f[4],f[5])}
   else if((t==='DPT'||t==='DBT')&&lat!=null){const dep=t==='DPT'?parseFloat(f[1])+(parseFloat(f[2])>0?parseFloat(f[2]):0):parseFloat(f[3]);if(isFinite(dep)&&dep>0)pts.push([lat,lon,dep])}}
  return pts;
 }
 const lines=text.split(/\r?\n/).filter(l=>l.trim());if(!lines.length)return pts;
 const h0=lines[0],sep=h0.includes('\t')?'\t':(h0.match(/;/g)||[]).length>(h0.match(/,/g)||[]).length?';':',';
 const num=v=>parseFloat(sep===','?v:String(v).replace(',','.'));
 const hd=h0.toLowerCase().split(sep).map(x=>x.replace(/"/g,'').trim());
 const fi=re=>hd.findIndex(x=>re.test(x));
 let a=fi(/^lat/),o=fi(/^(lon|lng|long)/),dp=fi(/depth|prof|fondal/),start=1;
 if(a<0||o<0||dp<0){a=0;o=1;dp=2;start=isNaN(num(hd[0]))?1:0}
 for(let i=start;i<lines.length;i++){const c=lines[i].split(sep).map(x=>x.replace(/"/g,'').trim());const lat=num(c[a]),lon=num(c[o]),d=num(c[dp]);if(isFinite(lat)&&isFinite(lon)&&isFinite(d)&&Math.abs(lat)<=90)pts.push([lat,lon,Math.abs(d)])}
 return pts;
}
function addSonar(pts){
 const idx=new Map(sonar.map((c,i)=>[c[0]+'_'+c[1],i]));
 for(const[lat,lon,d]of pts){if(d<=0||d>300)continue;const ki=Math.round(lat*CELL),kj=Math.round(lon*CELL),k=ki+'_'+kj;
  if(idx.has(k)){const c=sonar[idx.get(k)];c[2]+=d;c[3]++}else{idx.set(k,sonar.length);sonar.push([ki,kj,d,1])}}
 sonar.forEach(c=>{c[2]=Math.round(c[2]*10)/10});
 if(!store.set('pa-sonar-v1',sonar)){sonar=sonar.slice(-40000);store.set('pa-sonar-v1',sonar)}
}


/* ---------- modalità mappa degli spot ---------- */
let lastPos=null,driftLayer=null,plan=null;
let smap=null,smLayer=null,meMarker=null,allD=null,allAt=0,allBusy=false,watchId=null,firstFix=true;
function scoreHex(sc){if(sc>=78)return'#ff5b2e';const t=clamp((sc-15)/63,0,1),a=[228,238,240],b=[14,116,134];return'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')}
function setView(v){
 prefs.view=v;savePrefs();document.body.classList.toggle('mv',v==='map');
 document.querySelectorAll('.tabbar a').forEach(a=>a.setAttribute('aria-current',(a.dataset.tab==='map')===(v==='map')&&(v==='map'||a.getAttribute('href')==='#ora')));
 if(v==='map'){initSpotMap();setTimeout(()=>smap&&smap.invalidateSize(),50);loadAll()}
 window.scrollTo(0,0);
}
function initSpotMap(){
 if(smap||!window.L)return;
 const s=spot();
 smap=L.map('smap',{tap:true,zoomSnap:.5}).setView([s.lat,s.lon],8);
 smap.attributionControl.addAttribution('fondali <a href="https://emodnet.ec.europa.eu/en/bathymetry">EMODnet</a>');
 L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'© OpenStreetMap'}).addTo(smap);
 smLayer=L.layerGroup().addTo(smap);
 let lt=null;smap.on('moveend',()=>{clearTimeout(lt);lt=setTimeout(()=>{if(prefs.view==='map'&&smap.getZoom()>=6)loadAll()},600)});
 const ov=attachBathy(smap);
 L.control.layers(null,Object.assign({'Spot':smLayer},ov),{collapsed:true}).addTo(smap);
 smap.on('click',e=>{
  const{lat,lng}=e.latlng;
  L.popup().setLatLng(e.latlng).setContent(`<div>${nf(lat,4)}, ${nf(lng,4)}</div><button type="button" data-here="${lat.toFixed(4)},${lng.toFixed(4)}">Pesca qui</button>`).openOn(smap);
 });
}
const allC=new Map();
function wantSpots(){const c=smap?smap.getCenter():{lat:spot().lat,lng:spot().lon},k=Math.cos(c.lat*Math.PI/180);return spots().map(s=>({s,d:Math.hypot(s.lat-c.lat,(s.lon-c.lng)*k)})).sort((a,b)=>a.d-b.d).slice(0,40).map(x=>x.s)}
async function loadAll(force){
 if(allBusy)return;
 const list=wantSpots().filter(s=>force||!allC.has(s.id)||Date.now()-allC.get(s.id).at>60*6e4);
 if(!list.length){allD={spots:[...allC.values()]};renderSpotMap();return}
 allBusy=true;if(!plan&&!$('smMsg').textContent)$('smMsg').textContent='Carico le previsioni degli spot in zona…';
 try{
  const q=`latitude=${list.map(s=>s.lat).join(',')}&longitude=${list.map(s=>s.lon).join(',')}&timezone=Europe%2FRome&past_days=1&forecast_days=7`;
  const[u1,u2]=urls({lat:0,lon:0}).map(u=>u.replace(/latitude=[^&]*&longitude=[^&]*&timezone=Europe%2FRome&past_days=1&forecast_days=7/,q));
  const f=await getJ(u1);let m=null;try{m=await getJ(u2)}catch(e){}
  const F=Array.isArray(f)?f:[f],M=m?(Array.isArray(m)?m:[m]):[],at=Date.now();
  list.forEach((s,i)=>{if(!F[i])return;const D=build(F[i],M[i]||null);allC.set(s.id,{s,D,C:contexts(D,s),at})});
  allD={spots:[...allC.values()]};allAt=at;
  if($('smMsg').textContent==='Carico le previsioni degli spot in zona…')$('smMsg').textContent='';
 }catch(e){$('smMsg').textContent='Non riesco a scaricare le previsioni degli spot. Riprova più tardi.';allBusy=false;return}
 allBusy=false;renderSpotMap();updateDriftBtns();
}
function renderSpotMap(){
 if(!allD&&allC.size)allD={spots:[...allC.values()]};
 if(!allD||!allD.spots.length||!smap)return;
 const T=tech(),when=$('smWhen').value,ref=allD.spots[0].D.hours,now=new Date();
 let i0=0;ref.forEach((h,i)=>{if(parseLocal(h.ts)<=now)i0=i});
 const r=$('smHour');r.max=ref.length-1-i0;const off=Math.min(+r.value,+r.max),ts=ref[i0+off].ts,dt=parseLocal(ts);
 r.disabled=when!=='ora';
 $('smHourLbl').textContent=when==='ora'?`${DAYS[dt.getDay()]} ${dt.getDate()}, ore ${dt.getHours()}:00${off===0?' · adesso':''}`:when==='24'?'Miglior ora nelle prossime 24 ore':'Miglior ora nei prossimi 7 giorni';
 $('smTitle').textContent=`${T.n}: punteggio degli spot`;
 smLayer.clearLayers();
 for(const{s,D,C}of allD.spots){
  let idx=D.hours.findIndex(h=>h.ts===ts);if(idx<0)continue;
  let res=scoreP(T,D.hours[idx],C[idx],s);
  if(when!=='ora'){const end=when==='24'?idx+24:D.hours.length;for(let j=idx;j<Math.min(end,D.hours.length);j++){const x=scoreP(T,D.hours[j],C[j],s);if(x.sc>res.sc){res=x;idx=j}}}
  const h=D.hours[idx],c=C[idx],when2=parseLocal(h.ts),no=kayak()&&res.sf.l===2;
  const icon=L.divIcon({className:'',html:`<div class="mk${res.sc<45?' lo':''}${no?' no':''}" style="background:${scoreHex(res.sc)}">${res.sc}</div>`,iconSize:[34,34],iconAnchor:[17,17]});
  const why=[];if(res.scad)why.push('mare in scaduta');if(c.ph==='tw')why.push(c.which==='alba'?'alba':'tramonto');if(h.H!=null)why.push(`onda ${nf(h.H)} m`);why.push(`vento ${nf(h.W,0)} kn ${dirAbbr(h.WD)}`);if(h.SST!=null)why.push(`acqua ${nf(h.SST,0)} °C`);
  L.marker([s.lat,s.lon],{icon,title:s.n,zIndexOffset:res.sc*10}).bindPopup(`<strong>${esc(s.n)}</strong><br><b class="sc">${res.sc}</b> ${VERD(res.sc)}<br>${DAYS[when2.getDay()]} ${when2.getDate()}, ore ${when2.getHours()}:00<br>${esc(why.join(', '))}${no?'<br><span style="color:#c4221b">Kayak sconsigliato: '+esc(res.sf.m[0]||'')+'</span>':''}<br><button type="button" data-open="${esc(s.id)}" data-at="${esc(h.ts)}">Scegli questo spot</button>`).addTo(smLayer);
 }
}
function locate(){
 if(!navigator.geolocation){$('smMsg').textContent='Posizione non disponibile su questo browser.';return}
 if(watchId!=null){navigator.geolocation.clearWatch(watchId);watchId=null;if(meMarker){meMarker.remove();meMarker=null}$('smLocate').textContent='La mia posizione';return}
 firstFix=true;$('smMsg').textContent='Cerco la posizione…';$('smLocate').textContent='Nascondi posizione';
 watchId=navigator.geolocation.watchPosition(p=>{
  const ll=[p.coords.latitude,p.coords.longitude];const first=!lastPos;lastPos=ll;if(mon){mon.lastFix=Date.now();if(mon.gpsLost){mon.gpsLost=false}}updateGo();if(first)updateDriftBtns();
  if(!meMarker)meMarker=L.marker(ll,{icon:L.divIcon({className:'',html:'<div class="me"></div>',iconSize:[16,16],iconAnchor:[8,8]}),zIndexOffset:5000}).addTo(smap);else meMarker.setLatLng(ll);
  const near=spots().map(s=>({s,d:smap.distance(ll,[s.lat,s.lon])})).sort((a,b)=>a.d-b.d)[0];
  if(!plan)$('smMsg').textContent=`Sei a ${nf(near.d/1000)} km da ${near.s.n}. Precisione ${Math.round(p.coords.accuracy)} m.`;
  if(firstFix){smap.setView(ll,Math.max(smap.getZoom(),11));firstFix=false}
 },()=>{$('smMsg').textContent='Posizione non concessa: abilitala per Safari nelle impostazioni dell\'iPhone.';$('smLocate').textContent='La mia posizione';watchId=null},{enableHighAccuracy:true,maximumAge:10000,timeout:20000});
}
function addSpotHere(lat,lon){
 const near=SPOTS.map(s=>({s,d:Math.hypot(s.lat-lat,(s.lon-lon)*Math.cos(lat*Math.PI/180))})).sort((a,b)=>a.d-b.d)[0].s;
 const id='c-'+Date.now();custom.push({id,n:`Punto ${nf(lat,3)}, ${nf(lon,3)}`,r:'I miei spot',lat,lon,f:near.f,b:near.b});store.set('pa-spots-v1',custom);
 prefs.spot=id;savePrefs();renderControls();allD=null;setView('prev');load();
}



/* ---------- fondali dettagliati e hot points ---------- */
const libs={},bathyCache=new Map(),osmCache=new Map();
function loadScript(src){return libs[src]||(libs[src]=new Promise((ok,ko)=>{const e=document.createElement('script');e.src=src;e.onload=ok;e.onerror=()=>{delete libs[src];ko(new Error(src))};document.head.appendChild(e)}))}
const RAMP=[[0,[246,240,190]],[2,[214,236,186]],[4,[170,224,190]],[6,[120,208,196]],[10,[64,182,201]],[15,[32,151,189]],[20,[26,123,176]],[30,[31,95,160]],[40,[42,74,143]],[60,[45,58,120]],[100,[36,31,90]],[200,[20,16,60]],[600,[12,10,40]],[2000,[5,5,22]]];
function rampColor(d){let i=1;while(i<RAMP.length-1&&d>RAMP[i][0])i++;const[a,ca]=RAMP[i-1],[b,cb]=RAMP[i],t=clamp((d-a)/(b-a),0,1);return ca.map((v,k)=>Math.round(v+(cb[k]-v)*t))}
const RES=1/960;// passo nativo EMODnet (1/16 di primo)
function scaleQ(b){const nx=(b.e-b.w)/RES,ny=(b.n-b.s)/RES,k=Math.min(1,560/Math.max(nx,ny));if(k>=1)return'';const ax='http://www.opengis.net/def/axis/OGC/1/';return`&scalesize=${ax}i(${Math.round(nx*k)}),${ax}j(${Math.round(ny*k)})`}
async function bathyGrid(b){
 const key=[b.s,b.w,b.n,b.e].map(v=>v.toFixed(3)).join(',');
 if(bathyCache.has(key))return bathyCache.get(key);
 await loadScript('vendor/geotiff.js');
 const u=`https://ows.emodnet-bathymetry.eu/wcs?service=WCS&version=2.0.1&request=GetCoverage&coverageId=emodnet__mean&subset=Long(${b.w.toFixed(4)},${b.e.toFixed(4)})&subset=Lat(${b.s.toFixed(4)},${b.n.toFixed(4)})&format=image/tiff`+scaleQ(b);
 const r=await fetch(u);if(!r.ok)throw new Error('wcs '+r.status);
 const tif=await GeoTIFF.fromArrayBuffer(await r.arrayBuffer()),im=await tif.getImage();
 const w=im.getWidth(),h=im.getHeight(),ras=(await im.readRasters())[0];
 let[x0,y0,x1,y1]=im.getBoundingBox();
 if(Math.abs(x0-b.w)>Math.abs(x0-b.s)){[x0,y0]=[y0,x0];[x1,y1]=[y1,x1]}
 const d=new Float32Array(w*h);for(let i=0;i<w*h;i++){const v=ras[i];d[i]=v<0&&v>-12000?-v:NaN}
 const g={w,h,d,x0,y0,x1,y1};bathyCache.set(key,g);return g;
}
const gLL=(g,x,y)=>[g.y1-y/g.h*(g.y1-g.y0),g.x0+x/g.w*(g.x1-g.x0)];
function drawBathy(g,lay,iso){
 lay.clearLayers();iso.clearLayers();
 const cv=document.createElement('canvas');cv.width=g.w;cv.height=g.h;const cx=cv.getContext('2d'),img=cx.createImageData(g.w,g.h);
 let mx=0;for(let i=0;i<g.d.length;i++){const v=g.d[i];if(isNaN(v))continue;if(v>mx)mx=v;const c=rampColor(v);img.data.set([c[0],c[1],c[2],235],i*4)}
 cx.putImageData(img,0,0);
 L.imageOverlay(cv.toDataURL(),[[g.y0,g.x0],[g.y1,g.x1]],{interactive:false}).addTo(lay);
 if(!window.d3||!d3.contours)return;
 const T=[2,4,6,8,10,12,15,20,25,30,40,50,60,80,100,150,200,300,500,1000].filter(t=>t<mx);
 const vals=Array.from(g.d,v=>isNaN(v)?-1:v);
 const edge=(x,y)=>x<=.5||y<=.5||x>=g.w-.5||y>=g.h-.5;
 for(const c of d3.contours().size([g.w,g.h]).thresholds(T)(vals)){
  const major=[10,20,30,50,100,200,500,1000].includes(c.value);let labels=0;
  for(const poly of c.coordinates)for(const ring of poly){
   let seg=[];const segs=[];for(const[x,y]of ring){if(edge(x,y)){if(seg.length>3)segs.push(seg);seg=[]}else seg.push(gLL(g,x,y))}if(seg.length>3)segs.push(seg);
   for(const sg of segs){
    L.polyline(sg,{color:'#06223f',weight:major?1.6:.8,opacity:major?.75:.45,interactive:false,smoothFactor:1.5}).addTo(iso);
    if(sg.length>30&&labels<3){labels++;L.marker(sg[Math.floor(sg.length/2)],{icon:L.divIcon({className:'',html:`<span class="isol">${c.value}</span>`,iconSize:null}),interactive:false}).addTo(iso)}
   }
  }
 }
}
const pill=(cls,txt)=>L.divIcon({className:'',html:`<div class="pt pt-${cls}">${esc(txt)}</div>`,iconSize:null});
function targetBtn(ll,d){return kayak()&&d!=null?`<br><button type="button" data-target="${ll[0].toFixed(5)},${ll[1].toFixed(5)},${Math.round(d)}">Scarroccia su questo punto</button>`:''}
function drawHot(g,hot){
 hot.clearLayers();
 const{w,h,d}=g,at=(x,y)=>d[y*w+x],c1=[],c2=[];
 const cell=(g.y1-g.y0)/h*110540;
 for(let y=4;y<h-4;y++)for(let x=4;x<w-4;x++){
  const v=at(x,y);if(isNaN(v)||v<2||v>80)continue;
  let mn=v,mxv=v,coast=false;for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const u=at(x+i,y+j);if(isNaN(u)||u<2){coast=true;continue}if(Math.abs(i)>2||Math.abs(j)>2)continue;if(u<mn)mn=u;if(u>mxv)mxv=u}
  const drop=mxv-mn;if(!coast&&drop>=Math.max(3,.25*v))c1.push({x,y,v,mn,mx:mxv,s:drop/Math.sqrt(v)});
  if(v>=3&&v<=60&&mn===v){let sum=0,n=0;for(const[i,j]of[[4,0],[-4,0],[0,4],[0,-4],[3,3],[3,-3],[-3,3],[-3,-3]]){const u=at(x+i,y+j);if(!isNaN(u)){sum+=u;n++}}
   if(n===8){const m=sum/8;if(m-v>=Math.max(3,.2*v))c2.push({x,y,v,m,s:(m-v)/Math.sqrt(v)})}}
 }
 const nms=(a,k,r)=>{a.sort((p,q)=>q.s-p.s);const out=[];for(const p of a){if(out.every(o=>(o.x-p.x)**2+(o.y-p.y)**2>r*r))out.push(p);if(out.length>=k)break}return out};
 for(const p of nms(c2,8,10)){const ll=gLL(g,p.x+.5,p.y+.5);
  L.marker(ll,{icon:pill('secca','secca '+Math.round(p.v)+' m'),zIndexOffset:400}).bindPopup(`<strong>Secca a ${nf(p.v,0)} m</strong><br>Fondale intorno circa ${nf(p.m,0)} m.<br>${kayak()?'Dentici, pagelli, saraghi: vertical e slow jigging sul cappello, traina intorno, bolentino sul bordo.':'Se è a tiro di lancio: spinning e bolognese sul bordo della secca.'}<br><span class="note">Calcolata dal modello EMODnet (dettaglio circa 115 m).</span>${targetBtn(ll,p.v)}`).addTo(hot)}
 for(const p of nms(c1,8,10)){const ll=gLL(g,p.x+.5,p.y+.5);
  L.marker(ll,{icon:pill('bordo','cambio '+Math.round(p.mn)+'-'+Math.round(p.mx)+' m'),zIndexOffset:300}).bindPopup(`<strong>Cambio di fondale</strong><br>Da ${nf(p.mn,0)} a ${nf(p.mx,0)} m in circa ${Math.round(cell*4)} m.<br>${kayak()?'Fai scarrocciare il jig lungo il bordo, o passa in traina parallelo alla linea.':'I predatori cacciano lungo il gradino: lancia oltre e recupera verso il bordo.'}<br><span class="note">Calcolato dal modello EMODnet.</span>${targetBtn(ll,(p.mn+p.mx)/2)}`).addTo(hot)}
}
const OSMT=[
 [t=>/breakwater|groyne|pier/.test(t.man_made||''),'molo',t=>t.man_made==='groyne'?'pennello':t.man_made==='pier'?'pontile':'diga','Moli, dighe e pennelli: spinning all\'alba e al tramonto, bolognese, LRF e eging di notte sotto le luci. Pesca solo dove è consentito.'],
 [t=>t.historic==='wreck'||t['seamark:type']==='wreck','relitto',()=>'relitto','Relitto: dentici, pagelli, gronghi e scorfani. Jigging e bolentino a scarroccio; attenzione a non incagliare.'],
 [t=>/rock|obstruction/.test(t['seamark:type']||'')||t.natural==='reef','scoglio',()=>'scoglio','Scoglio o secca segnalata: saraghi, spigole e dentici intorno. Avvicinati con prudenza col mare formato.'],
 [t=>t.leisure==='fishing','pesca',()=>'pesca','Punto di pesca segnalato sulla mappa.'],
 [t=>t.natural==='cape','punta',()=>'punta','Punta: la corrente si accelera e porta il pesce foraggio. Ottima per spinning a pelagici e spigole.']
];
async function osmHot(b,lay){
 const key=[b.s,b.w,b.n,b.e].map(v=>v.toFixed(2)).join(',');
 let el=osmCache.get(key);
 if(!el){const bb=`${b.s},${b.w},${b.n},${b.e}`;
  const q=`[out:json][timeout:20];(way["man_made"~"^(breakwater|groyne|pier)$"](${bb});node["historic"="wreck"](${bb});node["seamark:type"~"^(wreck|rock|obstruction)$"](${bb});node["natural"="reef"](${bb});way["natural"="reef"](${bb});node["leisure"="fishing"](${bb});way["leisure"="fishing"](${bb});node["natural"="cape"](${bb}););out center tags 250;`;
  try{const r=await fetch('https://overpass-api.de/api/interpreter',{method:'POST',body:'data='+encodeURIComponent(q),headers:{'Content-Type':'application/x-www-form-urlencoded'}});if(!r.ok)return;el=(await r.json()).elements||[];osmCache.set(key,el)}catch(e){return}}
 lay.clearLayers();
 for(const e of el){const t=e.tags||{},lat=e.lat??e.center?.lat,lon=e.lon??e.center?.lon;if(lat==null)continue;
  const ty=OSMT.find(x=>x[0](t));if(!ty)continue;
  L.marker([lat,lon],{icon:pill(ty[1],t.name?ty[2](t)+' · '+t.name:ty[2](t)),zIndexOffset:200}).bindPopup(`<strong>${esc(t.name||ty[2](t))}</strong><br>${ty[3]}<br><span class="note">Da OpenStreetMap.</span>`).addTo(lay)}
}
function drawCatches(lay){
 lay.clearLayers();
 for(const e of log){if(e.lat==null)continue;
  L.marker([e.lat,e.lon],{icon:pill('cattura',e.sp+(e.size?' '+e.size:'')),zIndexOffset:600}).bindPopup(`<strong>${esc(e.sp)}</strong>${e.size?' · '+esc(e.size):''}<br>${esc(new Date(e.ts).toLocaleString('it-IT',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}))} · ${esc(e.tech)}${e.bait?'<br>'+esc(e.bait):''}<br><span class="note">${esc(e.cond)}</span>`).addTo(lay)}
}
const catchLayers=[];
function attachBathy(m){
 const bat=L.layerGroup().addTo(m),iso=L.layerGroup().addTo(m),hot=L.layerGroup().addTo(m),osm=L.layerGroup().addTo(m),cat=L.layerGroup().addTo(m);
 catchLayers.push(cat);drawCatches(cat);
 const note=L.control({position:'bottomleft'});note.onAdd=()=>{const dv=L.DomUtil.create('div','mapnote');return dv};note.addTo(m);
 const say=t=>{const dv=note.getContainer();dv.textContent=t;dv.style.display=t?'':'none'};
 let tm=null,last='';
 const run=async()=>{
  if(m.getZoom()<11){bat.clearLayers();iso.clearLayers();hot.clearLayers();osm.clearLayers();last='';say('Avvicinati per vedere fondali, isobate e hot points');return}
  const c=m.getCenter(),bb=m.getBounds(),sn=v=>Math.round(v*40)/40;
  const hw=Math.min(.7,(bb.getEast()-bb.getWest())*.65),hh=Math.min(.55,(bb.getNorth()-bb.getSouth())*.65);
  const b={w:sn(c.lng-hw),e:sn(c.lng+hw),s:sn(c.lat-hh),n:sn(c.lat+hh)},key=JSON.stringify(b);
  if(key===last)return;last=key;say('Carico i fondali…');
  const d3p=loadScript('vendor/d3-array.min.js').then(()=>loadScript('vendor/d3-contour.min.js')).catch(()=>{});
  osmHot(b,osm);
  try{const g=await bathyGrid(b);await d3p;if(key!==last)return;drawBathy(g,bat,iso);drawHot(g,hot);say('')}catch(e){console.warn('fondali',e);say('Fondali non disponibili in questo momento')}
 };
 m.on('moveend',()=>{clearTimeout(tm);tm=setTimeout(run,450)});setTimeout(run,300);
 return{'Fondali':bat,'Isobate':iso,'Hot points dai fondali':hot,'Moli, relitti e scogli':osm,'Le mie catture':cat};
}
async function planTo(ll,depth,info={}){
 if(prefs.view!=='map')setView('map');
 initSpotMap();
 const W=weatherNow(lastPos||ll);if(!W){$('smMsg').textContent='Mancano le previsioni: riprova tra poco.';return}
 const D=driftAt(W.h),pass=Math.max(1,+prefs.pass||5),lead=Math.min(D.sp*.5144*pass*60,600);
 const start=D.sp<.05?ll:offsetLL(ll,(D.dir+180)%360,lead),end=D.sp<.05?ll:offsetLL(ll,D.dir,lead*.6);
 stopMon();plan={me:lastPos||ll,best:{ll,d:depth,grad:info.grad||0,mine:!!info.mine},start,end,D,depth};
 prefs.depth=Math.round(depth);savePrefs();$('depth').value=prefs.depth;
 drawPlan();
 if(lastPos)updateGo();else{$('smMsg').innerHTML=`Parti dal segnaposto "Parti da qui", ${Math.round(lead)} m a ${dirAbbr((D.dir+180)%360)} del punto, e lasciati scarrocciare verso ${dirAbbr(D.dir)} a ${nf(D.sp)} nodi.`;if(watchId==null)locate()}
}

/* ---------- punto di scarroccio ideale ---------- */
const DEPTHS={kbig:[20,70],traina:[3,15],jig:[20,60],bolen:[10,40],kspin:[2,10],kegi:[3,15]};
const depthCache=new Map();
async function emoDepth(lat,lon){
 const k=lat.toFixed(4)+','+lon.toFixed(4);if(depthCache.has(k))return depthCache.get(k);
 let d=null;try{const r=await fetch(`https://rest.emodnet-bathymetry.eu/depth_sample?geom=POINT(${lon.toFixed(5)}%20${lat.toFixed(5)})`);if(r.ok){const j=await r.json();const v=j.avg??j.mean??j.depth;if(v!=null&&isFinite(v)&&v!==0)d=Math.abs(v)}}catch(e){}
 depthCache.set(k,d);return d;
}
function offsetLL(ll,brg,m){const R=6371000,b=brg*Math.PI/180,la=ll[0]*Math.PI/180,lo=ll[1]*Math.PI/180,d=m/R;const la2=Math.asin(Math.sin(la)*Math.cos(d)+Math.cos(la)*Math.sin(d)*Math.cos(b));const lo2=lo+Math.atan2(Math.sin(b)*Math.sin(d)*Math.cos(la),Math.cos(d)-Math.sin(la)*Math.sin(la2));return[la2*180/Math.PI,lo2*180/Math.PI]}
function bearing(a,b){const la1=a[0]*Math.PI/180,la2=b[0]*Math.PI/180,dl=(b[1]-a[1])*Math.PI/180;return(Math.atan2(Math.sin(dl)*Math.cos(la2),Math.cos(la1)*Math.sin(la2)-Math.sin(la1)*Math.cos(la2)*Math.cos(dl))*180/Math.PI+360)%360}
function weatherNow(ll){
 let src=null;
 if(allD){const n=allD.spots.map(x=>({x,d:smap.distance(ll,[x.s.lat,x.s.lon])})).sort((a,b)=>a.d-b.d)[0];src=n.x}
 const D=src?src.D:data;if(!D)return null;
 const now=new Date();let i=0;D.hours.forEach((h,k)=>{if(parseLocal(h.ts)<=now)i=k});
 return{h:D.hours[i],c:src?src.C[i]:(an?an[i]:null),s:src?src.s:spot()};
}
async function findDrift(){
 if(!kayak()){$('smMsg').textContent='Il punto di scarroccio è per la pesca in kayak: scegli Kayak in alto.';return}
 if(!lastPos){$('smMsg').textContent='Prima attivo la tua posizione…';if(watchId==null)locate();const t0=Date.now();while(!lastPos&&Date.now()-t0<20000)await new Promise(r=>setTimeout(r,500));if(!lastPos)return}
 const T=tech(),rng=DEPTHS[T.id]||[5,30],me=lastPos,W=weatherNow(me);
 if(!W){$('smMsg').textContent='Mancano le previsioni: riprova tra poco.';return}
 const{h}=W,D=driftAt(h),sf=W.c?safety(h,W.c,W.s,true):{l:0,m:[]};
 if(sf.l===2){$('smMsg').textContent='Condizioni da kayak sconsigliate adesso: '+(sf.m[0]||'')+' Nessun punto proposto.';return}
 const maxR=h.W>=10||sf.l===1?800:1500;
 $('smMsg').textContent=`Cerco un fondale tra ${rng[0]} e ${rng[1]} m entro ${maxR>=1000?nf(maxR/1000)+' km':maxR+' m'}…`;
 const rings=[150,300,500,800,1100,1500].filter(r=>r<=maxR),brgs=Array.from({length:16},(_,k)=>k*22.5);
 const pts=[{ll:me,r:0,b:0}];for(const r of rings)for(const b of brgs)pts.push({ll:offsetLL(me,b,r),r,b});
 let next=0;const work=async()=>{while(next<pts.length){const p=pts[next++];const mine=mySonarAt(p.ll[0],p.ll[1]);p.d=mine?mine.d:await emoDepth(p.ll[0],p.ll[1]);p.mine=!!mine}};
 await Promise.all(Array.from({length:6},work));
 const myD=pts[0].d,ok=pts.filter(p=>p.d!=null&&p.r>0);
 if(!ok.length){$('smMsg').textContent='Non trovo dati di profondità qui intorno.';return}
 const at=(r,b)=>pts.find(p=>p.r===r&&p.b===b);
 for(const p of ok){
  const fit=p.d>=rng[0]&&p.d<=rng[1]?1:Math.max(0,1-Math.min(Math.abs(p.d-rng[0]),Math.abs(p.d-rng[1]))/(rng[1]-rng[0]+5));
  const ri=rings.indexOf(p.r),nb=[at(rings[ri-1],p.b),at(rings[ri+1],p.b),at(p.r,(p.b+22.5)%360),at(p.r,(p.b+337.5)%360)].filter(x=>x&&x.d!=null);
  const grad=nb.length?Math.max(...nb.map(x=>Math.abs(x.d-p.d)))/Math.max(4,p.d*.3):0;
  let sc=fit*(1+.6*Math.min(1,grad))*(1-.35*p.r/maxR);
  if(W.c&&W.c.off&&h.W>=5&&myD!=null&&p.d>myD)sc*=.6;
  if(p.mine)sc*=1.1;
  p.sc=sc;p.grad=grad;
 }
 ok.sort((a,b)=>b.sc-a.sc);const best=ok[0];
 if(best.sc<.15){$('smMsg').textContent=`Nessun fondale tra ${rng[0]} e ${rng[1]} m a distanza ragionevole. Prova un'altra tecnica o spostati.`;return}
 planTo(best.ll,best.d,{grad:best.grad,mine:best.mine});
}
/* ---------- mega scarroccio: deriva lunga con vento e corrente ora per ora ---------- */
function weatherSeq(ll,hours){
 let src=null;if(allD&&allD.spots.length&&smap)src=allD.spots.map(x=>({x,d:smap.distance(ll,[x.s.lat,x.s.lon])})).sort((a,b)=>a.d-b.d)[0].x;
 const D=src?src.D:data;if(!D)return null;const now=new Date();let i=0;D.hours.forEach((h,k)=>{if(parseLocal(h.ts)<=now)i=k});
 return{hs:D.hours.slice(i,i+hours),c:src?src.C[i]:(an?an[i]:null),s:src?src.s:spot()};
}
const offXY=(ll,dx,dy)=>[ll[0]+dy/110540,ll[1]+dx/(111320*Math.cos(ll[0]*Math.PI/180))];
function megaTrack(hs,hours){const out=[[0,0]];let x=0,y=0;for(let k=1;k<=hours*6;k++){const D=driftAt(hs[Math.min(hs.length-1,Math.floor((k-1)/6))]),m=D.sp*.5144*600;x+=m*Math.sin(D.dir*Math.PI/180);y+=m*Math.cos(D.dir*Math.PI/180);out.push([x,y])}return out}
function gridDepth(g,lat,lon){const x=Math.floor((lon-g.x0)/(g.x1-g.x0)*g.w),y=Math.floor((g.y1-lat)/(g.y1-g.y0)*g.h);if(x<0||y<0||x>=g.w||y>=g.h)return undefined;const m=mySonarAt(lat,lon);return m?m.d:g.d[y*g.w+x]}
function driftCheck(ll){
 if(!kayak())return'Il punto di scarroccio è per la pesca in kayak.';
 const Q=weatherSeq(ll,1);if(!Q||!Q.hs.length)return'In attesa delle previsioni.';
 const sf=Q.c?safety(Q.hs[0],Q.c,Q.s,true):{l:0,m:[]};
 if(sf.l===2)return'Kayak sconsigliato adesso: '+(sf.m[0]||'condizioni del mare non adatte.');
 return null;
}
function megaCheck(H,ll){
 const base=driftCheck(ll);if(base)return base;
 const Q=weatherSeq(ll,H);
 if(Q.hs.length<H)return`Le previsioni non coprono le prossime ${H} ore.`;
 const maxW=Math.max(...Q.hs.map(h=>h.W||0)),maxG=Math.max(...Q.hs.map(h=>h.G||0)),maxH=Math.max(...Q.hs.map(h=>h.H||0));
 if(maxW>=14||maxG>=20||maxH>=.9)return`Mega scarroccio non disponibile: nelle prossime ${H} ore il vento arriva a ${nf(maxW,0)} kn (raffiche ${nf(maxG,0)}) e l'onda a ${nf(maxH)} m, troppo per restare fuori così a lungo.`;
 const tr=megaTrack(Q.hs,H);let len=0;for(let k=1;k<tr.length;k++)len+=Math.hypot(tr[k][0]-tr[k-1][0],tr[k][1]-tr[k-1][1]);
 if(len<150)return`Mega scarroccio non disponibile: deriva quasi nulla nelle prossime ${H} ore (${Math.round(len)} m in tutto). Con questa calma conviene l'ancora o pagaiare piano sul punto.`;
 return null;
}
function updateDriftBtns(){
 if(!smap||!$('smMega'))return;
 const ll=lastPos||[smap.getCenter().lat,smap.getCenter().lng],a=driftCheck(ll),m=a?null:megaCheck(+$('smMegaH').value||2,ll),box=$('smWhy');
 $('smDrift').disabled=!!a;$('smMega').disabled=!!(a||m);
 box.textContent=a||m||'';box.hidden=!(a||m);
}
async function megaDrift(){
 if(!kayak()){$('smMsg').textContent='Il mega scarroccio è per la pesca in kayak: scegli Kayak in alto.';return}
 if(!lastPos){$('smMsg').textContent='Prima attivo la tua posizione…';if(watchId==null)locate();const t0=Date.now();while(!lastPos&&Date.now()-t0<20000)await new Promise(r=>setTimeout(r,500));if(!lastPos)return}
 const H=+$('smMegaH').value||2,T=tech(),rng=DEPTHS[T.id]||[5,30],me=lastPos,Q=weatherSeq(me,H);
 const why=megaCheck(H,me);if(why){$('smMsg').textContent=why;updateDriftBtns();return}
 const h0=Q.hs[0],tr=megaTrack(Q.hs,H),R=Q.c&&Q.c.off?800:1500;
 let len=0;for(let k=1;k<tr.length;k++)len+=Math.hypot(tr[k][0]-tr[k-1][0],tr[k][1]-tr[k-1][1]);
 const xs=tr.map(p=>p[0]),ys=tr.map(p=>p[1]),sw=offXY(me,Math.min(0,...xs)-R-300,Math.min(0,...ys)-R-300),ne=offXY(me,Math.max(0,...xs)+R+300,Math.max(0,...ys)+R+300);
 $('smMsg').textContent=`Calcolo una deriva di ${H} ${H>1?'ore':'ora'} (circa ${nf(len/1852)} miglia) sui fondali tra ${rng[0]} e ${rng[1]} m…`;
 let g;try{g=await bathyGrid({w:+sw[1].toFixed(3),e:+ne[1].toFixed(3),s:+sw[0].toFixed(3),n:+ne[0].toFixed(3)})}catch(e){$('smMsg').textContent='Fondali non disponibili in questo momento: riprova tra poco.';return}
 const rings=[0,300,600,900,1200,1500].filter(r=>r<=R),cands=[];
 for(const r of rings)for(let b=0;b<(r?360:1);b+=22.5){
  const st=r?offsetLL(me,b,r):me,pts=tr.map(o=>offXY(st,o[0],o[1])),dep=pts.map(p=>gridDepth(g,p[0],p[1]));
  if(dep.some(d=>d===undefined||isNaN(d)||d<1.5))continue;
  let inR=0,part=0,edges=0;dep.forEach((d,k)=>{if(d>=rng[0]&&d<=rng[1])inR++;else if(d>=rng[0]*.75&&d<=rng[1]*1.25)part++;if(k&&Math.abs(d-dep[k-1])>=Math.max(2,.12*d))edges++});
  const n=dep.length;let sc=(inR+.35*part)/n*(1+.3*Math.min(1,edges/n*5))*(1-.25*r/1500);
  if(Q.c&&Q.c.off&&dep[n-1]>dep[0]*1.5)sc*=.7;
  cands.push({st,pts,dep,sc,inR:inR/n,r});
 }
 if(!cands.length){$('smMsg').textContent='Ogni deriva possibile da qui finisce a terra o fuori dai dati dei fondali: spostati più al largo o scegli una durata più corta.';return}
 cands.sort((a,b)=>b.sc-a.sc);const best=cands[0];
 if(best.sc<.12){$('smMsg').textContent=`Nessuna deriva di ${H} ${H>1?'ore':'ora'} resta sui fondali tra ${rng[0]} e ${rng[1]} m qui intorno. Prova un'altra tecnica o una durata più corta.`;return}
 stopMon();plan={mega:true,me,start:best.st,end:best.pts[best.pts.length-1],pts:best.pts,dep:best.dep,inR:best.inR,H,len,hs:Q.hs,D:driftAt(h0),tr};
 drawPlan();updateGo();
}
function drawPlan(){
 if(!smap||!plan)return;
 if(!driftLayer)driftLayer=L.layerGroup().addTo(smap);driftLayer.clearLayers();
 if(plan.mega){
  const{pts,dep,start,end,H}=plan,rng=DEPTHS[tech().id]||[5,30];
  for(let k=1;k<pts.length;k++){const ok=dep[k]>=rng[0]&&dep[k]<=rng[1];L.polyline([pts[k-1],pts[k]],{color:ok?'#ff5b2e':'#8aa7b0',weight:ok?5:3,opacity:.9,lineCap:'round'}).addTo(driftLayer)}
  for(let h=1;h<=H;h++){const k=Math.min(pts.length-1,h*6);L.circleMarker(pts[k],{radius:5,color:'#fff',weight:2,fillColor:'#0b2530',fillOpacity:1}).bindTooltip(`${h} h · ${nf(dep[k],0)} m`,{permanent:true,direction:'right',className:'hlbl'}).addTo(driftLayer)}
  L.marker(start,{icon:L.divIcon({className:'',html:'<div class="mk" style="background:#0e7486;width:28px;height:28px;font-size:13px">↓</div>',iconSize:[28,28],iconAnchor:[14,14]})}).bindTooltip('Parti da qui',{permanent:true,direction:'top',offset:[0,-12]}).addTo(driftLayer);
  L.marker(end,{icon:L.divIcon({className:'',html:'<div class="mk" style="background:#0b2530;width:24px;height:24px;font-size:12px">■</div>',iconSize:[24,24],iconAnchor:[12,12]})}).bindTooltip('Fine',{direction:'top',offset:[0,-10]}).addTo(driftLayer);
  if(lastPos)L.polyline([lastPos,start],{color:'#2a7bff',weight:3,opacity:.8}).addTo(driftLayer);
  smap.fitBounds(L.latLngBounds([plan.me,...pts]).pad(.2));return;
 }
 const{best,start,end}=plan;
 L.polyline([start,best.ll,end],{color:'#ff5b2e',weight:4,dashArray:'2 8',lineCap:'round'}).addTo(driftLayer);
 L.circleMarker(best.ll,{radius:12,color:'#ff5b2e',weight:4,fillOpacity:.15}).bindTooltip(`Punto: ${nf(best.d)} m`,{permanent:true,direction:'right'}).addTo(driftLayer);
 L.marker(start,{icon:L.divIcon({className:'',html:'<div class="mk" style="background:#0e7486;width:28px;height:28px;font-size:13px">↓</div>',iconSize:[28,28],iconAnchor:[14,14]})}).bindTooltip('Parti da qui',{permanent:true,direction:'top',offset:[0,-12]}).addTo(driftLayer);
 if(lastPos)L.polyline([lastPos,start],{color:'#2a7bff',weight:3,opacity:.8}).addTo(driftLayer);
 smap.fitBounds(L.latLngBounds([plan.me,start,best.ll,end]).pad(.35));
}
/* ---------- controllo GPS del mega scarroccio ---------- */
let mon=null,audioCtx=null,wakeLock=null;
async function keepAwake(){try{if('wakeLock'in navigator&&!wakeLock){wakeLock=await navigator.wakeLock.request('screen');wakeLock.addEventListener('release',()=>{wakeLock=null})}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(mon&&document.visibilityState==='visible'){keepAwake();monTick()}});
function siren(on){
 if(mon&&mon.snd){try{mon.snd()}catch(e){}mon.snd=null}
 if(!on||!audioCtx||!mon)return;
 const o=audioCtx.createOscillator(),g=audioCtx.createGain(),l=audioCtx.createOscillator(),lg=audioCtx.createGain();
 o.type='square';o.frequency.value=880;g.gain.value=.2;l.type='square';l.frequency.value=2;lg.gain.value=.2;
 l.connect(lg);lg.connect(g.gain);o.connect(g);g.connect(audioCtx.destination);o.start();l.start();
 mon.snd=()=>{o.stop();l.stop()};
}
function chirp(){if(!audioCtx)return;const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.frequency.value=1200;g.gain.value=.15;o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+.15)}
function blackout(on){
 let el=$('blackout');
 if(!el){
  el=document.createElement('div');el.id='blackout';el.hidden=true;
  el.innerHTML='<div class="bo-hold" id="boHold"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" class="bo-bg"/><circle cx="60" cy="60" r="52" class="bo-ring" id="boRing"/></svg><span>tieni premuto<br>2 secondi</span></div><div class="bo-st" id="boSt"></div>';
  document.body.appendChild(el);
  const h=$('boHold'),ring=$('boRing');let t=null;
  const up=()=>{clearTimeout(t);t=null;ring.style.transition='none';ring.style.strokeDashoffset='327'};
  h.addEventListener('pointerdown',e=>{e.preventDefault();up();requestAnimationFrame(()=>{ring.style.transition='stroke-dashoffset 2s linear';ring.style.strokeDashoffset='0'});t=setTimeout(()=>{up();blackout(false)},2000)});
  ['pointerup','pointercancel','pointerleave'].forEach(k=>h.addEventListener(k,up));
  el.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
  el.addEventListener('contextmenu',e=>e.preventDefault());
 }
 el.hidden=!on;document.body.classList.toggle('bo',on);boStatus();
}
function boStatus(){const st=$('boSt');if(!st||!mon||!plan)return;const el=Math.floor((Date.now()-mon.t0)/6e4),last=mon.checks[mon.checks.length-1];st.textContent=`Controllo attivo · ${Math.min(el,plan.H*60)} di ${plan.H*60} min${last?' · ultima verifica '+(last.ok?'ok':'fuori rotta'):''}`}
function startMon(){
 if(!plan||!plan.mega)return;
 try{audioCtx=audioCtx||new(window.AudioContext||window.webkitAudioContext)();audioCtx.resume()}catch(e){}
 if(!lastPos){$('smMsg').innerHTML='<strong>Serve il GPS attivo.</strong> Concedi la posizione e premi di nuovo "Avvia controllo GPS".';if(watchId==null)locate();return}
 if(watchId==null)locate();
 const far=smap.distance(lastPos,plan.start);
 mon={t0:Date.now(),o:lastPos.slice(),next:1,checks:[],alarm:null,lastFix:Date.now(),far};
 keepAwake();chirp();mon.timer=setInterval(monTick,10000);updateGo();blackout(true);
}
function stopMon(){blackout(false);if(!mon)return;clearInterval(mon.timer);siren(false);mon=null;if(wakeLock){wakeLock.release().catch(()=>{});wakeLock=null}}
function expectedAt(min){const tr=plan.tr,k=Math.min(tr.length-1,min/10),i=Math.floor(k),f=k-i,a=tr[i],b=tr[Math.min(tr.length-1,i+1)];return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]}
function raiseAlarm(t){if(!mon)return;mon.alarm=t;blackout(false);siren(true);try{navigator.vibrate&&navigator.vibrate([600,300,600,300,600])}catch(e){}}
function monTick(){
 if(!mon||!plan||!plan.mega||!lastPos)return;
 const min=(Date.now()-mon.t0)/6e4,end=plan.H*60;
 if(Date.now()-mon.lastFix>6e4&&navigator.geolocation)navigator.geolocation.getCurrentPosition(p=>{lastPos=[p.coords.latitude,p.coords.longitude];if(mon){mon.lastFix=Date.now();mon.gpsLost=false}},()=>{},{enableHighAccuracy:true,maximumAge:0,timeout:20000});
 if(Date.now()-mon.lastFix>5*6e4&&!mon.gpsLost){mon.gpsLost=true;raiseAlarm('GPS perso: nessuna posizione da più di 5 minuti. Controlla che l\'app sia aperta e la posizione attiva.')}
 while(mon&&mon.next*15<=min+1e-6&&mon.next*15<=end){
  const m=mon.next*15,off=expectedAt(m),exp=offXY(mon.o,off[0],off[1]),dev=smap.distance(lastPos,exp),dExp=Math.hypot(off[0],off[1]),done=smap.distance(mon.o,lastPos),tol=Math.max(150,.35*dExp);
  const ok=dev<=tol,ratio=dExp>30?done/dExp:null,bd=dExp>30&&done>30?Math.abs(((bearing(mon.o,lastPos)-(Math.atan2(off[0],off[1])*180/Math.PI+360)%360)+540)%360-180):0;
  const why=ratio!=null&&ratio>1.5?'stai scarrocciando più veloce del previsto':ratio!=null&&ratio<.5?'stai scarrocciando più lento del previsto':bd>45?`la direzione è diversa di circa ${Math.round(bd)}°`:'sei fuori dalla linea prevista';
  mon.checks.push({m,ok,dev:Math.round(dev),tol:Math.round(tol),why});
  if(!ok)raiseAlarm(`Minuto ${m}: sei a ${Math.round(dev)} m dal punto previsto (tolleranza ${Math.round(tol)} m): ${why}. Valuta di rientrare o di ricalcolare la deriva.`);
  else chirp();
  mon.next++;
 }
 if(mon&&min>=end&&!mon.done){mon.done=true;chirp();blackout(false)}
 updateGo();boStatus();
}
function monHtml(){
 const el=Math.floor((Date.now()-mon.t0)/6e4),end=plan.H*60,nx=mon.next*15;
 return(mon.alarm?`<div class="alarm"><strong>Allarme.</strong> ${esc(mon.alarm)}<button type="button" id="monAck">Ho capito, spegni il suono</button></div>`:'')+
  `<strong>${mon.done?'Deriva finita.':'Controllo GPS attivo.'}</strong> ${Math.min(el,end)} di ${end} minuti${mon.done?'':` · prossima verifica al minuto ${nx}`}.`+
  (mon.far>150&&el<1?` Non eri sul punto di partenza: controllo la deriva dal punto in cui hai premuto avvia.`:'')+
  (mon.checks.length?`<ul class="monlist">${mon.checks.map(c=>`<li class="${c.ok?'ok':'ko'}">${c.ok?'✓':'✗'} ${c.m} min: ${c.dev} m dalla deriva prevista (tolleranza ${c.tol} m)${c.ok?'':' · '+esc(c.why)}</li>`).join('')}</ul>`:'')+
  `<div class="note">Durante il controllo lo schermo diventa nero e ignora i tocchi: per sbloccarlo tieni premuto 2 secondi al centro. Con un allarme si sblocca da solo. Tieni l'app aperta e non bloccare l'iPhone col tasto laterale, altrimenti il GPS si ferma. Abbassa la luminosità per risparmiare batteria.${'wakeLock'in navigator?'':' Questo browser non tiene lo schermo acceso da solo: disattiva il blocco automatico.'} Non sostituisce VHF o PLB.</div>`+
  `<div class="row">${mon.done?'':'<button type="button" id="monBlack">Schermo nero</button>'}<button type="button" id="monStop" class="ghost">Ferma controllo</button></div>`;
}
function Q_note(hs){const off=hs.some(h=>(h.W||0)>=10);return off?'<br><strong>Attenzione:</strong> in alcune ore il vento supera i 10 nodi, tieni d\'occhio il rientro.':''}
function updateGo(){
 if(!plan||!lastPos||!smap)return;
 if(plan.mega){
  const{start,end,H,len,inR,hs,me}=plan,dist=smap.distance(lastPos,start),brg=bearing(lastPos,start),back=smap.distance(end,me),rng=DEPTHS[tech().id]||[5,30];
  if(driftLayer){driftLayer.eachLayer(l=>{if(l instanceof L.Polyline&&l.options.color==='#2a7bff')l.setLatLngs([lastPos,start])})}
  if(mon){$('smMsg').innerHTML=monHtml();return}
  const hrs=hs.slice(0,H).map((h,k)=>{const D=driftAt(h);return`${k+1}ª ora ${nf(D.sp)} kn verso ${dirAbbr(D.dir)}`}).join(', ');
  $('smMsg').innerHTML=(dist<40?`<strong>Sei sul punto di partenza:</strong> smetti di pagaiare.`:`<strong>Vai ${dist<1000?Math.round(dist)+' m':nf(dist/1000)+' km'} verso ${dirAbbr(brg)} (${Math.round(brg)}°)</strong>, poi lasciati scarrocciare.`)+
   `<br>${H} ${H>1?'ore':'ora'} · ${nf(len/1000)} km · ${Math.round(inR*100)}% tra ${rng[0]} e ${rng[1]} m · rientro ${Math.round(back/1852/3*60)} min${Q_note(hs)}<details class="megad"><summary>Dettagli</summary>Deriva prevista: ${hrs}. I tratti arancioni sono sui fondali giusti. Alla fine sei a ${nf(back/1000)} km dal punto di partenza: il rientro è calcolato a 3 nodi di pagaiata.</details><button type="button" id="monStart">Avvia controllo GPS</button>`;
  return;
 }
 const dist=smap.distance(lastPos,plan.start),brg=bearing(lastPos,plan.start),D=plan.D,pass=Math.max(1,+prefs.pass||5);
 if(driftLayer){driftLayer.eachLayer(l=>{if(l instanceof L.Polyline&&l.options.color==='#2a7bff')l.setLatLngs([lastPos,plan.start])})}
 $('smMsg').innerHTML=dist<25?`<strong>Sei sul punto di partenza.</strong> Smetti di pagaiare: la deriva (${nf(D.sp)} nodi verso ${dirAbbr(D.dir)}) ti porta sopra il fondale di ${nf(plan.depth)} m in circa ${nf(pass,0)} minuti.`:
  `<strong>Vai ${dist<1000?Math.round(dist)+' m':nf(dist/1000)+' km'} verso ${dirAbbr(brg)} (${Math.round(brg)}°)</strong>, poi lasciati scarrocciare verso ${dirAbbr(D.dir)} a ${nf(D.sp)} nodi: passi sul fondale di ${nf(plan.depth)} m ${plan.best.grad>.5?'(cambio di fondale) ':''}dopo circa ${nf(pass,0)} minuti. ${plan.best.mine?'Profondità dalle tue misure.':'Profondità dal modello EMODnet.'}`;
}

/* ---------- caricamento ---------- */
async function load(){
 const s=spot(),key='pa-cache-'+s.id;
 $('status').textContent='Carico le previsioni…';
 if(map)map.setView([s.lat,s.lon],12);
 try{
  const[u1,u2]=urls(s);const f=await getJ(u1);let m=null;try{m=await getJ(u2)}catch(e){}
  data=build(f,m);store.set(key,{f,m,at:data.at});
  $('status').textContent=`${s.n} · aggiornato alle ${hm(new Date(data.at))}${m?'':' · dati mare non disponibili'}`;
 }catch(e){
  const c=store.get(key,null);
  if(c){data=build(c.f,c.m);data.at=c.at;$('status').textContent=`Senza connessione: previsioni salvate del ${new Date(c.at).toLocaleString('it-IT',{day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'})}`}
  else{
   data=null;an=null;$('detail').innerHTML=`<div class="err"><strong>Non riesco a scaricare le previsioni.</strong><p>Controlla la connessione e riprova. Puoi anche vedere l'app con dati di esempio.</p><div class="row"><button id="retry" type="button">Riprova</button><button id="demoBtn" class="ghost" type="button">Dati di esempio</button></div></div>`;
   $('status').textContent='Previsioni non disponibili';$('heat').innerHTML='';renderGear();return;
  }
 }
 sel=null;renderAll();
}
function renderAll(){if(!data){renderGear();return}an=analyze();if(sel==null||sel>=an.length)sel=nowIndex();renderHeat();renderDetail();renderWins()}

/* ---------- diario ---------- */
function renderLog(){
 $('log').innerHTML=log.length?log.slice().reverse().map(e=>`<li><div><strong>${esc(e.sp)}</strong>${e.size?' · '+esc(e.size):''} <small>${esc(new Date(e.ts).toLocaleString('it-IT',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}))} · ${esc(e.spot)} · ${esc(e.tech)}${e.bait?' · '+esc(e.bait):''}</small><small>${esc(e.cond)}</small>${e.note?`<small>${esc(e.note)}</small>`:''}</div><button class="ghost" type="button" data-del="${esc(e.id)}">Elimina</button></li>`).join(''):'<li class="note">Nessuna cattura salvata. Quando prendi un pesce segnala qui: le condizioni vengono aggiunte da sole.</li>';
}
function condNow(){
 if(!data||!an)return'';const i=nowIndex(),h=data.hours[i],a=an[i];
 return[`vento ${nf(h.W,0)} kn ${dirAbbr(h.WD)}`,h.H!=null?`onda ${nf(h.H)} m`:'',`pressione ${nf(h.P,0)} hPa (${a.dP>0?'+':''}${nf(a.dP)})`,h.SST!=null?`acqua ${nf(h.SST)} °C`:'',a.zr!=null?`marea ${a.zr>0?'crescente':'calante'}`:'',a.mo.n.toLowerCase(),`punteggio ${a.sc}`].filter(Boolean).join(', ');
}
async function copyText(t){try{await navigator.clipboard.writeText(t);return true}catch(e){const ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();let ok=false;try{ok=document.execCommand('copy')}catch(x){}ta.remove();return ok}}

/* ---------- eventi ---------- */
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.v){setView(b.dataset.v);return}
 if(b.dataset.open){prefs.spot=b.dataset.open;savePrefs();renderControls();const at=b.dataset.at;setView('prev');await load();if(data&&at){const k=data.hours.findIndex(x=>x.ts===at);if(k>=0){sel=k;renderHeat();renderDetail()}}return}
 if(b.dataset.here){const[la,lo]=b.dataset.here.split(',').map(Number);addSpotHere(la,lo);return}
 if(b.dataset.target){const[la,lo,dd]=b.dataset.target.split(',').map(Number);planTo([la,lo],dd);return}
 if(b.id==='smLocate'){locate();return}
 if(b.id==='smDrift'){findDrift();return}
 if(b.id==='smMega'){megaDrift().catch(e=>{console.warn('mega',e);$('smMsg').textContent='Errore nel calcolo della deriva.'});return}
 if(b.id==='monStart'){startMon();return}
 if(b.id==='monBlack'){blackout(true);return}
 if(b.id==='monStop'){stopMon();updateGo();return}
 if(b.id==='monAck'){if(mon){mon.alarm=null;siren(false)}updateGo();return}
 if(b.id==='smClear'){stopMon();plan=null;if(driftLayer)driftLayer.clearLayers();$('smMsg').textContent='';return}
 if(b.dataset.m){prefs.mode=b.dataset.m;savePrefs();renderControls();renderAll();renderSpotMap();return}
 if(b.dataset.t){prefs.tech[prefs.mode]=b.dataset.t;savePrefs();renderControls();renderAll();renderSpotMap();return}
 if(b.dataset.step){sel=clamp(sel+ +b.dataset.step,firstToday(),an.length-1);renderHeat();renderDetail();return}
 if(b.dataset.i){sel=+b.dataset.i;renderHeat();renderDetail();if(b.classList.contains('w'))$('ora').scrollIntoView({block:'start'});return}
 if(b.dataset.del){log=log.filter(x=>x.id!==b.dataset.del);store.set('pa-diario-v1',log);renderLog();catchLayers.forEach(drawCatches);return}
 if(b.dataset.delrod){gear.rods=gear.rods.filter(x=>x.id!==b.dataset.delrod);store.set('pa-gear-v1',gear);renderAll();return}
 if(b.dataset.dellure){gear.lures=gear.lures.filter(x=>x.id!==b.dataset.dellure);store.set('pa-gear-v1',gear);renderAll();return}
 if(b.id==='useDepth'){prefs.depth=+b.dataset.d;savePrefs();$('depth').value=prefs.depth;renderAll();$('depthOut').insertAdjacentHTML('beforeend',' <span class="note">Impostata.</span>');return}
 if(b.id==='updNow'||b.id==='forceUpd'){hardRefresh();return}
 if(b.id==='retry'||b.id==='reload')load();
 if(b.id==='demoBtn'){data=demo();$('status').textContent='Dati di esempio, non reali';sel=null;renderAll()}
 if(b.id==='nowBtn'&&data){sel=nowIndex();renderHeat();renderDetail();$('ora').scrollIntoView({block:'start'})}
 if(b.id==='copyLog'){
  const rows=[['data','spot','tecnica','specie','misura','esca','condizioni','note']].concat(log.map(x=>[new Date(x.ts).toLocaleString('it-IT'),x.spot,x.tech,x.sp,x.size,x.bait,x.cond,x.note]));
  $('copyMsg').textContent=await copyText(rows.map(r=>r.map(v=>`"${String(v??'').replace(/"/g,'""')}"`).join(';')).join('\n'))?'Diario copiato.':'Copia non riuscita.';
 }
 if(b.id==='backup'){$('copyMsg').textContent=await copyText(JSON.stringify({v:1,prefs,custom,gear,log,sonar}))?'Backup copiato: incollalo in una nota o mail per conservarlo.':'Copia non riuscita.'}
 if(b.id==='restore'){
  try{const j=JSON.parse($('restoreTxt').value);if(j.v!==1)throw 0;prefs=Object.assign(prefs,j.prefs||{});custom=j.custom||[];gear=Object.assign({rods:[],lures:[]},j.gear||{});log=j.log||[];sonar=j.sonar||[];
   savePrefs();store.set('pa-spots-v1',custom);store.set('pa-gear-v1',gear);store.set('pa-diario-v1',log);store.set('pa-sonar-v1',sonar);
   renderControls();renderLog();drawSonar();load();$('copyMsg').textContent='Backup ripristinato.'}catch(x){$('copyMsg').textContent='Il testo incollato non è un backup valido.'}
 }
 if(b.id==='sonarClear'){sonar=[];store.set('pa-sonar-v1',sonar);drawSonar();$('sonarMsg').textContent='Misure cancellate.'}
 if(b.id==='cGeo'){
  if(!navigator.geolocation){$('cMsg').textContent='Posizione non disponibile su questo browser.';return}
  $('cMsg').textContent='Cerco la posizione…';
  navigator.geolocation.getCurrentPosition(p=>{$('cLat').value=p.coords.latitude.toFixed(4);$('cLon').value=p.coords.longitude.toFixed(4);$('cMsg').textContent='Posizione trovata. Scegli verso dove guarda la costa e salva.'},()=>{$('cMsg').textContent='Posizione non concessa: inserisci le coordinate a mano.'},{enableHighAccuracy:true,timeout:15000});
 }
 if(b.id==='cSave'){
  const lat=parseFloat(String($('cLat').value).replace(',','.')),lon=parseFloat(String($('cLon').value).replace(',','.')),n=$('cName').value.trim()||'Il mio spot';
  if(!(lat>35&&lat<46.5&&lon>6.5&&lon<20.5)){$('cMsg').textContent='Coordinate fuori dai mari italiani.';return}
  const id='c-'+Date.now();custom.push({id,n,r:'I miei spot',lat,lon,f:+$('cFace').value,b:$('cBot').value});store.set('pa-spots-v1',custom);
  prefs.spot=id;savePrefs();renderControls();$('cMsg').textContent='Spot salvato.';load();
 }
});
for(const[id,k]of[['depth','depth'],['passMin','pass'],['drogue','drogue']]){$(id).value=prefs[k];$(id).addEventListener('input',e=>{prefs[k]=e.target.value;savePrefs();if(data){renderDrift();renderSide();renderGroups()}})}
$('cFace').innerHTML=FACES.map(f=>`<option value="${f[1]}">${f[0]}</option>`).join('');$('cFace').value='45';
$('lgSp').innerHTML=Object.entries(SP).map(([k,v])=>`<option value="${k}">${v.n}</option>`).join('')+'<option value="altro">Altro</option>';
$('rT').innerHTML=ROD_USES.map(u=>`<option value="${u[0]}">${u[1]}</option>`).join('');
$('lT').innerHTML=Object.entries(TYPES).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
$('logForm').addEventListener('submit',async e=>{
 e.preventDefault();const v=$('lgSp').value,btn=e.target.querySelector('button');btn.disabled=true;
 let pos=lastPos;
 if(!pos&&navigator.geolocation)pos=await new Promise(ok=>navigator.geolocation.getCurrentPosition(p=>ok([p.coords.latitude,p.coords.longitude]),()=>ok(null),{enableHighAccuracy:true,timeout:8000,maximumAge:60000}));
 log.push({id:String(Date.now()),ts:Date.now(),spot:spot().n,tech:tech().n,sp:v==='altro'?'Altro':SP[v].n,size:$('lgSize').value.trim(),bait:$('lgBait').value.trim(),note:$('lgNote').value.trim(),cond:condNow(),lat:pos?+pos[0].toFixed(5):null,lon:pos?+pos[1].toFixed(5):null});
 store.set('pa-diario-v1',log);$('lgSize').value=$('lgBait').value=$('lgNote').value='';btn.disabled=false;renderLog();catchLayers.forEach(drawCatches);
});
$('rodForm').addEventListener('submit',e=>{
 e.preventDefault();const num=id=>{const v=parseFloat(String($(id).value).replace(',','.'));return isFinite(v)?v:null};
 const r={id:'r'+Date.now(),n:$('rN').value.trim(),use:$('rT').value,len:num('rL'),min:num('rMin'),max:num('rMax'),reel:num('rReel'),pe:num('rPE'),lead:num('rLead')};
 if(r.min>r.max)[r.min,r.max]=[r.max,r.min];
 gear.rods.push(r);store.set('pa-gear-v1',gear);e.target.reset();renderAll();
});
$('lureForm').addEventListener('submit',e=>{
 e.preventDefault();const g=parseFloat(String($('lG').value).replace(',','.'));if(!isFinite(g))return;
 gear.lures.push({id:'l'+Date.now(),t:$('lT').value,g,cm:parseFloat(String($('lC').value).replace(',','.'))||null,col:$('lCol').value,n:$('lN').value.trim()});
 store.set('pa-gear-v1',gear);$('lG').value=$('lC').value=$('lN').value='';renderAll();
});
$('sonarFile').addEventListener('change',async e=>{
 let tot=0;for(const f of e.target.files){try{const pts=parseSonar(await f.text(),f.name);addSonar(pts);tot+=pts.length}catch(x){}}
 e.target.value='';drawSonar();
 $('sonarMsg').textContent=tot?`Importate ${tot.toLocaleString('it-IT')} misure. Celle totali: ${sonar.length.toLocaleString('it-IT')}.`:'Nessuna misura trovata nel file.';
 if(tot&&map){const last=sonar[sonar.length-1];map.setView([last[0]/CELL,last[1]/CELL],15)}
});
if('IntersectionObserver'in window){const mo=new IntersectionObserver(en=>{if(en.some(x=>x.isIntersecting)){initMap();mo.disconnect()}},{rootMargin:'300px'});mo.observe($('map'))}else initMap();
setInterval(()=>{if(data&&!data.demo&&Date.now()-data.at>30*6e4)load();else if(data)renderAll()},5*6e4);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&data&&!data.demo&&Date.now()-data.at>30*6e4)load()});
/* aggiornamenti: service worker sempre ricontrollato, ricarica quando cambia, controllo di versione */
const APP_V=17;
async function hardRefresh(){try{for(const r of await navigator.serviceWorker.getRegistrations())await r.unregister();for(const k of await caches.keys())await caches.delete(k)}catch(e){}location.replace(location.pathname+'?r='+Date.now())}
async function checkVersion(){try{const j=await fetch('version.json?'+Date.now(),{cache:'no-store'}).then(r=>r.json());if(j.v>APP_V&&!$('updBar')){const d=document.createElement('div');d.id='updBar';d.className='updbar';d.innerHTML='<span>È disponibile una nuova versione.</span><button type="button" id="updNow">Aggiorna ora</button>';document.body.appendChild(d)}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')checkVersion()});
if('serviceWorker'in navigator&&(location.protocol==='https:'||location.hostname==='localhost')){
 let reloaded=false;const hadCtrl=!!navigator.serviceWorker.controller;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hadCtrl&&!reloaded){reloaded=true;location.reload()}});
 navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{r.update().catch(()=>{});document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')r.update().catch(()=>{})})}).catch(()=>{});
}
checkVersion();

$('smWhen').addEventListener('change',renderSpotMap);
$('smMegaH').addEventListener('change',updateDriftBtns);
setInterval(updateDriftBtns,5*6e4);
$('smHour').addEventListener('input',renderSpotMap);
document.querySelector('.tabbar').addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;document.querySelectorAll('.tabbar a').forEach(x=>x.setAttribute('aria-current',x===a));if(a.dataset.tab==='map'){e.preventDefault();setView('map')}else if(prefs.view==='map'){setView('prev');setTimeout(()=>{const t=document.querySelector(a.getAttribute('href'));t&&t.scrollIntoView()},30)}});
renderControls();renderLog();load();setView(prefs.view==='map'?'map':'prev');
}
