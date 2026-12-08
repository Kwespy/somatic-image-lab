#!/usr/bin/env python3
"""Check that a reading and the public site are safe to publish."""
import argparse
import json
import posixpath
import subprocess
import sys
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit


ROOT = Path(__file__).resolve().parents[1]
DOMAIN = "https://thesomaticimagelab.kurtwespyianatos.com"
DOMAIN_HOST = urlsplit(DOMAIN).netloc


def read_file(relative, staged):
    path = ROOT / relative
    if not staged:
        if not path.exists():
            raise RuntimeError(f"Falta {relative}.")
        return path.read_text(encoding="utf-8")
    result = subprocess.run(
        ["git", "show", f":{relative}"], cwd=ROOT, text=True,
        stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
    )
    if result.returncode:
        raise RuntimeError(f"{relative} no está incluido en el commit.")
    return result.stdout


def file_exists(relative, staged):
    if not staged:
        return (ROOT / relative).is_file()
    return subprocess.run(
        ["git", "cat-file", "-e", f":{relative}"],
        cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    ).returncode == 0


class PageParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.html_attrs = {}
        self.metas = []
        self.links = []
        self.anchors = []
        self.titles = []
        self.json_ld = []
        self._title = None
        self._json = None

    def handle_starttag(self, tag, attrs):
        values = {str(key).lower(): value or "" for key, value in attrs}
        tag = tag.lower()
        if tag == "html" and not self.html_attrs:
            self.html_attrs = values
        elif tag == "meta":
            self.metas.append(values)
        elif tag == "link":
            self.links.append(values)
        elif tag == "a" and values.get("href"):
            self.anchors.append(values["href"].strip())
        elif tag == "title":
            self._title = []
        elif tag == "script" and values.get("type", "").lower() == "application/ld+json":
            self._json = []

    def handle_data(self, data):
        if self._title is not None:
            self._title.append(data)
        if self._json is not None:
            self._json.append(data)

    def handle_endtag(self, tag):
        tag = tag.lower()
        if tag == "title" and self._title is not None:
            self.titles.append("".join(self._title).strip())
            self._title = None
        elif tag == "script" and self._json is not None:
            self.json_ld.append("".join(self._json).strip())
            self._json = None


def parse_page(page):
    parser = PageParser()
    parser.feed(page)
    return parser


def expected_canonical(relative):
    if relative == "index.html":
        return DOMAIN + "/"
    return DOMAIN + "/" + relative[:-len("index.html")]


def expected_pages(items, staged):
    paths = ["index.html", "maquina-del-error/index.html"]
    if file_exists("residencia/index.html", staged):
        paths.append("residencia/index.html")
    paths.extend(f'readings/{item["slug"]}/index.html' for item in items)
    return paths


def metadata_values(parser, key, value):
    return [
        item.get("content", "").strip()
        for item in parser.metas
        if item.get(key, "").lower() == value.lower()
    ]


def target_for_href(relative, href):
    if not href or href.startswith(("#", "mailto:", "tel:", "javascript:")):
        return None
    parsed = urlsplit(href)
    if parsed.scheme and parsed.scheme not in ("http", "https"):
        return None
    if parsed.netloc and parsed.netloc != DOMAIN_HOST:
        return None
    path = unquote(parsed.path)
    if path.endswith("index.html"):
        raise RuntimeError(f"{relative} enlaza la URL no canónica {href}.")
    if not path and parsed.netloc:
        path = "/"
    if path.startswith("/"):
        target = posixpath.normpath(path.lstrip("/"))
    else:
        target = posixpath.normpath(posixpath.join(posixpath.dirname(relative), path))
    if target in ("", "."):
        target = "index.html"
    elif path.endswith("/"):
        target = posixpath.join(target, "index.html")
    if target.startswith("../"):
        raise RuntimeError(f"{relative} contiene un enlace fuera del sitio: {href}.")
    return target


