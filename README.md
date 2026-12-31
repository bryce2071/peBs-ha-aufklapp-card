# Aufklapp-Bereich

Eine Überschrift mit Doppelpfeil ganz rechts: Darunter stehen Karten, die immer sichtbar sind, und
Karten, die erst nach einem Tipp auf die Überschrift erscheinen – ein zweiter Tipp klappt sie wieder zu.
Die ganze Zeile reagiert, nicht nur der Pfeil. Ist der Bereich aufgeklappt, steht ganz unten eine Zeile
„… zuklappen“, die ebenfalls auf ganzer Breite reagiert (seit 1.1.0). In
der Überschrift links neben dem Pfeil zeigt eine Vorschau die Symbole ausgewählter Geräte, solange sie
eingeschaltet sind (z. B. welche Lampen gerade brennen). Seit 1.2.0 kann dort auch ein Text stehen: der
Zustand ausgewählter Entitäten, immer sichtbar, auch zugeklappt (z. B. „Nächste Abholung in 10 Tagen“).

So bleibt eine Startseite übersichtlich: das Wichtigste sofort, die Details auf Abruf.

*English: A heading with a double-chevron toggle: some cards always visible, more cards revealed on tap,
plus a preview of switched-on devices in the heading. Fully editable in the visual editor. German user
interface.*

## Installation

1. **Einstellungen → Marketplace → Über Link hinzufügen** und
   `https://github.com/bryce2071/peBs-ha-aufklapp-card` eintragen (Typ *Dashboard*), dann **peBs Aufklapp-Bereich**
   herunterladen. Die Ressource trägt der Marketplace selbst ein.
2. Browser bzw. App einmal neu laden. Danach steht „peBs Aufklapp-Bereich“ in der Kartenauswahl.

## Bedienung im Editor

- Überschrift, Symbol, Größe der Überschrift (groß oder klein).
- **Vorschau in der Überschrift:** Geräte auswählen – ihr Symbol erscheint neben dem Pfeil, solange sie an
  sind. Das Symbol wird aus den Karten übernommen, falls dort eins eingestellt ist.
- **Text in der Überschrift** (seit 1.2.0): Entitäten auswählen – ihr Zustand steht als Text neben dem
  Pfeil, immer, auch wenn der Bereich zugeklappt ist. Gedacht für einen Sensor, dessen Zustand schon der
  fertige Satz ist. Lange Texte rutschen auf schmalen Bildschirmen in eine eigene Zeile unter die Überschrift.
- **Text links neben der Überschrift** (seit 1.3.0): Schalter dazu. Aus = der Text steht rechts vor dem
  Pfeil. Ein = er steht links direkt hinter der Überschrift; rechts bleiben nur Vorschau-Symbole und Pfeil.
  Ist die Zeile zu schmal, wird der Text mit „…“ gekürzt statt umgebrochen.
- **Beim Öffnen aufgeklappt**, **Zustand auf diesem Gerät merken** (sonst nach jedem Neuladen wieder im
  Ausgangszustand) oder ein **Helfer** (Ein/Aus-Schalter, `input_boolean`) – dann ist der Bereich auf
  allen Geräten gleich auf- oder zugeklappt.
- **Immer sichtbare Karten** und **Aufklappbare Karten:** hinzufügen, bearbeiten, verschieben und löschen
  wie in einem Stapel – mit dem normalen Karten-Editor von Home Assistant.

Im Bearbeiten-Modus des Dashboards sind die aufklappbaren Karten immer zu sehen (blass, solange der
Bereich zugeklappt ist), damit man sie bearbeiten kann.

## Beispiel

```yaml
type: custom:aufklapp-bereich
titel: Beleuchtung
icon: mdi:lightbulb-group
vorschau:
  - light.esstisch
  - light.wohnzimmer
merken: true
karten:
  - type: tile
    entity: light.esstisch
  - type: tile
    entity: light.wohnzimmer
details:
  - type: entities
    entities:
      - light.flur
      - light.terrasse
```

## YAML-Felder

| Feld | Bedeutung |
|---|---|
| `titel` | Überschrift |
| `icon` | optional, Symbol vor der Überschrift |
| `stil` | optional, `title` = groß (Standard), `subtitle` = klein |
| `vorschau` | optional, Liste von Entitäten – ihr Symbol erscheint in der Überschrift, solange sie an sind |
| `text` | optional, Liste von Entitäten – ihr Zustand steht als Text in der Überschrift, auch zugeklappt (seit 1.2.0) |
| `text_links` | optional, `true` = der Text steht links direkt neben der Überschrift statt rechts vor dem Pfeil (seit 1.3.0) |
| `text_farbe` | optional, Farbe des Textes links neben der Überschrift: `blau`, `gruen`, `orange`, `rot`, `grau` oder eine CSS-Farbe wie `#1976d2`; wirkt mit `text_links` (seit 1.4.0) |
| `kopf` | optional, Karten in der Überschriftzeile – zwischen Überschrift und Doppelpfeil, z. B. eine schmale Leiste; auf schmalen Bildschirmen rutschen sie unter die Überschrift (seit 1.4.0) |
| `aufgeklappt` | optional, `true` = beim Öffnen schon aufgeklappt |
| `merken` | optional, `true` = letzten Zustand auf diesem Gerät merken |
| `helfer` | optional, `input_boolean` – Zustand über den Helfer, auf allen Geräten gleich |
| `karten` | immer sichtbare Karten |
| `details` | aufklappbare Karten |

**Breite der Karten:** wie in einer Abschnitts-Ansicht auf einem Raster mit 12 Spalten. Jede Karte bringt
ihre übliche Breite mit (Kachel = halbe Breite, die meisten anderen = ganze Breite); `grid_options` im
Code-Editor einer Karte ändert das, z. B. `grid_options: {columns: 3, rows: 2}`. Mehrere Karten
nebeneinander geht auch mit einer Raster-Karte.

**Höhe der Karten:** ebenfalls wie in einer Abschnitts-Ansicht (Zeilen zu 56 px). Braucht eine Karte mehr
Platz, als ihre Zeilen hergeben – manche Karten schätzen ihre Höhe zu knapp –, wächst sie automatisch mit,
statt in die Karte darunter zu ragen.

## Hinweise

- Seit 1.4.0: Karten unter `kopf` (im Editor „Karten in der Überschriftzeile“) stehen in derselben Zeile wie die
  Überschrift. Ein Tipp auf so eine Karte gehört der Karte und klappt nicht auf oder zu; der Rest der Zeile
  klappt wie gewohnt. Gedacht für flache Karten – hohe Karten machen die Zeile entsprechend hoch.
- Die Überschrift ist die eingebaute Überschriften-Karte von Home Assistant, der Pfeil ein Knopf darin.
- Seit 1.1.0 liegt die Überschrift in einer Zeile, die als Ganzes auf Tipp, Klick, Eingabetaste und Leertaste
  reagiert. Nach dem Zuklappen über die Zeile unten rollt die Überschrift wieder ins Bild, falls sie nach
  oben hinausgeschoben war.
- Wer die Datei vorher von Hand eingebunden hatte (`/local/aufklapp-bereich.js`), entfernt diese
  Ressource (**Einstellungen → Dashboards → ⋮ → Ressourcen**), sonst lädt der Browser die ältere Fassung.

## Lizenz

MIT

## Haftungsausschluss

Privates Hobbyprojekt – kostenlos und ohne Gewähr. Die Nutzung erfolgt auf eigene Gefahr; prüfe Ergebnisse und
Einstellungen selbst, bevor du dich darauf verlässt.

*Private hobby project, provided free of charge and without any warranty – use at your own risk.*
