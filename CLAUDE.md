# Hinweise für Claude

**Erster Schritt bei jeder Änderung** (Regel des Nutzers vom 2.1.2027): die Prüfliste durchgehen – `docs/pruefliste.md` im Repo
peBs-ha-assistent. Sind alle festen Regeln in dieser Karte enthalten und richtig umgesetzt, und stimmen die Hilfetexte hinter dem
Fragezeichen noch? Was fehlt oder falsch ist, gleich mit ändern und ihm danach sagen. Schnellprüfung (zeigt nur Abweichungen):
`python werkzeuge/karten_pruefen.py <Repo-Ordner>` im Repo peBs-ha-assistent.

## Versionsnummern und Releases

- Umbenannt am 28.12.2026: Das Repo hieß bis dahin `peBs-aufklapp-bereich`. GitHub leitet alte Adressen weiter; der Marketplace
  behält in Home Assistant Ordner, Domain und Karten-Adresse unverändert – dort heißt also nichts neu.
- Jede Änderung an `aufklapp-bereich.js` bekommt eine neue Versionsnummer `x.y.z`: Fehlerbehebung → z, neue Funktion → y, große Umstellung → x.
- Die Nummer steht hier:
  - `aufklapp-bereich.js` (`VERSION`)
- Nach dem Push auf `main` legt die Action „Release“ (`.github/workflows/release.yml`) Tag und GitHub-Release mit dieser Nummer an (ohne „v“, z. B. `1.4.0`). Die Commit-Texte seit dem letzten Release werden zu den Release-Notes, die Home Assistant im Update-Dialog zeigt – deshalb als Betreff „x.y.z: Was ist neu“ und darunter kurz auf Deutsch, was sich ändert.
- Ohne neue Nummer gibt es kein Release, und der Marketplace in Home Assistant bietet kein Update an; die Action schlägt dann fehl. Tags und Releases nicht von Hand anlegen oder verschieben.
- In Home Assistant installieren: warten, bis GitHub das Release in der Liste zeigt (`gh api repos/bryce2071/peBs-ha-aufklapp-card/releases --jq '.[0].tag_name'` ergibt `x.y.z`; das dauert manchmal einige Minuten, vorher sieht es der Marketplace nicht), dann im Marketplace `update_information` und `download` für dieses Repo, danach die App bzw. den Browser neu laden.

## Veröffentlichung: Lizenz, Haftungsausschluss, keine echten Daten

Das Repo ist öffentlich. Seit 6.12.2026 gilt (so für alle peBs-Repos festgelegt):

- Lizenz MIT (Datei `LICENSE`). Die README endet mit dem Abschnitt „Haftungsausschluss“ (privates Hobbyprojekt,
  kostenlos und ohne Gewähr, Nutzung auf eigene Gefahr, darunter eine englische Zeile) – beim Überarbeiten der
  README stehen lassen.
- Tests, Beispiele und Kommentare nur mit erfundenen Namen und Orten (z. B. „Musterstadt“): keine echten Namen,
  Adressen, Koordinaten, Kennzeichen, Vertrags- oder Versichertennummern, Zugangsdaten oder Messwerte.

## Auf- und Zuklappen (seit 1.1.0, Grundregel für alle peBs-Karten vom 30.12.2026)

- Die ganze Zeile der Überschrift klappt auf und zu (`.kopfzeile`, Klick, Enter, Leertaste), nicht nur der Doppelpfeil.
  Ein Tipp auf eine offene Überschrift klappt den ganzen Bereich zu.
- Aufgeklappt steht ganz unten die Zeile `.unten` („„Titel“ zuklappen“ mit Doppelpfeil nach oben), ebenfalls auf
  ganzer Breite antippbar. Danach rollt die Überschrift wieder ins Bild (`_kopfZeigen`).
- Jede aufklappbare Zeile zeigt rechts den Doppelpfeil als Markierung (zu: nach unten, offen: nach oben).
- Technik: Der Pfeil ist weiter ein Knopf in der Überschriften-Karte (`fire-dom-event`). Je nach Gerät kommt ein
  Tipp darauf doppelt an (Aktion und Klick auf die Zeile) – `_tipp` zählt innerhalb von 400 ms nur den ersten.
- Test im Browser mit nachgebauter `hui-card`: Zeile auf/zu, Pfeil, Zeile unten, Überschrift wieder im Bild.

## Text in der Überschrift (seit 1.2.0)

