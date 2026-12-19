# honnaso-client · 그러니까 솔로죠~ 프론트엔드

크리스마스 솔로 토크쇼의 화면이다. 입장, 무대, 채팅, 투표·결과, 운영 화면과 음성 변조를 맡는다.

## 명세
- 명세 원본은 노션이고, Honnaso/honnaso-spec의 SPEC.md가 그 스냅샷이다.
- 작업 기준은 이슈 본문이다. 이슈와 SPEC.md가 다르면 SPEC.md를 따르고 PR 본문에 차이를 적는다.
- spec-changed 라벨이 있으면 이슈 코멘트의 최신 변경을 우선한다.

## 필수 규칙
- 이슈의 "수정 범위" 밖 파일은 수정하지 않는다. 수정 범위가 "확인 필요"로 표시된 이슈는 아래 폴더 구조를 기준으로 판단하고 관련 파일만 수정한다.
- 이슈의 "확인 필요"에서 멈추지 않는다. Honnaso/honnaso-spec의 DECISIONS.md → SPEC.md의 [제안] 값 → 가장 단순한 안 순서로 정해 구현한다.
  (DECISIONS.md 읽기: `gh api repos/Honnaso/honnaso-spec/contents/DECISIONS.md -H "Accept: application/vnd.github.raw"`)
- 이렇게 스스로 정한 내용은 PR 본문 "자동 결정" 섹션에 적는다.
- 이슈 코멘트의 "자동 결정 D-xx"나 "결정 변경 D-xx"가 이슈 본문과 다르면 코멘트를 따른다.
- 서버 계약 PR이 머지되면 서버의 contract.ts를 src/contract.ts에 그대로 복사한다. 계약 타입은 contract 라벨 이슈에서만 갱신한다.
- 마이크 원음은 어떤 경우에도 네트워크로 보내지 않는다. 변조된 출력만 쓴다. 변조에 실패하면 송출을 끊는다.
- 변조 미리 듣기는 본인 기기에서만 재생한다.
- 접속 직후와 호명만으로는 마이크를 켜지 않는다. 발표자가 시작을 눌러야 켠다.
- 발표자 텍스트 경로는 없다. 마이크를 쓸 수 없으면 예시 발표 관람, 공감, 카드 작성과 수령까지 진행할 수 있어야 한다 (SPEC 4-9).
- 발언권, 투표 가능 여부, 결과는 서버 상태를 그대로 보여준다. 화면에서 따로 판단하지 않는다.
- API 키를 코드나 번들에 넣지 않는다.

## 명령어
- 의존성 설치 `pnpm install --frozen-lockfile`
- 개발 서버 `pnpm dev`
- 빌드 `pnpm build`
- 테스트 `pnpm test`
- 타입 검사 `pnpm typecheck`

## 폴더 구조
- `src/main.tsx`는 앱 진입점이다.
- `src/App.tsx`와 `src/styles.css`는 화면 라우트와 공통 스타일을 담는다.
- `src/mock/`은 서버 계약이 나오기 전 사용하는 화면용 가짜 상태를 담는다.
- `src/config.ts`는 클라이언트 환경 변수 설정을 담는다.
- `src/contract.ts`는 서버 계약 PR 머지 후 복사할 위치다.
- 테스트는 검사 대상과 같은 폴더에 `*.test.ts(x)`로 둔다.
- `.github/workflows/`는 PR 검사 워크플로를 담는다.

## 작업 순서
1. gh issue view <번호> --comments
2. 브랜치: feat/<번호>-<짧은이름>
3. 구현 → pnpm typecheck && pnpm test 통과 → 화면이 바뀌면 모바일 폭에서도 확인
4. gh pr create, 본문에 Closes #<번호>와 수용 기준 체크 결과
5. 명세와 다르게 구현한 점이 있으면 PR 본문에 적는다.
