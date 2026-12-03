/* ===================================================================
   GRAMMAR: Wo? Wohin? (A1)
   Wo? = you stay at a place.  Wohin? = you go to a place.
   Five categories + a mixed set. Each question is written by hand.
   Item: { p: prompt (___ = blank), a: right answer, o: all options, e: why, h: optional hint }
   "Richtig so" = the sentence in the prompt is already correct.
   Progress is stored in S.grammar["wo_" + category] (attempts, best, seen, rounds).
   =================================================================== */
const WOW_SETS = {
  home: { label:"Home, city, country", info:"zu Hause / nach Hause are fixed. Cities and countries without article: in (stay) and nach (go)." },
  build:{ label:"Buildings and rooms", info:"Stay: im / in der. Go: in den / in die / ins. The article decides." },
  open: { label:"Events and open places", info:"Markets, parties, the post office: auf dem / auf der (stay), auf den / auf die (go)." },
  pers: { label:"People, work, holiday", info:"bei / zu with people. Fixed pairs: auf der Arbeit / zur Arbeit, im Urlaub / in den Urlaub, am Bahnhof / zum Bahnhof." },
  wowo: { label:"Wo or Wohin?",          info:"Stay or go? Pick the question word, then the right answer." },
  mix:  { label:"Mixed",                 info:"All five categories shuffled together." } };

const W_OK = "Richtig so";

