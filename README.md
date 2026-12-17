# 유나기역 夕凪 · 17:45

해 질 무렵, 6량 열차가 지나가는 84 m 길이의 가상 승강장입니다. 마우스로 시선을 돌리고 직접 걸어 보세요. 열차가 플랫폼 옆을 지날 때 바닥의 햇빛이 사라졌다가 돌아옵니다.

**[브라우저에서 바로 걷기](https://onlywant-ai.github.io/yunagi-station/)**　·　[30초 산책 영상](https://onlywant-ai.github.io/yunagi-station/study/media/walk.mp4)　·　[제작 전후 비교](https://onlywant-ai.github.io/yunagi-station/study/#compare)　·　[Blender와 영상 다운로드](https://github.com/onlywant-ai/yunagi-station/releases/tag/v1.0.0)

[![브라우저에서 렌더한 유나기역. 왼쪽에 역명판과 자판기, 오른쪽에 석양을 받은 승강장 문이 있다.](study/img/hero.jpg)](https://onlywant-ai.github.io/yunagi-station/)

**처음이라면** `4`를 눌러 열차를 먼저 보고, `7`로 점자블록 높이에서 긴 그림자를 확인해 보세요. `B`를 누르면 카메라와 시간이 고정됩니다. 비교 항목을 고른 뒤 화면 가운데의 경계선을 좌우로 밀 수 있습니다.

## 왜 이 장면을 만들었을까?

[Todaycoding 영상의 고엔지역 장면](https://www.youtube.com/watch?v=_w4PW9giV_U&t=27s)을 보다가 질문이 생겼습니다. 평범한 역이 실사처럼 느껴지는 데 가장 큰 역할을 한 건 바닥의 무늬일까, 빛을 가리는 작은 물체들일까?

[norio의 공개 프로젝트](https://github.com/norio/tokyo-platform/blob/7616dbe768b974862e32bafe83554400d68a728b/README.md#L40-L56)에서 카메라와 조명, 점자블록 배치 방식을 살펴봤습니다. 그 방법을 시험해 보려고 역 이름, 노선, 도시와 배치를 새로 설계했습니다. Codex와 함께 Three.js로 장면을 구성하고 같은 형상을 Blender로 옮겨 빛이 어떻게 달라지는지 비교했습니다.

## 기둥에서 석양까지, 13초

<table>
<tr>
<td width="34%"><a href="https://github.com/onlywant-ai/yunagi-station/releases/download/v1.0.0/Yunagi-Process-Shorts.mp4"><img src="study/img/process.webp" width="320" alt="같은 시점에서 1초마다 바닥과 기둥, 지붕, 역 시설, 재질, 빛, 열차가 차례로 더해지는 13단계 제작 과정"></a></td>
<td valign="top">

**00–02초 · 높이와 간격 잡기**

바닥에 6 m 간격으로 기둥을 세우고 가로보와 지붕을 연결했습니다. 눈높이를 약 1.6 m로 두고 지붕 끝과 바닥 선이 같은 방향으로 좁아지는지 확인했습니다.

**03–06초 · 크기를 짐작할 단서 넣기**

승강장 문, 벤치, 자판기, 역명판을 차례로 놓고 멀리 건물과 나무를 채웠습니다. 점자블록 양쪽에는 돌기 14,000개를 입체로 배치했습니다.

**07–10초 · 표면과 빛 입히기**

타일 줄눈과 금속의 거칠기를 조절하고 음료 가격표까지 그렸습니다. 태양 고도를 14.65°로 낮추고 지붕 아래에 남는 반사광을 계산했습니다.

**11–12초 · 열차로 빛 가리기**

열차가 가까워지면서 창밖의 풍경과 햇빛을 함께 가리게 했습니다. 열차를 지나쳐 보내고 나면 같은 바닥에 다시 긴 사선이 생깁니다.

</td>
</tr>
</table>

같은 모델을 제작 단계별로 다시 렌더한 무음 영상입니다. [세로 MP4](https://github.com/onlywant-ai/yunagi-station/releases/download/v1.0.0/Yunagi-Process-Shorts.mp4)와 [원본 PNG 13장](https://github.com/onlywant-ai/yunagi-station/releases/download/v1.0.0/Yunagi-Process-Frames.zip)을 받을 수 있습니다.

## 직접 비교해 본 결과

| 직사광 그림자를 끈 장면 | 같은 카메라에서 완성한 장면 |
| --- | --- |
| [![바닥 전체에 햇빛이 퍼진 승강장](study/img/shade.jpg)](https://onlywant-ai.github.io/yunagi-station/#view=1&compare=shade) | [![난간과 기둥이 가리는 빛이 바닥으로 이어진 승강장](study/img/hero.jpg)](https://onlywant-ai.github.io/yunagi-station/#view=1&compare=shade) |

같은 바닥 영역에서 그림자를 켜자 명암 폭이 **18에서 64**로 커졌습니다. 반대로 먼 건물은 대기와 화면 효과를 켜자 **114에서 21**로 줄었습니다. 발밑은 선명하게, 멀리 있는 도시는 부드럽게 표현하니 거리가 더 잘 읽혔습니다.

여기서 명암 폭은 8비트 화면의 밝기 분포에서 90백분위와 10백분위의 차이입니다. 유나기역에서 고른 일부 영역을 측정했습니다. [실험 화면과 측정 위치](https://onlywant-ai.github.io/yunagi-station/study/#compare) · [원본 데이터](study/measurements.json) · [전체 제작 노트](MAKING-OF.md)

| [자판기 세부 묘사](https://onlywant-ai.github.io/yunagi-station/#view=2&compare=props) | [열차가 다가오는 순간](https://onlywant-ai.github.io/yunagi-station/#view=4) | [점자블록과 재질](https://onlywant-ai.github.io/yunagi-station/#view=7&compare=surface) |
| --- | --- | --- |
| [![음료를 진열한 자판기](study/img/vending.jpg)](https://onlywant-ai.github.io/yunagi-station/#view=2&compare=props) | [![선로에 진입한 급행열차](study/img/train.jpg)](https://onlywant-ai.github.io/yunagi-station/#view=4) | [![점자블록을 낮게 본 화면](study/img/paving.jpg)](https://onlywant-ai.github.io/yunagi-station/#view=7&compare=surface) |

## 조작

| 동작 | 조작법 |
| --- | --- |
| 걷기 · 빠르게 · 숙이기 | `W A S D` · `Shift` · `C` |
| 둘러보기 · 확대 | 드래그 · 마우스 휠 |
| 고정 시점 · 처음 위치 | `1–7` · `R` |
| 자동 산책 · 비교 · 닫기 | `Space` · `B` · `Esc` |
| 소리 · 화면 정리 · 전체 화면 | `M` · `H` · `F` |

터치 기기에서는 왼쪽 조이스틱으로 걷고 빈 화면을 쓸어 시선을 돌립니다. 소리는 처음에 꺼져 있습니다. 승강장 안에서 걷고 관찰하는 체험으로, 열차 탑승과 계단 이동은 지원하지 않습니다.

## 실행과 편집

- **설치 없이 실행**하려면 [단일 HTML 파일](https://github.com/onlywant-ai/yunagi-station/releases/download/v1.0.0/Yunagi.html)을 내려받아 Chrome 또는 Edge에서 엽니다. WebGL 2와 그래픽 가속이 필요합니다.
- **Blender에서 편집**하려면 [Yunagi.blend](https://github.com/onlywant-ai/yunagi-station/releases/download/v1.0.0/Yunagi.blend)를 엽니다. 4.5 LTS에서 작업했으며 이미지 78개를 내장했습니다. `F12`로 현재 시점을 렌더합니다. `08 · 산책 30초` 카메라의 1~900프레임에 산책 경로가 있습니다.
- **소스를 수정**하려면 Node.js와 Chrome을 설치하고 아래 명령을 실행합니다. 저장소에는 미리 계산한 간접광이 포함되어 있습니다.

```sh
git clone https://github.com/onlywant-ai/yunagi-station.git
cd yunagi-station
npm ci
npm run build
npm test
```

| 살펴볼 코드 | 역할 |
| --- | --- |
| [platform.js](src/platform.js) · [rail.js](src/rail.js) · [station.js](src/station.js) | 승강장, 열차, 역 시설과 소품 |
| [graphics.js](src/graphics.js) · [materials.js](src/materials.js) | 글자와 표시물, 마모와 표면 반사 |
| [bounce.cpp](tools/bounce.cpp) · [lighting.js](src/lighting.js) · [film.js](src/film.js) | 간접광 사전 계산, 직사광, 대기와 화면 효과 |
| [tour.js](src/tour.js) · [sound.js](src/sound.js) | 카메라 동선과 합성 음향 |
| [assemble.py](tools/assemble.py) · [progress.py](tools/progress.py) | Blender 장면 생성과 단계별 렌더링 |

[빌드·렌더링 상세 안내](MAKING-OF.md#열기와-편집) · [4K 전경](https://github.com/onlywant-ai/yunagi-station/releases/download/v1.0.0/Yunagi-4K.png) · [전체 다운로드](https://github.com/onlywant-ai/yunagi-station/releases/tag/v1.0.0)

## 참고한 작업과 소재

- 원작은 norio의 [高円寺 17時24分](https://github.com/norio/tokyo-platform)입니다. [제작자의 데모](https://norio.github.io/tokyo-platform/)와 [분석한 버전](https://github.com/norio/tokyo-platform/blob/7616dbe768b974862e32bafe83554400d68a728b/README.md)을 참고했습니다. 유나기역은 독립적으로 구현한 학습 프로젝트입니다.
- [Three.js](https://threejs.org/)의 [MIT 라이선스 고지](licenses/three.txt)를 포함했습니다.
- 하늘과 표면은 [Poly Haven의 CC0 자료](https://polyhaven.com/license)를 사용했습니다. [소재별 출처와 제작자](MAKING-OF.md#사용한-외부-재료)를 정리했습니다.
