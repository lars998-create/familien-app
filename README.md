# Familien-App – Version 1 (Web-App)

Kostenlose Web-App für die Familie: **Chats, Kalender mit Wechselmodell, Ortung, Packliste für den Wechsel und SOS.**
Reines HTML, CSS und JavaScript – keine Installation, kein Build-Schritt.

## Ordner

| Datei | Inhalt |
|---|---|
| `index.html` | Einstieg |
| `css/app.css` | Gestaltung (Farben wie in der Vorschau) |
| `js/store.js` | Daten und Beispieldaten (gespeichert im Browser) |
| `js/app.js` | Alle Screens und Funktionen |
| `manifest.webmanifest`, `sw.js`, `icons/` | Damit sie sich wie eine App auf den Home-Bildschirm legen lässt |

## Aufs iPhone bringen

Die App braucht eine Internetadresse mit `https://` (sonst funktioniert die Ortung nicht). Kostenlose Möglichkeiten:

- **GitHub Pages:** kostenloses GitHub-Konto anlegen, neues Repository, diesen Ordner hochladen, unter *Settings › Pages* einschalten.
- **Netlify:** kostenloses Konto, dann den Ordner `familien-app` auf die Seite *Deploy manually* ziehen.

Dann auf dem iPhone die Adresse in **Safari** öffnen → **Teilen** → **„Zum Home-Bildschirm“**.

## Was diese Version (noch) nicht kann

- **Kein Server:** Alle Daten liegen nur auf dem jeweiligen Gerät. Chats, Termine und Standorte sieht die Familie erst, wenn ein (kostenloser) Server angebunden ist.
- **Ortung nur bei geöffneter App** – das ist eine Grenze von Web-Apps auf dem iPhone.
- **SOS** bereitet eine SMS mit dem Standort vor; abschicken muss man sie selbst.

Zum Ausprobieren kann man unter *Mehr › Ich bin* die Person wechseln (z. B. Mama), um Tauschanfragen zu beantworten.