const WOW_Q = {
home:[
 { p:"Ich gehe ___ Hause.", a:"nach", o:["nach","zu","in","bei"], e:"Going home is fixed: nach Hause." },
 { p:"Ich bin ___ Hause.", a:"zu", o:["nach","zu","in","bei"], e:"Being at home is fixed: zu Hause." },
 { p:"Wir fahren ___ Frankfurt.", a:"nach", o:["nach","in","zu","an"], e:"Going to a city without article: nach." },
 { p:"Ich wohne ___ Frankfurt.", a:"in", o:["nach","in","zu","bei"], e:"Staying in a city: in." },
 { p:"Sie fährt ___ Deutschland.", a:"nach", o:["nach","in","zu","an"], e:"Going to a country without article: nach." },
 { p:"Er arbeitet ___ Deutschland.", a:"in", o:["nach","in","zu","bei"], e:"Staying in a country: in." },
 { p:"Wir fahren ___ Schweiz.", a:"in die", o:["nach","in die","in der","zu"], e:"Countries with an article use in, not nach. Going: in die Schweiz." },
 { p:"Sie wohnt ___ Türkei.", a:"in der", o:["in die","in der","nach","zu"], e:"A country with an article. Staying: in der Türkei." },
 { p:"Meine Familie ist ___ Hause.", a:"zu", o:["nach","zu","in","bei"], e:"Being at home: zu Hause." },
 { p:"Ich fahre ___ Berlin.", a:"nach", o:["nach","in","zu","an"], e:"Going to a city: nach." },
 { p:"Ich bin nach Hause.", a:"Ich bin zu Hause.", o:["Ich bin zu Hause.","Ich bin in Hause.","Ich bin bei Hause.",W_OK], h:"Find the correct version", e:"Being at home is zu Hause. nach Hause is only for going." },
 { p:"Wir fahren zu Berlin.", a:"Wir fahren nach Berlin.", o:["Wir fahren nach Berlin.","Wir fahren an Berlin.","Wir fahren bei Berlin.",W_OK], h:"Find the correct version", e:"Going to a city: nach Berlin." }
],
build:[
 { p:"Ich bin ___ Supermarkt.", a:"im", o:["im","in den","ins","zum"], e:"Staying: in dem → im (der Supermarkt)." },
 { p:"Wir sind ___ Schule.", a:"in der", o:["in der","in die","im","zur"], e:"Staying: in der Schule (die Schule)." },
 { p:"Er ist ___ Kino.", a:"im", o:["im","ins","in den","nach"], e:"Staying: im Kino (in dem, das Kino)." },
 { p:"Sie ist ___ Apotheke.", a:"in der", o:["in der","in die","im","ins"], e:"Staying: in der Apotheke (die Apotheke)." },
 { p:"Wir sind ___ Restaurant.", a:"im", o:["im","ins","in den","in der"], e:"Staying: im Restaurant (das Restaurant)." },
 { p:"Ich bin ___ Bäckerei.", a:"in der", o:["in der","in die","im","ins"], e:"Staying: in der Bäckerei (die Bäckerei)." },
 { p:"Ich gehe ___ Supermarkt.", a:"in den", o:["in den","im","in der","ins"], e:"Going: in den Supermarkt (der Supermarkt becomes den)." },
 { p:"Wir gehen ___ Schule.", a:"in die", o:["in die","in der","im","ins"], e:"Going: in die Schule (die stays die)." },
 { p:"Er geht ___ Kino.", a:"ins", o:["ins","im","in den","in die"], e:"Going: in das → ins (das Kino)." },
 { p:"Sie geht ___ Apotheke.", a:"in die", o:["in die","in der","im","ins"], e:"Going: in die Apotheke." },
 { p:"Wir gehen ___ Restaurant.", a:"ins", o:["ins","im","in den","in die"], e:"Going: in das → ins (das Restaurant)." },
 { p:"Ich gehe ___ Bäckerei.", a:"in die", o:["in die","in der","im","ins"], e:"Going: in die Bäckerei." },
 { p:"Ich gehe in Kino.", a:"Ich gehe ins Kino.", o:["Ich gehe ins Kino.","Ich gehe zu Kino.","Ich gehe nach Kino.",W_OK], h:"Find the correct version", e:"Going to a building: in + das → ins Kino." },
 { p:"Ich bin in die Schule.", a:"Ich bin in der Schule.", o:["Ich bin in der Schule.","Ich bin in den Schule.","Ich bin nach Schule.",W_OK], h:"Find the correct version", e:"Staying: in der Schule. in die is for going." }
],
open:[
 { p:"Wir sind ___ Weihnachtsmarkt.", a:"auf dem", o:["auf dem","auf den","im","nach"], e:"Staying: auf dem Weihnachtsmarkt (der Weihnachtsmarkt)." },
 { p:"Wir gehen ___ Weihnachtsmarkt.", a:"auf den", o:["auf den","auf dem","im","nach"], e:"Going: auf den Weihnachtsmarkt (der becomes den)." },
 { p:"Ich bin ___ Post.", a:"auf der", o:["auf der","auf die","auf dem","nach"], e:"Staying: auf der Post (die Post)." },
 { p:"Ich gehe ___ Post.", a:"auf die", o:["auf die","auf der","auf das","nach"], e:"Going: auf die Post (die stays die)." },
 { p:"Er ist ___ Markt.", a:"auf dem", o:["auf dem","auf den","im","nach"], e:"Staying: auf dem Markt (der Markt)." },
 { p:"Wir gehen ___ Markt.", a:"auf den", o:["auf den","auf dem","im","nach"], e:"Going: auf den Markt." },
 { p:"Sie ist ___ Party.", a:"auf der", o:["auf der","auf die","auf dem","nach"], e:"Staying: auf der Party (die Party)." },
 { p:"Wir gehen ___ Party.", a:"auf die", o:["auf die","auf der","auf das","nach"], e:"Going: auf die Party." },
 { p:"Wir sind auf den Weihnachtsmarkt.", a:"Wir sind auf dem Weihnachtsmarkt.", o:["Wir sind auf dem Weihnachtsmarkt.","Wir sind in Weihnachtsmarkt.","Wir sind nach Weihnachtsmarkt.",W_OK], h:"Find the correct version", e:"Staying: auf dem. auf den is for going." },
 { p:"Ich gehe auf Weihnachtsmarkt.", a:"Ich gehe auf den Weihnachtsmarkt.", o:["Ich gehe auf den Weihnachtsmarkt.","Ich gehe auf dem Weihnachtsmarkt.","Ich gehe zu Weihnachtsmarkt.",W_OK], h:"Find the correct version", e:"Going: auf den Weihnachtsmarkt. The article cannot be dropped." }
],
pers:[
 { p:"Ich bin ___ Arzt.", a:"beim", o:["beim","zum","im","in den"], e:"Staying with a person: bei + dem → beim." },
 { p:"Ich gehe ___ Arzt.", a:"zum", o:["zum","beim","im","in den"], e:"Going to a person: zu + dem → zum." },
 { p:"Wir sind ___ Freunden.", a:"bei", o:["bei","zu","in","auf"], e:"Staying with people: bei Freunden." },
 { p:"Wir gehen ___ Freunden.", a:"zu", o:["zu","bei","nach","in"], e:"Going to people: zu Freunden." },
 { p:"Sie ist ___ Ärztin.", a:"bei der", o:["bei der","zur","beim","zum"], e:"Staying with a woman: bei der Ärztin (die Ärztin)." },
 { p:"Sie geht ___ Ärztin.", a:"zur", o:["zur","bei der","beim","zum"], e:"Going to a woman: zu + der → zur Ärztin." },
 { p:"Ich bin ___ Arbeit.", a:"auf der", o:["auf der","auf die","zur","nach"], e:"Staying at work: auf der Arbeit. Learn it as a pair." },
 { p:"Ich gehe ___ Arbeit.", a:"zur", o:["zur","auf der","nach","bei der"], e:"Going to work: zu + der → zur Arbeit. Learn it as a pair." },
 { p:"Wir sind ___ Urlaub.", a:"im", o:["im","in den","zum","nach"], e:"On holiday: im Urlaub. Fixed." },
 { p:"Wir fahren ___ Urlaub.", a:"in den", o:["in den","im","zum","nach"], e:"Going on holiday: in den Urlaub. Fixed." },
 { p:"Er ist ___ Bahnhof.", a:"am", o:["am","zum","nach","bei"], e:"Staying at the station: an + dem → am Bahnhof." },
 { p:"Er geht ___ Bahnhof.", a:"zum", o:["zum","am","nach","bei"], e:"Going to the station: zu + dem → zum Bahnhof." },
 { p:"Ich gehe in Arzt.", a:"Ich gehe zum Arzt.", o:["Ich gehe zum Arzt.","Ich gehe nach Arzt.","Ich gehe auf Arzt.",W_OK], h:"Find the correct version", e:"A doctor is a person: zu (go) and bei (stay), not in." }
],
wowo:[
 { p:"Ich bin zu Hause. Which question fits?", a:"Wo?", o:["Wo?","Wohin?"], e:"You stay, so the question is Wo?" },
 { p:"Wir gehen ins Kino. Which question fits?", a:"Wohin?", o:["Wo?","Wohin?"], e:"You move there, so the question is Wohin?" },
 { p:"Wir sind im Kino. Which question fits?", a:"Wo?", o:["Wo?","Wohin?"], e:"You stay, so the question is Wo?" },
 { p:"Er fährt nach Berlin. Which question fits?", a:"Wohin?", o:["Wo?","Wohin?"], e:"nach shows movement, so the question is Wohin?" },
 { p:"Sie wohnt in Frankfurt. Which question fits?", a:"Wo?", o:["Wo?","Wohin?"], e:"Living somewhere is staying, so the question is Wo?" },
 { p:"Ich gehe zum Arzt. Which question fits?", a:"Wohin?", o:["Wo?","Wohin?"], e:"zum + gehen = movement, so the question is Wohin?" },
 { p:"Wir sind auf dem Weihnachtsmarkt. Which question fits?", a:"Wo?", o:["Wo?","Wohin?"], e:"You stay, so the question is Wo?" },
 { p:"Sie geht auf die Post. Which question fits?", a:"Wohin?", o:["Wo?","Wohin?"], e:"auf die + gehen = movement, so the question is Wohin?" },
 { p:"Ich fahre in den Urlaub. Which question fits?", a:"Wohin?", o:["Wo?","Wohin?"], e:"in den Urlaub fahren = movement, so the question is Wohin?" },
 { p:"Ich bin im Urlaub. Which question fits?", a:"Wo?", o:["Wo?","Wohin?"], e:"You stay, so the question is Wo?" },
 { p:"___ gehst du? – Ich gehe ins Kino.", a:"Wohin", o:["Wo","Wohin"], e:"gehen + ins = movement, so ask Wohin?" },
 { p:"___ bist du? – Ich bin im Supermarkt.", a:"Wo", o:["Wo","Wohin"], e:"sein + im = staying, so ask Wo?" },
 { p:"___ fährst du? – Nach Hamburg.", a:"Wohin", o:["Wo","Wohin"], e:"nach shows movement, so ask Wohin?" },
 { p:"Wo wohnst du? Choose the answer.", a:"In Frankfurt.", o:["In Frankfurt.","Nach Frankfurt.","Zu Frankfurt.","Auf Frankfurt."], e:"Wo? asks where you stay: in + city." },
 { p:"Wo ist Tom? Choose the answer.", a:"Er ist zu Hause.", o:["Er ist zu Hause.","Er geht nach Hause.","Er ist nach Hause.","Er geht zu Hause."], e:"Wo? asks where he is: zu Hause. nach Hause is for going." }
]};

