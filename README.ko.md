[English](README.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · 한국어 · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md) · [Tiếng Việt](README.vi.md) · [Português (Brasil)](README.pt-BR.md)

[![Notion to PDF — Chrome에 추가](docs/images/ko-landing.webp)](https://chromewebstore.google.com/detail/notion-to-pdf/njhenaikdhlghmdongmhiaagpdaokfho?hl=ko)

[↓ Chrome에 추가](https://chromewebstore.google.com/detail/notion-to-pdf/njhenaikdhlghmdongmhiaagpdaokfho?hl=ko)

# Notion to PDF — Notion 페이지를 PDF로 저장하기

회의록이나 기획서, 여행 일정을 PDF로 저장해 두면 오프라인에서도 읽을 수 있습니다. Notion 페이지에서 바로 내보내고 Chrome 인쇄 미리보기에서 페이지가 나뉘는 위치를 확인하세요.

**로컬 처리 · 구독 불필요 · 데스크톱 Chrome 120 이상 · 인터페이스 언어 9개**

![교토의 봄 — PDF](docs/images/ko-workspace.webp)

*예시로 만든 여행 노트를 PDF로 내보낸 결과입니다. 일정표와 체크리스트는 유지되고 Notion 도구 모음은 인쇄되지 않습니다.*

## Notion 문서를 인쇄하고 읽기 편하게

- **이미지 잘림 방지** · 이미지 페이지 나눔을 켜면 한 이미지가 여러 페이지로 잘리는 것을 최대한 줄입니다. 아주 긴 이미지는 페이지에 맞게 축소될 수 있습니다.
- **내보낼 때 접힌 내용 펼치기** · 내보낼 때 지원되는 접힌 내용과 중첩 내용을 펼칩니다. 처리가 끝나면 원래 펼침 상태로 복원합니다.
- **인쇄 배율** · 50%~100%의 사전 설정 배율을 제공합니다. 용지 크기, 방향, 페이지 범위는 브라우저 인쇄 미리보기에서 조정합니다.

## Notion 페이지를 PDF로 저장하는 방법

1. [Chrome 웹 스토어](https://chromewebstore.google.com/detail/notion-to-pdf/njhenaikdhlghmdongmhiaagpdaokfho?hl=ko)에서 확장 프로그램을 설치하고 Notion 탭을 새로고침하세요.
2. 문서를 전체 페이지로 열고 확장 프로그램 아이콘을 눌러 인쇄 옵션을 조정하세요.
3. 오른쪽 위의 **PDF 내보내기** 버튼을 누르세요. 탭을 열어 두고 누락 안내가 나오면 내용을 확인하세요.
4. 브라우저 인쇄 미리보기에서 PDF로 저장을 선택하고 레이아웃을 확인한 뒤 저장하세요.

![교토의 봄 — PDF 내보내기](docs/images/ko-export.webp)

*예시 페이지 오른쪽 위의 빨간 원이 내보내기 버튼입니다.*

## 한 번 설정하면 다음에도 그대로

![인쇄 옵션 — 언어 선택](docs/images/ko-settings.webp)

언어와 인쇄 설정은 이 기기에 자동으로 저장됩니다. 화면 언어를 바꿔도 원문은 그대로 유지됩니다. 확장 프로그램은 Chrome의 `storage` 권한으로 설정을 저장합니다. 기본적으로 브라우저 언어를 따르며 직접 언어를 선택할 수도 있습니다.

**기본값** · 이미지 잘림 방지 (켜짐) · 내보낼 때 접힌 내용 펼치기 (꺼짐) · 인쇄 배율 (100%)

## 인쇄 팁

- 읽지 못한 내용은 인쇄 전에 알려드립니다. 데이터베이스, 보호된 이미지 및 외부 임베드에는 제한이 있을 수 있습니다.
- Chrome 인쇄 배율은 확장 프로그램의 배율에 추가로 적용됩니다. 확장 프로그램의 배율만 사용하려면 Chrome 배율을 100%로 설정하세요.

## 로컬 처리 및 개인정보 보호

**Notion** · `app.notion.com` · `notion.so` · `notion.site`

본문은 로컬에서 처리되며 원격 변환 서비스로 업로드되지 않습니다. Notion 페이지와 이미지를 불러올 때는 원본 서버에 접속할 수 있습니다. [확장 프로그램 개인정보처리방침 보기](https://cdn.pdftranslator.org/tam/cdn/chrome-notion-to-pdf-ext/privacy-policy.html)

## PDF 번역이 필요하신가요?

[PDFTranslator.org](https://pdftranslator.org/ko) 링크를 누르면 별도의 서비스가 열립니다. 링크에는 문서 내용이 포함되지 않습니다. 저장한 PDF를 업로드할지는 직접 결정할 수 있습니다.

## 소스에서 빌드하기

Node.js 22+ · npm

```sh
npm ci
npm run build
```

`chrome://extensions` 에서 개발자 모드를 켜고 **압축해제된 확장 프로그램을 로드합니다**를 눌러 `dist` 폴더를 선택하세요. 다음 명령으로 테스트를 실행하고 ZIP 파일을 만들 수 있습니다.

```sh
npx playwright install chromium
npm run check
npm run zip
```

[변경 기록](CHANGELOG.md)
