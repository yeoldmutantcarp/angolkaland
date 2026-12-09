import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "./config.js";

const stages = [
 {name:"Első szavak",cefr:"A1 · Kezdő",desc:"Köszönések, bemutatkozás és egyszerű mondatok.",words:[
  {en:"hello",hu:"szia",sentence:"Hello, my name is Anna.",options:["szia","viszlát","köszönöm","kérem"]},
  {en:"please",hu:"kérem",sentence:"A glass of water, please.",options:["kérem","talán","mindig","holnap"]},
  {en:"thank you",hu:"köszönöm",sentence:"Thank you for your help.",options:["köszönöm","elnézést","jó reggelt","szívesen"]},
  {en:"goodbye",hu:"viszlát",sentence:"Goodbye, see you tomorrow.",options:["viszlát","jó éjszakát","üdvözlöm","kérem"]}
 ]},
 {name:"Mindennapi élet",cefr:"A1+ · Alapok",desc:"Otthon, család, étel és egyszerű kérések.",words:[
  {en:"breakfast",hu:"reggeli",sentence:"I have breakfast at eight.",options:["reggeli","vacsora","ebéd","uzsonna"]},
  {en:"kitchen",hu:"konyha",sentence:"The cups are in the kitchen.",options:["konyha","kert","hálószoba","fürdőszoba"]},
  {en:"daughter",hu:"lánya",sentence:"Her daughter lives nearby.",options:["lánya","testvére","nagymamája","barátja"]},
  {en:"hungry",hu:"éhes",sentence:"I am hungry. Is lunch ready?",options:["éhes","szomjas","fáradt","boldog"]}
 ]},
 {name:"Város és utazás",cefr:"A2 · Alapfok",desc:"Útbaigazítás, közlekedés és vásárlás.",words:[
  {en:"straight ahead",hu:"egyenesen előre",sentence:"Go straight ahead and turn left.",options:["egyenesen előre","a híd mögött","az utca végén","forduljon vissza"]},
  {en:"ticket",hu:"jegy",sentence:"I would like a return ticket.",options:["jegy","bőrönd","térkép","útlevél"]},
  {en:"receipt",hu:"nyugta",sentence:"Could I have a receipt, please?",options:["nyugta","számlaegyenleg","kedvezmény","pénztárca"]},
  {en:"appointment",hu:"időpont",sentence:"I have a doctor's appointment.",options:["időpont","gyógyszer","recept","vizsgálat"]}
 ]},
 {name:"Magabiztos hétköznapok",cefr:"A2+ · Erősödő alapok",desc:"Múlt idő, tervek és udvarias beszélgetések.",words:[
  {en:"yesterday",hu:"tegnap",sentence:"I visited my friend yesterday.",options:["tegnap","tegnapelőtt","ma reggel","jövő héten"]},
  {en:"usually",hu:"általában",sentence:"I usually walk after dinner.",options:["általában","ritkán","soha","azonnal"]},
  {en:"would you mind",hu:"zavarná, ha",sentence:"Would you mind opening the window?",options:["zavarná, ha","biztos benne, hogy","szeretné-e tudni","emlékszik-e rá"]},
  {en:"available",hu:"elérhető, szabad",sentence:"Are you available on Friday?",options:["elérhető, szabad","elfoglalt","késésben van","kíváncsi"]}
 ]},
 {name:"Történetek és tervek",cefr:"B1 · Középhaladó",desc:"Élménymesélés, magyarázat és kapcsolódó gondolatok.",words:[
  {en:"memorable",hu:"emlékezetes",sentence:"It was a memorable afternoon.",options:["emlékezetes","unalmas","mindennapi","kiszámítható"]},
  {en:"although",hu:"bár, habár",sentence:"Although it rained, we went out.",options:["bár, habár","ezért","amíg","hacsak nem"]},
  {en:"figure out",hu:"rájön, megfejt",sentence:"I finally figured out the answer.",options:["rájön, megfejt","felad","elhalaszt","megvásárol"]},
  {en:"look forward to",hu:"vár valamit örömmel",sentence:"I look forward to seeing you.",options:["vár valamit örömmel","aggódik valami miatt","lemond valamiről","emlékeztet valamire"]}
 ]},
 {name:"Vélemény és magyarázat",cefr:"B1+ · Magabiztos",desc:"Érvek, összehasonlítás és természetes párbeszéd.",words:[
  {en:"in my opinion",hu:"véleményem szerint",sentence:"In my opinion, this is the best option.",options:["véleményem szerint","ennek ellenére","például","véletlenül"]},
  {en:"reliable",hu:"megbízható",sentence:"She is a reliable neighbour.",options:["megbízható","kíváncsi","zajos","türelmetlen"]},
  {en:"even though",hu:"annak ellenére, hogy",sentence:"Even though I was tired, I cooked dinner.",options:["annak ellenére, hogy","amint","azért, hogy","mivel"]},
  {en:"to be used to",hu:"hozzá van szokva",sentence:"I am used to getting up early.",options:["hozzá van szokva","megpróbálja elkerülni","úgy döntött, hogy","alig várja"]}
 ]},
 {name:"Természetes angol",cefr:"B2 · Haladó",desc:"Árnyalatok, kifejezések és gördülékeny beszéd.",words:[
  {en:"to bring something up",hu:"felhoz egy témát",sentence:"She brought up an interesting point.",options:["felhoz egy témát","félretesz valamit","megold egy problémát","visszautasít egy ajánlatot"]},
  {en:"roughly speaking",hu:"nagyjából szólva",sentence:"Roughly speaking, it takes an hour.",options:["nagyjából szólva","őszintén szólva","más szóval","mindenekelőtt"]},
  {en:"subtle",hu:"finom, alig észrevehető",sentence:"There is a subtle difference in meaning.",options:["finom, alig észrevehető","nagyon hangos","teljesen egyértelmű","jelentéktelen"]},
  {en:"to weigh up",hu:"mérlegel",sentence:"We need to weigh up the options.",options:["mérlegel","megbecsül","lemásol","félretesz"]}
 ]},
 {name:"Kifejező angol",cefr:"B2+ · Rugalmas nyelvhasználat",desc:"Pontos megfogalmazás, udvariasság és összetettebb gondolatok.",words:[
  {en:"nevertheless",hu:"mindazonáltal",sentence:"Nevertheless, the idea is worth considering.",options:["mindazonáltal","ráadásul","példaképpen","végeredményben"]},
  {en:"to put it mildly",hu:"enyhén szólva",sentence:"The journey was difficult, to put it mildly.",options:["enyhén szólva","őszintén szólva","másképpen fogalmazva","minden kétséget kizáróan"]},
  {en:"I see where you're coming from",hu:"értem, mire gondol",sentence:"I see where you're coming from, but I disagree.",options:["értem, mire gondol","nem hallottam, amit mondott","ugyanott lakom","nem emlékszem rá"]},
  {en:"to make a point",hu:"nyomatékosít egy gondolatot",sentence:"She used an example to make a point.",options:["nyomatékosít egy gondolatot","témát vált","bocsánatot kér","kérdést tesz fel"]}
 ]}
];

