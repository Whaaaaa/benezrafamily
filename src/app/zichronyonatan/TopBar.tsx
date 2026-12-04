import Link from "next/link";
import FlameMark from "./FlameMark";
import AdminNavLinks from "./AdminNavLinks";

export function ZyNav() {
  return (
    <nav className="zy-nav" aria-label="Zichron Yonatan">
      <Link href="/zichronyonatan">Archive</Link>
      <AdminNavLinks />
    </nav>
  );
}

export default function TopBar() {
  return (
    <div className="zy-topbar">
      <div className="zy-topbar-inner">
        <Link href="/zichronyonatan" className="zy-topbar-link">
          <FlameMark />
          Zichron Yonatan
        </Link>
        <ZyNav />
      </div>
    </div>
  );
}