/* ---------- builder, start, stats ---------- */
const wowPools = set => set === "mix" ? Object.keys(WOW_Q) : [set];
const wowTotal = set => wowPools(set).reduce((a, k) => a + WOW_Q[k].length, 0);
function makeWow(it){
  const ok = it.a === W_OK, blank = it.p.includes("___");
  const full = ok ? it.p : blank ? it.p.replace("___", it.a).replace(/\s+/g, " ") : it.a;
  return { type:"choice", prompt:esc(it.p).replace("___", '<span class="blank">_____</span>'), hint:it.h || "",
    options:shuffle(it.o.slice()), answer:it.a, say:full, explain:`${full} — ${it.e}` };
}
function startWow(n, set){
  set = WOW_SETS[set] ? set : "home";
  n = Math.min(n, wowTotal(set));
  const g = (S.grammar = S.grammar || {}), pools = wowPools(set);
  let pick = [];
  pools.forEach((k, pi) => {
    const gk = "wo_" + k; g[gk] = g[gk] || { attempts:0, best:0, bestTotal:0, seen:[] };
    const need = Math.min(WOW_Q[k].length, Math.floor(n / pools.length) + (pi < n % pools.length ? 1 : 0));
    if (!need) return;
    const all = WOW_Q[k].map((_, i) => i);
    let ids = shuffle(all.filter(i => !g[gk].seen.includes(i))).slice(0, need);              // unseen questions first
    const again = [];                                                                          // ids already seen in an earlier round
    if (ids.length < need){ const extra = shuffle(all.filter(i => !ids.includes(i))).slice(0, need - ids.length); again.push(...extra); ids = ids.concat(extra); g[gk].seen = ids.slice(); g[gk].rounds = (g[gk].rounds || 1) + 1; }   // all seen: new round
    else g[gk].seen = g[gk].seen.concat(ids);
    pick = pick.concat(ids.map(i => [k, i, again.includes(i)]));
  });
  pick = shuffle(pick);
  quiz = { mode:"wow", set, setLabel:WOW_SETS[set].label, n, qs:pick.map(([k, i, old]) => ({ ...makeWow(WOW_Q[k][i]), old })), i:0, score:0, wrong:[], answered:false, last:null, done:false };
  save(); render();
}
function wowStat(set){
  const p = S.grammar && S.grammar["wo_" + set], total = wowTotal(set), keys = wowPools(set).map(k => "wo_" + k);
  const seen = keys.reduce((a, k) => a + ((S.grammar && S.grammar[k] && S.grammar[k].seen.length) || 0), 0);
  return `<div class="muted tiny" style="margin-top:4px">${WOW_SETS[set].label}: ${p && p.attempts ? `best ${p.best}/${p.bestTotal} · ${p.attempts} ${p.attempts === 1 ? "try" : "tries"}` : "not tried yet"} · seen ${Math.min(seen, total)}/${total}${roundOf(keys) > 1 ? " · round " + roundOf(keys) : ""}</div>`;
}

