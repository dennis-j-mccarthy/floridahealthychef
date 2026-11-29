"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Recipe } from "@/data/recipes";
import type { GalleryImage } from "@/components/GalleryLightbox";

/*
  Alt "Beautiful Foods" page (/gallery?alt-gallery): gallery photos and recipes
  in one filterable mosaic. A photo opens a large-image lightbox; a recipe
  (marked with the recipe-card icon) opens the whole recipe in a sheet.
*/

type Entry =
  | { kind: "photo"; key: string; img: GalleryImage }
  | { kind: "recipe"; key: string; recipe: Recipe };

const MOSAIC = [
  "col-span-2 row-span-2",
  "row-span-2",
  "", "", "",
  "col-span-2",
  "row-span-2",
  "",
  "col-span-2 row-span-2",
  "", "",
  "col-span-2",
];

function tileClass(e: Entry, i: number) {
  const shape = MOSAIC[i % MOSAIC.length];
  // Recipe tiles carry a title, so never give them the smallest square.
  if (e.kind === "recipe" && shape === "") return "col-span-2";
  if (e.kind === "photo" && e.img.width > e.img.height * 1.15 && shape === "row-span-2") return "col-span-2";
  return shape;
}

// One recipe after every two photos, so both kinds run through the whole page.
function interleave(photos: GalleryImage[], recipes: Recipe[]): Entry[] {
  const out: Entry[] = [];
  let p = 0;
  let r = 0;
  while (p < photos.length || r < recipes.length) {
    for (let n = 0; n < 2 && p < photos.length; n++, p++) out.push({ kind: "photo", key: `p${p}`, img: photos[p] });
    if (r < recipes.length) {
      out.push({ kind: "recipe", key: recipes[r].slug, recipe: recipes[r] });
      r++;
    }
  }
  return out;
}

function RecipeIcon({ className = "h-4 w-4" }: { className?: string }) {
  // A recipe card with a fork: the mark for "this one has the full recipe".
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3.5" y="3" width="17" height="18" rx="2.5" />
      <path d="M8 3v18" />
      <path d="M11.5 8h5.5M11.5 12h5.5M11.5 16h3.5" />
    </svg>
  );
}

const TYPE_FILTERS = ["Everything", "Recipes", "Photos"] as const;

