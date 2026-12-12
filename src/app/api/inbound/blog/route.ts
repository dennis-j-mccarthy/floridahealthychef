import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/app/admin/blog/blocks";

/*
  POST /api/inbound/blog — turn one of Beth's emails into a published blog post.

  Beth emails blog@joyfulwellnesswithbeth.com with the headline as the subject,
  a photo attached, and three or four bullet points in the body. Her ops app
  (meal-planner-pro) owns that mailbox; it verifies the sender and forwards the
  parts here as a small JSON body behind a shared secret. The photo travels as
  a URL (Resend's signed attachment download_url), which this route fetches
  server-side — so the big bytes never ride in the request body (Vercel caps
  it near 4.5 MB) and the ops app needs no image tooling.

  Site-local on purpose: NOT under /api/creator or /lib/creator, so sync.sh
  never deletes it. Gated by INBOUND_BLOG_SECRET because the caller is a
  server, not a signed-in browser.

  JSON body:
    secret    — must equal INBOUND_BLOG_SECRET (also accepted as x-inbound-secret)
    title     — the post headline (email subject)
    notes     — Beth's rough bullets (email body)
    photoUrl  — https URL of the hero photo (fetched + stored here)
    filename? — original photo filename, for a tidy stored name
    test      — true to save a draft instead of publishing (blog-test@)
*/

export const runtime = "nodejs";
export const maxDuration = 120;

const MAX_PHOTO_BYTES = 15_000_000;
const OK_IMAGE = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };

function fail(status: number, error: string) {
  return NextResponse.json({ ok: false, error }, { status });
}

