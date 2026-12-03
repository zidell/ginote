# 데스크톱 앱

Ginote 데스크톱 앱은 웹과 같은 빌드를 Tauri 2 셸에 내장해 오프라인에서도 열립니다. 화면과
일반 기능 수정은 웹 배포로 반영되고, 앱은 `https://zidell.github.io/ginote/`의 새 빌드를 받아 다음
실행부터 씁니다([앱 프론트엔드 자동 교체](APP_OTA.md)). 셸·권한·패키징이 바뀌면 새 릴리스를
설치해야 합니다. 노트 동기화는 GitHub API에 직접 연결합니다.

설치형 앱에서는 Windows·Linux의 `Ctrl+1`~`Ctrl+9`, macOS의 `Cmd+1`~`Cmd+9`로 등록 순서의
저장소로 전환할 수 있습니다. 편집기 입력 중에도
동작합니다. 목록에서 수정 키 없이 `1`~`9`를 누르는 기존 단축키도 사용할 수 있습니다.

설치형 앱에서는 Windows·Linux의 `Ctrl+N`, macOS의 `Cmd+N`으로 편집 중에도 새 노트를 엽니다.
목록에서 수정 키 없이 `N`을 누르는 기존 단축키도 사용할 수 있습니다.
`Ctrl+,` 또는 `Cmd+,`는 편집 중에도 환경설정을 엽니다.

설치형 데스크톱 앱은 `Ctrl/Cmd` + `+` 또는 `=`로 화면 전체를 10%씩 확대하고,
`-`로 축소합니다. `0`은 100%로 복원합니다. 편집기·설정 화면에서도 동작하고,
숫자 키패드도 지원합니다. 배율은 50~200%이며 `config.toml`의 `[display].ui_scale`에
저장되어 재실행 후에도 유지됩니다. 브라우저에서는 브라우저의 기본 확대 기능을 씁니다.
이 기능은 WebView 확대 권한이 추가된 네이티브 API 5 이상의 앱에 포함됩니다.

Windows 키 전달은 2026-10-08에 같은 Tauri 2.12.1·Wry 0.57.0을 사용하는 별도 WebView2
시험 창에서 확인했습니다. `Ctrl+N`, `Ctrl+,`, `Ctrl+1`~`Ctrl+9`가 모두 웹의 `keydown`과
`keyup`으로 전달됐으며, 반복 입력의 `repeat`도 유지됐습니다. 이 키들을 전달하기 위한 별도
네이티브 메뉴나 키 재주입은 필요하지 않습니다. 웹 핸들러는 Windows의 `ctrlKey`와 macOS의
`metaKey`를 모두 처리합니다.

## 배포 형태

노트의 링크 툴팁과 외부 HTTP·HTTPS 링크는 OS의 기본 브라우저로 엽니다.
네이티브 API 6부터 URL 실행 권한과 허용 URL 범위를 함께 지정합니다.
이 권한은 웹 OTA로 추가되지 않으므로 이전 앱은 새 네이티브 릴리스를 설치해야 합니다.
링크를 열지 못하면 앱에서 오류 알림을 표시합니다.

