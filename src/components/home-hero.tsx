import { HERO_SLIDES } from "@/lib/hero-slides";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";

export function HomeHero({ title, body }: { title: string; body: string }) {
  return (
    <section className="hero-frame" aria-label="HER BRANDS">
      <div className="hero-slides" aria-hidden="true">
        {HERO_SLIDES.map((slide, index) => (
          <div className="hero-slide" key={slide.src} style={{ animationDelay: `${index * 6}s` }}>
            <Image
              src={slide.src}
              alt=""
              fill
              priority={index === 0}
              sizes="100vw"
              quality={70}
              className="hero-photo object-cover"
            />
          </div>
        ))}
      </div>
      <div className="hero-veil" />
      <div className="hero-stage">
        <Image
          src="/brand/her-brands-logo-full.png"
          alt="HER BRANDS. Dream, create, grow."
          width={1265}
          height={824}
          priority
          className="hero-logo"
        />
        <div className="hero-copy">
          <h1 className="text-4xl leading-[0.95] text-[var(--ink)] md:text-6xl">{title}</h1>
          <p className="mx-auto mt-4 max-w-md text-base text-[var(--ink)] md:text-lg">{body}</p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button asChild>
              <Link href="/brands/glossed-by-her">Shop Glossed by Her</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/brands">Explore the houses</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
