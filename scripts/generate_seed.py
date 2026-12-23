"""Compile modular historical figure lists into validated normalized CSV seeds."""

from __future__ import annotations

import csv
import os
import re
import sys
import unicodedata

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "seed_parts"))

from lookups import CATEGORIES, COUNTRIES, ERAS, REGIONS, SILHOUETTES, TAGS
from rulers_pre1450 import RULERS_PRE1450
from rulers_post1450 import RULERS_POST1450
from military_conquerors import MILITARY_CONQUERORS
from scientists_inventors import SCIENTISTS_INVENTORS
from philosophers_thinkers import PHILOSOPHERS_THINKERS
from religious_explorers_reformers import RELIGIOUS_EXPLORERS_REFORMERS
from writers_scholars import WRITERS_SCHOLARS
from artists_composers import ARTISTS_COMPOSERS

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SEED_DIR = os.path.join(ROOT, "db", "seed")

VALID_COUNTRIES = {c[0] for c in COUNTRIES}
VALID_CATEGORIES = {c[0] for c in CATEGORIES}
VALID_ERAS = {e[0] for e in ERAS}
VALID_TAGS = {t[0] for t in TAGS}
VALID_SILHOUETTES = set(SILHOUETTES)

# Islamic prophets & early sacred companions: strictly text-only per cultural sensitivity policy.
TEXT_ONLY_SLUGS: dict[str, tuple[str, str]] = {
    "muhammad": (
        "Prophet of Islam; depiction is traditionally avoided in Islamic aniconic practice.",
        "This profile is intentionally text-only out of respect for Islamic aniconic traditions.",
    ),
    "abu-bakr": (
        "First Rashidun Caliph and close companion of Prophet Muhammad.",
        "This profile is intentionally text-only out of respect for Islamic traditions regarding early sacred companions.",
    ),
    "umar-ibn-al-khattab": (
        "Second Rashidun Caliph and early companion of Prophet Muhammad.",
        "This profile is intentionally text-only out of respect for Islamic traditions regarding early sacred companions.",
    ),
    "uthman-ibn-affan": (
        "Third Rashidun Caliph and early companion of Prophet Muhammad.",
        "This profile is intentionally text-only out of respect for Islamic traditions regarding early sacred companions.",
    ),
    "ali-ibn-abi-talib": (
        "Fourth Rashidun Caliph, cousin and son-in-law of Prophet Muhammad, revered across Islamic traditions.",
        "This profile is intentionally text-only out of respect for Islamic traditions regarding the Prophet's family and companions.",
    ),
    "fatimah": (
        "Daughter of Prophet Muhammad, deeply revered in Islamic tradition.",
        "This profile is intentionally text-only out of respect for Islamic traditions regarding the Prophet's family.",
    ),
    "husayn-ibn-ali": (
        "Grandson of Prophet Muhammad, deeply revered in Islamic tradition.",
        "This profile is intentionally text-only out of respect for Islamic traditions regarding the Prophet's family.",
    ),
    "hasan-ibn-ali": (
        "Grandson of Prophet Muhammad, deeply revered in Islamic tradition.",
        "This profile is intentionally text-only out of respect for Islamic traditions regarding the Prophet's family.",
    ),
}