export default function FoodsCollection({
  photos,
  recipes,
  categories,
}: {
  photos: GalleryImage[];
  recipes: Recipe[];
  categories: string[];
}) {
  const [failed, setFailed] = useState<Set<string>>(() => new Set());
  const markFailed = useCallback(
    (src: string) => setFailed((f) => (f.has(src) ? f : new Set(f).add(src))),
    []
  );
  const [type, setType] = useState<(typeof TYPE_FILTERS)[number]>("Everything");
  const [category, setCategory] = useState<string>("");

  const entries = useMemo(() => {
    const okPhotos = photos.filter((p) => !failed.has(p.src));
    const okRecipes = recipes.filter((r) => !failed.has(r.image));
    const all = interleave(okPhotos, okRecipes);
    return all.filter((e) => {
      if (category) return e.kind === "recipe" && e.recipe.category === category;
      if (type === "Recipes") return e.kind === "recipe";
      if (type === "Photos") return e.kind === "photo";
      return true;
    });
  }, [photos, recipes, failed, type, category]);

  const [openKey, setOpenKey] = useState<string | null>(null);
  const openIndex = openKey === null ? -1 : entries.findIndex((e) => e.key === openKey);
  const current = openIndex >= 0 ? entries[openIndex] : null;
  const close = useCallback(() => setOpenKey(null), []);
  const step = useCallback(
    (d: number) => {
      if (openIndex < 0) return;
      setOpenKey(entries[(openIndex + d + entries.length) % entries.length].key);
    },
    [openIndex, entries]
  );

  useEffect(() => {
    if (!current) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (current.kind === "photo" && e.key === "ArrowLeft") step(-1);
      if (current.kind === "photo" && e.key === "ArrowRight") step(1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [current, close, step]);

  const pill = (active: boolean) =>
    `rounded-full px-5 py-2 text-sm font-medium transition-colors ${
      active ? "bg-primary text-white" : "bg-light-2 text-dark hover:bg-primary/10"
    }`;

  return (
    <>
      {/* Filters: what kind, then which course (courses are recipes only) */}
      <div className="mb-10 flex flex-col items-center gap-4">
        <div className="flex flex-wrap justify-center gap-2">
          {TYPE_FILTERS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => { setType(t); setCategory(""); }}
              className={`${pill(type === t && !category)} inline-flex items-center gap-2`}
            >
              {t === "Recipes" && <RecipeIcon />}
              {t}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(category === c ? "" : c)}
              className={`rounded-full border px-4 py-1.5 text-xs font-medium uppercase tracking-wide transition-colors ${
                category === c ? "border-olive bg-olive text-white" : "border-olive/30 text-olive hover:bg-olive/10"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <p className="text-xs font-light text-gray">
          <span className="inline-flex items-center gap-1.5 align-middle">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white text-primary shadow"><RecipeIcon className="h-3.5 w-3.5" /></span>
            marks a dish with the full recipe
          </span>
        </p>
      </div>

      {/* Mosaic */}
      <div className="grid auto-rows-[160px] grid-cols-2 gap-3 [grid-auto-flow:dense] sm:auto-rows-[200px] md:grid-cols-4 md:gap-4 lg:auto-rows-[230px]">
        {entries.map((e, i) => {
          const src = e.kind === "photo" ? e.img.src : e.recipe.image;
          const alt = e.kind === "photo" ? e.img.alt : e.recipe.title;
          return (
            <button
              key={e.key}
              type="button"
              onClick={() => setOpenKey(e.key)}
              className={`group relative block h-full w-full cursor-pointer overflow-hidden rounded-xl bg-light-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${tileClass(e, i)}`}
              aria-label={e.kind === "recipe" ? `Open the recipe: ${e.recipe.title}` : `View ${alt}`}
            >
              <Image
                src={src}
                alt={alt}
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                onError={() => markFailed(src)}
                className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
              {e.kind === "recipe" ? (
                <>
                  <span className="absolute right-3 top-3 z-[2] inline-flex items-center gap-1.5 rounded-full bg-white py-1.5 pl-2.5 pr-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary shadow-md">
                    <RecipeIcon className="h-3.5 w-3.5" /> Recipe
                  </span>
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-4 pb-3 pt-14 text-left text-white transition-opacity duration-300 [text-shadow:0_1px_3px_rgba(0,0,0,0.7)] group-hover:opacity-0 group-focus-visible:opacity-0">
                    <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-white/80">{e.recipe.category}</span>
                    <span className="mt-1 block text-base font-normal leading-snug md:text-lg">{e.recipe.title}</span>
                  </span>
                  {/* Rollover: the tile turns into a recipe card preview with a clear button */}
                  <span className="pointer-events-none absolute inset-0 z-[1] flex flex-col items-center justify-center bg-dark/75 px-5 text-center text-white opacity-0 backdrop-blur-[2px] transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/75">{e.recipe.category} recipe</span>
                    <span className="mt-2 line-clamp-3 max-w-md text-base font-normal leading-snug md:text-xl">{e.recipe.title}</span>
                    {(e.recipe.time || e.recipe.servings || e.recipe.difficulty) && (
                      <span className="mt-2 text-xs font-light text-white/80">
                        {[e.recipe.time, e.recipe.servings && `${e.recipe.servings} portions`, e.recipe.difficulty].filter(Boolean).join(" · ")}
                      </span>
                    )}
                    <span className="mt-4 inline-flex translate-y-2 items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-primary shadow-lg transition-transform duration-300 group-hover:translate-y-0">
                      <RecipeIcon /> See the full recipe
                    </span>
                  </span>
                </>
              ) : e.img.caption ? (
                <span
                  className="pointer-events-none absolute inset-x-0 bottom-0 hidden bg-gradient-to-t from-black/85 via-black/50 to-transparent px-4 pb-3 pt-12 text-left text-sm font-normal text-white opacity-0 transition-opacity duration-300 [text-shadow:0_1px_3px_rgba(0,0,0,0.8)] group-hover:opacity-100 group-focus-visible:opacity-100 md:block"
                  aria-hidden="true"
                >
                  <span className="line-clamp-2">{e.img.caption}</span>
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
      {entries.length === 0 && (
        <p className="mt-16 text-center text-sm font-light text-gray">Nothing here yet.</p>
      )}

      {/* Photo: large image */}
      {current?.kind === "photo" && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-dark/95" onClick={close} role="dialog" aria-modal="true" aria-label="Photo">
          <button type="button" onClick={close} className="absolute right-5 top-5 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-2xl leading-none text-white hover:bg-white/20" aria-label="Close">×</button>
          <button type="button" onClick={(ev) => { ev.stopPropagation(); step(-1); }} className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-xl text-white hover:bg-white/20 md:left-6" aria-label="Previous">‹</button>
          <div className="flex h-[80vh] w-[88vw] max-w-5xl flex-col" onClick={(ev) => ev.stopPropagation()}>
            <div className="relative min-h-0 flex-1">
              <Image src={current.img.src} alt={current.img.alt} fill sizes="88vw" className="object-contain" priority />
            </div>
            {current.img.caption ? (
              <p className="mt-4 shrink-0 px-4 text-center text-sm font-light leading-relaxed text-white/90 md:text-base">{current.img.caption}</p>
            ) : null}
          </div>
          <button type="button" onClick={(ev) => { ev.stopPropagation(); step(1); }} className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-xl text-white hover:bg-white/20 md:right-6" aria-label="Next">›</button>
        </div>
      )}

      {/* Recipe: the whole recipe in a sheet */}
      {current?.kind === "recipe" && (
        <div className="fixed inset-0 z-[100] overflow-y-auto bg-dark/70 backdrop-blur-sm" onClick={close} role="dialog" aria-modal="true" aria-label={current.recipe.title}>
          <article
            className="relative mx-auto my-6 w-[94vw] max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl md:my-12"
            onClick={(ev) => ev.stopPropagation()}
          >
            <button type="button" onClick={close} className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-2xl leading-none text-dark shadow hover:bg-white" aria-label="Close recipe">×</button>
            <div className="relative aspect-[16/9] w-full">
              <Image src={current.recipe.image} alt={current.recipe.title} fill sizes="(min-width: 900px) 900px, 94vw" className="object-cover" priority />
            </div>
            <div className="px-6 py-8 md:px-12 md:py-10">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                <RecipeIcon /> {current.recipe.category} · Recipe
              </p>
              <h2 className="mt-3 !text-4xl !leading-tight text-dark md:!text-5xl">{current.recipe.title}</h2>
              {current.recipe.subtitle && <p className="mt-2 text-base font-light text-gray">{current.recipe.subtitle}</p>}
              {(current.recipe.time || current.recipe.servings || current.recipe.difficulty) && (
                <p className="mt-4 flex flex-wrap gap-2 text-sm font-light text-dark">
                  {current.recipe.time && <span className="rounded-full bg-light px-3 py-1">{current.recipe.time}</span>}
                  {current.recipe.servings && <span className="rounded-full bg-light px-3 py-1">{current.recipe.servings} Portions</span>}
                  {current.recipe.difficulty && <span className="rounded-full bg-light px-3 py-1">{current.recipe.difficulty}</span>}
                </p>
              )}
              {current.recipe.intro && <p className="mt-6 text-base font-light leading-relaxed text-gray">{current.recipe.intro}</p>}

              <div className="mt-10 grid gap-10 md:grid-cols-[300px_1fr]">
                <section className="rounded-2xl bg-light p-6">
                  <h3 className="text-2xl text-dark">Ingredients</h3>
                  <div className="mt-4 space-y-5">
                    {current.recipe.ingredients.map((g, gi) => (
                      <div key={gi}>
                        {g.title && <h4 className="mb-2 !font-sans text-xs font-semibold uppercase tracking-wide text-olive">{g.title}</h4>}
                        <ul className="space-y-2">
                          {g.items.map((it, ii) => (
                            <li key={ii} className="flex items-start gap-2.5 text-sm font-light leading-relaxed text-dark">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                              {it}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </section>
                <section>
                  <h3 className="text-2xl text-dark">Directions</h3>
                  <div className="mt-4 space-y-8">
                    {current.recipe.directions.map((g, gi) => (
                      <div key={gi}>
                        {g.title && <h4 className="mb-3 !font-sans text-xs font-semibold uppercase tracking-wide text-olive">{g.title}</h4>}
                        <ol className="space-y-4">
                          {g.steps.map((s, si) => (
                            <li key={si} className="flex items-start gap-3">
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-medium text-white">{si + 1}</span>
                              <p className="pt-0.5 text-[15px] font-light leading-relaxed text-dark">{s}</p>
                            </li>
                          ))}
                        </ol>
                      </div>
                    ))}
                  </div>
                  {current.recipe.healthNotes.map((n, ni) => (
                    <div key={ni} className="mt-8 rounded-2xl border-l-4 border-green bg-green-light p-5">
                      <h4 className="!font-sans text-xs font-semibold uppercase tracking-wide text-olive">{n.title}</h4>
                      <p className="mt-2 text-sm font-light leading-relaxed text-dark">{n.text}</p>
                    </div>
                  ))}
                  {current.recipe.outro && <p className="mt-8 text-base font-light italic leading-relaxed text-gray">{current.recipe.outro}</p>}
                </section>
              </div>

              <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-light-2 pt-6">
                <Link href={`/recipes/${current.recipe.slug}`} className="text-sm font-medium text-primary hover:underline">
                  Open the recipe page →
                </Link>
                <Link href="/contact" className="rounded-full bg-primary px-6 py-3 text-sm font-medium text-white hover:bg-primary-dark">
                  Schedule a complimentary 20 minute consultation
                </Link>
              </div>
            </div>
          </article>
        </div>
      )}
    </>
  );
}
