[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Tiếng Việt](README.vi.md) · Português (Brasil)

[![Notion to PDF — Adicionar ao Chrome](docs/images/pt-BR-landing.webp)](https://chromewebstore.google.com/detail/notion-to-pdf/njhenaikdhlghmdongmhiaagpdaokfho?hl=pt-BR)

[↓ Adicionar ao Chrome](https://chromewebstore.google.com/detail/notion-to-pdf/njhenaikdhlghmdongmhiaagpdaokfho?hl=pt-BR)

# Notion to PDF — Salve uma página do Notion em PDF

Guarde atas de reunião, planos de projeto ou roteiros de viagem para ler offline. Exporte diretamente da página do Notion e confira as quebras de página na visualização de impressão do Chrome.

**Exportação local · Sem assinatura · Chrome 120 ou superior para computador · 9 idiomas**

![Primavera em Kyoto — PDF](docs/images/pt-BR-workspace.webp)

*Este PDF foi gerado a partir de uma nota de viagem fictícia. O roteiro e a lista de tarefas foram preservados. A barra de ferramentas do Notion ficou fora da impressão.*

## Documentos do Notion mais fáceis de imprimir e ler

- **Evitar dividir imagens** · Ative a paginação de imagens para reduzir cortes de uma imagem entre páginas. Imagens muito altas podem ser reduzidas.
- **Expandir conteúdo ao exportar** · Abra blocos recolhidos e conteúdos aninhados compatíveis ao exportar. O estado original é restaurado após o processamento.
- **Escala de impressão** · Escolha escalas predefinidas de 50% a 100%. Ajuste papel, orientação e intervalo de páginas na visualização de impressão do navegador.

## Como salvar uma página do Notion em PDF

1. Instale a extensão pela [Chrome Web Store](https://chromewebstore.google.com/detail/notion-to-pdf/njhenaikdhlghmdongmhiaagpdaokfho?hl=pt-BR) e recarregue a guia do Notion.
2. Abra o documento como página inteira e clique no ícone da extensão para ajustar as opções de impressão.
3. Clique em **Exportar PDF** no canto superior direito. Mantenha a guia aberta e confira os avisos que aparecerem.
4. Escolha Salvar como PDF na visualização de impressão do navegador. Confira o layout e salve o arquivo.

![Primavera em Kyoto — Exportar PDF](docs/images/pt-BR-export.webp)

*O círculo vermelho indica o botão de exportação na página de exemplo.*

## Reutilize suas configurações

![Opções de impressão — Escolher idioma](docs/images/pt-BR-settings.webp)

O idioma e as opções de impressão ficam salvos neste dispositivo. Mudar o idioma da interface não altera o documento. A extensão usa a permissão `storage` do Chrome para salvar suas preferências. Por padrão, a interface acompanha o idioma do navegador. Você pode escolher outro.

**Padrões** · Evitar dividir imagens (ativado) · Expandir conteúdo ao exportar (desativado) · Escala de impressão (100%)

## Dicas de impressão

- Conteúdo incompleto é informado antes da impressão. Bancos de dados, imagens protegidas e incorporações externas podem ter limitações.
- O Chrome aplica uma escala adicional. Deixe a escala do Chrome em 100% para usar apenas o valor definido na extensão.

## Exportação local e privacidade

**Notion** · `app.notion.com` · `notion.so` · `notion.site`

O conteúdo é processado localmente e não é enviado a um serviço de conversão remoto. Carregar a página do Notion e suas imagens ainda pode acessar as fontes originais. [Ver a política de privacidade da extensão](https://cdn.pdftranslator.org/tam/cdn/chrome-notion-to-pdf-ext/privacy-policy.html)

## Quer traduzir o PDF?

O link para [PDFTranslator.org](https://pdftranslator.org/pt-BR) abre um serviço separado e não contém o conteúdo do documento. Você escolhe se quer enviar o PDF salvo.

## Compilar a partir do código-fonte

Node.js 22+ · npm

```sh
npm ci
npm run build
```

Ative o modo do desenvolvedor em `chrome://extensions`, clique em **Carregar sem compactação** e escolha a pasta `dist`. Execute os comandos a seguir para testar a extensão e gerar um arquivo ZIP.

```sh
npx playwright install chromium
npm run check
npm run zip
```

[Notas da versão](CHANGELOG.md)