# Living religious founders, sacred teachers, and Indigenous historical leaders: care + allow_cartoon=0.
CARE_SLUGS: dict[str, tuple[str, str]] = {
    "jesus-of-nazareth": (
        "Central figure of Christianity, a living world religion.",
        "Historical profile presented neutrally; any future artwork must remain respectful and non-caricatured.",
    ),
    "jesus": (
        "Central figure of Christianity, a living world religion.",
        "Historical profile presented neutrally; any future artwork must remain respectful and non-caricatured.",
    ),
    "siddhartha-gautama": (
        "Founder of Buddhism, a living world religion.",
        "Historical profile presented neutrally; any future depiction must respect traditional Buddhist iconography.",
    ),
    "gautama-buddha": (
        "Founder of Buddhism, a living world religion.",
        "Historical profile presented neutrally; any future depiction must respect traditional Buddhist iconography.",
    ),
    "guru-nanak": (
        "Founder of Sikhism, a living world religion.",
        "Historical profile presented neutrally; any future depiction must respect Sikh devotional sensibilities.",
    ),
    "mahavira": (
        "24th Tirthankara of Jainism, a living world religion.",
        "Historical profile presented neutrally; any future depiction must respect Jain iconographic traditions.",
    ),
    "adi-shankara": (
        "Revered Hindu philosopher and founder of Advaita Vedanta.",
        "Historical profile presented neutrally; any future depiction must remain respectful of Hindu traditions.",
    ),
    "ramanuja": (
        "Revered Hindu theologian and Vishishtadvaita philosopher.",
        "Historical profile presented neutrally; any future depiction must remain respectful of Hindu traditions.",
    ),
    "zoroaster": (
        "Founder of Zoroastrianism, a living faith.",
        "Historical profile presented neutrally; any future depiction must respect Zoroastrian traditions.",
    ),
    "sitting-bull": (
        "Hunkpapa Lakota leader and spiritual figure.",
        "Presented with historical context honoring the Hunkpapa Lakota Nation; no caricature or cartoon depiction.",
    ),
    "crazy-horse": (
        "Oglala Lakota war leader and revered historical figure.",
        "Note: No verified photograph of Crazy Horse is known to exist; presented respectfully honoring the Oglala Lakota Nation.",
    ),
    "tecumseh": (
        "Shawnee leader and diplomat.",
        "Presented with historical context honoring the Shawnee Nation; no caricature or cartoon depiction.",
    ),
    "chief-joseph": (
        "Nez Perce (Nimiipuu) leader.",
        "Presented with historical context honoring the Nimiipuu (Nez Perce) Nation; no caricature or cartoon depiction.",
    ),
    "geronimo": (
        "Bedonkohe Apache leader and medicine man.",
        "Presented with historical context honoring the Apache people; no caricature or cartoon depiction.",
    ),
    "red-cloud": (
        "Oglala Lakota leader and statesman.",
        "Presented with historical context honoring the Oglala Lakota Nation; no caricature or cartoon depiction.",
    ),
    "sacagawea": (
        "Lemhi Shoshone guide and interpreter.",
        "Presented with historical context honoring the Lemhi Shoshone people; no caricature or cartoon depiction.",
    ),
}


def slugify(text: str) -> str:
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode("ascii")
    text = text.lower()
    text = re.sub(r"[^a-z0-9]+", "-", text).strip("-")
    return text


def compute_lifespan(birth_year: int, death_year: int) -> int:
    # No Year 0 in historical BCE/CE calendar
    if birth_year < 0 < death_year:
        return death_year - birth_year - 1
    return death_year - birth_year


def write_csv(filename: str, headers: list[str], rows: list[list]) -> None:
    path = os.path.join(SEED_DIR, filename)
    with open(path, "w", encoding="utf-8", newline="") as f:
        writer = csv.writer(f)
        writer.writerow(headers)
        writer.writerows(rows)


