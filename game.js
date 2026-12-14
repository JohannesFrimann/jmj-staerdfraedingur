// Erfiðleikastig. Til að bæta við nýju stigi er nóg að bæta við línu hér.
const STIG = [
  { nafn: "1. Samlagning 1 til 10",   adgerd: "+", min: 1, max: 10 },
  { nafn: "2. Samlagning 1 til 100",  adgerd: "+", min: 1, max: 100 },
  { nafn: "3. Samlagning 1 til 1000", adgerd: "+", min: 1, max: 1000 },
  { nafn: "4. Frádráttur 1 til 10",   adgerd: "-", min: 1, max: 10 },
  { nafn: "5. Frádráttur 1 til 100",  adgerd: "-", min: 1, max: 100 },
  { nafn: "6. Frádráttur 1 til 1000", adgerd: "-", min: 1, max: 1000 },
  { nafn: "7. Margföldun 1 til 5",    adgerd: "×", min: 1, max: 5 },
  { nafn: "8. Margföldun 1 til 10",   adgerd: "×", min: 1, max: 10 },
  // Neðri talan getur haft sitt eigið bil (nedriMin/nedriMax)
  { nafn: "9. Margföldun 1 til 100 × 1 til 10", adgerd: "×", min: 1, max: 100, nedriMin: 1, nedriMax: 10,
    merki: "1 til 100 × 1 til 10" },
  // Deiling: min/max er bilið fyrir svarið, nedriMin/nedriMax fyrir töluna sem deilt er með.
  // Deilingin gengur alltaf upp (enginn afgangur í lokin).
  { nafn: "10. Deiling, deilt með 1 til 5",  adgerd: ":", min: 1, max: 5,   nedriMin: 1, nedriMax: 5,
    merki: "Deilt með 1 til 5" },
  { nafn: "11. Deiling, deilt með 1 til 10", adgerd: ":", min: 1, max: 10,  nedriMin: 1, nedriMax: 10,
    merki: "Deilt með 1 til 10" },
  { nafn: "12. Deiling, stærri tölur",       adgerd: ":", min: 10, max: 100, nedriMin: 2, nedriMax: 9,
    merki: "Stærri tölur" },
];

const ADGERDIR = {
  "+": (a, b) => a + b,
  "-": (a, b) => a - b,
  "×": (a, b) => a * b,
};

let validStig = null;
let nuverandiDaemi = null;
let stigafjoldi = 0;

const el = (id) => document.getElementById(id);

