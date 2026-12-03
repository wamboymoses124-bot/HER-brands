import { existsSync } from "fs";
import Image from "next/image";
import Link from "next/link";
import path from "path";

export function brandFile(name: string) {
  return existsSync(path.join(process.cwd(), "public", "brand", name));
}

export function Logo({
  variant = "header",
  className,
}: {
  variant?: "header" | "full";
  className?: string;
}) {
  if (variant === "full" && brandFile("her-brands-logo-full.png")) {
    return (
      <Image
        src="/brand/her-brands-logo-full.png"
        alt="HER BRANDS. Dream, create, grow."
        width={1265}
        height={824}
        className={className ?? "h-36 w-auto"}
      />
    );
  }
  if (brandFile("her-brands-logo-header.png")) {
    return (
      <Image
        src="/brand/her-brands-logo-header.png"
        alt="HER BRANDS"
        width={1225}
        height={627}
        priority={variant === "header"}
        className={className ?? "h-12 w-auto md:h-[4.25rem]"}
      />
    );
  }
  return (
    <span className="block text-left leading-none">
      <span className="block font-serif text-2xl tracking-[0.28em]">HER</span>
      <span className="mt-1 block text-[0.62rem] tracking-[0.42em] text-[var(--rose)]">BRANDS</span>
    </span>
  );
}

export function LogoLink() {
  return (
    <Link href="/" className="inline-flex items-center" aria-label="HER BRANDS home">
      <Logo />
    </Link>
  );
}