const formats = [
 "Szópárosító","Hallás utáni játék","Mondatépítő","Memória-kihívás","Beszélgetős kaland","Betűvadász","Képes szókincs","Kakukktojás","Nyelvtani kert","Kifejezés-párok","Napi küldetés","Történetdetektív","Kiejtésműhely","Villámismétlés"
];
const gameNames = [
 ["Köszönj bátran","Mutatkozz be","Kedves szavak","Első párbeszéd"],
 ["A reggeli titka","Otthon körül","Családi történetek","Hogyan érzed magad?"],
 ["Merre menjek?","A pályaudvaron","A boltban","Időpontot kérek"],
 ["Tegnap történt","Szokások","Udvarias kérések","Szabad pénteken?"],
 ["Egy szép emlék","Kapcsold össze","Fejtsd meg!","Várakozás örömmel"],
 ["Mondd el a véleményed","Megbízható társ","Két gondolat között","Új szokások"],
 ["Hozd fel a témát","Nagyjából pontosan","Apró különbségek","Mérlegeld!"],
 ["Mindazonáltal","Enyhén szólva","Értelek, de…","Nyomatékosíts!"]
];
const allGames = stages.flatMap((s,si)=>gameNames[si].map((name,i)=>({
 id:`stage-${si+1}-game-${i+1}`, stage:si+1, title:name,
 format:formats[(si*4+i)%formats.length], skill:s.name
})));

