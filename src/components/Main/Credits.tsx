import { useState } from "react";
import { FiArrowUpRight, FiSearch } from "react-icons/fi";
import { LuBookOpen } from "react-icons/lu";
import { guideByGameName, sources } from "../../data/wildlife";
import { useAnimals } from "../../hooks/useAnimals";
import catalog from "../../media/catalog.json";
import licenses from "../../media/licenses.json";
import { photoByAnimal } from "../../media/photos";
import "./credits.css";

function outside(href: string, label: string) {
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {label} <FiArrowUpRight aria-hidden />
    </a>
  );
}

export default function Credits() {
  const animals = useAnimals();
  const names = new Map(
    animals.map((a) => [
      a.id,
      guideByGameName.get(a.commonName)?.name ?? a.commonName,
    ]),
  );
  const [search, setSearch] = useState("");
  const term = search.trim().toLowerCase();
  const matching = catalog
    .map((photo) => ({
      ...photo,
      name: names.get(photo.animalId) ?? photo.animalId,
    }))
    .filter((p) =>
      [p.name, p.contributor, p.license, p.title]
        .join(" ")
        .toLowerCase()
        .includes(term),
    )
    .sort((a, b) => a.name.localeCompare(b.name, "en"));

  return (
    <div className="credits wrap">
      <header>
        <span className="guide-label">
          <LuBookOpen aria-hidden /> Field guide notes
        </span>
        <h1>Photo credits &amp; sources</h1>
        <p>
          Meet the people behind our wildlife photos and follow the research
          behind the field guide. Explore outside links with an adult.
        </p>
      </header>
      <details>
        <summary>Where do the animal facts come from?</summary>
        <ul>
          {sources.map(([topic, org, url]) => (
            <li key={url}>
              {outside(url, topic)} · {org}
            </li>
          ))}
        </ul>
        <p>
          Find more resources with the activities on{" "}
          <a href="/help-wildlife">Help wildlife</a>.
        </p>
      </details>
      <details id="privacy">
        <summary>What stays on this device?</summary>
        <p>
          You can play without an account. Your answers stay in this browser.
          This tab remembers a game for ten minutes after the last save. A quiz
          from filtered results keeps the animal IDs and temporary settings with
          the game. The app does not save your search words. When you start a
          regular game, this browser saves your settings for future visits. You
          can reset them before the next game or clear site data.
        </p>
        <p>
          We serve the photos, icons and fonts with the game. The app has no ads
          or analytics. Our host,{" "}
          {outside("https://vercel.com/legal/privacy-policy", "Vercel")},
          receives ordinary web requests, including your IP address. Other sites
          have their own privacy policies when you follow a link.
        </p>
      </details>
      <details>
        <summary>How are the pictures used?</summary>
        <p>
          Each source has its own terms. CC0 photos from iNaturalist list the
          account that shared the observation. A credit does not imply
          endorsement.
        </p>
        <p>
          For a classroom handout, draw your own picture or check the original
          photo’s licence first.{" "}
          <a href="/third-party-notices.txt">Font and icon licences</a>
        </p>
      </details>
      <section aria-labelledby="photo-list">
        <div className="credits-filters">
          <h2 id="photo-list">Photo credits</h2>
          <label>
            <FiSearch aria-hidden />
            <input
              type="search"
              placeholder="Animal or contributor"
              value={search}
              aria-label="Find an animal or contributor"
              onChange={(e) => setSearch(e.currentTarget.value)}
            />
          </label>
        </div>
        <p className="license-note">
          Photos are resized, converted to WebP and may be cropped for display.
        </p>
        <p role="status">
          {matching.length
            ? matching.length + (matching.length === 1 ? " photo" : " photos")
            : "No photos found. Try another animal or name."}
        </p>
        <ul className="photo-directory">
          {matching.map(
            ({ name, animalId, license, source, contributor, title }) => {
              const terms = licenses[license as keyof typeof licenses];
              return (
                <li key={animalId}>
                  <img
                    loading="lazy"
                    decoding="async"
                    alt=""
                    width="96"
                    height="80"
                    src={photoByAnimal.get(animalId)?.thumb}
                  />
                  <div>
                    <strong>{name}</strong>
                    <p>
                      {source.startsWith("https://www.inaturalist.org/")
                        ? "Shared by @"
                        : ""}
                      <bdi>{contributor}</bdi>
                    </p>
                    {title && <small>{title}</small>}
                    <div>
                      {outside(source, "Original photo")} ·{" "}
                      {outside(terms.url, terms.label)}
                    </div>
                  </div>
                </li>
              );
            },
          )}
        </ul>
      </section>
    </div>
  );
}
