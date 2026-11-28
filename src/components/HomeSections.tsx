import Image from "next/image";
import Link from "next/link";
import TestimonialCarousel from "@/components/TestimonialCarousel";

// Beth's five most recent newsletters, newest first (from her Mailchimp
// archive, us2.campaign-archive.com/home/?u=2af52faba62828ee49f280ed7&id=232c31159f).
// Each card image is the top of that issue. Spring 2026 is left out: its
// pictures are hosted on an ImageKit account that now answers 403.
const newsletters: {
  title: string;
  month: string;
  image: string;
  href?: string;
}[] = [
  {
    title: "SLOWING DOWN, GRATITUDE AND COZY HOME COOKING",
    month: "November",
    image: "/images/newsletters/nov-2026.jpg",
    href: "https://mailchi.mp/27e921fb1bdf/joyful-wellness-with-beth-fall-newsletter-9308759",
  },
  {
    title: "REFLECTING ON SUMMER AND FESTIVE NEW BEGINNINGS",
    month: "Fall",
    image: "/images/newsletters/fall-2026.jpg",
    href: "https://mailchi.mp/042f4cbaee04/joyful-wellness-with-beth-fall-newsletter-9307511",
  },
  {
    title: "LIGHT, LOVE, BEAUTY AND THE JOY OF SAVORING LIFE",
    month: "Summer",
    image: "/images/newsletters/summer-2026.jpg",
    href: "https://us2.campaign-archive.com/?u=2af52faba62828ee49f280ed7&id=24ff2555d9",
  },
  {
    title: "LOVE AS A VERB AND YOUR BEAUTIFUL BEATING HEART",
    month: "February",
    image: "/images/newsletters/feb-2026.jpg",
    href: "https://us2.campaign-archive.com/?u=2af52faba62828ee49f280ed7&id=eb53d4db95",
  },
  {
    title: "NEW BEGINNINGS, NEW HABITS AND A NEW YOU",
    month: "January",
    image: "/images/newsletters/jan-2026.jpg",
    href: "https://us2.campaign-archive.com/?u=2af52faba62828ee49f280ed7&id=8f3a4e8391",
  },
];

const featuredRecipes = [
  {
    title: "Organic Blackberry Frisée Fennel Salad",
    subtitle: "with Poached Chicken",
    image: "/images/recipes/blackberry-salad.jpg",
    time: "25 Min",
    servings: "2",
    href: "/recipes/organic-blackberry-frisee-fennel-salad-with-crumbled-goat-cheese-served-with-poached-chicken",
  },
  {
    title: "Healthy Vegetarian Spring Rolls",
    subtitle: "with Swiss Chard Wrapping",
    image: "/images/recipes/spring-rolls.jpg",
    time: "30 Min",
    servings: "4",
    href: "/recipes/healthy-vegetarian-spring-rolls-with-wilted-swiss-chard-wrapping",
  },
  {
    title: "Rainbow Carrot and White Fish",
    subtitle: "over Arugula",
    image: "/images/recipes/rainbow-carrot.jpg",
    time: "35 Min",
    servings: "2",
    href: "/recipes/rainbow-carrot-and-white-fish-over-arugula",
  },
  {
    title: "Italian Mixed Green Salad",
    subtitle: "with Prosciutto-Wrapped Asparagus",
    image: "/images/recipes/italian-salad.jpg",
    time: "20 Min",
    servings: "4",
    href: "/recipes/italian-mixed-green-salad-with-prosciutto-wrapped-asparagus",
  },
  {
    title: "Kale Cherry Salad",
    subtitle: "Fresh & Vibrant",
    image: "/images/recipes/kale-cherry.jpg",
    time: "15 Min",
    servings: "2",
    href: "/recipes/kale-cherry-salad",
  },
];

const INSTAGRAM_URL = "https://www.instagram.com/joyfulwellnesswithbeth/";

// Beth's own plates (the Webflow template's stock photos used to sit here).
const instagramImages = [
  "/images/gallery/img40.jpeg",
  "/images/gallery/img28.jpeg",
  "/images/gallery/img27.jpeg",
  "/images/gallery/img39.jpeg",
  "/images/gallery/img55.jpeg",
];

