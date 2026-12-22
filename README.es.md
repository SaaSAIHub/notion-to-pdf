[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · Español · [Tiếng Việt](README.vi.md) · [Português (Brasil)](README.pt-BR.md)

[![Notion to PDF — Añadir a Chrome](docs/images/es-landing.webp)](https://chromewebstore.google.com/detail/notion-to-pdf/njhenaikdhlghmdongmhiaagpdaokfho?hl=es)

[↓ Añadir a Chrome](https://chromewebstore.google.com/detail/notion-to-pdf/njhenaikdhlghmdongmhiaagpdaokfho?hl=es)

# Notion to PDF — Guarda una página de Notion en PDF

Guarda actas de reuniones, planes de proyecto o itinerarios para leerlos sin conexión. Inicia la exportación desde Notion y revisa los saltos de página en la vista previa de impresión de Chrome.

**Exportación local · Sin suscripción · Chrome 120 o posterior para ordenador · 9 idiomas**

![Kioto en primavera — PDF](docs/images/es-workspace.webp)

*Este PDF se generó a partir de una nota de viaje ficticia. Conserva el itinerario y la lista de tareas sin incluir la barra de herramientas de Notion.*

## Documentos de Notion más fáciles de imprimir y leer

- **Evitar dividir las imágenes** · Activa la paginación de imágenes para reducir los cortes de una imagen entre páginas. Las imágenes muy altas pueden reducirse.
- **Desplegar contenido al exportar** · Abre los bloques plegables y el contenido anidado compatibles al exportar. Al terminar, se restaura su estado original.
- **Escala de impresión** · Elige escalas predefinidas del 50 % al 100 %. Ajusta el papel, la orientación y el intervalo de páginas en la vista previa de impresión.

## Cómo guardar una página de Notion en PDF

1. Instala la extensión desde [Chrome Web Store](https://chromewebstore.google.com/detail/notion-to-pdf/njhenaikdhlghmdongmhiaagpdaokfho?hl=es) y recarga la pestaña de Notion.
2. Abre el documento como página completa. Haz clic en el icono de la extensión para ajustar las opciones de impresión.
3. Haz clic en **Exportar PDF** arriba a la derecha. Mantén la pestaña abierta y revisa los avisos que aparezcan.
4. Elige Guardar como PDF en la vista previa de impresión del navegador. Revisa el diseño y guarda el archivo.

![Kioto en primavera — Exportar PDF](docs/images/es-export.webp)

*El círculo rojo señala el botón de exportación en la página de ejemplo.*

## Tus ajustes para la próxima vez

![Opciones de impresión — Elegir idioma](docs/images/es-settings.webp)

El idioma y las opciones de impresión se guardan en este dispositivo. Cambiar el idioma de la interfaz no modifica el documento. La extensión usa el permiso `storage` de Chrome para guardar tus preferencias. Por defecto usa el idioma del navegador, pero puedes elegir otro.

**Valores predeterminados** · Evitar dividir las imágenes (activado) · Desplegar contenido al exportar (desactivado) · Escala de impresión (100%)

## Consejos de impresión

- El contenido incompleto se indica antes de imprimir. Las bases de datos, imágenes protegidas e incrustaciones externas pueden tener limitaciones.
- Chrome aplica su propia escala sobre la de la extensión. Deja la escala de Chrome al 100 % para usar solo la de la extensión.

## Exportación local y privacidad

**Notion** · `app.notion.com` · `notion.so` · `notion.site`

El contenido se procesa localmente y no se sube a un servicio de conversión remoto. Al cargar la página de Notion y sus imágenes, se puede seguir accediendo a sus fuentes originales. [Ver la política de privacidad de la extensión](https://cdn.pdftranslator.org/tam/cdn/chrome-notion-to-pdf-ext/privacy-policy.html)

## ¿Necesitas traducir el PDF?

El enlace a [PDFTranslator.org](https://pdftranslator.org/es) abre un servicio independiente. El enlace no incluye el contenido del documento. Tú decides si quieres subir el PDF guardado.

## Compilar desde el código fuente

Node.js 22+ · npm

```sh
npm ci
npm run build
```

Activa el modo de desarrollador en `chrome://extensions`, pulsa **Cargar descomprimida** y selecciona la carpeta `dist`. Usa estos comandos para ejecutar las pruebas y generar un archivo ZIP.

```sh
npx playwright install chromium
npm run check
npm run zip
```

[Notas de la versión](CHANGELOG.md)
