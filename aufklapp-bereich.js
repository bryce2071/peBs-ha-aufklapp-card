/*
 * Aufklapp-Bereich – Karte für Home Assistant  –  v1.4.0
 *
 * Eine Überschrift mit Doppelpfeil ganz rechts. Darunter Karten, die immer sichtbar sind, und Karten,
 * die erst nach einem Tipp auf die Überschrift erscheinen (und mit einem zweiten Tipp wieder verschwinden).
 * Die ganze Zeile der Überschrift reagiert, nicht nur der Pfeil. Ist der Bereich aufgeklappt, steht ganz
 * unten eine Zeile „… zuklappen“ – auch sie reagiert auf ganzer Breite. Nach dem Zuklappen von unten
 * rollt die Überschrift wieder ins Bild, falls sie nach oben hinausgeschoben war.
 * In der Überschrift links neben dem Pfeil eine Vorschau: die Symbole der gewählten Geräte, solange
 * sie eingeschaltet sind. Seit 1.2.0 außerdem ein Text: der Zustand gewählter Entitäten steht immer in
 * der Überschrift, auch zugeklappt (z. B. „Nächste Abholung in 10 Tagen“). Seit 1.3.0 kann dieser Text
 * statt rechts vor dem Pfeil auch links direkt neben der Überschrift stehen (text_links).
 * Seit 1.4.0: Farbe für diesen Text (text_farbe, wirkt mit „Text links“) und Karten direkt in der
 * Überschriftzeile (kopf) – zwischen Überschrift und Pfeil, z. B. eine schmale Leiste. So stehen Überschrift
 * und Inhalt in einer Zeile statt untereinander. Auf schmalen Bildschirmen rutschen diese Karten unter die
 * Überschrift.
 *
 * Alles lässt sich im grafischen Editor einstellen – auch die Karten selbst (hinzufügen, bearbeiten,
 * verschieben, löschen), genau wie in einem Stapel.
 *
 * type: custom:aufklapp-bereich
 * titel: Beleuchtung                 # Überschrift
 * icon: mdi:lightbulb-group          # optional, Symbol vor der Überschrift
 * stil: title                        # optional, title = groß (Standard), subtitle = klein
 * vorschau:                          # optional, Symbol in der Überschrift, solange das Gerät an ist
 *   - light.esstisch                 #   (das Symbol wird aus den Karten übernommen, falls dort eins steht)
 * text:                              # optional, Zustand dieser Entitäten als Text in der Überschrift,
 *   - sensor.naechster_termin        #   immer sichtbar, auch zugeklappt
 * text_links: false                  # optional, true = der Text steht links direkt neben der Überschrift
 *                                    #   (sonst rechts vor dem Pfeil)
 * text_farbe: blau                   # optional, Farbe des Textes links: blau, gruen, orange, rot, grau
 *                                    #   oder eine CSS-Farbe (#1976d2); ohne Angabe grau wie bisher
 * kopf:                              # optional, Karten in der Überschriftzeile (zwischen Überschrift und Pfeil)
 *   - type: tile
 *     entity: sensor.beispiel
 * aufgeklappt: false                 # optional, beim Öffnen des Dashboards schon aufgeklappt
 * merken: false                      # optional, letzten Zustand auf diesem Gerät merken
 * helfer: input_boolean.xyz          # optional, Zustand über einen Helfer – dann auf allen Geräten gleich
 * karten:                            # immer sichtbar
 *   - type: light
 *     entity: light.esstisch
 *     grid_options: { columns: 3, rows: 3 }   # optional, Breite/Höhe wie in einer Abschnitts-Ansicht
 * details:                           # aufklappbar
 *   - type: entities
 *     entities: [light.wohnzimmer]
 *
 * Breite der Karten: wie in einer Abschnitts-Ansicht auf einem Raster mit 12 Spalten. Jede Karte bringt
 * ihre übliche Breite mit (Kachel = halbe Breite, die meisten anderen = ganze Breite); „grid_options“
 * im Code-Editor einer Karte ändert das. Mehrere Karten nebeneinander geht auch mit einer Raster-Karte.
 * Braucht eine Karte mehr Platz, als ihre Zeilen hergeben, wächst sie mit, statt in die Karte darunter
 * zu ragen.
 *
 * Quelle: https://github.com/bryce2071/peBs-ha-aufklapp-card (MIT-Lizenz)
 */
