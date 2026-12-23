# KI-Check — 모바일 앱 프로토타입

AI 챗봇에 질문을 보내기 직전에 개인 정보와 답의 신뢰도를 보여 주고, 사용자가 보내기·익명화·고치기·직접 찾기 중 고르게 하는 Expo(React Native) 앱.
주제: mobile HCI, 디지털 주권, 사람과 AI의 신뢰. 설계: `docs/konzept.md`. 공개 저장소라 개인 정보·지원 계획은 여기에 쓰지 않는다.

## 규칙
- 사용자와의 대화: 한국어. 앱 UI: 독일어. 코드·커밋: 영어.
- Expo API는 기억으로 쓰지 말고 `AGENTS.md` 지침대로 버전별 문서를 확인한다. 패키지는 `npx expo install`.
- 파일럿은 API 없이 진행한다: 답변은 시나리오별로 미리 준비하고, 개인 정보 탐지는 기기 안에서만 한다. 나중에 API를 붙이면 키는 앱 코드에 넣지 않는다. 앱 → `server/`(Node 중계 서버, `.env`의 ANTHROPIC_API_KEY) → Claude API.
- 실제 개인 데이터를 수집하지 않는다. 파일럿은 준비된 가상 시나리오로 한다.
- 이 저장소는 GitHub 공개 저장소다. `.env`, 참가자 로그(`study-data/`)는 커밋하지 않는다.
- 커밋·push는 사용자 승인 후. 커밋 전 `git pull --rebase`.

## 구조
- `src/app/` — Expo Router 화면만 (`index` 입력 → `pruefkarte` 확인 카드 → `antwort` 답변·신뢰 평가, `verlauf` 기록; 연구 모드: `studie` 연구자 설정·내보내기, `pause` 두 부분 사이, `ende`; 온라인 연구: `teilnahme` 동의, `fragebogen` 설문). 화면이 아닌 코드는 여기 두지 않는다.
- `src/state/` — `session.tsx` 입력 초안·결정·기록, `study.tsx` 연구 세션(AsyncStorage 저장), `src/components/` — 공용 UI, `src/types.ts`, `src/theme.ts`
- `src/data/scenarios.ts` — 가상 파일럿 과제(짝 지은 6쌍, 개인 정보 정답 포함), `src/lib/check.ts`·`detect.ts` — 확인 카드 로직(regex + 시나리오 정답, 기기 안에서만), `src/lib/study.ts` — 참가자 배정(균형화)·내보내기 형식, `src/data/questionnaire.ts` — 앱 안 설문(`docs/pilot/03`과 같게), `src/lib/upload.ts`·`config.ts` — 온라인 연구 업로드(Supabase, insert만)
- 온라인 연구: `…/ki-check/?pid=P03` 링크로 열면 참가자 모드. 웹은 `.github/workflows/pages.yml`이 GitHub Pages에 배포하고, Supabase URL·공개 키·연락처는 GitHub 저장소 변수(EXPO_PUBLIC_*)로 넣는다(저장소에 쓰지 않음). 설정: `docs/pilot/06-online.md`.
- `server/` — (나중에, 선택) Node 중계 서버. 지금은 `.env.example`만 있다.
- `docs/` — 공개용 컨셉, 파일럿 자료(과제 시나리오·동의서·설문)
