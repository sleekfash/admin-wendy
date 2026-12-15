import { CAKE_DESIGNS } from "./cake-designs";

/**
 * Product catalogue photographs are bundled with the application. They must
 * remain available even when Supabase Storage is empty or temporarily
 * disconnected. Customer inspiration uploads use a separate private bucket.
 */
const BUNDLED_CAKE_PHOTO = "/product-photos/racing-adventure-cake.jpg";

export function realPhotoSrc(url: string | null | undefined): string {
  if (!url || /(?:placeholder|\/assets\/|\/__l5e\/|data:|javascript:)/i.test(url)) return "";

  if (url.startsWith("storage:")) {
    const path = url.slice(8);
    const design = CAKE_DESIGNS.find((d) => path === `custom-cakes/designs-20261015/${d.slug}.jpg`);
    if (design) return `/product-photos/${design.slug}.jpg`;

    // The former canonical cake hero pointed to a Storage object that was not
    // provisioned in staging. Use a bundled, committed photo instead.
    if (path === "custom-cakes/cake-example-04.jpg") return BUNDLED_CAKE_PHOTO;

    return path && !path.includes("..") && !/[?#\\]/.test(path)
      ? `/api/public/product-image/${path}`
      : "";
  }

  if (url.startsWith("/api/public/product-image/"))
    return realPhotoSrc(`storage:${url.slice("/api/public/product-image/".length)}`);

  if (CAKE_DESIGNS.some((d) => url === `/product-photos/${d.slug}.jpg`)) return url;
  try {
    return new URL(url).protocol === "https:" ? url : "";
  } catch {
    return "";
  }
}