const mediaLogos = [
  { name: "Featured Chef - Gulf & Main", image: "/images/media/gulf-main.png" },
  { name: "SWFL Blue Zone Project Chef Ambassador", image: "/images/media/blue-zone.png" },
  { name: "Top Naples Chef - Essential Naples Magazine", image: "/images/media/essential-naples.png" },
  { name: "Featured Chef - Gulf Shore Life Magazine", image: "/images/media/gulf-shore-life.png" },
];

// Everything on the homepage below the hero, shared by / and the /home-alt
// alternate homepage.
export default function HomeSections() {
  return (
    <>
      {/* Latest Newsletters */}
      <section className="py-16 bg-light">
        <div className="mx-auto max-w-[1200px] px-6">
          <h2 className="text-center text-3xl font-normal text-dark mb-12">
            Latest Newsletters
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {newsletters.map((nl) => {
              const card = (
                <>
                  <div className="relative aspect-[3/4] overflow-hidden rounded-lg shadow-sm transition-shadow group-hover:shadow-md">
                    <Image src={nl.image} alt={nl.title} fill className="object-cover" />
                  </div>
                  <p className="mt-3 text-xs font-semibold text-dark uppercase tracking-wide text-center">
                    {nl.month}: {nl.title}
                  </p>
                </>
              );
              return nl.href ? (
                <a
                  key={nl.month}
                  href={nl.href}
                  target="_blank"
                  rel="noopener"
                  className="group cursor-pointer"
                >
                  {card}
                </a>
              ) : (
                <div key={nl.month} className="group">
                  {card}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Full-width Consultation CTA Bar */}
      <section className="bg-olive py-10">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-center gap-5 px-6 text-center md:flex-row md:gap-10">
          <p className="text-lg font-light text-white md:text-xl">
            Curious what a week of Beth&apos;s cooking would look like for you?
          </p>
          <Link
            href="/contact"
            className="group inline-flex items-center gap-3 rounded-full bg-white px-8 py-4 text-base font-semibold text-olive shadow-lg shadow-black/10 transition-all hover:-translate-y-0.5 hover:bg-primary hover:text-white hover:shadow-xl"
          >
            Schedule a free 20 minute consultation
            <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">&rarr;</span>
          </Link>
        </div>
      </section>

      {/* About Beth */}
      <section className="py-24 bg-white overflow-x-clip">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="grid items-start gap-16 lg:grid-cols-2">
            {/* Left: Photo with overlapping name card */}
            <div className="relative isolate">
              {/* Watercolor wash spilling out behind the photo's lower right (carried over from the Webflow site) */}
              <div
                className="pointer-events-none absolute -z-10 aspect-[1502/1112] w-[97%]"
                style={{ left: "115%", top: "81%", transform: "translate(-50%, -50%) rotate(106deg)" }}
              >
                <Image src="/images/florals/splash.png" alt="" fill className="object-contain" />
              </div>
              <div className="relative aspect-[3/4] overflow-hidden">
                <Image
                  src="/images/about/beth-chef-coat.png"
                  alt="Beth McCarthy"
                  fill
                  className="object-cover"
                />
              </div>
              {/* Overlapping name card */}
              <div className="absolute -bottom-8 right-0 translate-x-8 bg-white px-10 py-6 shadow-lg">
                <p className="text-olive text-xl font-light">Beth McCarthy</p>
                <p className="text-sm font-light text-gray mt-1">Personal Healthy Chef</p>
              </div>
            </div>

            {/* Right: Text content (sits above the watercolor wash) */}
            <div className="relative z-10 pt-12 lg:pt-24">
              <div className="w-20 h-0.5 bg-olive mb-8" />
              <h2 className="text-4xl md:text-5xl text-dark leading-tight">
                About Beth McCarthy
              </h2>
              <p className="mt-8 text-base font-light leading-relaxed text-gray">
                As a Certified Natural Chef and graduate of the prestigious Nutrition
                Therapy Institute in Denver, I&apos;m delighted to share my love of
                nourishing food with you. I&apos;m especially passionate about &ldquo;food
                as medicine&rdquo; and how food can strengthen, protect, reverse disease,
                increase vitality, slow aging, optimize health, and create joyful
                wellness.
              </p>
              <p className="mt-4 text-base font-light leading-relaxed text-gray">
                As your Personal Chef and wellness partner, together, we&apos;ll create
                healthy new eating and lifestyle choices that nourish every aspect
                of your life!
              </p>
              <Link
                href="/about"
                className="mt-8 inline-block bg-dark px-8 py-3 text-sm font-medium text-white transition-colors hover:bg-dark-2"
              >
                More about Beth
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* As Featured In */}
      <section className="py-16 bg-light">
        <div className="mx-auto max-w-[1200px] px-6 text-center">
          <h2 className="text-2xl font-normal text-dark mb-10">
            As Featured In...
          </h2>
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4 md:gap-8">
            {mediaLogos.map((logo) => (
              <figure key={logo.name} className="group flex flex-col items-center">
                <div className="overflow-hidden rounded-lg shadow-md transition-shadow duration-500 group-hover:shadow-2xl">
                  <Image
                    src={logo.image}
                    alt={logo.name}
                    width={250}
                    height={320}
                    sizes="(min-width: 768px) 250px, 45vw"
                    className="h-56 w-auto object-contain transition-transform duration-500 ease-out group-hover:scale-110 md:h-80"
                  />
                </div>
                <figcaption className="mt-4 text-sm font-light text-gray">{logo.name}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Client Testimonials */}
      <TestimonialCarousel />

      {/* Beautiful Foods by Beth */}
      <section className="py-20 bg-light">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="flex items-center justify-between mb-12">
            <h2 className="text-3xl font-normal text-dark">
              Beautiful Foods by Beth
            </h2>
            <Link href="/recipes" className="bg-dark px-8 py-3 text-sm font-medium text-white transition-colors hover:bg-dark-2">
              Browse All
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {featuredRecipes.map((recipe) => (
              <Link key={recipe.title} href={recipe.href} className="group cursor-pointer">
                <div className="relative aspect-square overflow-hidden rounded-xl">
                  <Image src={recipe.image} alt={recipe.title} fill className="object-cover transition-transform duration-500 group-hover:scale-[2]" />
                </div>
                <h3 className="mt-3 text-sm font-semibold text-dark leading-tight">
                  {recipe.title}
                </h3>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Instagram Section — styled like her profile; every tile opens it */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-[1000px] px-6">
          <h2 className="mb-10 text-center text-3xl font-normal text-dark">
            Follow my journey on Instagram
          </h2>

          <div className="overflow-hidden rounded-2xl border border-light-2 shadow-sm">
            {/* Profile header */}
            <div className="flex flex-col items-center gap-5 border-b border-light-2 px-6 py-6 sm:flex-row sm:gap-6">
              <a href={INSTAGRAM_URL} target="_blank" rel="noopener" className="shrink-0 rounded-full bg-[conic-gradient(from_210deg,#feda75,#fa7e1e,#d62976,#962fbf,#4f5bd5,#feda75)] p-[3px]" aria-label="Beth on Instagram">
                <span className="block rounded-full bg-white p-[3px]">
                  <span className="relative block h-20 w-20 overflow-hidden rounded-full bg-white">
                    <Image src="/images/about/beth-chef-coat.png" alt="Beth McCarthy" fill sizes="80px" className="object-cover object-top" />
                  </span>
                </span>
              </a>
              <div className="flex-1 text-center sm:text-left">
                <div className="flex flex-col items-center gap-3 sm:flex-row">
                  <a href={INSTAGRAM_URL} target="_blank" rel="noopener" className="text-lg font-semibold text-dark hover:underline">
                    joyfulwellnesswithbeth
                  </a>
                  <a
                    href={INSTAGRAM_URL}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0095f6] px-5 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-[#1877f2]"
                  >
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg>
                    Follow
                  </a>
                </div>
                <p className="mt-2 text-sm font-semibold text-dark">Beth McCarthy · Joyful Wellness</p>
                <p className="text-sm font-light text-gray">Certified Natural Chef · Personal chef in Southwest Florida</p>
              </div>
            </div>

            {/* Post grid */}
            <div className="grid grid-cols-3 gap-0.5 bg-light-2 md:grid-cols-5">
              {instagramImages.map((img, i) => (
                <a
                  key={i}
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener"
                  className={`group relative block aspect-square overflow-hidden bg-white${i >= 3 ? " hidden md:block" : ""}`}
                  aria-label="See Beth's posts on Instagram"
                >
                  <Image src={img} alt="A plate from Beth's kitchen" fill sizes="(min-width: 768px) 200px, 33vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/0 text-white opacity-0 transition-all duration-300 group-hover:bg-black/35 group-hover:opacity-100">
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg>
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
