# 유나기역 제작 노트

[프로젝트 소개](README.md) · [승강장 걷기](https://onlywant-ai.github.io/yunagi-station/) · [사진으로 비교하기](https://onlywant-ai.github.io/yunagi-station/study/)

**이 장면에서 가장 효과가 컸던 조합은 발밑의 긴 그림자와 원경의 낮은 대비였다.** 눈높이를 사람 크기에 맞추고 기둥·지붕·승강장 문을 반복해 놓으면 바닥으로 들어오는 빛이 통로의 폭과 길이를 드러낸다. 가까이 다가갔을 때는 실제 높이가 있는 점자 돌기와 음료 라벨이 물체의 크기를 알려 준다.

[세로 제작 과정 13초](https://github.com/onlywant-ai/yunagi-station/releases/download/v1.0.0/Yunagi-Process-Shorts.mp4) · [편집용 PNG 13장](https://github.com/onlywant-ai/yunagi-station/releases/download/v1.0.0/Yunagi-Process-Frames.zip) · [산책 영상 30초](https://github.com/onlywant-ai/yunagi-station/releases/download/v1.0.0/Yunagi.mp4) · [실시간 3D](https://onlywant-ai.github.io/yunagi-station/) · [Blender 프로젝트](https://github.com/onlywant-ai/yunagi-station/releases/download/v1.0.0/Yunagi.blend) · [분석과 비교 실험](https://onlywant-ai.github.io/yunagi-station/study/)

[![유나기역의 Blender 렌더](study/img/cycles.jpg)](https://github.com/onlywant-ai/yunagi-station/releases/download/v1.0.0/Yunagi-4K.png)

[4K 전경](https://github.com/onlywant-ai/yunagi-station/releases/download/v1.0.0/Yunagi-4K.png) · [자판기](https://github.com/onlywant-ai/yunagi-station/releases/download/v1.0.0/Vending.png) · [통과 열차](https://github.com/onlywant-ai/yunagi-station/releases/download/v1.0.0/Express.png) · [점자블록](https://github.com/onlywant-ai/yunagi-station/releases/download/v1.0.0/Paving.png)

## 영상 편집에 쓰기

`Yunagi-Process-Shorts.mp4`는 1080 × 1920, 9:16, 30 fps, H.264로 만들었다. 13개의 장면이 각각 30프레임 유지된다. 자막, 음악, 앱 화면과 페이드는 넣지 않았다. 처음부터 화면을 녹화한 타임랩스는 없어서 같은 3D 장면의 부품·재질·조명을 단계별로 바꿔 Blender에서 다시 렌더했다. 편집용 ZIP 안의 번호가 시작 초와 일치한다.

| 시작 초 | 추가한 것 |
| --- | --- |
| 00 · 01 · 02 | 바닥과 기둥 → 가로보와 궤도 → 지붕과 배선 통로 |
| 03 · 04 · 05 | 승강장 문과 점자블록 → 자판기와 벤치 → 역명판과 시계 |
| 06 · 07 · 08 | 건물과 나무 → 바닥·금속·도시의 재질 → 글자와 진열대 색 |
| 09 · 10 | 낮은 석양 → 대기 산란과 빛 번짐 |
| 11 · 12 | 열차가 멀리 보이는 순간 → 가까이 접근한 순간 |

`Yunagi.mp4`는 1920 × 1080, 60 fps, 30초, 7개 구간으로 구성했다. 첫 버전에서 열차가 가까워질 때 공기의 움직임을 흉내 낸 잡음이 차륜 소리를 덮었다. 수정본에서는 지속적인 고역 잡음을 빼고 저음, 차륜과 모터, 벨을 남겼다. 기존 인코딩의 영상 스트림은 보존했다. 8.1~17.8초 구간의 스테레오 RMS는 약 12.5 dB, 2 kHz 고역 통과 필터를 두 번 적용한 RMS는 약 26 dB 낮아졌다. [소리 합성](src/sound.js) · [재합성 및 비교 코드](tools/remix.mjs)

12.85초경 시계 아래로 보이는 네 줄은 [선로 옆 보조 전선](src/rail.js)이다. 선로 양쪽에 같은 모듈을 배치해 맞은편 승강장 앞에도 전선이 남았다. [전선을 켠 위쪽과 끈 아래쪽](https://github.com/onlywant-ai/yunagi-station/releases/download/v1.0.0/Cables.png)을 같은 카메라에서 렌더해 확인했다.

## 원본 영상과 제작자가 공개한 구현

[Todaycoding 영상](https://www.youtube.com/watch?v=_w4PW9giV_U)에서 [00:27부터 고엔지역을 소개하는 부분](https://www.youtube.com/watch?v=_w4PW9giV_U&t=27s)을 골랐다. 공개 구현을 따라가며 눈으로 본 결과를 검증할 수 있기 때문이다. [01:09의 Afterlight](https://www.youtube.com/watch?v=_w4PW9giV_U&t=69s), [01:42의 C++ 일본 풍경](https://www.youtube.com/watch?v=_w4PW9giV_U&t=102s), [03:59의 오픈월드](https://www.youtube.com/watch?v=_w4PW9giV_U&t=239s)는 별도 프로젝트다.

| 영상에서 볼 곳 | 공개 코드로 확인한 것 | 실습에서 볼 곳 |
| --- | --- | --- |
| [00:28 승강장 소실점](https://www.youtube.com/watch?v=_w4PW9giV_U&t=28s) | [카메라 높이 1.564 m](https://github.com/norio/tokyo-platform/blob/7616dbe768b974862e32bafe83554400d68a728b/src/walk.ts#L25-L38), [16:9 기준 수직 화각 61°](https://github.com/norio/tokyo-platform/blob/7616dbe768b974862e32bafe83554400d68a728b/src/main.ts#L64-L69) | 시점 1의 역명판, 바닥과 지붕의 평행선 |
| [00:32 기둥 옆을 지나는 차창](https://www.youtube.com/watch?v=_w4PW9giV_U&t=32s) | [차체가 막는 직사광의 근사 계산](https://github.com/norio/tokyo-platform/blob/7616dbe768b974862e32bafe83554400d68a728b/src/materials.ts#L96-L109) | 산책 영상의 9초와 17초에 바닥이 바뀐다 |
| [00:39 역명판과 반짝이는 문](https://www.youtube.com/watch?v=_w4PW9giV_U&t=39s) | [최대 8192 × 4096 그림자 지도와 역 안에서 촬영한 384 × 384 여섯 면의 환경 반사](https://github.com/norio/tokyo-platform/blob/7616dbe768b974862e32bafe83554400d68a728b/src/illumination.ts#L54-L102) | 시점 3에서 문 위의 좁은 반사광과 몸체를 비교한다 |
| [00:54 표시판과 전광판](https://www.youtube.com/watch?v=_w4PW9giV_U&t=54s) | [구조물은 Three.js로 조립하고 표기물은 Canvas로 생성](https://github.com/norio/tokyo-platform/blob/7616dbe768b974862e32bafe83554400d68a728b/README.md#L42-L44) | 시점 5의 방향 표시와 역명판 양면 |
| [00:58 난간 그림자와 노란 띠](https://www.youtube.com/watch?v=_w4PW9giV_U&t=58s) | [30 cm마다 실제 돌기 25개를 인스턴스로 배치](https://github.com/norio/tokyo-platform/blob/7616dbe768b974862e32bafe83554400d68a728b/src/deck.ts#L12-L49) | 시점 7의 작은 그림자와 타일 줄눈 |
| [01:02 자판기](https://www.youtube.com/watch?v=_w4PW9giV_U&t=62s) | [병·캔·라벨을 나눠 구성](https://github.com/norio/tokyo-platform/blob/7616dbe768b974862e32bafe83554400d68a728b/src/stationDrinks.ts#L139-L225) | 시점 2에서 B → 소품 |

[원작 제작자 norio의 소개 글](https://x.com/norio/status/2131707015533871262)과 [영상의 설명](https://www.youtube.com/watch?v=_w4PW9giV_U&t=43s)에 등장하는 한 번의 지시와 약 40분은 제작자의 설명이다. 최초 대화와 작업 기록, 사람이 이후에 고친 범위와 시간은 독립적으로 검증하지 못했다. 간판 방향과 면이 겹치며 깜빡이는 현상도 영상에서 언급한다.

분석 기준은 [norio/tokyo-platform 공개본 7616dbe](https://github.com/norio/tokyo-platform/blob/7616dbe768b974862e32bafe83554400d68a728b/README.md#L1-L11)다. 이미 현대와 2126년 장면을 모두 포함하며, [이후 WebGPU로 바뀐 기록](https://github.com/norio/tokyo-platform/commit/4bb569069a623ca390ddd947cec529c9ff540ce5)도 있다. 영상의 첫 시연본과 공개 저장소의 모든 코드가 일치한다고 단정할 수 없다. [제작자 공개 체험판](https://norio.github.io/tokyo-platform/)

### 빛과 디테일을 함께 유지한 원리

1. [원작 태양 벡터](https://github.com/norio/tokyo-platform/blob/7616dbe768b974862e32bafe83554400d68a728b/src/daylight.ts#L3-L14)의 고도는 약 14.16°다. 수평면 위 1 m 막대의 그림자 길이는 `1 / tan(14.16°) ≈ 3.96 m`다. 해의 방위는 사선 방향을, 고도는 길이를 정한다.
2. [원작의 간접광 계산](https://github.com/norio/tokyo-platform/blob/7616dbe768b974862e32bafe83554400d68a728b/scripts/bake.ts#L60-L208)은 정적 형상을 공간별로 묶는 BVH를 활용한다. 0.5 m 간격의 32 × 12 × 224 지점에 각각 384방향으로 광선을 쏜다. 첫 광선은 33,030,144개이며 추가 반사와 그림자 확인용 광선은 별도다. 하늘, 직사광을 받은 표면, 발광면과 최대 두 번의 추가 확산 반사를 합쳐 여섯 방향별 값을 저장한다.
3. [실행 중](https://github.com/norio/tokyo-platform/blob/7616dbe768b974862e32bafe83554400d68a728b/README.md#L50-L54)에는 표면 위치와 방향에 맞춰 이 값을 보간한다. 움직이는 열차가 직사광을 가리는 효과를 추가한다. 열차 때문에 간접광을 매번 다시 계산하지 않는다. 접촉 음영, 산란, 번짐, 움직임과 입자를 더하고 일반 화면에 맞게 밝기를 압축한다.
4. [원작의 자료 목록](https://github.com/norio/tokyo-platform/blob/7616dbe768b974862e32bafe83554400d68a728b/README.md#L91-L108)에는 실제 역 사진을 참고한 내용과 외부 HDR·PBR 소재, 포스터 사진이 있다. 반복 가능한 구조와 글자는 코드로 만들고 실측한 표면과 하늘을 조합했다.

## 직접 따라 만드는 순서

유나기역은 고엔지역의 현대 승강장에서 관찰한 원리를 적용해 새로 설계한 가상 역이다. 이름·노선·도시·시간표와 배치는 창작했다. 원작 소스나 영상 캡처를 프로젝트에 포함하지 않았다. 웹과 Blender는 같은 형상 데이터를 사용한다.

1. **프레임을 고정한다.** 1단위를 1 m로 놓고 84 × 8.4 m 승강장, 6 m 간격 기둥과 지붕을 만든다. 시점 1을 높이 1.595 m, 수직 화각 59°로 두고 한쪽에 역명판, 반대쪽에 볕이 드는 틈을 남긴다. [시점과 빛 설정](src/spec.js) · [기둥과 지붕](src/platform.js)
2. **해를 먼저 맞춘다.** 고도 14.65°의 따뜻한 평행광을 우측 전방에서 비춘다. 금속에는 역 내부의 반사 환경을 준다. 지붕·문 모서리·바닥에 생기는 그림자 방향이 서로 맞는지 본다. [실시간 조명](src/lighting.js)
3. **그늘을 계산한다.** 실습판에서는 CPU로 57,792지점 × 2,048방향을 추적했다. 단순화한 정적 형상과 근사 하늘을 쓰며, 여섯 방향을 제곱근으로 압축해 1,387,008바이트로 보관한다. 수치는 실습 설정이며 원작과 화질을 비교하는 점수가 아니다. [계산기](tools/bounce.cpp) · [표면 셰이더](src/materials.js)
4. **근거리에서만 필요한 두께를 준다.** 양쪽 가장자리에 280장씩, 판마다 5 × 5개씩 돌기를 만들어 총 14,000개를 배치한다. 자판기는 한 대마다 3단 × 11개로 구성한다. 캔 반지름은 약 3.3 cm다. 병뚜껑·가격표·램프를 분리한다. [진열대](src/station.js) · [인쇄물](src/graphics.js)
5. **카메라를 움직여 검사한다.** 간판 뒷면에서는 이웃 역 순서와 화살표를 함께 바꾼다. 동일한 위치의 면끼리 깜빡이면 중복 면을 정리하거나 인쇄면을 본체에서 조금 띄운다. 열차 6량은 초속 14.25 m로 통과한다. [동선](src/tour.js) · [화면 효과](src/film.js)

## 직접 비교한 수치

실습판의 1920 × 1080 화면을 압축 전에 읽었다. 밝기 지표 Y′는 `0.2126R + 0.7152G + 0.0722B`이며 RGB는 0~255다. 명암 폭은 반올림한 Y′의 90백분위에서 10백분위를 뺀 값이다. 해당 영역의 차이를 나타낼 뿐 실제 조도를 측정한 값은 아니다.

| 영역 | 변경 | 결과 |
| --- | --- | --- |
| 전경 바닥 | 정적 그림자 끔 → 켬 | 명암 폭 18 → 64 |
| 왼쪽 기둥 하단 | 균일한 주변광 → 위치별 간접광 | 평균 밝기 142.81 → 95.82 |
| 점자블록 옆 바닥 | 표면 변화 끔 → 켬 | 명암 폭 41 → 42, 평균 RGB 절댓값 차이 3.72 |
| 자판기 진열대 | 세부 부품 숨김 → 표시 | 평균 RGB 절댓값 차이가 10 이상인 픽셀 79.59% |
| 먼 건물 | 대기와 화면 효과 끔 → 켬 | 명암 폭 114 → 21 |
| 벤치 앞 바닥 | 열차 통과 중 → 진입 전 | 명암 폭 10 → 69 |

**실습 결론** 같은 구도에서는 바닥 무늬를 더하기 전에 그늘 경계부터 잡는 편이 효과적이었다. 점자블록처럼 가까운 표면에서는 미세한 결이 중요하고, 먼 건물은 대비를 줄여 전경과 구별했다. 선택한 영역과 조명 기준에 따라 값은 달라진다. 대기와 화면 효과는 여러 처리를 함께 켰다. 소품을 숨겨도 간접광과 환경 반사는 완성본의 값을 유지했다. [원본 수치와 좌표](study/measurements.json) · [측정 코드](tools/capture.mjs)

## 열기와 편집

- **실시간 3D**는 `index.html` 한 파일만 열어도 된다. 별도의 서버가 필요 없다. WebGL 2와 `EXT_color_buffer_float`를 지원하는 Chrome 또는 Edge에서 그래픽 가속을 사용한다. 일본어 표기는 시스템 글꼴에 따라 달라진다.
- **조작**은 마우스 드래그로 둘러보고, 휠로 확대하고, WASD로 걷는다. Shift로 빠르게 걷고 C로 숙인다. 1~7은 시점 선택, Space는 자동 산책, B는 제작 비교, M은 소리, H는 화면 정리, R은 처음으로 돌아가기다. 소리는 처음에 꺼져 있다.
- **Blender**는 4.5.18 LTS에서 저장했다. 편집 화면에서 F12로 렌더한다. `00 Lighting and cameras`에서 카메라를 선택하고 3D 뷰에서 Ctrl + 숫자패드 0으로 바꾼다. `04 · 통과 열차`의 273프레임에 열차 머리가 보인다. `08 · 산책 30초`는 30 fps 기준 1~900프레임에 카메라 경로가 들어 있다. 01~10 컬렉션으로 형상을 분리했고, 부품별 색은 Tint 속성에 있다. 이미지 78개를 내장했다.
- **범위**는 승강장 위의 이동과 관찰이다. 계단은 장식이며 열차 탑승과 승객 시뮬레이션, 원작의 미래 장면은 구현하지 않았다. 웹판은 간접광과 환경 반사를 고정하고 움직이는 차체의 차광을 근사한다. Blender판은 Cycles 광선 추적과 대기 부피를 사용해 서로 색과 반사가 다르다.

### 소스에서 다시 만들기

실행 파일을 그대로 볼 때 아래 도구는 필요 없다. 재빌드는 Node.js 22.16과 로컬 Chrome에서 확인했다. Edge는 `$env:STUDY_BROWSER='msedge'`로 선택할 수 있다. 다시 생성하면 해당 출력 파일을 덮어쓰므로 편집한 Blender 파일은 다른 이름으로 보관한다.

```powershell
npm ci
npm run build
npm test
```

| 명령 | 용도 |
| --- | --- |
| `npm run media` | 30초와 13초 영상, 렌더 4장과 Blender 파일을 검사한다. [릴리스](https://github.com/onlywant-ai/yunagi-station/releases/tag/v1.0.0)에서 원본을 `outputs/`에 내려받거나 아래 명령으로 먼저 생성한다. |
| `npm run bake` | 구조나 태양을 바꿨을 때 재계산한다. Windows의 MSVC C++ 빌드 도구와 OpenMP 또는 g++가 필요하다. 이 명령은 웹판도 다시 빌드한다. |
| `npm run capture` | 비교용 이미지와 수치 생성 |
| `npm run profile` | 1080p에서 렌더링과 실제 자동 산책 동작을 별도로 측정 |
| `npm run blender` | Blender 실행 파일이 PATH에 없으면 `$env:BLENDER`에 절대 경로를 지정한다. |
| `npm run film` | FFmpeg로 30초 MP4를 만든다. 중간 프레임에 약 6.5 GB가 필요하다. |
| `npm run shorts` | Blender와 FFmpeg로 1초당 한 컷인 13초 세로 제작 과정을 만든다. |
| `node tools/remix.mjs` | 영상 스트림을 유지하고 현재 음향 합성 코드로 오디오만 갱신한다. |

```powershell
& $env:BLENDER --background --factory-startup outputs/Yunagi.blend --python-exit-code 1 --python tools/render.py -- verify
& $env:BLENDER --background --factory-startup outputs/Yunagi.blend --python-exit-code 1 --python tools/render.py -- final
```

웹판은 47,791개 부품을 186개 인스턴스 묶음으로 만들었다. 모델 전체의 삼각형은 1,082,900개이며 실제 프레임의 그리기 횟수는 시야와 렌더 패스에 따라 달라진다. RTX 5080, Windows, Chrome의 1080p 자동 산책 30초 측정에서는 초당 평균 약 72회 화면을 갱신했다. 다른 기기나 모니터에서는 달라진다. [측정 환경과 결과](study/performance.json)

### 실습용 지시문

다음은 이 실습을 다시 진행할 때 쓸 수 있는 예시다. 원작자가 썼던 문구는 확인하지 못했다.

> 해 질 무렵 가상의 고가 승강장을 사람 눈높이에서 걸을 수 있는 3D 장면으로 만들어 줘. 한 구도를 고정하고 기둥과 지붕의 간격, 승강장 문의 실루엣부터 맞춰. 14~15도 높이의 햇빛으로 바닥을 가로지르는 긴 그림자를 만들어 줘. 지붕 아래는 바닥에서 반사된 빛이 남아야 해. 점자블록은 낮은 구도에서도 돌기가 보이게 하고, 자판기는 가까이 가면 제품과 가격을 읽을 수 있게 해. 열차가 빛을 가렸다가 지나갈 때까지 확인해 줘. 같은 카메라에서 구조·재질·조명 단계를 각각 저장하고 1초마다 장면만 바뀌는 세로 영상을 먼저 출력해 줘.

## 사용한 외부 재료

Three.js 0.187.0은 [MIT 라이선스](licenses/three.txt)이며 배포 HTML에 고지문을 포함했다. 아래 자료는 [Poly Haven CC0](https://polyhaven.com/license)에서 직접 받았다. 글자·광고·노선도는 코드로 그렸고 음향은 합성했다.

- [Qwantani Sunrise (Pure Sky)](https://polyhaven.com/a/qwantani_sunrise_puresky) — Greg Zaal, Jarod Guest
- [Concrete Floor Worn 001](https://polyhaven.com/a/concrete_floor_worn_001) — Dimitrios Savva, Rico Cilliers
- [Corrugated Iron](https://polyhaven.com/a/corrugated_iron) — Dimitrios Savva, Jenelle van Heerden
- [Gravel Stones](https://polyhaven.com/a/gravel_stones) — Amal Kumar
