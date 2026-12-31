// Maintainer tool only. Never contacts iNaturalist from a learner's browser.
import { setTimeout as delay } from "node:timers/promises";

const headers = {
  "User-Agent": "PicMeMedia/1.0 (https://github.com/wjbetech/pic-me)",
};
let previous = 0;

export async function observations(params) {
  const url = new URL("https://api.inaturalist.org/v1/observations");
  url.search = new URLSearchParams(params);
  await delay(Math.max(0, previous + 1150 - Date.now()));
  previous = Date.now();
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(25000) });
  if (!res.ok) throw Error("Observation lookup failed: " + res.status);
  return (await res.json()).results;
}

// The observation and its photos have independent licences. Check the photo itself.
export function candidates(results) {
  return results.flatMap((item) => {
    if (!item.taxon || !item.user?.login) return [];
    return item.photos.flatMap((photo) => {
      if (photo.license_code !== "cc0" || !photo.url || !photo.id) return [];
      const url = new URL(photo.url);
      if (
        url.origin !== "https://inaturalist-open-data.s3.amazonaws.com" ||
        !url.pathname.startsWith("/photos/" + photo.id + "/square.") ||
        !/\.(jpe?g|png)$/i.test(url.pathname)
      )
        return [];
      return [
        {
          observation: item.id,
          photo: photo.id,
          taxon: item.taxon.name,
          contributor: item.user.login,
          license: photo.license_code,
          quality: item.quality_grade,
          image: url.origin + url.pathname,
        },
      ];
    });
  });
}

export async function imageBytes(candidate, size = "large") {
  const url = candidate.image.replace("/square.", "/" + size + ".");
  const response = await fetch(url, {
    headers,
    redirect: "error",
    signal: AbortSignal.timeout(30000),
  });
  if (
    !response.ok ||
    !response.headers.get("content-type")?.startsWith("image/")
  ) {
    throw Error("Image unavailable: " + response.status);
  }
  return Buffer.from(await response.arrayBuffer());
}
