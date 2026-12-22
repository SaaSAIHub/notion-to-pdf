[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Deutsch](README.de.md) · Français · [Español](README.es.md) · [Tiếng Việt](README.vi.md) · [Português (Brasil)](README.pt-BR.md)

[![Notion to PDF — Ajouter à Chrome](docs/images/fr-landing.webp)](https://chromewebstore.google.com/detail/notion-to-pdf/njhenaikdhlghmdongmhiaagpdaokfho?hl=fr)

[↓ Ajouter à Chrome](https://chromewebstore.google.com/detail/notion-to-pdf/njhenaikdhlghmdongmhiaagpdaokfho?hl=fr)

# Notion to PDF — Enregistrer une page Notion en PDF

Gardez vos comptes rendus, vos plans de projet ou vos itinéraires à portée de main, même hors ligne. Lancez l’export depuis la page Notion et vérifiez les sauts de page dans l’aperçu avant impression de Chrome.

**Export local · Sans abonnement · Chrome 120 ou version ultérieure sur ordinateur · 9 langues**

![Kyoto au printemps — PDF](docs/images/fr-workspace.webp)

*Ce PDF provient d’un carnet de voyage fictif. Le programme et la liste de tâches sont conservés. La barre d’outils de Notion disparaît à l’impression.*

## Des documents Notion plus faciles à imprimer et à lire

- **Éviter de couper les images** · Activez la gestion des sauts de page pour limiter la coupure d’une image entre deux pages. Les images très hautes peuvent être réduites.
- **Déplier le contenu à l’export** · Dépliez les blocs et contenus imbriqués pris en charge lors de l’export. Leur état initial est rétabli après le traitement.
- **Échelle d’impression** · Choisissez parmi les échelles prédéfinies de 50 % à 100 %. Réglez le papier, l’orientation et les pages dans l’aperçu avant impression du navigateur.

## Comment enregistrer une page Notion en PDF

1. Installez l’extension depuis le [Chrome Web Store](https://chromewebstore.google.com/detail/notion-to-pdf/njhenaikdhlghmdongmhiaagpdaokfho?hl=fr) et actualisez l’onglet Notion.
2. Ouvrez le document en pleine page. Cliquez sur l’icône de l’extension pour régler les options d’impression.
3. Cliquez sur **Exporter en PDF** en haut à droite. Gardez l’onglet ouvert et vérifiez les avertissements éventuels.
4. Dans l’aperçu avant impression, choisissez Enregistrer au format PDF. Vérifiez la mise en page et sauvegardez le fichier.

![Kyoto au printemps — Exporter en PDF](docs/images/fr-export.webp)

*Le cercle rouge indique le bouton d’export sur la page d’exemple.*

## Vos réglages pour les prochains exports

![Options d’impression — Choisir la langue](docs/images/fr-settings.webp)

La langue et les options d’impression sont enregistrées sur cet appareil. Changer la langue de l’interface ne modifie pas le document. L’extension utilise l’autorisation `storage` de Chrome pour vos préférences. Par défaut, elle reprend la langue du navigateur. Vous pouvez en choisir une autre.

**Réglages par défaut** · Éviter de couper les images (activé) · Déplier le contenu à l’export (désactivé) · Échelle d’impression (100%)

## Conseils d’impression

- Tout contenu incomplet est signalé avant l’impression. Les bases de données, images protégées et contenus intégrés externes peuvent être limités.
- L’échelle de Chrome s’applique en plus de celle de l’extension. Laissez Chrome à 100 % pour utiliser uniquement le réglage de l’extension.

## Export local et confidentialité

**Notion** · `app.notion.com` · `notion.so` · `notion.site`

Le contenu est traité localement et n’est pas envoyé à un service de conversion distant. Le chargement de la page Notion et des images peut toujours contacter leurs sources d’origine. [Consulter la politique de confidentialité de l’extension](https://cdn.pdftranslator.org/tam/cdn/chrome-notion-to-pdf-ext/privacy-policy.html)

## Besoin de traduire le PDF ?

Le lien vers [PDFTranslator.org](https://pdftranslator.org/fr) ouvre un service distinct. Il ne contient aucun extrait du document. Vous décidez si vous souhaitez envoyer le PDF enregistré.

## Compiler à partir des sources

Node.js 22+ · npm

```sh
npm ci
npm run build
```

Activez le mode développeur dans `chrome://extensions`, cliquez sur **Charger l’extension non empaquetée** et sélectionnez `dist`. Les commandes suivantes exécutent les tests et créent une archive ZIP.

```sh
npx playwright install chromium
npm run check
npm run zip
```

[Notes de version](CHANGELOG.md)
