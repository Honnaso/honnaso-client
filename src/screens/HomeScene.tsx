import { CastLineup } from './CastLineup'

/** 첫 화면의 로고와 캐릭터. 첫 화면과 카드 작성 화면이 같은 배경을 공유한다. */
export function HomeScene({ children }: { children?: React.ReactNode }) {
  return <div className="home-scene" aria-hidden={children ? undefined : true}>
    <div className="hn-inner">
      <img className="hn-logo" src="/honnaso/honnaso-logo-2x.png" alt="" />
      <CastLineup />
      {children}
    </div>
  </div>
}