function slembitala(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function synaSkja(id) {
  document.querySelectorAll(".skjar").forEach((s) => s.classList.add("falid"));
  el(id).classList.remove("falid");
}

function byrjaLeik(stig) {
  validStig = stig;
  stigafjoldi = 0;
  el("stig-fjoldi").textContent = 0;
  el("stig-nafn").textContent = stig.nafn;
  synaSkja("leikur");
  nyttDaemi();
}

function nyttDaemi() {
  let a, b, svar;
  if (validStig.adgerd === ":") {
    // Deiling gengur alltaf upp: búum fyrst til svarið og deilinn, svo a = svar × b
    svar = slembitala(validStig.min, validStig.max);
    b = slembitala(validStig.nedriMin ?? validStig.min, validStig.nedriMax ?? validStig.max);
    a = svar * b;
  } else {
    a = slembitala(validStig.min, validStig.max);
    b = slembitala(validStig.nedriMin ?? validStig.min, validStig.nedriMax ?? validStig.max);
    // Í frádrætti er stærri talan alltaf efst svo svarið verði aldrei mínus
    if (validStig.adgerd === "-" && a < b) [a, b] = [b, a];
    svar = ADGERDIR[validStig.adgerd](a, b);
  }
  nuverandiDaemi = { a, b, svar };

  if (validStig.adgerd === ":") teiknaDeilingu(a, b);
  else teiknaDaemi(a, b, validStig.adgerd);

  el("skilabod").textContent = "";
  el("skilabod").className = "skilabod";
  // Í deilingu er byrjað vinstra megin, annars hægra megin
  const reitir = svarreitir();
  (validStig.adgerd === ":" ? reitir[0] : reitir.at(-1)).focus();
}

const svarreitir = () => [...document.querySelectorAll(".svarreitur input")];
const geymslureitir = () => [...document.querySelectorAll(".geymsla input")];

// Hjálparföll til að raða rúðum á blaðið
function nyttBlad(dalkar) {
  const daemi = el("daemi");
  daemi.style.gridTemplateColumns = `repeat(${dalkar}, var(--r))`;
  daemi.innerHTML = "";
  return daemi;
}

function rudi(efni = "", klasi = "") {
  const r = document.createElement("div");
  r.className = "rudi " + klasi;
  r.textContent = efni;
  el("daemi").appendChild(r);
  return r;
}

// Rúða með reit sem barnið skrifar í; dalkur segir í hvaða dálki hann er
function reitur(klasi, dalkur) {
  const i = document.createElement("input");
  i.type = "text";
  i.inputMode = "numeric";
  i.maxLength = 1;
  i.dataset.dalkur = dalkur;
  rudi("", klasi).appendChild(i);
}

// Setur dæmið upp á rúðustrikað blað, ein tala í hverri rúðu:
//      1 1      <- geymslureitir (tugurinn sem er geymdur)
//      2 5 6
//    +   7 8
//    -------
//    [ ][ ][ ]  <- svarreitir
function teiknaDaemi(a, b, adgerd) {
  const fjoldi = Math.max(String(a).length, String(b).length, String(nuverandiDaemi.svar).length);
  const dalkar = fjoldi + 1; // auka dálkur vinstra megin fyrir + - ×
  nyttBlad(dalkar);
  const tolustafir = (tala) => String(tala).padStart(dalkar, " ").split("");

  // Röð 1: geymslureitir (ekki yfir aftasta dálki, þar er aldrei geymt)
  for (let d = 0; d < dalkar; d++) {
    if (d === 0 || d === dalkar - 1) rudi();
    else reitur("geymsla", d);
  }
  // Röð 2: efri talan
  tolustafir(a).forEach((t) => rudi(t));
  // Röð 3: aðgerð og neðri talan, með striki undir
  tolustafir(b).forEach((t, d) => rudi(d === 0 ? adgerd : t, "undirstrikad"));
  // Röð 4: svarreitir
  for (let d = 0; d < dalkar; d++) {
    if (d === 0) rudi();
    else reitur("svarreitur", d);
  }

  tengjaReiti(-1);
}

// Deiling sett upp eins og stutt deiling á blaði:
//      2         <- afgangur geymdur fyrir framan næsta tölustaf
//    8 4 : 4
//    ---
//    [ ][ ]      <- svarið skrifað undir, frá vinstri til hægri
function teiknaDeilingu(a, b) {
  const deilistofn = String(a).split("");
  const deilir = String(b).split("");
  const dalkar = deilistofn.length + 1 + deilir.length;
  nyttBlad(dalkar);

  // Röð 1: afgangsreitir yfir öllum tölustöfum deilistofnsins nema þeim fyrsta
  for (let d = 0; d < dalkar; d++) {
    if (d >= 1 && d < deilistofn.length) reitur("geymsla", d);
    else rudi();
  }
  // Röð 2: deilistofn : deilir
  deilistofn.forEach((t) => rudi(t, "undirstrikad"));
  rudi(":");
  deilir.forEach((t) => rudi(t));
  // Röð 3: svarreitir undir deilistofninum
  for (let d = 0; d < dalkar; d++) {
    if (d < deilistofn.length) reitur("svarreitur", d);
    else rudi();
  }

  tengjaReiti(+1);
}

// Lætur reitina hegða sér eins og að skrifa á blað.
// stefna -1: svarið skrifað frá hægri til vinstri (+ - ×), +1: frá vinstri til hægri (:)
function tengjaReiti(stefna) {
  const svar = svarreitir();
  const geymsla = geymslureitir();
  const iDalki = (rod, dalkur) => rod.find((r) => r.dataset.dalkur === String(dalkur));

  [...svar, ...geymsla].forEach((reitur) => {
    const erSvar = svar.includes(reitur);
    const rod = erSvar ? svar : geymsla;
    const hin = erSvar ? geymsla : svar;
    const dalkur = Number(reitur.dataset.dalkur);

    reitur.addEventListener("input", () => {
      reitur.value = reitur.value.replace(/[^0-9]/g, "").slice(-1);
      if (reitur.value === "") return;
      // Svar skrifað -> næsti svarreitur. Geymt -> svarreiturinn í sama dálki.
      const naesti = erSvar ? iDalki(svar, dalkur + stefna) : iDalki(svar, dalkur);
      if (naesti) naesti.focus();
    });

    reitur.addEventListener("keydown", (e) => {
      const i = rod.indexOf(reitur);
      if (e.key === "ArrowLeft" && rod[i - 1]) rod[i - 1].focus();
      else if (e.key === "ArrowRight" && rod[i + 1]) rod[i + 1].focus();
      else if ((e.key === "ArrowUp" || e.key === "ArrowDown") && iDalki(hin, dalkur)) iDalki(hin, dalkur).focus();
      else if (e.key === "Backspace" && reitur.value === "" && rod[i - stefna]) {
        // Tómur reitur: fara til baka í reitinn sem var skrifað í á undan og þurrka hann
        rod[i - stefna].focus();
        rod[i - stefna].value = "";
      } else return;
      e.preventDefault();
    });
  });
}

function athugaSvar(e) {
  e.preventDefault();
  // Tómir reitir verða að bili; bil inni í miðju svari gerir það rangt
  const texti = svarreitir().map((r) => r.value || " ").join("").trim();
  if (texti === "") return;

  const skilabod = el("skilabod");
  if (/^[0-9]+$/.test(texti) && Number(texti) === nuverandiDaemi.svar) {
    stigafjoldi++;
    el("stig-fjoldi").textContent = stigafjoldi;
    skilabod.textContent = "Rétt! 🎉";
    skilabod.className = "skilabod rett";
    setTimeout(nyttDaemi, 1000);
  } else {
    skilabod.textContent = "Ekki alveg, reyndu aftur!";
    skilabod.className = "skilabod rangt";
    const reitir = svarreitir();
    (validStig.adgerd === ":" ? reitir[0] : reitir.at(-1)).focus();
  }
}

// Fyrirsagnir dálka á forsíðu, einn dálkur fyrir hverja aðgerð
const DALKAR = {
  "+": "Samlagning",
  "-": "Frádráttur",
  "×": "Margföldun",
  // ":": "Deiling",   // Falið í bili. Taktu // í burtu til að sýna deilingu aftur.
};

// Búa til einn dálk fyrir hverja aðgerð með hnöppum fyrir stigin
Object.entries(DALKAR).forEach(([adgerd, fyrirsogn]) => {
  const dalkur = document.createElement("div");
  dalkur.className = "dalkur";
  dalkur.innerHTML = `<h2><span class="takn">${adgerd}</span> ${fyrirsogn}</h2>`;

  STIG.filter((s) => s.adgerd === adgerd).forEach((stig) => {
    const hnappur = document.createElement("button");
    hnappur.className = "hnappur";
    hnappur.textContent = stig.merki ?? `${stig.min} til ${stig.max}`;
    hnappur.onclick = () => byrjaLeik(stig);
    dalkur.appendChild(hnappur);
  });

  el("stig-hnappar").appendChild(dalkur);
});

el("svar-form").addEventListener("submit", athugaSvar);
el("til-baka").addEventListener("click", () => synaSkja("valmynd"));
