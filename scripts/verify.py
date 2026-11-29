"""Check the generated release directory offline, including fragments and crawlability."""
from collections import Counter, deque
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit, unquote
from xml.etree import ElementTree
import json

ROOT = Path(__file__).resolve().parents[1] / "dist"
ORIGIN = "https://sportnovation.com"


class Page(HTMLParser):
    def __init__(self, file):
        super().__init__()
        self.tags = []
        self.ids = set()
        self.links = []
        self.schema = []
        self.title = ""
        self.capture = None
        self.feed(file.read_text())

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        self.tags.append((tag, attrs))
        if "id" in attrs:
            assert attrs["id"] not in self.ids, attrs["id"]
            self.ids.add(attrs["id"])
        if tag == "title":
            self.capture = "title"
        if tag == "script" and attrs.get("type") == "application/ld+json":
            self.capture = "schema"
        if tag == "a":
            self.links.append(attrs["href"])

    def handle_endtag(self, tag):
        if tag in ("title", "script"):
            self.capture = None

    def handle_data(self, data):
        if self.capture == "title":
            self.title += data
        if self.capture == "schema":
            self.schema.extend(json.loads(data)["@graph"])

    def meta(self, name):
        values = [a["content"] for tag, a in self.tags if tag == "meta" and (a.get("name") or a.get("property")) == name]
        assert len(values) == 1 and values[0], name
        return values[0]


def route(file):
    if file.name == "index.html":
        relative = file.parent.relative_to(ROOT).as_posix()
        return "/" if relative == "." else f"/{relative}/"
    return "/" + file.relative_to(ROOT).as_posix()


pages = {route(f): Page(f) for f in ROOT.rglob("*.html")}
assert pages and "/" in pages
indexable = set()
descriptions, titles = [], []
for url, page in pages.items():
    assert sum(tag == "h1" for tag, _ in page.tags) == 1, url
    assert any(tag == "html" and a.get("lang") == "en" for tag, a in page.tags), url
    assert page.title and page.schema and page.meta("og:title") and page.meta("og:image"), url
    assert page.meta("og:url") == ORIGIN + url, url
    assert len(page.schema) >= 3, url
    if url not in ("/404.html", "/search/"):
        assert "noindex" not in page.meta("robots"), url
        assert [a.get("href") for tag, a in page.tags if tag == "link" and a.get("rel") == "canonical"] == [ORIGIN + url], url
        indexable.add(url)
        titles.append(page.title)
        descriptions.append(page.meta("description"))
    else:
        assert "noindex" in page.meta("robots"), url
    for tag, a in page.tags:
        if tag == "img":
            assert a.get("alt") and a.get("width") and a.get("height"), (url, a)
        if tag in ("img", "script", "link","source"):
            asset = a.get("src") or a.get("srcset") or a.get("href", "")
            if asset.startswith("/"):
                assert (ROOT / asset[1:]).is_file(), (url, asset)
    for href in page.links:
        target = urlsplit(urljoin(ORIGIN + url, href))
        if target.netloc != "sportnovation.com":
            continue
        assert target.path in pages, (url, href)
        if target.fragment:
            assert unquote(target.fragment) in pages[target.path].ids, (url, href)

for values in (titles, descriptions):
    assert not [v for v, n in Counter(values).items() if n > 1], "Duplicate metadata"
sitemap = [loc.text for loc in ElementTree.parse(ROOT / "sitemap.xml").findall(".//{http://www.sitemaps.org/schemas/sitemap/0.9}loc")]
assert len(sitemap) == len(set(sitemap))
assert set(sitemap) == {ORIGIN + u for u in indexable}
robots = (ROOT / "robots.txt").read_text()
assert "User-agent: *" in robots and "Allow: /" in robots and f"Sitemap: {ORIGIN}/sitemap.xml" in robots

queue, reached = deque(["/"]), {"/"}
while queue:
    url = queue.popleft()
    for href in pages[url].links:
        u = urlsplit(urljoin(ORIGIN + url, href))
        if u.netloc == "sportnovation.com" and u.path in pages and u.path not in reached:
            reached.add(u.path)
            queue.append(u.path)
assert indexable <= reached, indexable - reached
print(f"{len(pages)} HTML pages, {len(indexable)} canonical sitemap URLs, {sum(len(p.links) for p in pages.values())} links checked. Metadata, fragments, assets, JSON-LD and crawl paths passed.")
