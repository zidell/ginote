[![CI](https://github.com/zidell/ginote/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/zidell/ginote/actions/workflows/ci.yml)
[![codecov](https://codecov.io/gh/zidell/ginote/branch/main/graph/badge.svg)](https://codecov.io/gh/zidell/ginote)
[![License: GPLv3](https://img.shields.io/badge/license-GPLv3-blue.svg)](LICENSE)

[English](README.md) | **한국어** | [简体中文](README.zh-CN.md) | [日本語](README.ja.md) | [Deutsch](README.de.md) | [Français](README.fr.md) | [Italiano](README.it.md) | [Español](README.es.md)

# Ginote

**GitHub Issues를 노트앱 속도로.** 노트는 본인이 만든 비공개 GitHub 저장소의
이슈로 저장됩니다. 중간에 앱 서버가 없고, 가입할 계정도 없으며, AI 도구는 GitHub
공식 MCP 서버를 통해 같은 노트를 그대로 읽고 쓸 수 있습니다.

서비스 주소(누구나 바로 사용 가능): [https://zidell.github.io/ginote/](https://zidell.github.io/ginote/)

> 개인이 만들어 무료로 공개하는 앱입니다. 자유롭게 쓰셔도 되지만 기능 제안, 버그 신고, 사용 지원은 받지 않습니다. 원하는 기능이 있으면 GPLv3 라이선스에 따라 포크해서 고쳐 쓰세요.

![Ginote 사용 미리보기](docs/preview.gif)

개인적으로 GitHub Issues를 좋아하는데 너무 굼뜨고 UX가 불편한 점이 항상
불만이었습니다. 그래서 기능은 거의 그대로 가져오되 사용자 경험만 노트앱처럼
만들어주는 SPA 앱을 만들었습니다. 미리보기 GIF를 다시 만드는 방법은
[docs/screencasting.md](docs/screencasting.md)에 정리했습니다.

## Ginote를 쓰는 이유

**믿어야 할 서버가 없습니다.** Ginote는 정적 HTML·CSS·JavaScript일 뿐입니다. 이
파일들을 내려주는 서버는 노트도 토큰도 보지 못합니다. 앱이 열린 뒤의 모든 요청은
브라우저에서 GitHub API로 곧장 갑니다. Ginote 계정도, Ginote 데이터베이스도,
데이터를 내놓으라고 요구받을 운영자도 없습니다.

**노트는 이미 내 것인 평범한 데이터입니다.** 내가 만든 저장소의 이슈이고, 태그는
라벨, 덧붙인 기록은 댓글, 휴지통은 닫힌 이슈입니다. 같은 노트를 github.com에서
읽고 고칠 수 있고, clone 하거나 GitHub CLI로 다룰 수도 있으며, 내일 Ginote를
그만 써도 잃는 것이 없습니다.

**AI 도구가 그대로 가져다 씁니다.** GitHub 공식
[MCP Server](https://github.com/github/github-mcp-server)를 같은 저장소에
연결하면 MCP를 지원하는 어떤 AI 도구든 내 노트를 읽고 쓸 수 있습니다. Ginote
전용 MCP 서버를 따로 설치하거나 띄우거나 관리할 필요가 없습니다.

## Ginote가 아닌 것

- **지식 그래프가 아닙니다.** 백링크도, 그래프 뷰도, 블록 트랜스클루전도 없습니다.
  그런 것이 필요하면 Obsidian이나 Logseq를 쓰세요. 이 앱은 이슈를 빠르게 다루는
  화면입니다.
- **협업 도구가 아닙니다.** 한 사람이 자기 저장소를 쓰는 것을 전제로 만들었습니다.
- **오프라인 우선이 아닙니다.** 설치형 앱이 캐시하는 것은 앱 파일뿐이고 노트는
  캐시하지 않으므로, 읽고 쓰려면 GitHub에 연결되어 있어야 합니다.
- **설정 없이 바로 쓰는 앱이 아닙니다.** GitHub 계정과 저장소, 액세스 토큰이
  필요합니다. 서버를 두지 않는 대신 치르는 비용입니다.

## 주요 특징

- **태그·검색·휴지통:** GitHub 라벨을 태그로 사용하며(태그마다 분류 설명도 달 수
  있습니다), 본문 검색과 닫힌 이슈 기반 휴지통을 지원합니다. 자주 보는 노트는
  상단에 고정할 수 있습니다.
- **댓글:** 이슈 댓글을 노트에 덧붙이는 기록으로 사용합니다. 댓글에도 파일을
  첨부하거나 음성으로 내용을 남길 수 있습니다.
- **파일과 이미지 첨부:** 본문과 댓글의 첨부파일을 같은 저장소에 보관하고 앱과
  GitHub 양쪽에서 확인할 수 있습니다. 자세한 내용은
  [첨부파일 저장 방식](docs/ATTACHMENTS.md)을 참고하세요.
- **음성 녹음·전사·정제 (OpenAI 한정):** 브라우저에서 녹음한 음성을 OpenAI로 직접
  전사하고, 전사문을 자연스러운 기록문으로 정제할 수 있습니다. 정제 과정에서 제목을
  만들고 기존 태그를 추천받을 수도 있으며, 필요하면 원본 음성도 노트 첨부파일로
  보존합니다.
- **노트 잠금(본문 추가 암호화):** 비공개 저장소에 저장하는 것만으로 부족하다면
  6자리 숫자로 노트를 잠가, 본문과 댓글을 브라우저에서 AES-GCM 방식으로 한 번 더
  암호화할 수 있습니다. 자세한 내용은 [암호화 방식](docs/ENCRYPTION.md)을 참고하세요.
- **편집 도구:** 여러 노트를 하나로 병합하고, 본문을 찾아 바꾸거나(정규식 지원)
  Markdown 뷰어로 렌더링된 결과를 볼 수 있습니다.
- **여러 저장소 전환:** 저장소를 여러 개 등록해 두고 목록이나 숫자 키로 바로
  전환할 수 있습니다.
- **키보드를 통한 제어:** 노트 목록 이동·열기·선택, 새 노트 작성, 저장소 전환
  등을 키보드로 할 수 있습니다.
- **웹과 데스크톱 지원:** 설치 가능한 PWA와 Tauri 기반 macOS·Windows·Linux 앱을
  제공합니다. 데스크톱 앱의 패키징과 릴리스는 [데스크톱 앱 문서](docs/DESKTOP.md)를
  참고하세요.

## 시작하기

1. GitHub에 로그인하거나 [github.com/signup](https://github.com/signup)에서 무료
   계정을 만듭니다.
2. [github.com/new](https://github.com/new?visibility=private)에서 노트를 담을
   저장소를 만듭니다. 이름은 `issue-notes` 처럼 아무거나 좋고, Visibility는
   반드시 **Private**으로 둡니다.
3. [github.com/settings/personal-access-tokens/new](https://github.com/settings/personal-access-tokens/new)에서
   fine-grained 개인 액세스 토큰을 만듭니다. Repository access를 *Only select
   repositories*로 두고 그 저장소를 고른 뒤, **Issues: Read and write**(필수)와
   **Contents: Read and write**(첨부파일에 필요)를 허용합니다. 토큰은 이때 한 번만
   보여주므로 복사해 둡니다.
4. 앱을 열고 저장소를 `소유자/저장소이름` 형식으로, 토큰과 함께 입력한 뒤 연결을
   누릅니다.

## 내 데이터는 어디로 가나요?

**Ginote는 파일로 제공되는 정적 웹 앱입니다.** 배포 서버는 HTML, CSS,
JavaScript 같은 앱 파일만 전달합니다. 로그인이나 노트 저장을 처리하는 별도
앱 백엔드는 없으며, 앱을 연 뒤의 데이터 통신은 사용자의 브라우저와 GitHub API
사이에서 직접 이루어집니다.

```text
사용자 브라우저  ←──── 직접 통신 ────→  GitHub
     │
     └─ PAT·앱 설정·저장 전 초안은 이 브라우저에만 보관
```

- 노트와 태그, 첨부파일은 사용자가 지정한 GitHub 저장소에만 저장됩니다.
- PAT와 앱 설정은 사용자의 브라우저에만 보관되며, 인증할 때만 GitHub API로
  전달됩니다.
- 저장 전 초안은 해당 브라우저 안에만 남습니다.
- 설치형 데스크톱·모바일 앱은 PAT와 OpenAI 키를 OS 자격 증명 저장소(키체인, Windows
  자격 증명 관리자, Secret Service, Android Keystore)에, 나머지 설정은 주석이 달린
  `config.toml`에 둡니다([설정 파일](docs/CONFIG.md)).
- 선택적 노트 암호화는 [암호화 방식](docs/ENCRYPTION.md)에 정리되어 있습니다.
- 앱 운영자에게 노트, PAT, 설정을 보내는 API가 없으며 분석·추적 서비스도
  사용하지 않습니다.
- 외부 리소스도 전혀 불러오지 않습니다. 폰트와 스타일, 스크립트를 모두 같은
  출처에서 제공하므로 앱을 열어도 CDN이나 폰트 서버에 접속하지 않습니다.

즉, 앱 파일을 내려받는 요청 외에 브라우저가 접속하는 서버는 GitHub뿐이며, 음성
녹음 기능을 켠 경우에만 OpenAI가 추가됩니다. 실제 노트 데이터가 존재하는 곳은
**본인의 브라우저와 본인이 선택한 GitHub 저장소뿐**입니다.

[콘텐츠 보안 정책](csp.config.js)이 이를 그대로 강제합니다. 앱은 GitHub과 OpenAI
API 외에는 어디에도 접속할 수 없고, 자기 출처가 아닌 곳에서 스크립트·스타일·폰트를
불러올 수 없으며, 다른 사이트의 프레임 안에 놓일 수도 없습니다.

## 음성 녹음 사용하기

음성 녹음 기능을 처음 사용하기 전에 OpenAI API 키가 필요합니다. OpenAI에서 API
키를 발급한 뒤, Ginote의 **환경설정 → 음성 녹음 → OpenAI API 키**에 입력하세요.
API 사용량에 따라 OpenAI 비용이 발생할 수 있습니다.

설정이 끝나면 사이드바 또는 노트 화면의 마이크 버튼으로 녹음을 시작할 수 있습니다.
녹음을 완료하면 음성을 전사하고, 선택 사항인 텍스트 정제 모델과 정제 규칙을 적용해
본문·제목·기존 태그를 제안합니다. 환경설정에서 전사 모델, 정제 모델, 자주 쓰는 전사
단어를 바꿀 수 있고, 정제 모델을 비워 두면 전사문만 기록합니다. **원본 음성 보존**을
켜면 성공한 녹음의 원본도 해당 노트의 첨부파일로 저장됩니다.

음성 파일과 전사문은 브라우저에서 OpenAI API로 직접 전송되며 앱 운영 서버를 거치지
않습니다. API 키는 이 기기의 브라우저 `localStorage`에 평문으로 저장되므로, 개인
기기에서만 사용하고 전용 프로젝트 키·사용 한도·정기 교체를 권장합니다. 설치형 데스크톱·
모바일 앱은 키를 OS 자격 증명 저장소에 보관합니다.

## 키보드 단축키

노트 목록에서 다음 단축키를 사용할 수 있습니다. 입력창에 글을 쓰는 동안에는
목록 단축키가 동작하지 않습니다. `Ctrl/Cmd + R`은 브라우저의 새로고침 단축키라
어디서든 앱을 다시 불러옵니다.

| 키 | 동작 |
| --- | --- |
| `↑` / `↓` | 노트 목록에서 이동 |
| `Enter` | 현재 노트 열기 · 한 번 더 누르면 편집 |
| `N` | 새 노트 만들기 |
| `` ` `` | 저장소 선택창 열기 |
| `1`–`9` | 등록된 순서대로 저장소 전환 |
| `Esc` | 선택 해제 · 삭제 취소 · 안내 닫기 |
| `Space` | 현재 노트 선택 |
| `Shift` + `↑` / `↓` | 여러 노트 범위 선택 |
| `Delete` / `Backspace` | 선택한 노트를 휴지통으로 이동 |
| `Ctrl/Cmd + R` | 앱 새로고침 |

노트를 열고 입력창에 포커스가 없을 때는 다음 단축키도 사용할 수 있습니다.

| 키 | 동작 |
| --- | --- |
| `T` | 태그 추가 |
| `A` | 파일 첨부 |
| `P` | 상단고정 전환 |
| `L` | 잠금·잠금 해제 |
| `Delete` | 노트를 휴지통으로 이동 |
| `G` | GitHub 이슈 보기 |
| `M` | MD뷰어 열기·닫기 |
| `R` | 앱 전체 새로고침 |
| `S` | 현재 노트 저장 |

## PWA(설치형 웹 앱)

프로덕션 빌드는 브라우저에서 설치해 앱처럼 사용할 수 있는 PWA로 동작합니다.
브라우저에서 서비스 주소를 연 뒤 브라우저의 설치 메뉴를 사용하면 됩니다.
매니페스트와 서비스 워커는 특정 도메인이나 호스팅 서비스에 종속되지 않으며,
앱이 배포된 경로를 기준으로 동작합니다. 서비스 워커(브라우저가 앱 파일을
잠시 보관하는 기능)는 앱과 같은 출처의 파일만 캐시하고 GitHub API 요청, PAT,
노트 데이터는 캐시하지 않습니다.

Web Share Target을 지원하는 브라우저(Android Chrome 등)에서는 설치한 PWA가 다른 앱의
공유 목록에 표시됩니다. Ginote를 선택하면 현재 저장소에 공유한 제목·텍스트·링크가
들어간 새 노트가 열립니다. 연결 설정이 필요하면 연결할 때까지 현재 탭에 공유 내용을
보관합니다. iOS Safari는 PWA 공유 대상 등록을 지원하지 않으므로 홈 화면에 추가한
Ginote는 iOS 공유 목록에 표시되지 않습니다.

## 데스크톱 앱 다운로드

macOS·Linux·Windows용 설치 파일은 [GitHub Releases](https://github.com/zidell/ginote/releases)에서
내려받을 수 있습니다. macOS는 DMG, Linux는 AppImage·deb·rpm, Windows는 NSIS 설치 프로그램입니다.
설치된 데스크톱 앱은 새 릴리스가 나오면 스스로 설치를 권합니다.
데스크톱 앱은 웹 앱을 내장해 인터넷 연결 없이도 열립니다. 앱 화면과 일반적인 기능
수정은 웹 배포로 적용되며, 앱이 다음 실행 때 [zidell.github.io/ginote](https://zidell.github.io/ginote/)의
같은 빌드로 바꿉니다.

[Code signing policy](docs/CODE_SIGNING.md)

데스크톱 앱의 설정은 주석이 달린 `config.toml`에 있어서 사람이나 AI 에이전트가 파일을
직접 고칠 수 있고, 실행 중인 앱은 1초 안에 반영합니다. `ginote --config-path`가 위치를
알려 주고, 앱에 함께 들어 있는 `readme.txt`가 사용법을 설명합니다. 토큰과 API 키는 이
파일에 없습니다. 자세한 내용은 [설정 파일](docs/CONFIG.md)을 보세요.

macOS Homebrew 설치, 로컬 실행, 플랫폼별 패키징과 릴리스 절차는
[데스크톱 앱 문서](docs/DESKTOP.md)에 정리했습니다.

## 운영·개발 안내

개발 규칙, 확인 명령, 배포 절차는 [AGENTS.md](AGENTS.md)에, 주제별 세부는 [docs/](docs/)에 있습니다. `main`에 push하면 웹 앱이 배포되고, 네이티브 셸이 바뀐 push는 데스크톱 앱도 릴리스합니다.

## 요청과 지원

개인이 만들어 무료로 공개하는 앱입니다. 자유롭게 쓰셔도 되지만 기능 제안, 버그 신고, 사용 지원은 받지 않습니다. 원하는 기능이 있으면 GPLv3 라이선스에 따라 포크해서 고쳐 쓰세요. 이 저장소의 GitHub Issues는 꺼 두었습니다.

## 라이선스

[GNU GPLv3-only](LICENSE)