(() => {
  const TAG = "aufklapp-bereich";
  const EDITOR_TAG = "aufklapp-bereich-editor";
  const VERSION = "1.4.0";
  if (customElements.get(TAG)) return;

  const ICON_ZU = "mdi:chevron-double-down";
  const ICON_AUF = "mdi:chevron-double-up";
  const ROW = "var(--row-height, 56px)";
  const GAP = "var(--row-gap, 8px)";

  const STYLE = `
    :host { display: block; }
    [hidden] { display: none !important; }
    .raster {
      display: grid;
      grid-template-columns: repeat(12, minmax(0, 1fr));
      grid-auto-flow: row dense;
      gap: ${GAP} var(--column-gap, 8px);
    }
    .raster > * { grid-column: span 12; min-width: 0; box-sizing: border-box; }
    .details { margin-top: ${GAP}; }
    .kopfzeile { border-radius: var(--ha-card-border-radius, 12px); -webkit-tap-highlight-color: transparent; }
    .kopfzeile.klickbar, .unten { cursor: pointer; user-select: none; -webkit-user-select: none; }
    .kopfzeile.klickbar:hover, .unten:hover { background: rgba(127, 127, 127, 0.08); }
    .kopfzeile.klickbar:active, .unten:active { background: rgba(127, 127, 127, 0.16); }
    .kopfzeile:focus-visible, .unten:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
    .kopfzeile.links { display: flex; align-items: center; gap: 4px; }
    .kopfzeile.links > .kopf-titel { flex: 0 1 auto; min-width: 0; max-width: 60%; }
    .kopfzeile.links > .kopf-rest { flex: 0 0 auto; }
    .kopftext {
      flex: 1 1 0;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: var(--secondary-text-color);
      font-size: 14px;
    }
    .kopfkarten { flex: 1 1 0; min-width: 0; display: flex; align-items: center; gap: 8px; cursor: auto; }
    .kopfkarten > * { flex: 1 1 0; min-width: 0; }
    .kopfzeile.mitkarten { gap: 8px; }
    .kopfzeile.mitkarten > .kopftext { flex: 0 1 auto; }
    :host { container-type: inline-size; }
    @container (max-width: 640px) {
      .kopfzeile.mitkarten { flex-wrap: wrap; }
      .kopfzeile.mitkarten > .kopf-titel { flex: 1 1 0; max-width: none; }
      .kopfzeile.mitkarten > .kopfkarten { order: 3; flex: 1 1 100%; }
    }
    .unten {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-top: ${GAP};
      min-height: 40px;
      padding: 0 8px 0 4px;
      border-top: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
      border-radius: 0 0 var(--ha-card-border-radius, 12px) var(--ha-card-border-radius, 12px);
      color: var(--secondary-text-color);
      font-size: 14px;
      -webkit-tap-highlight-color: transparent;
    }
    .unten span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .unten ha-icon { --mdc-icon-size: 20px; flex: none; }
    .details.zu-vorschau { opacity: 0.5; }
  `;

  // ---------- Hilfen ----------

  const liste = (v) => (Array.isArray(v) ? v : []);
  const kopie = (v) => JSON.parse(JSON.stringify(v));

  // Farbe des Textes in der Überschrift: ein Name aus der Liste oder eine CSS-Farbe
  const TEXT_FARBEN = {
    blau: "#1976d2",
    gruen: "var(--success-color, #43a047)",
    orange: "#ef7d00",
    rot: "var(--error-color, #db4437)",
    grau: "var(--secondary-text-color)",
  };
  function textFarbe(v) {
    if (typeof v !== "string" || !v.trim()) return "";
    const k = v.trim().toLowerCase();
    if (Object.prototype.hasOwnProperty.call(TEXT_FARBEN, k)) return TEXT_FARBEN[k];
    return /^[#a-z0-9(),.%\s-]+$/i.test(v) ? v.trim() : "";
  }

  // Symbol einer Entität aus den Karten übernehmen (z. B. das eigene Symbol einer Licht-Karte)
  function symbolAusKarten(entityId, karten) {
    let gefunden = null;
    const suchen = (o) => {
      if (gefunden || !o || typeof o !== "object") return;
      if (Array.isArray(o)) {
        o.forEach(suchen);
        return;
      }
      if (o.entity === entityId && typeof o.icon === "string" && o.icon) {
        gefunden = o.icon;
        return;
      }
      Object.values(o).forEach(suchen);
    };
    suchen(karten);
    return gefunden;
  }

  function speicherSchluessel(cfg) {
    const ort = (typeof location !== "undefined" && location.pathname) || "";
    return `${TAG}:${ort}:${cfg.speicher_id || cfg.titel || ""}`;
  }

  function lesen(schluessel) {
    try {
      const v = window.localStorage.getItem(schluessel);
      return v === null ? null : v === "1";
    } catch (e) {
      return null;
    }
  }

  function schreiben(schluessel, offen) {
    try {
      window.localStorage.setItem(schluessel, offen ? "1" : "0");
    } catch (e) {
      /* z. B. privater Modus – dann eben nicht merken */
    }
  }

  // ---------- Karte ----------

  class AufklappBereich extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: "open" });
      this._id = `ab-${Math.random().toString(36).slice(2, 10)}`;
      this._offen = false;
      this._preview = false;
      this._karten = [];
      this._details = [];
      this._zuletzt = 0;
      this.shadowRoot.addEventListener("ll-custom", (ev) => this._llCustom(ev));
      this.shadowRoot.addEventListener("card-updated", () => this._layout());
    }

    static getConfigElement() {
      return document.createElement(EDITOR_TAG);
    }

    static getStubConfig() {
      return { titel: "Neuer Bereich", karten: [], details: [] };
    }

    setConfig(config) {
      if (!config || typeof config !== "object") throw new Error("Ungültige Konfiguration.");
      for (const k of ["karten", "details", "vorschau", "text", "kopf"]) {
        if (config[k] !== undefined && config[k] !== null && !Array.isArray(config[k])) {
          throw new Error(`'${k}' muss eine Liste sein.`);
        }
      }
      if (config.helfer && !String(config.helfer).startsWith("input_boolean.")) {
        throw new Error("Der Helfer muss ein input_boolean sein (Ein/Aus-Schalter).");
      }
      this._config = {
        ...config,
        karten: liste(config.karten),
        details: liste(config.details),
        kopf: liste(config.kopf),
        vorschau: liste(config.vorschau).filter((e) => typeof e === "string" && e),
        text: liste(config.text).filter((e) => typeof e === "string" && e),
      };
      this._schluessel = speicherSchluessel(this._config);
      this._offen = this._startZustand();
      this._aufbauen();
    }

    set hass(hass) {
      this._hass = hass;
      if (!this._config) return;
      if (this._config.helfer) {
        const st = hass.states[this._config.helfer];
        const offen = !!st && st.state === "on";
        if (offen !== this._offen) {
          this._offen = offen;
          this._anwenden();
        }
      }
      this._alle().forEach((el) => {
        el.hass = hass;
      });
      this._textZeigen();
      this._layout();
    }

    get hass() {
      return this._hass;
    }

    set preview(v) {
      this._preview = !!v;
      this._alle().forEach((el) => {
        el.preview = this._preview;
      });
      this._anwenden();
    }

    get preview() {
      return this._preview;
    }

    getCardSize() {
      const c = this._config || {};
      return 1 + liste(c.karten).length + (this._offen ? liste(c.details).length : 0);
    }

    getGridOptions() {
      return { columns: "full", rows: "auto", min_columns: 3 };
    }

    // ---------- Zustand ----------

    _startZustand() {
      const c = this._config;
      if (c.helfer) {
        const st = this._hass && this._hass.states[c.helfer];
        return !!st && st.state === "on";
      }
      if (c.merken) {
        const gemerkt = lesen(this._schluessel);
        if (gemerkt !== null) return gemerkt;
      }
      return c.aufgeklappt === true;
    }

    _umschalten() {
      const c = this._config;
      if (c.helfer) {
        if (this._hass) this._hass.callService("input_boolean", "toggle", { entity_id: c.helfer });
        return; // der neue Zustand kommt mit dem nächsten hass
      }
      this._offen = !this._offen;
      if (c.merken) schreiben(this._schluessel, this._offen);
      this._anwenden();
    }

    // Ein Tipp auf den Pfeil meldet sich je nach Gerät doppelt (als Aktion des Pfeils und als Klick auf
    // die Zeile) oder nur einmal – deshalb zählt innerhalb kurzer Zeit nur der erste.
    _tipp(vonUnten = false) {
      if (!this._config || !this._config.details.length) return;
      const jetzt = Date.now();
      if (jetzt - this._zuletzt < 400) return;
      this._zuletzt = jetzt;
      this._nachOben = vonUnten;
      this._umschalten();
    }

    _llCustom(ev) {
      const d = ev.detail && ev.detail.aufklapp_bereich;
      if (!d || d.id !== this._id) return; // fremde Ereignisse (z. B. andere Karten) weiterreichen
      ev.stopPropagation();
      this._tipp();
    }

    _taste(ev, vonUnten) {
      if (ev.target !== ev.currentTarget) return; // Tasten in einer Karte gehören der Karte
      if (ev.key !== "Enter" && ev.key !== " ") return;
      ev.preventDefault();
      this._tipp(vonUnten);
    }

    // Nach dem Zuklappen von unten: Ist die Überschrift nach oben aus dem Bild gerutscht, wieder zeigen
    _kopfZeigen() {
      const zeile = this._kopfzeile;
      if (!zeile || typeof zeile.getBoundingClientRect !== "function") return;
      requestAnimationFrame(() => {
        const r = zeile.getBoundingClientRect();
        const hoehe = window.innerHeight || document.documentElement.clientHeight;
        if (r.top < 64 || r.bottom > hoehe) zeile.scrollIntoView({ block: "center", behavior: "auto" });
      });
    }

    // ---------- Aufbau ----------

    // Text links neben der Überschrift (seit 1.3.0)? Nur sinnvoll, wenn es einen Text gibt.
    // Mit Karten in der Überschriftzeile (kopf, seit 1.4.0) gilt derselbe Aufbau: Titel – Text – Karten – Pfeil.
    _textLinks() {
      const c = this._config;
      return (c.text_links === true && c.text.length > 0) || c.kopf.length > 0;
    }

    // Die Überschrift. Normal eine Überschriften-Karte: Titel links, rechts Texte, Vorschau-Symbole, Pfeil.
    // Mit „Text links“ zwei: [Titel] – eigener Text – [Vorschau-Symbole, Pfeil]; der Text dazwischen
    // gehört der Karte selbst (.kopftext) und steht so direkt neben dem Titel.
    _kopfConfigs() {
      const c = this._config;
      const links = this._textLinks();
      const alleKarten = [...c.karten, ...c.details];
      // Text in der Überschrift: der Zustand der Entität, ohne Symbol, immer sichtbar
      const texte = links
        ? []
        : c.text.map((entity) => ({
            type: "entity",
            entity,
            show_state: true,
            show_icon: false,
            tap_action: { action: "none" },
          }));
      const badges = c.vorschau.map((entity) => {
        const icon = symbolAusKarten(entity, alleKarten);
        return {
          type: "entity",
          entity,
          ...(icon ? { icon } : {}),
          show_state: false,
          show_icon: true,
          color: "state",
          tap_action: { action: "none" },
          visibility: [{ condition: "state", entity, state: "on" }],
        };
      });
      badges.unshift(...texte);
      if (c.details.length) {
        badges.push({
          type: "button",
          icon: this._offen ? ICON_AUF : ICON_ZU,
          tap_action: { action: "fire-dom-event", aufklapp_bereich: { id: this._id } },
        });
      }
      const stil = c.stil === "subtitle" ? "subtitle" : "title";
      const titel = {
        type: "heading",
        heading: c.titel || "",
        heading_style: stil,
        ...(c.icon ? { icon: c.icon } : {}),
        badges: links ? [] : badges,
      };
      const rest = links ? { type: "heading", heading: "", heading_style: stil, badges } : null;
      return [titel, rest];
    }

    // Zustand der Text-Entitäten als ein Text (mehrere mit „ · “ getrennt)
    _textZeigen() {
      if (!this._kopftext) return;
      const hass = this._hass;
      const teile = this._config.text.map((entity) => {
        const st = hass && hass.states[entity];
        if (!st) return "";
        if (typeof hass.formatEntityState === "function") {
          try {
            return hass.formatEntityState(st);
          } catch (e) {
            return st.state;
          }
        }
        return st.state;
      });
      const text = teile.filter(Boolean).join(" · ");
      if (this._kopftext.textContent !== text) this._kopftext.textContent = text;
    }

    _neueKarte(cfg) {
      let el;
      if (customElements.get("hui-card")) {
        el = document.createElement("hui-card");
        el.preview = this._preview;
        el.config = cfg;
        if (this._hass) el.hass = this._hass;
        if (typeof el.load === "function") el.load();
      } else {
        // sehr alte Versionen ohne hui-card: Karte direkt erzeugen, sobald die Helfer geladen sind
        el = document.createElement("div");
        if (window.loadCardHelpers) {
          window.loadCardHelpers().then((helpers) => {
            const karte = helpers.createCardElement(cfg);
            karte.hass = this._hass;
            el.replaceWith(karte);
            this._ersetzen(el, karte);
            this._layout();
          });
        }
      }
      el._abConfig = cfg;
      return el;
    }

    _ersetzen(alt, neu) {
      neu._abConfig = alt._abConfig;
      for (const l of [this._karten, this._details, this._kopfKarten || []]) {
        const i = l.indexOf(alt);
        if (i >= 0) l[i] = neu;
      }
      if (this._kopf === alt) this._kopf = neu;
      if (this._kopfRest === alt) this._kopfRest = neu;
    }

    _aufbauen() {
      const root = this.shadowRoot;
      root.innerHTML = `
        <style>${STYLE}</style>
        <div class="raster oben"><div class="kopfzeile"></div></div>
        <div class="raster details"></div>
        <div class="unten" role="button" tabindex="0" hidden>
          <span></span><ha-icon icon="${ICON_AUF}"></ha-icon>
        </div>`;
      const oben = root.querySelector(".oben");
      this._detailsBox = root.querySelector(".details");
      this._kopfzeile = root.querySelector(".kopfzeile");
      this._unten = root.querySelector(".unten");
      this._unten.querySelector("span").textContent = this._config.titel
        ? `„${this._config.titel}“ zuklappen`
        : "Zuklappen";
      this._kopfzeile.addEventListener("click", () => this._tipp());
      this._kopfzeile.addEventListener("keydown", (ev) => this._taste(ev, false));
      this._unten.addEventListener("click", () => this._tipp(true));
      this._unten.addEventListener("keydown", (ev) => this._taste(ev, true));
      const [titelCfg, restCfg] = this._kopfConfigs();
      this._kopf = this._neueKarte(titelCfg);
      this._kopfzeile.appendChild(this._kopf);
      this._kopfRest = null;
      this._kopftext = null;
      this._kopfKarten = [];
      this._kopfzeile.classList.toggle("links", !!restCfg);
      this._kopfzeile.classList.toggle("mitkarten", !!restCfg && this._config.kopf.length > 0);
      if (restCfg) {
        this._kopf.classList.add("kopf-titel");
        if (this._config.text.length) {
          this._kopftext = document.createElement("div");
          this._kopftext.className = "kopftext";
          const farbe = textFarbe(this._config.text_farbe);
          if (farbe) this._kopftext.style.color = farbe;
          this._kopfzeile.appendChild(this._kopftext);
        }
        if (this._config.kopf.length) {
          // Karten in der Überschriftzeile: ein Tipp darauf gehört der Karte, er klappt nicht auf oder zu
          const box = document.createElement("div");
          box.className = "kopfkarten";
          ["click", "keydown"].forEach((n) => box.addEventListener(n, (ev) => ev.stopPropagation()));
          this._kopfKarten = this._config.kopf.map((k) => this._neueKarte(kopie(k)));
          this._kopfKarten.forEach((el) => {
            el._abKopf = true;
            box.appendChild(el);
          });
          this._kopfzeile.appendChild(box);
        } else if (!this._kopftext) {
          const platz = document.createElement("div");
          platz.className = "kopftext";
          this._kopfzeile.appendChild(platz);
        }
        this._kopfRest = this._neueKarte(restCfg);
        this._kopfRest.classList.add("kopf-rest");
        this._kopfzeile.appendChild(this._kopfRest);
        this._textZeigen();
      }
      this._karten = this._config.karten.map((k) => this._neueKarte(kopie(k)));
      this._karten.forEach((el) => oben.appendChild(el));
      this._details = this._config.details.map((k) => this._neueKarte(kopie(k)));
      this._details.forEach((el) => this._detailsBox.appendChild(el));
      this._anwenden(false);
      this._layout();
      this._spaeterAnordnen();
    }

    // Karten, die erst nachgeladen werden oder gerade erst sichtbar geworden sind, kennen ihre Größe
    // später – dann noch einmal anordnen
    _spaeterAnordnen() {
      requestAnimationFrame(() => this._layout());
      setTimeout(() => this._layout(), 500);
      setTimeout(() => this._layout(), 2000);
    }

    _alle() {
      return [this._kopf, this._kopfRest, ...(this._kopfKarten || []), ...this._karten, ...this._details].filter(Boolean);
    }

    _anwenden(kopfNeu = true) {
      if (!this._detailsBox) return;
      const zeigen = this._offen || this._preview;
      const warZu = this._detailsBox.hidden;
      this._detailsBox.hidden = !zeigen || this._details.length === 0;
      this._detailsBox.classList.toggle("zu-vorschau", this._preview && !this._offen);
      const klappbar = this._details.length > 0;
      if (this._unten) this._unten.hidden = !this._offen || !klappbar;
      if (this._kopfzeile) {
        this._kopfzeile.classList.toggle("klickbar", klappbar);
        if (klappbar) {
          this._kopfzeile.setAttribute("role", "button");
          this._kopfzeile.setAttribute("tabindex", "0");
          this._kopfzeile.setAttribute("aria-expanded", this._offen ? "true" : "false");
          this._kopfzeile.title = this._offen ? "Zuklappen" : "Aufklappen";
        } else {
          ["role", "tabindex", "aria-expanded", "title"].forEach((a) => this._kopfzeile.removeAttribute(a));
        }
      }
      if (this._nachOben && !this._offen) this._kopfZeigen();
      if (!this._offen) this._nachOben = false;
      if (kopfNeu && this._kopf) {
        const [titelCfg, restCfg] = this._kopfConfigs();
        [[this._kopf, titelCfg], [this._kopfRest, restCfg]].forEach(([el, cfg]) => {
          if (!el || !cfg) return;
          el._abConfig = cfg;
          if ("config" in el) el.config = cfg;
          else if (typeof el.setConfig === "function") el.setConfig(cfg);
        });
      }
      // gerade aufgeklappt: erst jetzt haben die Karten darin eine Größe
      if (warZu && !this._detailsBox.hidden) this._spaeterAnordnen();
    }

    // Breite und Höhe wie in einer Abschnitts-Ansicht (12 Spalten, Zeilen zu 56 px). Braucht eine Karte
    // mehr Platz, als ihre Zeilen hergeben (manche Karten schätzen ihre Höhe zu knapp), wächst sie mit,
    // statt in die Karte darunter zu ragen.
    _layout() {
      this._alle().forEach((el) => {
        if (el._abKopf) return; // Karten in der Überschriftzeile ordnet die Zeile selbst an
        const cfg = el._abConfig || {};
        let opt = {};
        try {
          opt = (typeof el.getGridOptions === "function" && el.getGridOptions()) || {};
        } catch (e) {
          opt = {};
        }
        const eigene = cfg.grid_options || {};
        const spalten = eigene.columns !== undefined ? eigene.columns : opt.columns;
        const zeilen = eigene.rows !== undefined ? eigene.rows : opt.rows;
        const breite = spalten === "full" || spalten === undefined ? 12 : Math.max(1, Math.min(12, Number(spalten) || 12));
        const gc = `span ${breite}`;
        if (el.style.gridColumn !== gc) el.style.gridColumn = gc;
        const z = Number(zeilen);
        const fest = Number.isFinite(z) && z > 0 ? `calc(${z} * ${ROW} + ${z - 1} * ${GAP})` : "";
        if (el._abFest !== fest) {
          // neue Zeilenzahl (z. B. im Editor geändert): wieder mit dieser Höhe anfangen
          el._abFest = fest;
          el._abWaechst = false;
        }
        const hoehe = el._abWaechst ? "" : fest;
        if (el.style.height !== hoehe) el.style.height = hoehe;
      });
      this._pruefenPlanen();
    }

    // Höchstens einmal pro Bild nachsehen, ob eine Karte über ihre feste Höhe hinausragt
    _pruefenPlanen() {
      if (this._pruefung) return;
      this._pruefung = requestAnimationFrame(() => {
        this._pruefung = null;
        this._ueberlaufPruefen();
      });
    }

    _ueberlaufPruefen() {
      this._alle().forEach((el) => {
        if (!el._abFest || el._abWaechst) return;
        const hoehe = el.clientHeight;
        if (!hoehe) return; // gerade nicht zu sehen (zugeklappt, ausgeblendet) – später noch einmal
        if (el.scrollHeight > hoehe + 2) {
          // Inhalt höher als die Zeilen: ab jetzt so hoch wie der Inhalt
          el._abWaechst = true;
          el.style.height = "";
        }
      });
    }
  }

  // ---------- Editor ----------

  // HA lädt seine Formular-Bausteine (ha-form, Auswahlfelder) erst mit einem Editor –
  // einmal den Editor der Entitäten-Karte laden, dann sind sie da.
  let formVersprechen = null;
  function haFormLaden() {
    if (!formVersprechen) {
      formVersprechen = (async () => {
        try {
          if (window.loadCardHelpers) {
            const helpers = await window.loadCardHelpers();
            const c = await helpers.createCardElement({ type: "entities", entities: [] });
            if (c && c.constructor && c.constructor.getConfigElement) await c.constructor.getConfigElement();
          }
        } catch (e) {
          /* egal – ha-form kommt dann mit dem Editor */
        }
      })();
    }
    return formVersprechen.then(() => customElements.whenDefined("ha-form"));
  }

  // Den Karten-Editor des Stapels von HA ausleihen: Karten auswählen, bearbeiten, verschieben, löschen
  let stapelVersprechen = null;
  function stapelKlasse() {
    if (!stapelVersprechen) {
      stapelVersprechen = (async () => {
        if (!customElements.get("hui-vertical-stack-card") && window.loadCardHelpers) {
          const helpers = await window.loadCardHelpers();
          helpers.createCardElement({ type: "vertical-stack", cards: [] });
        }
        await customElements.whenDefined("hui-vertical-stack-card");
        return customElements.get("hui-vertical-stack-card");
      })();
    }
    return stapelVersprechen;
  }

  const SCHEMA = [
    { name: "titel", selector: { text: {} } },
    { name: "icon", selector: { icon: {} } },
    { name: "vorschau", selector: { entity: { multiple: true } } },
    { name: "text", selector: { entity: { multiple: true } } },
    { name: "text_links", selector: { boolean: {} } },
    {
      name: "text_farbe",
      selector: {
        select: {
          mode: "dropdown",
          custom_value: true,
          options: [
            { value: "grau", label: "Grau (wie bisher)" },
            { value: "blau", label: "Blau" },
            { value: "gruen", label: "Grün" },
            { value: "orange", label: "Orange" },
            { value: "rot", label: "Rot" },
          ],
        },
      },
    },
    {
      name: "",
      type: "grid",
      schema: [
        { name: "aufgeklappt", selector: { boolean: {} } },
        { name: "merken", selector: { boolean: {} } },
      ],
    },
    { name: "helfer", selector: { entity: { filter: { domain: "input_boolean" } } } },
    {
      name: "stil",
      selector: {
        select: {
          mode: "dropdown",
          options: [
            { value: "title", label: "Groß" },
            { value: "subtitle", label: "Klein" },
          ],
        },
      },
    },
  ];

  const LABEL = {
    titel: "Überschrift",
    icon: "Symbol",
    vorschau: "Vorschau in der Überschrift",
    text: "Text in der Überschrift",
    text_links: "Text links neben der Überschrift",
    text_farbe: "Farbe des Textes",
    aufgeklappt: "Beim Öffnen aufgeklappt",
    merken: "Zustand auf diesem Gerät merken",
    helfer: "Helfer (optional)",
    stil: "Größe der Überschrift",
  };

  const HILFE = {
    vorschau: "Diese Geräte erscheinen als Symbol neben dem Pfeil, solange sie an sind.",
    text: "Der Zustand dieser Entitäten steht als Text in der Überschrift – immer, auch zugeklappt (z. B. ein Sensor „Nächste Abholung in 10 Tagen“).",
    text_links: "Aus: Der Text steht rechts vor dem Pfeil. Ein: Er steht links direkt hinter der Überschrift.",
    text_farbe: "Wirkt, wenn der Text links neben der Überschrift steht. Auch eine eigene Farbe als Code ist möglich, z. B. #1976d2.",
    merken: "Sonst ist der Bereich nach jedem Neuladen wieder im Ausgangszustand.",
    helfer: "Mit einem Ein/Aus-Helfer ist der Bereich auf allen Geräten gleich auf- oder zugeklappt.",
  };

  const EDITOR_STYLE = `
    :host { display: block; }
    .liste {
      margin-top: 16px;
      border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.3));
      border-radius: 12px;
      overflow: hidden;
    }
    .liste > summary {
      cursor: pointer;
      padding: 12px 16px;
      font-weight: 500;
      list-style: none;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .liste > summary::-webkit-details-marker { display: none; }
    .liste > summary ha-icon { --mdc-icon-size: 20px; color: var(--secondary-text-color); transition: transform 0.2s ease; }
    .liste[open] > summary ha-icon { transform: rotate(90deg); }
    .liste > summary .anzahl { color: var(--secondary-text-color); font-weight: 400; }
    .liste .inhalt { padding: 0 12px 12px; }
    .liste .tipp { color: var(--secondary-text-color); font-size: 0.9em; margin: 0 4px 8px; }
  `;

  class AufklappBereichEditor extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: "open" });
      this._cfg = {};
      this._stapel = {};
      this._stapelJson = {};
    }

    set hass(h) {
      this._hass = h;
      if (this._form) this._form.hass = h;
      Object.values(this._stapel).forEach((s) => {
        s.hass = h;
      });
    }

    set lovelace(l) {
      this._lovelace = l;
      Object.values(this._stapel).forEach((s) => {
        s.lovelace = l;
      });
    }

    setConfig(cfg) {
      this._cfg = { ...(cfg || {}) };
      this._aktualisieren();
    }

    connectedCallback() {
      if (this._gestartet) return;
      this._gestartet = true;
      this._aufbauen();
    }

    async _aufbauen() {
      await haFormLaden();
      let Stapel = null;
      try {
        Stapel = await stapelKlasse();
      } catch (e) {
        Stapel = null;
      }
      const root = this.shadowRoot;
      root.innerHTML = `
        <style>${EDITOR_STYLE}</style>
        <div class="form"></div>
        <details class="liste" data-key="kopf">
          <summary><ha-icon icon="mdi:chevron-right"></ha-icon>Karten in der Überschriftzeile <span class="anzahl"></span></summary>
          <div class="inhalt">
            <div class="tipp">Stehen in derselben Zeile wie die Überschrift, zwischen Überschrift und Doppelpfeil – für schmale Karten, z. B. eine Leiste. Auf schmalen Bildschirmen rutschen sie unter die Überschrift. Ein Tipp auf so eine Karte gehört der Karte und klappt nicht auf.</div>
          </div>
        </details>
        <details class="liste" data-key="karten">
          <summary><ha-icon icon="mdi:chevron-right"></ha-icon>Immer sichtbare Karten <span class="anzahl"></span></summary>
          <div class="inhalt">
            <div class="tipp">Bleiben auch zugeklappt sichtbar, z. B. die wichtigsten Lampen.</div>
          </div>
        </details>
        <details class="liste" data-key="details">
          <summary><ha-icon icon="mdi:chevron-right"></ha-icon>Aufklappbare Karten <span class="anzahl"></span></summary>
          <div class="inhalt">
            <div class="tipp">Erscheinen nach einem Tipp auf die Überschrift (ganze Zeile, nicht nur der Doppelpfeil). Ein zweiter Tipp klappt wieder zu – oder die Zeile „… zuklappen“ ganz unten.</div>
          </div>
        </details>`;

      const form = document.createElement("ha-form");
      form.schema = SCHEMA;
      form.computeLabel = (s) => LABEL[s.name] || s.name;
      form.computeHelper = (s) => HILFE[s.name];
      form.hass = this._hass;
      form.addEventListener("value-changed", (ev) => {
        ev.stopPropagation();
        this._formGeaendert(ev.detail.value || {});
      });
      root.querySelector(".form").appendChild(form);
      this._form = form;

      for (const key of ["kopf", "karten", "details"]) {
        const box = root.querySelector(`.liste[data-key="${key}"] .inhalt`);
        if (!Stapel || typeof Stapel.getConfigElement !== "function") {
          const hinweis = document.createElement("div");
          hinweis.className = "tipp";
          hinweis.textContent = "Der Karten-Editor ließ sich nicht laden – die Karten bitte im Code-Editor bearbeiten.";
          box.appendChild(hinweis);
          continue;
        }
        const ed = await Stapel.getConfigElement();
        ed.hass = this._hass;
        if (this._lovelace) ed.lovelace = this._lovelace;
        ed.addEventListener("config-changed", (ev) => {
          ev.stopPropagation();
          const cards = (ev.detail && ev.detail.config && ev.detail.config.cards) || [];
          this._kartenGeaendert(key, cards);
        });
        ed.addEventListener("GUImode-changed", (ev) => ev.stopPropagation());
        box.appendChild(ed);
        this._stapel[key] = ed;
      }
      // eine leere Liste gleich aufklappen, damit man sofort Karten hinzufügen kann
      root.querySelectorAll(".liste").forEach((d) => {
        if (d.dataset.key !== "kopf" && !liste(this._cfg[d.dataset.key]).length) d.open = true;
      });
      this._aktualisieren();
    }

    _formDaten() {
      const c = this._cfg;
      return {
        titel: c.titel || "",
        icon: c.icon || "",
        vorschau: liste(c.vorschau),
        text: liste(c.text),
        text_links: c.text_links === true,
        text_farbe: c.text_farbe || "grau",
        aufgeklappt: c.aufgeklappt === true,
        merken: c.merken === true,
        helfer: c.helfer || "",
        stil: c.stil === "subtitle" ? "subtitle" : "title",
      };
    }

    _aktualisieren() {
      if (!this._form) return;
      const daten = this._formDaten();
      if (JSON.stringify(this._form.data) !== JSON.stringify(daten)) this._form.data = daten;
      for (const key of ["kopf", "karten", "details"]) {
        const cards = liste(this._cfg[key]);
        const anzahl = this.shadowRoot.querySelector(`.liste[data-key="${key}"] .anzahl`);
        if (anzahl) anzahl.textContent = `(${cards.length})`;
        const ed = this._stapel[key];
        if (!ed) continue;
        const j = JSON.stringify(cards);
        if (this._stapelJson[key] !== j) {
          this._stapelJson[key] = j;
          ed.setConfig({ type: "vertical-stack", cards: kopie(cards) });
        }
      }
    }

    _formGeaendert(v) {
      const neu = { ...this._cfg };
      neu.titel = v.titel || "";
      for (const k of ["icon", "helfer"]) {
        if (v[k]) neu[k] = v[k];
        else delete neu[k];
      }
      neu.vorschau = liste(v.vorschau);
      if (liste(v.text).length) neu.text = liste(v.text);
      else delete neu.text;
      if (v.text_farbe && v.text_farbe !== "grau") neu.text_farbe = v.text_farbe;
      else delete neu.text_farbe;
      for (const k of ["aufgeklappt", "merken", "text_links"]) {
        if (v[k] === true) neu[k] = true;
        else delete neu[k];
      }
      if (v.stil === "subtitle") neu.stil = "subtitle";
      else delete neu.stil;
      this._senden(neu);
    }

    _kartenGeaendert(key, cards) {
      this._stapelJson[key] = JSON.stringify(cards);
      this._senden({ ...this._cfg, [key]: cards });
    }

    _senden(cfg) {
      // feste Reihenfolge, damit der Code-Editor übersichtlich bleibt
      const ordnung = ["type", "titel", "icon", "stil", "vorschau", "text", "text_links", "text_farbe", "aufgeklappt", "merken", "helfer", "kopf", "karten", "details"];
      const sortiert = {};
      ordnung.forEach((k) => {
        if (cfg[k] !== undefined) sortiert[k] = cfg[k];
      });
      Object.keys(cfg).forEach((k) => {
        if (!(k in sortiert)) sortiert[k] = cfg[k];
      });
      this._cfg = sortiert;
      this._aktualisieren();
      this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: sortiert }, bubbles: true, composed: true }));
    }
  }

  customElements.define(TAG, AufklappBereich);
  if (!customElements.get(EDITOR_TAG)) customElements.define(EDITOR_TAG, AufklappBereichEditor);
  window.customCards = window.customCards || [];
  window.customCards.push({
    type: TAG,
    name: "peBs Aufklapp-Bereich",
    description:
      "Überschrift mit Doppelpfeil: einige Karten immer sichtbar, weitere per Tipp auf die ganze Zeile auf- und zuklappen, unten eine Zeile zum Zuklappen. Vorschau eingeschalteter Geräte, ein Text (Zustand einer Entität) und eigene Karten in der Überschriftzeile.",
    preview: true,
  });
  console.info(`%c AUFKLAPP-BEREICH %c ${VERSION} `, "color:#fff;background:#4a90d9;font-weight:600", "color:#4a90d9");
})();