- Feld `text`: Liste von Entitäten. Ihr Zustand steht als Text in der Überschrift, immer sichtbar – auch zugeklappt.
  Im Editor „Text in der Überschrift“ (mit Hilfetext darunter).
- Technik: je Entität ein `entity`-Badge der Überschriften-Karte mit `show_state: true`, `show_icon: false`,
  ohne Tipp-Aktion – der Tipp geht an die Zeile und klappt auf. Reihenfolge in der Zeile: Texte, Vorschau-Symbole, Pfeil.
- Die Karte rechnet nichts: Der Sensor muss den fertigen Satz als Zustand liefern (Zustände sind höchstens
  255 Zeichen lang; kurz halten, sonst bricht die Überschrift am Handy um).
- Erster Einsatz: Bereich „Abfall“ auf der Startseite des Autors („Nächste Abholung in … Tagen“).

## Text links neben der Überschrift (seit 1.3.0)

- Feld `text_links: true` (Editor: Schalter „Text links neben der Überschrift“): Der Text steht links direkt hinter
  dem Titel statt rechts vor dem Pfeil. Ohne `text` wirkt der Schalter nicht.
- Technik: Die Überschriften-Karte von Home Assistant kann Badges nur rechts zeigen. Deshalb besteht die Zeile dann
  aus drei Teilen in einer Flex-Zeile (`.kopfzeile.links`): Überschriften-Karte nur mit Titel und Symbol
  (`.kopf-titel`, so breit wie ihr Inhalt, höchstens 60 %), der eigene Text der Karte (`.kopftext`, füllt den Rest,
  kürzt mit „…“) und eine zweite Überschriften-Karte ohne Titel mit Vorschau-Symbolen und Pfeil (`.kopf-rest`,
  `this._kopfRest`). `_kopfConfigs()` liefert beide Konfigurationen, `_textZeigen()` schreibt bei jedem `hass` den
  Zustand (über `hass.formatEntityState`, mehrere Entitäten mit „ · “ getrennt).
- Der Text ist kein Badge mehr, ein Tipp darauf klappt wie die übrige Zeile auf und zu.
- Test im Browser mit nachgebauter `hui-card` (Titel `flex: 1`, Badges rechts): Reihenfolge Titel – Text – Pfeil,
  Tipp auf den Text klappt auf, Pfeil wechselt; ohne `text_links` bleibt alles wie in 1.2.0.
- Erster Einsatz: Bereich „Abfall“ auf der Startseite des Autors.

## Textfarbe und Karten in der Überschriftzeile (seit 1.4.0)

- Wunsch des Nutzers (31.12.2026): Der Text neben „Abfall“ soll sich leicht abheben (blau), und Überschrift und
  erste Karte eines Bereichs sollen nicht „abgehackt“ in zwei Zeilen stehen.
- `text_farbe` (Editor: „Farbe des Textes“, Auswahl mit eigener Eingabe): Name aus `TEXT_FARBEN` (`blau` = #1976d2,
  `gruen`, `orange`, `rot`, `grau`) oder CSS-Farbe; `textFarbe()` prüft die Eingabe. Wirkt nur auf `.kopftext`,
  also mit `text_links` (rechts sind die Texte Badges der Überschriften-Karte, die lassen sich nicht färben).
- `kopf` (Editor: Liste „Karten in der Überschriftzeile“, dritter geliehener Stapel-Editor): Karten in
  `.kopfkarten` zwischen `.kopf-titel` und `.kopf-rest`. Es gilt derselbe dreiteilige Aufbau wie bei `text_links`
  (`_textLinks()` ist auch mit `kopf` wahr; ein Text steht dann immer links). Die Karten tragen `_abKopf` und
  werden von `_layout()` übersprungen (kein Raster, die Flex-Zeile ordnet sie an). Klick und Tasten in
  `.kopfkarten` werden nicht an die Zeile weitergereicht.
- Schmal: `:host` ist ein Container (`container-type: inline-size`); unter 640 px bricht die Zeile um, die Karten
  stehen dann unter Überschrift und Pfeil (`order: 3`, volle Breite).
- Test im Browser mit nachgebauter `hui-card` bei 1500, 900 und 420 px: Reihenfolge Titel – Karte – Pfeil, Tipp auf
  die Karte klappt nicht auf, Tipp auf den Titel schon, Textfarbe rgb(25, 118, 210).
- Erster Einsatz: Startseite des Autors – „Abfall“ (Text blau) und der Diabetes-Bereich (Abzeichen-Leiste in der
  Überschriftzeile).
