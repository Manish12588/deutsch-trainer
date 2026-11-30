/* ===================================================================
   VERB CONJUGATION for all pronouns (Learn tab > Verbs, expandable)
   The data has ich / du / er. The other three are derived:
     wir and sie / Sie  = infinitive (sein: sind)
     ihr                = verb stem + t (or + et after d / t and some consonant groups)
   Separable verbs (ich form has two words, e.g. "stehe auf") keep the prefix at the end.
   =================================================================== */
const CONJ_ROWS = [["ich","ich"],["du","du"],["er / sie / es","er"],["wir","wir"],["ihr","ihr"],["sie / Sie","sie"]];
function ihrOf(inf){
  const stem = inf.endsWith("en") ? inf.slice(0, -2) : inf.endsWith("n") ? inf.slice(0, -1) : inf;
  return stem + (/[dt]$/.test(stem) || /([bcdfgkpt][mn]|chn)$/.test(stem) ? "et" : "t");
}
function conjForms(v){
  const parts = v.ich.split(" "), prefix = parts.length > 1 ? parts[parts.length - 1] : "";
  const inf = prefix && v.de.startsWith(prefix) ? v.de.slice(prefix.length) : v.de, tail = prefix ? " " + prefix : "";
  if (v.de === "sein") return { ich:v.ich, du:v.du, er:v.er, wir:"sind", ihr:"seid", sie:"sind" };
  return { ich:v.ich, du:v.du, er:v.er, wir:inf + tail, ihr:ihrOf(inf) + tail, sie:inf + tail };
}
function conjBox(v){
  const f = conjForms(v), open = !!(ui.conjOpen && ui.conjOpen[v.de]);
  return `<div class="conj" ${open ? "" : "hidden"}>${CONJ_ROWS.map(([label, k]) => `<span>${label}</span><b>${esc(f[k])}</b>`).join("")}</div>`;
}
function conjBtn(v){
  const open = !!(ui.conjOpen && ui.conjOpen[v.de]);
  return `<button class="say conjb" title="All pronouns" aria-label="Show all forms of ${esc(v.de)}" aria-expanded="${open}" data-k="${esc(v.de)}" onclick="toggleConj(this)">${open ? "▴" : "▾"}</button>`;
}
function toggleConj(btn){                                   // DOM only, so the page does not jump
  const box = btn.closest(".wcard").querySelector(".conj"), open = box.hasAttribute("hidden");
  box.toggleAttribute("hidden", !open); btn.setAttribute("aria-expanded", String(open)); btn.textContent = open ? "▴" : "▾";
  ui.conjOpen = ui.conjOpen || {}; ui.conjOpen[btn.dataset.k] = open;
}