const initial = {xp:0, stages:{}, completed:{}, name:"Kalandor", streak:0, lastDay:""};
let state = loadState();
let supabase = null, currentUser = null, activeGame = null, round = 0, score = 0, orderChoice = [], authMode = "signup";
const $ = (sel,root=document)=>root.querySelector(sel);
const $$ = (sel,root=document)=>[...root.querySelectorAll(sel)];
const root = $("#app");

function loadState(){
 try{return {...initial,...JSON.parse(localStorage.getItem("angolkaland-progress")||"{}")};}
 catch{return {...initial};}
}
function saveState(){localStorage.setItem("angolkaland-progress",JSON.stringify(state));}
const today = ()=>new Date().toISOString().slice(0,10);
const normal = s=>String(s).toLocaleLowerCase("hu").trim().replace(/[.!?,;:]/g,"").replace(/\s+/g," ");
function stageStats(n){return state.stages[n]||{attempts:0,answered:0,correct:0,days:[]};}
function mastered(n){
 const p=stageStats(n);
 return p.attempts>=3 && p.answered>=12 && p.correct/Math.max(1,p.answered)>=.8 && p.days.length>=2;
}
function maxStage(){
 for(let n=1;n<stages.length;n++){if(!mastered(n)) return n;}
 return stages.length;
}
function rankName(xp){return ["Kíváncsi felfedező","Szógyűjtő","Mondatépítő","Beszélgetőtárs","Magabiztos utazó","Angol kalandor"][Math.min(5,Math.floor(xp/180))];}
function speak(text){
 if(!("speechSynthesis" in window)){toast("Ezen az eszközön nem érhető el a hang.");return;}
 speechSynthesis.cancel();
 const u=new SpeechSynthesisUtterance(text);u.lang="en-GB";u.rate=.82;speechSynthesis.speak(u);
}
function toast(message){
 const node=$(".toast"); if(node){node.textContent=message;node.classList.add("show");setTimeout(()=>node.classList.remove("show"),2600);}
}
function render(){
 const unlocked=maxStage();
 root.innerHTML=`
 <header class="topbar">
  <a class="brand" href="#" aria-label="AngolKaland főoldal"><span class="brand-mark">A</span><span>Angol<span class="brand-accent">Kaland</span><small>ANGOLUL, JÁTÉKOSAN</small></span></a>
  <nav class="top-actions"><button class="nav-pill active" data-view="learn">Tanulás</button><button class="nav-pill" data-view="progress">Eredményeim</button><button class="account-button" id="account-button">${currentUser? "Fiókom":"Belépés"}</button></nav>
 </header>
 <main class="shell">
  <section class="welcome-row">
   <div><div class="eyebrow">A SAJÁT TEMPÓDBAN</div><h1>Szia, ${escapeHtml(state.name)}! <span>🌷</span></h1><p class="muted">Minden kis gyakorlás számít. Ma is te választod a kalandot.</p></div>
   <div class="xp-card"><span>⭐</span><div><strong>${state.xp}</strong><small>GYŰJTÖTT PONT</small></div></div>
  </section>
  <section class="journey-card">
   <div class="journey-info"><span class="journey-icon">🧭</span><div><small>JELENLEGI KALAND</small><h2>${stages[unlocked-1].name}</h2><p>${stages[unlocked-1].desc}</p></div></div>
   <div class="journey-stats"><span class="level-badge">${stages[unlocked-1].cefr}</span><div class="progress-track"><i style="width:${Math.min(100,stageStats(unlocked).correct/Math.max(1,stageStats(unlocked).answered)*100)}%"></i></div><small>${mastered(unlocked)?"Szint teljesítve!":`${stageStats(unlocked).attempts}/3 gyakorlás · ${stageStats(unlocked).days.length}/2 nap`}</small></div>
  </section>
  <div class="section-head"><div><div class="eyebrow">VÁLASSZ EGY JÁTÉKOT</div><h2>Angol kalandok</h2></div><span class="game-count">32 JÁTÉK · 8 SZINT</span></div>
  <div class="stage-list">
   ${stages.map((s,si)=>`
   <section class="stage-block ${si+1>unlocked?"locked":""}">
    <div class="stage-heading"><div><span class="stage-number">${si+1}</span><div><h3>${s.name}</h3><p>${s.cefr} <span>·</span> ${s.desc}</p></div></div><span class="stage-status">${mastered(si+1)?"✓ Teljesítve":si+1===unlocked?"Most tanulod": "🔒 Zárolva"}</span></div>
    <div class="game-grid">${gameNames[si].map((name,i)=>{
      const game=allGames[si*4+i],done=!!state.completed[game.id],icons=["🧩","🎧","🧱","🗣️","🔎","✍️","🛍️","💬","📖","🌱","🧠","🧳","🎵","✨"];
      return `<button class="game-card" data-game="${game.id}" ${si+1>unlocked?"disabled":""}><span class="game-icon">${icons[(si*4+i)%icons.length]}</span><span class="game-format">${game.format}</span><strong>${name}</strong><span class="game-foot">${done?"↻ Ismétlés":"▶ Kezdés"} <em>+40 XP</em></span></button>`;
    }).join("")}</div>
   </section>`).join("")}
  </div>
  <section class="gentle-note"><span>💚</span><p><strong>Nincs sietség.</strong> A következő szinthez legalább három gyakorlás, két külön nap, 12 kérdés és 80%-os pontosság szükséges. Bármikor visszatérhetsz a korábbi leckékhez.</p></section>
 </main>
 <footer><span>🇭🇺 Magyar segítség · 🇬🇧 Mindennapi angol</span><span>AngolKaland · Tanulj örömmel!</span></footer>
 <div class="toast" role="status"></div>
 <dialog id="auth-dialog" class="modal"><form method="dialog" class="modal-x"><button aria-label="Bezárás">×</button></form><div id="auth-content"></div></dialog>
 <dialog id="game-dialog" class="modal game-modal"><div id="game-content"></div></dialog>
 <dialog id="progress-dialog" class="modal"><div id="progress-content"></div></dialog>
 <div class="mode-note ${SUPABASE_URL&&SUPABASE_PUBLISHABLE_KEY?"hidden":""}">Vendég mód · A felhőfiókok beállítása még hátravan. A haladás ezen az eszközön mentődik.</div>
 `;
 $$(".nav-pill").forEach(b=>b.addEventListener("click",()=>b.dataset.view==="progress"?showProgress():render()));
 $("#account-button").addEventListener("click",showAuth);
 $$(".game-card:not(:disabled)").forEach(b=>b.addEventListener("click",()=>startGame(b.dataset.game)));
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function showProgress(){
 const d=$("#progress-dialog"),p=$("#progress-content");
 p.innerHTML=`<button class="close-round" data-close>×</button><div class="eyebrow">A TE HALADÁSOD</div><h2>Szép munka, ${escapeHtml(state.name)}!</h2><div class="big-xp">${state.xp} <small>XP</small></div><p class="muted">Rangod: ${rankName(state.xp)}</p>${stages.map((s,i)=>{const x=stageStats(i+1);return `<div class="progress-line"><div><strong>${i+1}. ${s.name}</strong><small>${x.attempts} gyakorlás · ${x.correct}/${x.answered} helyes válasz</small></div><span>${mastered(i+1)?"✓": "…"}</span></div>`}).join("")}<p class="muted small">A fejlődés nem verseny. A régebbi szintek mindig nyitva maradnak ismétlésre.</p>`;
 d.showModal();$("[data-close]",p).onclick=()=>d.close();
}
function showAuth(){
 const d=$("#auth-dialog"),p=$("#auth-content");
 const ready=!!(SUPABASE_URL&&SUPABASE_PUBLISHABLE_KEY);
 p.innerHTML=ready? `
 <div class="eyebrow">ANGOLKALAND-FIÓK</div><h2>${currentUser?"Üdv újra!": "Mentsd el a kalandod"}</h2>
 <p class="muted">${currentUser?"Be vagy jelentkezve.":"Fiókkal több eszközön is folytathatod a tanulást."}</p>
 ${currentUser? `<p class="signed-in">${escapeHtml(currentUser.email||"Bejelentkezve")}</p><button class="primary wide" id="signout">Kijelentkezés</button>`:
 `<div class="switcher"><button id="signup-tab" class="${authMode==="signup"?"selected":""}">Fiók létrehozása</button><button id="signin-tab" class="${authMode==="signin"?"selected":""}">Belépés</button></div><form id="auth-form"><label>E-mail cím<input name="email" type="email" required autocomplete="email"></label><label>Jelszó<input name="password" type="password" minlength="8" required autocomplete="${authMode==="signup"?"new-password":"current-password"}"></label><label>Megjelenő név<input name="name" maxlength="32" value="${escapeHtml(state.name)}" autocomplete="nickname"></label><button class="primary wide" type="submit">${authMode==="signup"?"Fiók létrehozása":"Belépés"}</button><p id="auth-message" class="muted small"></p></form>`}`:
 `<div class="eyebrow">HELYI ELŐNÉZET</div><h2>Fiókok előkészítés alatt</h2><p class="muted">A játékok és a pontgyűjtés már kipróbálható vendég módban. Az e-mailes fiókokhoz külön adatbázis-kapcsolat szükséges.</p><div class="account-preview"><span>👤</span><div><strong>Vendég: ${escapeHtml(state.name)}</strong><small>A haladás ezen a készüléken mentődik.</small></div></div><p class="small muted">Amint a Supabase-kapcsolat be van állítva, itt megjelenik a valódi regisztráció és belépés.</p>`;
 d.showModal();
 if(ready){
  $("#signup-tab")?.addEventListener("click",()=>{authMode="signup";d.close();showAuth();});
  $("#signin-tab")?.addEventListener("click",()=>{authMode="signin";d.close();showAuth();});
  $("#auth-form")?.addEventListener("submit",async e=>{
   e.preventDefault();const fd=new FormData(e.currentTarget),email=fd.get("email"),password=fd.get("password"),name=String(fd.get("name")||"Kalandor").slice(0,32);
   const msg=$("#auth-message");msg.textContent="Kapcsolódás…";
   try{
    if(!supabase) supabase= (await import("https://esm.sh/@supabase/supabase-js@2.90.1")).createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);
    const res=authMode==="signup"?await supabase.auth.signUp({email,password,options:{data:{display_name:name}}}):await supabase.auth.signInWithPassword({email,password});
    if(res.error) throw res.error;
    if(!res.data.session&&authMode==="signup"){msg.textContent="Nézd meg az e-mailjeidet, és erősítsd meg a címedet.";return;}
    currentUser=res.data.user;state.name=name;await cloudLoad();d.close();render();
   }catch(err){msg.textContent=err.message||"Nem sikerült. Próbáld újra.";}
  });
  $("#signout")?.addEventListener("click",async()=>{await supabase.auth.signOut();currentUser=null;d.close();render();});
 }
}
function startGame(id){
 activeGame=allGames.find(g=>g.id===id);round=0;score=0;orderChoice=[];
 const words=stages[activeGame.stage-1].words;
 activeGame.questions=[...words].sort(()=>Math.random()-.5);
 const d=$("#game-dialog");d.showModal();renderRound();
}
function renderRound(){
 const p=$("#game-content"),q=activeGame.questions[round],mode=["choice","listen","input","order"][round];
 const progress=(round/4)*100;
 const opts=q.options;
 let interaction="";
 if(mode==="choice"){
  interaction=`<div class="answer-grid">${[q.en,...["viszlát","talán","majdnem","később"]].filter((v,i,a)=>a.indexOf(v)===i).sort(()=>Math.random()-.5).map(v=>`<button class="answer-option" data-answer="${escapeHtml(v)}">${escapeHtml(v)}</button>`).join("")}</div>`;
 } else if(mode==="listen"){
  interaction=`<button class="listen-button" id="play-audio">🔊 Hallgasd meg: ${escapeHtml(q.en)}</button><div class="answer-grid">${opts.map(v=>`<button class="answer-option" data-answer="${escapeHtml(v)}">${escapeHtml(v)}</button>`).join("")}</div>`;
 } else if(mode==="input"){
  interaction=`<form id="answer-form" class="answer-form"><input name="answer" autocomplete="off" placeholder="Írd be angolul…" required><button class="primary" type="submit">Ellenőrzés</button></form>`;
 } else {
  const tokens=q.sentence.split(" ").sort(()=>Math.random()-.5);
  interaction=`<div class="tile-board" id="tile-board"></div><div class="tile-pool">${tokens.map((t,i)=>`<button class="word-tile" data-token="${i}" data-word="${escapeHtml(t)}">${escapeHtml(t)}</button>`).join("")}</div><button class="primary wide" id="check-order" disabled>Ellenőrzés</button>`;
 }
 p.innerHTML=`<div class="game-top"><span class="eyebrow">${escapeHtml(activeGame.format)} · ${round+1}/4</span><button class="close-round" id="quit-game">×</button></div><div class="round-track"><i style="width:${progress}%"></i></div><div class="game-center"><div class="game-emoji">${["🧩","🎧","📝","🧱"][round]}</div><h2>${mode==="choice"?"Válaszd ki a helyes angol szót":mode==="listen"?"Hallgasd meg, és értsd meg":mode==="input"?"Írd le angolul":"Építs egy helyes mondatot"}</h2><p class="game-prompt">${mode==="listen"?"Mit jelent a hallott kifejezés?":mode==="order"?escapeHtml(q.hu):escapeHtml(q.hu)}</p><p class="small muted">${mode==="order"?"A szavakat a megfelelő sorrendbe kell rakni.":"Gondolkodj nyugodtan. Nincs időkorlát."}</p>${interaction}<div id="feedback" aria-live="polite"></div></div>`;
 $("#quit-game").onclick=()=>{$("#game-dialog").close();render();};
 $("#play-audio")?.addEventListener("click",()=>speak(q.en));
 $$(".answer-option",p).forEach(b=>b.onclick=()=>checkAnswer(normal(b.dataset.answer)===normal(mode==="listen"?q.hu:q.en),q,mode));
 $("#answer-form")?.addEventListener("submit",e=>{e.preventDefault();checkAnswer(normal(new FormData(e.currentTarget).get("answer"))===normal(q.en),q,mode);});
 const board=$("#tile-board");
 $$(".word-tile",p).forEach(b=>b.onclick=()=>{if(b.disabled)return; b.disabled=true;orderChoice.push(b.dataset.word);board.textContent=orderChoice.join(" ");$("#check-order").disabled=false;});
 $("#check-order")?.addEventListener("click",()=>checkAnswer(normal(orderChoice.join(" "))===normal(q.sentence),q,mode));
}
function checkAnswer(ok,q,mode){
 const p=$("#feedback");if(!p||p.dataset.done)return;p.dataset.done="1";
 if(ok)score++;
 p.innerHTML=`<div class="feedback ${ok?"correct":"incorrect"}"><strong>${ok?"Nagyszerű! 🌟":"Semmi baj, gyakorolunk tovább. 💚"}</strong><p>${escapeHtml(q.sentence)}</p><small>${escapeHtml(q.en)} = ${escapeHtml(q.hu)}</small><button class="primary wide" id="next-round">${round===3?"Eredmény megtekintése":"Következő"}</button></div>`;
 $("#next-round").onclick=()=>{round++;orderChoice=[];if(round<4)renderRound();else finishGame();};
}
async function finishGame(){
 const stage=activeGame.stage,day=today(),old=stageStats(stage);
 const next={...old,attempts:old.attempts+1,answered:old.answered+4,correct:old.correct+score,days:[...new Set([...old.days,day])]};
 state.stages[stage]=next;state.xp+=score*10;state.completed[activeGame.id]=true;state.lastDay=day;saveState();
 if(supabase&&currentUser){
  try{
   const {data,error}=await supabase.rpc("record_game_completion",{p_game_id:activeGame.id,p_points:score*10});
   if(error)throw error;
   if(typeof data==="number")state.xp=data;
   await cloudSave();saveState();
  }catch(err){console.warn("Cloud points could not be saved:",err.message);toast("A játék mentve helyben. A felhőszinkron később újrapróbálható.");}
 }
 const unlocked=maxStage();
 $("#game-content").innerHTML=`<div class="result-view"><div class="result-emoji">${score>=3?"🏆":"🌱"}</div><div class="eyebrow">KALAND TELJESÍTVE</div><h2>${score===4?"Csodálatos munka!":score>=2?"Szép próbálkozás!":"Már az is siker, hogy gyakoroltál!"}</h2><div class="score-ring"><strong>${score}/4</strong><small>helyes</small></div><p>${score*10} pontot szereztél.</p><div class="result-tip">${mastered(stage)?"Ezt a szintet már ügyesen használod! A következő kaland megnyílt.":`Még ${Math.max(0,3-next.attempts)} gyakorlás szükséges ezen a szinten. Bármikor újra próbálhatod.`}</div><button class="primary wide" id="done-game">Vissza a kalandokhoz</button></div>`;
 $("#done-game").onclick=()=>{$("#game-dialog").close();activeGame=null;render();};
}
async function cloudLoad(){
 if(!supabase||!currentUser)return;
 const {data,error}=await supabase.from("profiles").select("display_name,total_xp,progress").eq("id",currentUser.id).maybeSingle();
 if(error)throw error;
 if(data){state.name=data.display_name||state.name;state.xp=Math.max(state.xp,data.total_xp||0);state.stages=data.progress?.stages||state.stages;state.completed=data.progress?.completed||state.completed;saveState();}
 else await cloudSave();
}
async function cloudSave(){
 if(!supabase||!currentUser)return;
 const {error}=await supabase.from("profiles").upsert({id:currentUser.id,display_name:state.name,total_xp:state.xp,progress:{stages:state.stages,completed:state.completed}});
 if(error)throw error;
}
async function initAuth(){
 if(!SUPABASE_URL||!SUPABASE_PUBLISHABLE_KEY)return;
 try{
  supabase=(await import("https://esm.sh/@supabase/supabase-js@2.90.1")).createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);
  const {data}=await supabase.auth.getSession();
  currentUser=data.session?.user||null;
  if(currentUser){await cloudLoad();render();}
  supabase.auth.onAuthStateChange(async(_event,session)=>{currentUser=session?.user||null;if(currentUser){try{await cloudLoad();}catch(e){console.warn(e);}}render();});
 }catch(err){console.warn("Supabase not configured:",err);}
}
render();
initAuth();
if("serviceWorker" in navigator) window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
