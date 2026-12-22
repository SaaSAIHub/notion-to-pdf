[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · Deutsch · [Français](README.fr.md) · [Español](README.es.md) · [Tiếng Việt](README.vi.md) · [Português (Brasil)](README.pt-BR.md)

[![Notion to PDF — Zu Chrome hinzufügen](docs/images/de-landing.webp)](https://chromewebstore.google.com/detail/notion-to-pdf/njhenaikdhlghmdongmhiaagpdaokfho?hl=de)

[↓ Zu Chrome hinzufügen](https://chromewebstore.google.com/detail/notion-to-pdf/njhenaikdhlghmdongmhiaagpdaokfho?hl=de)

# Notion to PDF — Notion-Seiten als PDF speichern

Speichern Sie Besprechungsnotizen, Projektpläne oder Reiserouten zum Offline-Lesen. Starten Sie den Export direkt in Notion und prüfen Sie die Seitenumbrüche in der Druckvorschau von Chrome.

**Lokaler Export · Kein Abo · Chrome ab Version 120 für Desktop · 9 Sprachen**

![Frühling in Kyoto — PDF](docs/images/de-workspace.webp)

*Dieses PDF entstand aus einer fiktiven Reisenotiz. Reiseplan und Checkliste bleiben erhalten. Die Notion-Symbolleiste wird ausgeblendet.*

## Notion-Dokumente leichter drucken und lesen

- **Bilder nicht aufteilen** · Die Einstellung für Bildumbrüche hilft, einzelne Bilder nicht auf mehrere Seiten aufzuteilen. Sehr hohe Bilder können verkleinert werden.
- **Eingeklappte Inhalte öffnen** · Unterstützte Klappbereiche und verschachtelte Inhalte beim Export öffnen. Nach der Verarbeitung wird der ursprüngliche Zustand wiederhergestellt.
- **Druckskalierung** · Voreinstellungen von 50 % bis 100 %. Papierformat, Ausrichtung und Seitenbereich lassen sich in der Druckvorschau des Browsers anpassen.

## So speichern Sie eine Notion-Seite als PDF

1. Installieren Sie die Erweiterung aus dem [Chrome Web Store](https://chromewebstore.google.com/detail/notion-to-pdf/njhenaikdhlghmdongmhiaagpdaokfho?hl=de) und laden Sie den Notion-Tab neu.
2. Öffnen Sie das Dokument als ganze Seite. Klicken Sie auf das Erweiterungssymbol und passen Sie die Druckoptionen an.
3. Klicken Sie oben rechts auf **PDF exportieren**. Lassen Sie den Tab offen und prüfen Sie etwaige Warnungen.
4. Wählen Sie in der Browser-Druckvorschau Als PDF speichern. Prüfen Sie das Layout und speichern Sie die Datei.

![Frühling in Kyoto — PDF exportieren](docs/images/de-export.webp)

*Der rote Kreis markiert die Export-Schaltfläche auf der Beispielseite.*

## Einstellungen für den nächsten Export

![Druckoptionen — Sprache auswählen](docs/images/de-settings.webp)

Sprache und Druckoptionen werden auf diesem Gerät gespeichert. Die Sprachwahl ändert nur die Oberfläche. Die Erweiterung verwendet die Chrome-Berechtigung `storage` für Ihre Einstellungen. Sie übernimmt die Browsersprache, bis Sie eine andere auswählen.

**Standardwerte** · Bilder nicht aufteilen (an) · Eingeklappte Inhalte öffnen (aus) · Druckskalierung (100%)

## Tipps zum Drucken

- Unvollständig gelesene Inhalte werden vor dem Druck gemeldet. Datenbanken, geschützte Bilder und externe Einbettungen können eingeschränkt sein.
- Chrome skaliert die Ausgabe zusätzlich. Stellen Sie in Chrome 100 % ein, wenn nur die Skalierung der Erweiterung gelten soll.

## Lokaler Export und Datenschutz

**Notion** · `app.notion.com` · `notion.so` · `notion.site`

Der Inhalt wird lokal verarbeitet und nicht an einen externen Konvertierungsdienst hochgeladen. Beim Laden der Notion-Seite und ihrer Bilder können weiterhin die ursprünglichen Quellen kontaktiert werden. [Datenschutzerklärung der Erweiterung ansehen](https://cdn.pdftranslator.org/tam/cdn/chrome-notion-to-pdf-ext/privacy-policy.html)

## PDF übersetzen?

Der optionale Link zu [PDFTranslator.org](https://pdftranslator.org/de) öffnet einen separaten Dienst. Der Link enthält keine Dokumentinhalte. Sie entscheiden selbst, ob Sie das gespeicherte PDF hochladen.

## Aus dem Quellcode erstellen

Node.js 22+ · npm

```sh
npm ci
npm run build
```

Aktivieren Sie unter `chrome://extensions` den Entwicklermodus und wählen Sie über **Entpackte Erweiterung laden** den Ordner `dist` aus. Mit diesen Befehlen testen Sie die Erweiterung und erstellen ein ZIP-Archiv.

```sh
npx playwright install chromium
npm run check
npm run zip
```

[Versionshinweise](CHANGELOG.md)
