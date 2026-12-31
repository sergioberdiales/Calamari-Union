"""Publica solo recuentos y códigos del catálogo. No guarda las respuestas."""
import datetime as dt
import json
import os
import re
import time
from collections import Counter
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import urlencode
from urllib.request import Request, urlopen
from zoneinfo import ZoneInfo

MADRID = ZoneInfo("Europe/Madrid")
SITES = {"publico": "calamari-union", "grupo": "calamari-union-grupo"}
SECTIONS = set("inicio grupo discografia extranos grabacion diseno archivo laboratorio historia letra arpegio analisis habitacion-210 zona cuaderno notes notas-grabacion telaranas".split())


def query(site, resource, **args):
    url = f"https://{site}.goatcounter.com/api/v0/stats/{resource}?{urlencode(args, doseq=True)}"
    token = os.environ["GOATCOUNTER_STATS"]
    if not token:
        raise RuntimeError("Falta configurar GOATCOUNTER_STATS")
    req = Request(url, headers={"Authorization": "Bearer " + token.strip(), "Accept": "application/json", "User-Agent": "Calamari-Union statistics", "Content-Type": "application/json"})
    time.sleep(.35)
    try:
        with urlopen(req, timeout=20) as res:
            return json.load(res)
    except HTTPError as error:
        # Only report a short, redacted diagnostic, never headers or full responses.
        message = error.read(300).decode(errors="replace").replace(token.strip(), "[redacted]")
        message = re.sub(r"[a-zA-Z0-9_-]{16,}", "[redacted]", message)
        raise RuntimeError(f"{site} {resource} HTTP {error.code} {message!r}") from None


def period(site, start, end, tracks):
    dates = dict(start=start.isoformat(), end=end.isoformat())
    total = query(site, "total", **dates)
    days = {row["day"][:10]: row["daily"] for row in total.get("stats") or []}
    places = query(site, "locations", **dates, limit=100)
    countries = Counter()
    for row in places.get("stats") or []:
        code = str(row.get("id", "")).upper().split("-")[0]
        countries[code if re.fullmatch("[A-Z]{2}", code) else "ZZ"] += row["count"]
    sections, plays, desk = Counter(), Counter(), Counter()
    excluded = []
    preview = 0
    while True:
        data = query(site, "hits", **dates, limit=100, exclude_paths=excluded)
        for hit in data.get("hits") or []:
            excluded.append(hit["path_id"])
            path = hit["path"].strip("/").split("/")
            count = hit["count"]
            if path[0] == "vista-previa":
                path = path[1:]
                if not hit.get("event"):
                    preview += count
            if len(path) == 2 and path[1] in tracks and path[0] in ("escucha", "mesa"):
                (plays if path[0] == "escucha" else desk)[path[1]] += count
            elif path and path[0] in SECTIONS and not hit.get("event"):
                sections[path[0]] += count
        if not data.get("more"):
            break
        if not data.get("hits") or len(excluded) != len(set(excluded)) or len(excluded) > 500:
            raise RuntimeError("Paginación incompleta")
    return dict(visits=total["total"], days=days, countries=countries, sections=sections,
                plays=plays, desk=desk, preview=preview)


def main():
    tracks = {t["id"] for t in json.loads(Path("album.json").read_text())}
    now = dt.datetime.now(MADRID)
    day = now.replace(hour=0, minute=0, second=0, microsecond=0)
    end = now.replace(minute=0, second=0, microsecond=0) + dt.timedelta(hours=1)
    result = {"updated": now.isoformat(timespec="seconds")}
    for audience, site in SITES.items():
        result[audience] = {n: period(site, day - dt.timedelta(days=n-1), end, tracks) for n in (1, 7, 30)}
    Path("resumen.json").write_text(json.dumps(result, separators=(",", ":")))


if __name__ == "__main__":
    main()
