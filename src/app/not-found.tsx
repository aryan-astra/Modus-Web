import Link from "next/link";
import { Header } from "@/components/header";
export default function NotFound() {
  return (
    <div className="modus inner">
      <Header />
      <main>
        <h1>
          Page <em>not found.</em>
        </h1>
        <Link className="pill" href="/">
          Back to Modus
        </Link>
      </main>
    </div>
  );
}
