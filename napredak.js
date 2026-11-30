(() => {
  const STORAGE_KEY = "os-dovrseno";

  const ucitaj = () => {
    try {
      const vrijednost = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return new Set(Array.isArray(vrijednost) ? vrijednost : []);
    } catch (_greska) {
      return new Set();
    }
  };

  let dovrseno = ucitaj();

  const spremi = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...dovrseno]));
      return true;
    } catch (_greska) {
      return false;
    }
  };

  const putanja = putanjaTekst => {
    try {
      return decodeURIComponent(new URL(putanjaTekst, location.href).pathname);
    } catch (_greska) {
      return putanjaTekst;
    }
  };

  const prikaziNapredak = () => {
    document.querySelectorAll(".pogled").forEach(pogled => {
      const kartice = [...pogled.querySelectorAll(".kartica-okvir")];
      if (!kartice.length) return;

      let prikaz = pogled.querySelector(".napredak-predmeta");
      if (!prikaz) {
        prikaz = document.createElement("div");
        prikaz.className = "napredak-predmeta";
        const naslov = pogled.querySelector("h2");
        if (naslov) naslov.insertAdjacentElement("afterend", prikaz);
      }

      const brojZavrsenih = kartice.filter(okvir => {
        const poveznica = okvir.querySelector(".kartica");
        return poveznica && dovrseno.has(putanja(poveznica.href));
      }).length;
      const postotak = kartice.length
        ? Math.round(brojZavrsenih / kartice.length * 100)
        : 0;

      prikaz.innerHTML = `<div class="napredak-red"><span><strong>${brojZavrsenih}</strong> od ${kartice.length} materijala završeno</span><strong>${postotak} %</strong></div><div class="napredak-traka" aria-label="Postotak završenih materijala"><span style="width:${postotak}%"></span></div>`;
    });
  };

  const azurirajKartice = () => {
    document.querySelectorAll(".kartica-okvir").forEach(okvir => {
      const poveznica = okvir.querySelector(".kartica");
      const gumb = okvir.querySelector(".gumb-dovrseno");
      if (!poveznica || !gumb) return;

      const zavrseno = dovrseno.has(putanja(poveznica.href));
      poveznica.classList.toggle("dovrseno", zavrseno);
      gumb.classList.toggle("dovrseno", zavrseno);
      gumb.setAttribute("aria-pressed", zavrseno ? "true" : "false");
      gumb.textContent = zavrseno ? "Završeno ✓" : "Označi kao završeno";
      gumb.title = zavrseno ? "Ukloni oznaku završenog materijala" : "Označi materijal kao završen";
    });
    prikaziNapredak();
  };

  document.querySelectorAll(".gumb-dovrseno").forEach(gumb => {
    if (gumb.dataset.praceno === "1") return;
    gumb.dataset.praceno = "1";

    gumb.addEventListener("click", () => {
      const poveznica = gumb.closest(".kartica-okvir")?.querySelector(".kartica");
      if (!poveznica) return;

      const kljuc = putanja(poveznica.href);
      if (dovrseno.has(kljuc)) dovrseno.delete(kljuc);
      else dovrseno.add(kljuc);

      spremi();
      azurirajKartice();
    });
  });

  window.addEventListener("storage", dogadaj => {
    if (dogadaj.key === STORAGE_KEY) {
      dovrseno = ucitaj();
      azurirajKartice();
    }
  });

  azurirajKartice();
})();
