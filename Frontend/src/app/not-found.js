import Link from "next/link";
import { Icon } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="not-found-page">
      <div className="not-found-card">
        <span className="not-found-code">404</span>
        <div className="not-found-icon"><Icon name="route" size={28} /></div>
        <h1>This route is not on the map.</h1>
        <p>The page you requested does not exist or has moved.</p>
        <Link className="primary-button" href="/dashboard">Return to workspace <Icon name="arrow" size={18} /></Link>
      </div>
    </main>
  );
}