export async function POST(req: NextRequest) {
  const expected = process.env.INBOUND_BLOG_SECRET;
  if (!expected) return fail(500, "INBOUND_BLOG_SECRET is not configured on the site.");

  let b: { secret?: unknown; title?: unknown; notes?: unknown; photoUrl?: unknown; filename?: unknown; test?: unknown };
  try {
    b = await req.json();
  } catch {
    return fail(400, "Expected a JSON body.");
  }

  const secret = String(b.secret ?? req.headers.get("x-inbound-secret") ?? "");
  if (secret !== expected) return fail(401, "Bad secret.");

  const title = String(b.title ?? "").trim().slice(0, 200);
  const notes = String(b.notes ?? "").trim().slice(0, 3000);
  const photoUrl = String(b.photoUrl ?? "").trim();
  const isTest = b.test === true || /^(1|true|yes)$/i.test(String(b.test ?? ""));
  if (!title) return fail(422, "The subject line is the post title — it was empty.");
  if (!notes) return fail(422, "The email body (your bullet points) was empty.");
  if (!/^https:\/\//i.test(photoUrl)) return fail(422, "Attach a photo — it becomes the picture at the top of the post.");

  // Fetch the hero photo (server-side: no request-body size limit here).
  let buf: Buffer;
  let contentType: string;
  try {
    const r = await fetch(photoUrl, { cache: "no-store" });
    if (!r.ok) return fail(502, `Could not fetch the photo (${r.status}).`);
    contentType = (r.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
    if (!OK_IMAGE.includes(contentType)) {
      return fail(422, `That photo is a ${contentType || "unknown type"} — send a JPEG, PNG or WebP (an iPhone photo is fine).`);
    }
    const ab = await r.arrayBuffer();
    if (ab.byteLength === 0) return fail(422, "The photo came through empty.");
    if (ab.byteLength > MAX_PHOTO_BYTES) return fail(413, "That photo is too large — try a smaller one.");
    buf = Buffer.from(ab);
  } catch (e) {
    return fail(502, `Could not fetch the photo: ${e instanceof Error ? e.message : "unknown error"}.`);
  }

  // Lazy imports: the studio adapters import site modules lazily to avoid a
  // build-time require cycle, so we keep them out of the module top level too.
  const { generateJson, hasAnthropicKey, aiErrorMessage } = await import("@/lib/creator/ai");
  const { brandSystemPrompt, loadBrandContext } = await import("@/lib/creator/brand-context");
  const { studio } = await import("@/studio.config");
  const { adapters } = await import("@/studio.adapters");

  if (!hasAnthropicKey()) return fail(503, "AI isn't configured on the site (ANTHROPIC_API_KEY).");

  // Idempotency: the mail webhook retries on any non-2xx or timeout, and an
  // instant publish plus a retry would mean a duplicate public post. The slug
  // is derived from the title, so a repeat lands on the same slug — return the
  // existing post instead of creating "<slug>-2".
  const slug = slugify(title) || "post";
  try {
    const existing = await prisma.blogPost.findUnique({ where: { slug }, select: { id: true, published: true } });
    if (existing) {
      const url = existing.published
        ? `${studio.site.url}/blog/${slug}`
        : `${studio.site.url}/admin/blog/edit/${existing.id}`;
      return NextResponse.json({ ok: true, url, id: String(existing.id), published: existing.published, deduped: true });
    }
  } catch (e) {
    return fail(502, e instanceof Error ? e.message : "Database read failed.");
  }

  // Store the photo (Vercel Blob) so the post has a stable hero and the model
  // can look at the actual dish while it writes.
  let img: string;
  try {
    const { saveUpload } = await import("@/lib/storage");
    const base = (String(b.filename ?? "") || `${slug}.${EXT[contentType]}`).replace(/[^a-zA-Z0-9._-]+/g, "-").slice(0, 80);
    img = await saveUpload("blog", `${Date.now()}-${base}`, buf, contentType);
  } catch (e) {
    return fail(502, `Could not save the photo: ${e instanceof Error ? e.message : "unknown error"}.`);
  }

  // Write the post in Beth's voice from her bullets and the photo.
  const cats = studio.brand.blog.categories ?? [];
  const catIds = cats.map((c) => c.id);
  const SCHEMA = {
    type: "object",
    additionalProperties: false,
    properties: {
      excerpt: {
        type: "string",
        description: "One or two sentences (under 200 characters) for the listing card, in Beth's voice. No clickbait.",
      },
      paragraphs: {
        type: "array",
        items: { type: "string" },
        description: "The post as 3–5 plain-prose paragraphs, 150–400 words total. No headings, no bullet points, no markdown, no title. Inline <em>…</em> is allowed for a single emphasised phrase.",
      },
      category: {
        type: "string",
        enum: catIds.length ? catIds : ["Personal Chef"],
        description: `Which category this post belongs to: ${cats.map((c) => c.label).join(", ")}.`,
      },
    },
    required: ["excerpt", "paragraphs", "category"],
  };

  try {
    const ctx = await loadBrandContext({ pillarId: null });
    const data = await generateJson<{ excerpt?: unknown; paragraphs?: unknown; category?: unknown }>({
      system: brandSystemPrompt(ctx, { role: studio.brand.blog.writerRole, includePillars: true }),
      user:
        `Write the full ${studio.brand.blog.singular} for this title (use it exactly as given; do not change it):\n\n` +
        `"${title}"\n\n` +
        `BETH'S ROUGH NOTES — expand these into the finished piece. Use what is here and NOTHING beyond it: ` +
        `invent no facts, no prices, no health or nutrition claims, no events. The attached photo is the dish ` +
        `this post is about; you may describe what is plainly in it.\n\n${notes}\n\n` +
        `Return the excerpt, the paragraphs and the category.`,
      schema: SCHEMA,
      maxTokens: 6000,
      effort: "medium",
      imageUrl: img,
    });

    const paragraphs = (Array.isArray(data.paragraphs) ? data.paragraphs : [])
      .map((p) => String(p).trim())
      .filter(Boolean);
    if (!paragraphs.length) return fail(502, "The writer came back empty — try again.");
    const excerpt = String(data.excerpt ?? "").trim().slice(0, 300);
    const category = catIds.includes(String(data.category)) ? String(data.category) : catIds[0];

    const { id } = await adapters.content.create({
      title,
      excerpt,
      paragraphs,
      img,
      loc: null,
      category,
      pillarId: null,
      published: !isTest,
      date: null,
    });

    // /blog is force-dynamic, but revalidate the slug page and listing anyway
    // so the post is reachable the instant Beth gets the reply.
    revalidatePath("/blog");
    revalidatePath(`/blog/${slug}`);

    const url = isTest
      ? `${studio.site.url}/admin/blog/edit/${id}`
      : `${studio.site.url}/blog/${slug}`;
    return NextResponse.json({ ok: true, url, id, published: !isTest });
  } catch (e) {
    return fail(502, aiErrorMessage(e));
  }
}