| 플랫폼 | 배포 | 업데이트 |
| --- | --- | --- |
| macOS | [GitHub Releases](https://github.com/zidell/ginote/releases)의 DMG, Homebrew 탭 | 앱 업데이터 |
| Linux | GitHub Releases의 AppImage, deb, rpm | 앱 업데이터 |
| Windows | GitHub Releases의 NSIS 설치 프로그램 | 앱 업데이터 |

Homebrew는 이 저장소를 탭으로 씁니다. Homebrew 공식 cask 저장소에는 등록하지 않습니다.

```bash
brew tap zidell/ginote https://github.com/zidell/ginote
brew install --cask ginote
```

### Linux 마이크 권한

Linux 앱은 WebKitGTK를 사용합니다. 음성 녹음을 처음 열면 Ginote가 마이크 사용의
**허용·거부** 창을 표시합니다. 허용은 앱을 종료할 때까지 유지하며, 거부하거나 창을 닫으면
녹음 화면의 녹음 버튼으로 다시 요청할 수 있습니다. 카메라와 화면 공유는 허용하지 않습니다.
이 처리는 `src-tauri/src/microphone.rs`에 있으며, Tauri 2의 `with_webview`를 통해
WebKitGTK의 비동기 권한 요청을 처리합니다. 외부 페이지의 요청은 거부합니다.

권한 처리기가 없는 이전 Linux 앱은 마이크 요청을 창 없이 거부하므로 새 네이티브 빌드를
설치해야 합니다. 웹 자동 업데이트만으로는 이 처리가 추가되지 않습니다.

녹음에는 GStreamer의 base·good·bad 플러그인이 필요합니다. 특히 WebKitGTK의
MediaRecorder는 bad 플러그인의 `uritranscodebin`을 사용합니다. deb·rpm은 이 패키지들을
의존성으로 지정하며, AppImage는 빌드할 때 미디어 프레임워크를 함께 묶습니다.
로컬 빌드에도 이 런타임 의존성이 필요합니다. Ubuntu·Debian에서는 다음으로 설치합니다.

```bash
sudo apt-get install gstreamer1.0-plugins-base gstreamer1.0-plugins-good gstreamer1.0-plugins-bad
```

권한을 허용했는데도 장치를 열지 못하면 시스템의 입력 장치·음소거 상태를 확인합니다.

## 앱 업데이터 (macOS·Linux·Windows)

- 실행 10초 뒤와 그 뒤 6시간마다 최신 GitHub 릴리스의 `latest.json`을 확인합니다. 새 버전이
  있으면 "이 버전 건너뛰기 / 나중에 / 지금 설치" 창을 띄우고, 설치가 끝나면 지금 다시
  시작할지 묻습니다.
- Linux는 AppImage·deb·rpm 모두 설치된 형식 그대로 갱신합니다.
- Windows는 NSIS 설치 프로그램으로 새 버전을 설치합니다.
- 자동 확인 여부와 건너뛴 버전은 `config.toml`의 `[updates]`에 있습니다([설정 파일](CONFIG.md)).
  설정 화면의 "앱 업데이트"에서 바로 확인할 수도 있습니다.
- Homebrew cask에는 `auto_updates true`를 두어 `brew upgrade`가 앱 업데이터와 겹치지 않게 합니다.
- 구현: `src-tauri/src/release_update.rs`, `src/lib/release-update.js`,
  `src/lib/ReleaseUpdateDialog.svelte`, `src/lib/AppUpdateSettings.svelte`.

업데이트 파일은 Tauri 업데이터 키로 서명합니다. 공개키는 `src-tauri/tauri.conf.json`의
`plugins.updater.pubkey`에 있고, 앱은 이 키로 서명된 파일만 설치합니다. 개인키를 잃으면 이미
설치된 앱이 이후 릴리스를 받지 못하므로 개인키와 비밀번호를 저장소 밖에 백업합니다. 키를
바꿀 때는 새 공개키를 넣은 릴리스를 옛 키로 서명해 한 번 내보낸 뒤 시크릿을 바꿉니다.

## 로컬 빌드

```bash
npm run tauri:dev     # 로컬 Vite 서버를 여는 개발 모드
npm run tauri:build   # npm run build의 dist를 내장한 프로덕션 빌드
```

업데이트 파일까지 만들려면 `TAURI_SIGNING_PRIVATE_KEY`·`TAURI_SIGNING_PRIVATE_KEY_PASSWORD`를
환경에 두고 `--config src-tauri/tauri.release.conf.json`을 붙입니다.

로컬 빌드는 앱 업데이트(새 릴리스 설치)를 확인하지 않습니다. 버전이 `0.1.0`으로 찍혀 늘 새 릴리스를 권하고,
설치하면 고쳐 쓰던 로컬 빌드를 덮어쓰기 때문입니다. 릴리스 워크플로는 빌드 때 `GINOTE_RELEASE_BUILD=1`을 넣어
확인을 켭니다. 로컬 빌드에서 업데이트 화면을 시험하려면 같은 값을 넣고 빌드합니다.

### Linux에서 빌드한 앱 실행

`npm run tauri:build -- --no-bundle`로 빌드한 뒤
`bash scripts/launch-linux.sh`로 연다. 재실행할 때는 기존 창에서 편집을 마치고 정상
종료한 뒤 같은 실행기를 쓴다. 빌드 명령 자체는 실행 중인 앱을 종료하지 않는다.
실행기는 사용자 systemd에 별도 서비스를 만들어 Codex·빌드 터미널이 종료돼도 앱을
유지한다. 로그인 자동 시작 설정은 바꾸지 않는다. `nohup`이나 직접 백그라운드 실행은
에이전트의 cgroup을 벗어나지 못하므로 대신 쓰지 않는다.

### 로컬 빌드를 설치해 쓰기 (macOS)

고치면서 바로 확인하려고 배포본 대신 로컬 빌드를 `/Applications`에 두고 쓸 수 있습니다. 배포본(Homebrew·DMG)과
함께 두지 않습니다. Homebrew로 설치했다면 `brew uninstall --cask ginote`로 먼저 지웁니다.

```bash
APPLE_SIGNING_IDENTITY="Developer ID Application: <이름> (<팀 ID>)" npx tauri build --bundles app
osascript -e 'tell application "Ginote" to quit'
rm -rf /Applications/Ginote.app && cp -R src-tauri/target/release/bundle/macos/Ginote.app /Applications/
open /Applications/Ginote.app
```

- 서명 인증서가 있으면 `APPLE_SIGNING_IDENTITY`로 서명합니다. 임시 서명(`-`)은 빌드마다 앱 식별값이 바뀌어
  다시 빌드할 때마다 키체인 접근을 또 묻습니다. 공증은 하지 않아도 이 Mac에서는 열립니다.
- 웹 화면은 배포된 웹 빌드가 더 새로우면(빌드 번호 = 커밋 시각) OTA로 그것으로 바뀝니다. 고친 화면은 다시
  빌드해 설치하면 보입니다. 옛 OTA 번들이 로컬 빌드보다 앞서면
  `~/Library/Application Support/net.gitools.note/ota/`를 지웁니다.
- Finder·Dock에 예전 아이콘이 남으면 `lsregister -f /Applications/Ginote.app`(LaunchServices) 뒤 `killall Dock`.

## 릴리스

`main`에 push했을 때 다음 경로가 바뀌었으면 `.github/workflows/release.yml`이 릴리스합니다.

- `src-tauri/`(모바일 프로젝트 `src-tauri/gen/` 제외)
- `scripts/windows/`, `scripts/updater-manifest.mjs`
- `.github/workflows/release.yml`
- `.github/desktop-release-trigger.txt`

화면과 일반 기능 수정은 웹 배포로 설치된 앱에 들어가므로 릴리스하지 않습니다. 그래서 설치된
앱이 push마다 업데이트를 권하지 않습니다. 다른 이유로 릴리스가 필요하면 Actions의
"Desktop release"를 손으로 실행하거나 `.github/desktop-release-trigger.txt`를 수정해
`main`에 커밋합니다. 한 해에 한 번 네이티브 셸을 새로 배포하고 싶다면 이 파일의 연도를
다음 연도로 바꿉니다. 날짜에 맞춰 자동으로 실행되지는 않습니다.

- 버전은 `0.1.<워크플로 실행 번호>`입니다. 실패한 실행도 번호를 쓰므로 번호가 건너뛸 수
  있습니다. 저장소에는 버전 변경을 커밋하지 않습니다.
- macOS(universal)·Linux·Windows 빌드가 설치 파일, 업데이트 파일, 서명(`.sig`)을 초안 릴리스에
  올립니다. 세 빌드가 끝나면 `scripts/updater-manifest.mjs`가 서명을 모아 `latest.json`을
  만들고 릴리스를 게시합니다.
- Windows 설치 프로그램도 같은 GitHub 릴리스에 올립니다(아래 Windows).
- 게시 직전에 설치 파일을 버전 없는 이름(`Ginote_universal.dmg`, `Ginote_x64-setup.exe`,
  `Ginote_amd64.AppImage`, `Ginote_amd64.deb`, `Ginote.x86_64.rpm`)으로 한 벌 더 올립니다. 랜딩 페이지는
  `releases/latest/download/<이름>`으로 이 파일을 바로 받습니다(`src/lib/release-downloads.js`). 서명이 없어
  `latest.json`에는 들어가지 않습니다. TUI는 pre-release라 `latest`로 잡히지 않아 랜딩이 API로 찾습니다.
- 게시 뒤 최신 데스크톱 릴리스 20개만 남기고, `Casks/ginote.rb`의 버전과 SHA-256을 GitHub Actions
  봇이 `main`에 커밋합니다.
- 릴리스는 원본 `zidell/ginote` 저장소의 `main`에서만 실행됩니다.

필요한 시크릿:

```text
APPLE_CERTIFICATE              macOS 서명·공증
APPLE_CERTIFICATE_PASSWORD
APPLE_SIGNING_IDENTITY
APPLE_ID
APPLE_PASSWORD
APPLE_TEAM_ID
TAURI_SIGNING_PRIVATE_KEY      업데이트 파일 서명
TAURI_SIGNING_PRIVATE_KEY_PASSWORD
```

## Windows

Tauri NSIS 설치 프로그램(`*-setup.exe`)을 GitHub Releases에 올립니다. Microsoft Store에는
등록하지 않습니다. 설치 파일을 실행해 설치하고, 이후 새 버전은 앱 안의 업데이터가 안내합니다.
설치 프로그램은 현재 Windows 코드 서명이 없어 Windows 보안 경고가 나올 수 있습니다.
Windows 11과 업데이트된 Windows 10에는 필요한 WebView2 런타임이 기본으로 들어 있습니다.
과거의 Store 시험용 MSIX 워크플로는 릴리스에서 호출하지 않습니다.

1. [최신 설치 프로그램](https://github.com/zidell/ginote/releases/latest/download/Ginote_x64-setup.exe)을
   내려받습니다.
2. 파일을 실행할 때 **“Windows의 PC 보호”**가 나오면 **“추가 정보”**를 누릅니다.
3. 앱 이름이 받은 Ginote 파일과 같은지 확인한 뒤 **“실행”**을 눌러 설치합니다. 브라우저의
   다운로드 경고는 별개이며, 다운로드 목록의 파일 메뉴에서 **“유지”**를 선택해야 할 수 있습니다.

설치 파일은 반드시 `github.com/zidell/ginote`의 릴리스에서 받습니다. Windows의 Smart App
Control이 파일을 완전히 차단하는 환경에서는 “추가 정보”가 나타나지 않을 수 있습니다.