def validate_page(relative, staged, require_json_ld=False):
    page = read_file(relative, staged)
    parsed = parse_page(page)
    canonical = expected_canonical(relative)

    language = parsed.html_attrs.get("lang")
    data_language = parsed.html_attrs.get("data-lang")
    if language not in {"en", "es"} or (data_language and data_language != language):
        raise RuntimeError(f"{relative} no declara un idioma inicial válido y coherente.")
    if len(parsed.titles) != 1 or not parsed.titles[0]:
        raise RuntimeError(f"{relative} debe tener un único title no vacío.")

    descriptions = metadata_values(parsed, "name", "description")
    if len(descriptions) != 1 or not descriptions[0]:
        raise RuntimeError(f"{relative} debe tener una única descripción no vacía.")

    robots = metadata_values(parsed, "name", "robots")
    if len(robots) != 1 or "index" not in robots[0].lower() or "noindex" in robots[0].lower():
        raise RuntimeError(f"{relative} debe permitir indexación explícitamente.")

    canonicals = [
        item.get("href", "").strip()
        for item in parsed.links
        if "canonical" in item.get("rel", "").lower().split()
    ]
    if canonicals != [canonical]:
        raise RuntimeError(f"Canonical incorrecto en {relative}: {canonicals!r}.")

    og_urls = metadata_values(parsed, "property", "og:url")
    if og_urls != [canonical]:
        raise RuntimeError(f"og:url incorrecto en {relative}: {og_urls!r}.")

    if require_json_ld:
        if len(parsed.json_ld) != 1:
            raise RuntimeError(f"{relative} debe tener un único bloque JSON-LD.")
        try:
            data = json.loads(parsed.json_ld[0])
        except json.JSONDecodeError as error:
            raise RuntimeError(f"JSON-LD inválido en {relative}: {error}.") from error
        page_id = data.get("mainEntityOfPage", {}).get("@id")
        if page_id != canonical:
            raise RuntimeError(f"JSON-LD no usa el canonical de {relative}.")

    for href in parsed.anchors:
        target = target_for_href(relative, href)
        if target and not file_exists(target, staged):
            raise RuntimeError(f"Enlace roto en {relative}: {href} → {target}.")


def validate_sitemap(items, staged):
    try:
        root = ET.fromstring(read_file("sitemap.xml", staged))
    except ET.ParseError as error:
        raise RuntimeError(f"sitemap.xml no es XML válido: {error}.") from error
    namespace = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    found = {node.text.strip() for node in root.findall("sm:url/sm:loc", namespace) if node.text}
    expected = {expected_canonical(path) for path in expected_pages(items, staged)}
    missing = sorted(expected - found)
    extra = sorted(found - expected)
    if missing or extra:
        raise RuntimeError(f"Sitemap desalineado. Faltan: {missing}. Sobran: {extra}.")


def check(number, staged, items=None, card=None):
    items = items or json.loads(read_file("data/readings.json", staged))
    item = next((value for value in items if int(value["number"]) == number), None)
    if not item:
        raise RuntimeError(f"El reading {number:03d} no está en data/readings.json.")

    slug = item["slug"]
    reading = f"readings/{slug}/index.html"
    page = read_file(reading, staged)
    if f"lectura / {number:03d}" not in page or f"reading / {number:03d}" not in page:
        raise RuntimeError(f"La página {number:03d} no tiene sus dos etiquetas de idioma.")
    validate_page(reading, staged, require_json_ld=True)

    card = card if card is not None else read_file("maquina-del-error/index.html", staged)
    card_link = f'../readings/{slug}/'
    if card_link not in card:
        raise RuntimeError(f"Falta la tarjeta limpia {number:03d} en Máquina de Error.")

    previous = next((value for value in items if int(value["number"]) == number - 1), None)
    if previous:
        prior = read_file(f'readings/{previous["slug"]}/index.html', staged)
        if f'../{slug}/' not in prior:
            raise RuntimeError(
                f"Falta el enlace limpio desde el reading {number - 1:03d} hacia {number:03d}."
            )


def check_site(items, staged):
    validate_sitemap(items, staged)
    for path in expected_pages(items, staged):
        validate_page(path, staged, require_json_ld=path.startswith("readings/"))


def main():
    parser = argparse.ArgumentParser(
        description="Comprueba URLs, metadatos, enlaces y sitemap antes de publicar."
    )
    parser.add_argument("number", type=int, nargs="*", help="Número de reading")
    parser.add_argument(
        "--all", action="store_true", help="Comprueba todos los readings y el sitio."
    )
    parser.add_argument(
        "--staged", action="store_true",
        help="Comprueba los archivos seleccionados para el próximo commit.",
    )
    args = parser.parse_args()

    try:
        items = json.loads(read_file("data/readings.json", args.staged))
        numbers = [int(value["number"]) for value in items] if args.all else args.number
        if not numbers:
            raise RuntimeError("Indica un número de reading o usa --all.")
        card = read_file("maquina-del-error/index.html", args.staged)
        for number in numbers:
            check(number, args.staged, items=items, card=card)
        if args.all:
            check_site(items, args.staged)
        else:
            validate_sitemap(items, args.staged)
    except (RuntimeError, json.JSONDecodeError) as error:
        print(f"PUBLICACIÓN INCOMPLETA: {error}", file=sys.stderr)
        raise SystemExit(1)

    scope = "seleccionado para publicar" if args.staged else "local"
    labels = ", ".join(f"{number:03d}" for number in numbers)
    print(f"READING {labels} — paquete {scope} completo ✓")


if __name__ == "__main__":
    main()