def main() -> None:
    os.makedirs(SEED_DIR, exist_ok=True)

    write_csv("eras.csv", ["id", "name", "start_year", "end_year", "sort_order", "description"], ERAS)
    write_csv("regions.csv", ["id", "name", "sort_order", "description"], REGIONS)
    write_csv("countries.csv", ["id", "name", "iso2", "region_id"], COUNTRIES)
    write_csv("categories.csv", ["id", "name", "sort_order", "description", "silhouette_type"], CATEGORIES)
    write_csv("tags.csv", ["id", "name"], TAGS)

    raw = (
        RULERS_PRE1450
        + RULERS_POST1450
        + MILITARY_CONQUERORS
        + SCIENTISTS_INVENTORS
        + PHILOSOPHERS_THINKERS
        + RELIGIOUS_EXPLORERS_REFORMERS
        + WRITERS_SCHOLARS
        + ARTISTS_COMPOSERS
    )

    seen_ids: set[str] = set()
    seen_names: set[str] = set()
    validated = []
    skipped_dupes = 0

    for idx, item in enumerate(raw):
        if len(item) != 20:
            raise ValueError(f"Item {idx} has {len(item)} fields instead of 20: {item[0] if item else item}")
        (
            name, title_role, cat_id, era_id, country_id, polity, birth_place,
            lat, lon, birth_year, death_year, years_display, active_period,
            influence_score, silhouette, notable_works, summary, legacy, tags, wiki_slug,
        ) = item

        if not isinstance(birth_year, int) or not isinstance(death_year, int):
            raise ValueError(f"Non-integer dates for {name}: {birth_year}, {death_year}")
        if birth_year < -3200 or birth_year > 1945:
            raise ValueError(f"birth_year out of historical bounds (-3200..1945) for {name}: {birth_year}")
        if death_year > 2022 or death_year < birth_year:
            raise ValueError(f"death_year out of historical bounds (<=2022) for {name}: {birth_year}..{death_year}")
        lifespan = compute_lifespan(birth_year, death_year)
        if lifespan < 10 or lifespan > 125:
            raise ValueError(f"Suspicious lifespan {lifespan} for {name} ({birth_year}..{death_year})")

        if not (-90 <= lat <= 90 and -180 <= lon <= 180):
            raise ValueError(f"Invalid coordinates ({lat}, {lon}) for {name}")
        if country_id not in VALID_COUNTRIES:
            raise ValueError(f"Invalid country_id '{country_id}' for {name}")
        if cat_id not in VALID_CATEGORIES:
            raise ValueError(f"Invalid category_id '{cat_id}' for {name}")
        if era_id not in VALID_ERAS:
            raise ValueError(f"Invalid era_id '{era_id}' for {name}")
        if silhouette not in VALID_SILHOUETTES:
            raise ValueError(f"Invalid silhouette '{silhouette}' for {name}")
        if not (50 <= influence_score <= 100):
            raise ValueError(f"influence_score out of range (50..100) for {name}: {influence_score}")
        for t in tags:
            if t not in VALID_TAGS:
                raise ValueError(f"Invalid tag '{t}' for {name}")

        slug = slugify(name)
        if not slug:
            raise ValueError(f"Empty slug for {name}")
        if name.lower() in seen_names or slug in seen_ids:
            skipped_dupes += 1
            continue
        seen_names.add(name.lower())
        seen_ids.add(slug)
        validated.append((slug, lifespan, item))

    print(f"Candidates loaded: {len(raw)}, unique valid: {len(validated)}, duplicates skipped: {skipped_dupes}")
    if len(validated) < 1000:
        raise RuntimeError(f"Only {len(validated)} unique historical figures available; need at least 1000.")

    validated.sort(key=lambda triple: (round(float(triple[2][13]), 3), -triple[2][9], triple[0]), reverse=True)
    top_1000 = validated[:1000]

    leader_rows = []
    tag_rows = []
    by_polity: dict[str, list[tuple[str, int]]] = {}
    by_country_era: dict[tuple[str, str], list[tuple[str, int]]] = {}
    by_cat: dict[str, list[tuple[str, int]]] = {}
    top_slugs: set[str] = set()

    for rank, (slug, lifespan, item) in enumerate(top_1000, start=1):
        (
            name, title_role, cat_id, era_id, country_id, polity, birth_place,
            lat, lon, birth_year, death_year, years_display, active_period,
            influence_score, silhouette, notable_works, summary, legacy, tags, wiki_slug,
        ) = item
        top_slugs.add(slug)
        clean_wiki = (wiki_slug or name.split(" (")[0].replace(" ", "_")).strip()
        leader_rows.append([
            slug, rank, name, title_role, cat_id, era_id, country_id, polity, birth_place,
            round(float(lat), 5), round(float(lon), 5),
            birth_year, death_year, lifespan, years_display, active_period,
            round(float(influence_score), 1), silhouette, notable_works, summary, legacy, clean_wiki,
        ])
        for t in dict.fromkeys(tags):
            tag_rows.append([slug, t])
        by_polity.setdefault(polity.lower().strip(), []).append((slug, birth_year))
        by_country_era.setdefault((country_id, era_id), []).append((slug, birth_year))
        by_cat.setdefault(cat_id, []).append((slug, birth_year))

    # Build 3-4 normalized relations per figure
    relation_rows = []
    seen_rels: set[tuple[str, str]] = set()

    def add_rel(src: str, dst: str, rel_type: str) -> None:
        if src == dst or (src, dst) in seen_rels:
            return
        seen_rels.add((src, dst))
        relation_rows.append([src, dst, rel_type])

    for slug, _lifespan, item in top_1000:
        cat_id = item[2]
        era_id = item[3]
        country_id = item[4]
        polity_key = item[5].lower().strip()
        b_yr = item[9]
        d_yr = item[10]

        # 1. Up to 2 overlapping contemporaries ranked by longest overlap, then closest influence
        overlaps = []
        for o_slug, _o_life, o_item in top_1000:
            if o_slug == slug:
                continue
            ov_start = max(b_yr, o_item[9])
            ov_end = min(d_yr, o_item[10])
            if ov_start < ov_end:
                ov_len = ov_end - ov_start
                if b_yr < 0 < d_yr and ov_start < 0 < ov_end:
                    ov_len -= 1
                if ov_len >= 15:
                    score = ov_len + (10 if o_item[2] == cat_id else 0) + o_item[13] * 0.25
                    overlaps.append((score, o_slug))
        overlaps.sort(reverse=True)
        for _, peer in overlaps[:2]:
            add_rel(slug, peer, "contemporary")

        # 2. Same polity or (country, era)
        polity_peers = [s for s, by in by_polity.get(polity_key, []) if s != slug]
        if not polity_peers:
            polity_peers = [s for s, by in by_country_era.get((country_id, era_id), []) if s != slug]
        if polity_peers:
            add_rel(slug, polity_peers[0], "same-polity")

        # 3. Intellectual peer in same category closest in birth year
        cat_peers = sorted(
            [(abs(by - b_yr), s) for s, by in by_cat.get(cat_id, []) if s != slug]
        )
        if cat_peers:
            add_rel(slug, cat_peers[0][1], "intellectual-peer")

    # Build cultural_reviews.csv for matching slugs present in top_1000
    review_rows = []
    for slug in sorted(top_slugs):
        if slug in TEXT_ONLY_SLUGS:
            reason, note = TEXT_ONLY_SLUGS[slug]
            review_rows.append([
                slug, "text-only", 0, reason, note,
                "agent-init", "2026-12-23", "Maintain text-only status per Islamic aniconic tradition.",
            ])
        elif slug in CARE_SLUGS:
            reason, note = CARE_SLUGS[slug]
            review_rows.append([
                slug, "care", 0, reason, note,
                "agent-init", "2026-12-23", "Re-check visual tone and community guidance before commissioning art.",
            ])

    write_csv(
        "leaders.csv",
        [
            "id", "rank", "name", "title_role", "category_id", "era_id", "country_id",
            "polity", "birth_place", "lat", "lon", "birth_year", "death_year",
            "lifespan_years", "years_display", "active_period", "influence_score",
            "silhouette", "notable_works", "summary", "legacy", "wikipedia_slug",
        ],
        leader_rows,
    )
    write_csv("leader_tags.csv", ["leader_id", "tag_id"], tag_rows)
    write_csv("leader_relations.csv", ["leader_id", "related_id", "relation_type"], relation_rows)
    write_csv(
        "cultural_reviews.csv",
        ["leader_id", "status", "allow_cartoon", "reason", "public_note", "reviewed_by", "reviewed_on", "revisit_note"],
        review_rows,
    )

    print(
        f"Generated {len(leader_rows)} leaders, {len(tag_rows)} tags, "
        f"{len(relation_rows)} relations, {len(review_rows)} cultural reviews."
    )


if __name__ == "__main__":
    main()
