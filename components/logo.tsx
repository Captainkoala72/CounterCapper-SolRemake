import Image from "next/image";
import Link from "next/link";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="logo" aria-label="CounterCapper home">
      <span className="logo-mark">
        <Image
          src="/countercapper-logo.png"
          alt=""
          width={42}
          height={42}
          priority
        />
      </span>
      {!compact && (
        <span className="logo-type">
          CounterCapper<span>.</span>
        </span>
      )}
    </Link>
  );
}
