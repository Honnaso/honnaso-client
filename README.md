# 혼나소 클라이언트

Node.js 24와 pnpm 11.25.0을 사용한다. 프로젝트 루트에서 실행한다.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm typecheck
pnpm test
pnpm build
```

서버 연동 전에는 여섯 화면이 `src/mock/state.ts`의 예시 상태를 표시한다. 서버 계약 PR이 머지되면 서버의 `contract.ts`를 `src/contract.ts`로 그대로 복사한다. 서버 연동 시 `.env.example`을 참고해 `.env.local` 또는 배포 환경에 `VITE_SERVER_URL`을 지정한다. `VITE_` 변수는 브라우저에 공개된다.

## Vercel 배포

1. Vercel의 **Add New → Project**에서 `Honnaso/honnaso-client`를 가져온다.
2. Production Branch는 `main`, Framework Preset은 Vite, Node.js Version은 24.x, Root Directory는 저장소 루트로 설정한다.
3. 설치 명령은 `pnpm install --frozen-lockfile`, 빌드 명령은 `pnpm build`, 출력 디렉터리는 `dist`로 지정한다.
4. 서버가 준비되면 Production과 필요한 Preview 환경에 `VITE_SERVER_URL`을 HTTPS 서버 주소로 지정하고 다시 배포한다. 서버에서 해당 프런트엔드 도메인의 요청을 허용한다.
5. 배포 후 다른 기기의 모바일 데이터와 시크릿 창에서 공개 HTTPS 주소를 연다. `/solo`에 직접 접속하고 새로고침해도 화면이 열리는지 확인한다. 직접 접속은 저장소의 `vercel.json`이 처리한다. 공개 제출 URL을 사용할 경우 Vercel 배포 보호 설정도 확인한다.

## 제출용 혼자 체험 확인

공개 HTTPS 배포 주소에 모바일 데이터로 접속하고, 첫 화면에서 **혼자 체험하기**를 선택한다. 마이크 권한을 주지 않은 상태에서 **예시 발표 보기 → 다 들었어요 → 공감하기 → 카드로 이동 → 카드 보내기(또는 건너뛰기) → 선물 박스 열기 → 체험 마치기**까지 진행한다. 소리 끈 경우와 소리를 켠 경우를 각각 확인한다. 예시 발표에는 자막이 표시되어야 하며 기기의 음성 합성이 실패해도 나머지 단계는 계속 진행되어야 한다.
