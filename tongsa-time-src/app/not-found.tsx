import Link from "next/link";
export default function NotFound() { return <div className="empty"><p>없는 게시물이에요. 주소가 바뀌었거나 잘못 입력됐을 수 있어요.</p><Link className="primary" href="/">타임라인으로 가기</Link></div>; }
