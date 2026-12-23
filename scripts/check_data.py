#!/usr/bin/env python3
"""
Check data/countries.js for mistakes before you publish.

Run from the site folder:
    python scripts/check_data.py

It reports missing fields, wrong types, broken-looking links, duplicate ids,
PR/citizenship years that look reversed, and how many facts are still approximate.
Exit code 1 means something must be fixed.
"""
import json
import re
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data" / "countries.js"
CALC = ROOT / "data" / "calculator.js"
BANGLA = ROOT / "data" / "countries-bn.js"
BN_FIELDS = ["name", "tuition", "funds", "work", "post", "pr", "cit", "dual", "changes", "schol", "visa", "conf"]

TEXT_FIELDS = ["id", "name", "region", "tuition", "funds", "work", "post", "pr", "cit", "dual",
               "changes", "schol", "visa", "conf", "checked", "src", "verify"]
STALE_DAYS = 180
INT_FIELDS = {"tb": (0, 3), "lb": (1, 3), "en": (1, 2), "psm": (0, 60), "hrs": (0, 40)}
YEAR_FIELDS = ["prY", "citY"]  # number or null
BOOL_FIELDS = ["cold", "muslim", "renounce", "scholStrong"]
REGIONS = {"Europe", "Americas", "Asia", "Middle East", "Oceania"}
DIST = {"asia", "me", "far"}


def load_js_object(path):
    text = path.read_text(encoding="utf-8")
    start, end = text.index("{"), text.rindex("}")
    return json.loads(text[start:end + 1])


def numbers(text):
    """All numbers in a text, Bangla or English digits, so a translation can be compared."""
    text = text.translate(str.maketrans("০১২৩৪৫৬৭৮৯", "0123456789"))
    return sorted(n.strip(".,").replace(",", "") for n in re.findall(r"\d[\d,.]*", text))


def check_bangla(countries, errors, warnings):
    try:
        bangla = load_js_object(BANGLA)
    except Exception as exc:  # noqa: BLE001
        errors.append(f"countries-bn.js could not be read: {exc}")
        return
    used = set()
    for c in countries:
        for text in [c.get(f) for f in BN_FIELDS] + list(c.get("arrive") or []):
            if not isinstance(text, str) or text in used:
                continue
            used.add(text)
            if text not in bangla:
                warnings.append(f"{c.get('name')}: no Bangla yet for \"{text}\" (shown in English)")
            # "million" becomes lakh or crore in Bangla, so those numbers differ on purpose
            elif "million" not in text and numbers(text) != numbers(bangla[text]):
                warnings.append(f"{c.get('name')}: numbers differ between \"{text}\" and \"{bangla[text]}\"")
    old = [k for k in bangla if k not in used]
    if old:
        warnings.append(f"countries-bn.js: {len(old)} line(s) no longer used, safe to delete: " + "; ".join(old[:5]))


def main():
    errors, warnings = [], []
    try:
        data = load_js_object(DATA)
    except Exception as exc:  # noqa: BLE001
        print(f"ERROR: could not read {DATA.name}: {exc}")
        print("Tip: the part after 'window.DISHA_DATA =' must be valid JSON (double quotes, no trailing commas).")
        return 1

    countries = data.get("countries", [])
    stale = []
    ids = set()
    approx = 0
    for i, c in enumerate(countries):
        label = c.get("name") or f"row {i + 1}"
        for f in TEXT_FIELDS:
            if not isinstance(c.get(f), str) or not c.get(f).strip():
                errors.append(f"{label}: '{f}' is missing or empty")
        for f, (lo, hi) in INT_FIELDS.items():
            v = c.get(f)
            if not isinstance(v, int) or not lo <= v <= hi:
                errors.append(f"{label}: '{f}' must be a whole number from {lo} to {hi} (got {v!r})")
        for f in YEAR_FIELDS:
            v = c.get(f)
            if v is not None and (not isinstance(v, int) or not 1 <= v <= 40):
                errors.append(f"{label}: '{f}' must be a year number or null (got {v!r})")
        for f in BOOL_FIELDS:
            if not isinstance(c.get(f), bool):
                errors.append(f"{label}: '{f}' must be true or false")
        if c.get("bdDual") not in (True, False, None):
            errors.append(f"{label}: 'bdDual' must be true, false or null")
        if c.get("region") not in REGIONS:
            errors.append(f"{label}: region must be one of {sorted(REGIONS)}")
        if c.get("dist") not in DIST:
            errors.append(f"{label}: dist must be one of {sorted(DIST)}")
        if not isinstance(c.get("arrive"), list) or not c.get("arrive"):
            errors.append(f"{label}: 'arrive' must be a list of first steps")
        for f in ("src", "verify"):
            if isinstance(c.get(f), str) and not c[f].startswith("https://"):
                warnings.append(f"{label}: '{f}' should start with https://")
        try:
            age = (date.today() - date.fromisoformat(c.get("checked", ""))).days
            if age < -1:
                errors.append(f"{label}: 'checked' is in the future ({c['checked']})")
            elif age > STALE_DAYS:
                stale.append(label)
        except (TypeError, ValueError):
            errors.append(f"{label}: 'checked' must be a date like 2026-12-23")
        if c.get("id") in ids:
            errors.append(f"{label}: duplicate id '{c.get('id')}'")
        ids.add(c.get("id"))
        if c.get("prY") and c.get("citY") and c["citY"] < c["prY"]:
            warnings.append(f"{label}: passport year ({c['citY']}) is before PR year ({c['prY']}); check this is right")
        blob = " ".join(str(c.get(f, "")) for f in TEXT_FIELDS)
        approx += blob.count("approx") + blob.count("verify") + blob.count("[")

    # calculator currencies must have a rate
    try:
        calc = load_js_object(CALC)
        for cid, cfg in calc.items():
            if cid not in ids:
                errors.append(f"calculator.js: '{cid}' is not a country id")
            if cfg.get("cur") not in data.get("rates", {}):
                errors.append(f"calculator.js: no exchange rate for {cfg.get('cur')} in countries.js 'rates'")
            for f in ("tuition", "living"):
                if not isinstance(cfg.get(f), (int, float)) or cfg[f] < 0:
                    errors.append(f"calculator.js: {cid} '{f}' must be a number")
        missing = [c["name"] for c in countries if c.get("id") not in calc]
        if missing:
            warnings.append("not in the Step 1 calculator yet: " + ", ".join(missing))
    except Exception as exc:  # noqa: BLE001
        errors.append(f"calculator.js could not be read: {exc}")

    check_bangla(countries, errors, warnings)

    if stale:
        warnings.append(f"last checked over {STALE_DAYS} days ago: " + ", ".join(stale))

    print(f"{len(countries)} countries")
    print(f"{approx} places still marked approx./verify/[placeholder]")
    for w in warnings:
        print("WARNING:", w)
    for e in errors:
        print("ERROR:  ", e)
    print("OK" if not errors else f"{len(errors)} error(s) to fix")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
