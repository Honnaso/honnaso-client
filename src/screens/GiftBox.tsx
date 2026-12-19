export function GiftBox({ open }: { open: () => void }) {
  return <div className="gift-box">
    <img src="/honnaso/props/gift.png" alt="" />
    <button type="button" className="primary-action" onClick={open}>선물 열기</button>
  </div>
}
