import { useEffect, useState } from "react";

const SLIDES = [
  {
    src: "/brand/wendys-floral-hero.webp",
    alt: "Three-tier white wedding cake with pink roses and gold accents",
    width: 828,
    height: 1100,
    position: "md:object-[50%_46%]",
  },
  {
    src: "/brand/lavender-floral-celebration-cake.jpg",
    alt: "Lavender celebration cake with purple flowers and a gold Happy Birthday Mom topper",
    width: 1122,
    height: 1402,
    position: "md:object-[50%_30%]",
  },
];

const SLIDE_INTERVAL_MS = 6000;

export function HeroImageSlider() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % SLIDES.length);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured cakes"
      className="absolute inset-0 -z-20"
    >
      {SLIDES.map((slide, index) => (
        <img
          key={slide.src}
          src={slide.src}
          alt={slide.alt}
          width={slide.width}
          height={slide.height}
          fetchPriority={index === 0 ? "high" : "low"}
          aria-hidden={index !== active}
          className={`absolute inset-0 h-full w-full object-cover object-[50%_30%] brightness-110 transition-opacity duration-[1800ms] ease-in-out motion-reduce:transition-none md:left-auto md:w-[68%] ${slide.position} ${
            index === active ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}
    </div>
  );
}