/* ---------- learn page: one list with a Stay / Go switch ---------- */
const WOW_ROWS = [
  ["Home",                "Ich bin <b>zu</b> Hause.",                "Ich gehe <b>nach</b> Hause."],
  ["City or country",     "Ich bin <b>in</b> Frankfurt.",            "Ich fahre <b>nach</b> Frankfurt."],
  ["Person or doctor",    "Ich bin <b>beim</b> Arzt.",               "Ich gehe <b>zum</b> Arzt."],
  ["Building",            "Ich bin <b>im</b> Supermarkt.",           "Ich gehe <b>in den</b> Supermarkt."],
  ["Event or open place", "Ich bin <b>auf dem</b> Weihnachtsmarkt.", "Ich gehe <b>auf den</b> Weihnachtsmarkt."],
  ["Holiday",             "Ich bin <b>im</b> Urlaub.",               "Ich fahre <b>in den</b> Urlaub."],
  ["Work",                "Ich bin <b>auf der</b> Arbeit.",          "Ich gehe <b>zur</b> Arbeit."]
];
function viewWowTopic(){
  const set = ui.wset || "home", total = wowTotal(set), counts = [5,10,15,20].filter(k => k <= total), n = counts.includes(ui.wq) ? ui.wq : counts[Math.min(1, counts.length - 1)];
  const go = ui.wgo ? 1 : 0, open = howOpen();
  const how = `<div class="glass pad how">
      <button class="hhead" onclick="toggleHow()" aria-expanded="${open}"><b>How it works</b><span class="hmore">${open ? "Hide" : "Show"} ${open ? "▴" : "▾"}</span></button>
      ${open ? `<p class="muted tiny" style="margin:4px 0 10px">Two questions, one choice. Ask yourself: am I staying or going?</p>
      <div class="hq"><span class="hn">1</span><p><b>Stay or go?</b> <span class="st">Wo?</span> = you are at a place (<i>Ich bin im Kino.</i>). <span class="en">Wohin?</span> = you are going to a place (<i>Ich gehe ins Kino.</i>).</p></div>
      <div class="hq"><span class="hn">2</span><p><b>Which kind of place?</b> Home, city and country, person, building, event, holiday and work each have their own small word. Use the list below.</p></div>
      <div class="hq"><span class="hn">3</span><p><b>Learn the pair.</b> Say the stay sentence, then switch and say the go sentence. Only the small word changes.</p></div>
      <div class="hh">Watch out</div>
      <div class="hwarn">Countries with an article use in, not nach: <i>in der Schweiz</i> (stay), <i>in die Schweiz</i> (go).<br>zu Hause (stay) and nach Hause (go) are fixed. Never say <i>in Hause</i>.</div>` : ""}</div>`;
  const list = `<div class="glass pad mt"><b>Pattern list</b> <span class="muted">· ${go ? "Wohin? I am going to…" : "Wo? I am at…"}</span>
      <div class="row" style="margin:10px 0 6px"><button class="btn ${go ? "alt" : ""}" onclick="ui.wgo=false;render()">I am AT a place</button><button class="btn ${go ? "" : "alt"}" onclick="ui.wgo=true;render()">I am GOING to a place</button></div>
      <table class="gt"><tr><th>Place</th><th>${go ? "Wohin?" : "Wo?"}</th></tr>
        ${WOW_ROWS.map(r => `<tr><td>${r[0]}</td><td>${r[go + 1]}</td></tr>`).join("")}</table></div>`;
  const practice = `<div class="glass pad mt"><b>Practice test</b> <span class="muted">· ${wowTotal("mix")} questions in 5 categories</span>
      <label class="muted tiny" style="display:block;margin-top:10px">Category</label>
      <select onchange="ui.wset=this.value;render()">${Object.keys(WOW_SETS).map(k => `<option value="${k}" ${k===set?"selected":""}>${WOW_SETS[k].label} · ${wowTotal(k)} questions</option>`).join("")}</select>
      <div class="muted tiny" style="margin-top:6px">${WOW_SETS[set].info}</div>
      <label class="muted tiny" style="display:block;margin-top:10px">Number of questions</label>
      <select onchange="ui.wq=+this.value">${counts.map(k => `<option value="${k}" ${k===n?"selected":""}>${k} questions</option>`).join("")}</select>
      <div class="row"><button class="btn" onclick="startWow(ui.wq||${n}, ui.wset||'home')">Start test</button></div>
      <p class="muted tiny" style="margin-bottom:0">Pass mark 80 %. Random questions, unseen ones first, so you see all ${total} before any repeat. Wrong answers get an explanation.</p>
      <div style="margin-top:10px;border-top:1px solid var(--line);padding-top:8px">${Object.keys(WOW_SETS).map(wowStat).join("")}</div></div>`;
  return how + list + practice;
}
