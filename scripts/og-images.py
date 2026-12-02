#!/usr/bin/env python3
"""Draws the share images (public/og/<name>.png, 1200 x 630): one per page in the sitemap, from the
page's own headline, on two lines centred at the foot, in the site's type on its blue, the mark behind.

They are pictures of the pages' words, so redraw them when a headline changes:

    npm run build && npm run start        # or: npm run dev
    python3 scripts/og-images.py          # needs: pip install playwright && playwright install chromium

Options: --base http://localhost:3000   the running site to read the headlines from
         --chrome /path/to/chrome       a Chrome to draw with, instead of Playwright's own
         --ground blue|night            the card's ground: blue with the mark behind (default), or night
         --out some/folder              draw somewhere else, to compare, instead of public/og

Each page's metadata names its image by the same rule as `name_of` below (content/site.ts > shareImage).
"""
import argparse
import html
import pathlib
import re
import urllib.request

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
FONT = ROOT / "src/app/fonts/untitled-sans-regular.woff2"
OUT = ROOT / "public/og"
SKIP = {"/support", "/privacy", "/terms"}

MARK = "M15.321 -11.924C17.866 -7.551 20.933 -3.835 24.200 -0.963C23.245 0.153 22.084 1.125 20.742 1.906C14.156 5.740 5.709 3.508 1.875 -3.079C-1.958 -9.665 0.273 -18.112 6.860 -21.946C8.048 -22.637 9.297 -23.131 10.569 -23.431C11.506 -19.665 13.097 -15.745 15.321 -11.924ZM22.216 -45.008C23.408 -37.629 26.267 -29.641 30.772 -21.901C35.571 -13.654 41.539 -6.894 47.783 -2.144C46.888 -0.083 45.538 1.551 43.735 2.600C39.178 5.252 32.805 3.548 26.846 -1.224C30.126 -6.065 30.550 -12.549 27.412 -17.941C24.169 -23.513 18.034 -26.354 12.015 -25.661C10.290 -33.878 11.858 -40.970 16.728 -43.804C18.357 -44.752 20.218 -45.144 22.216 -45.008ZM74.624 -47.424C86.519 -26.986 86.722 -4.925 75.078 1.852C68.298 5.799 58.996 3.693 50.062 -2.823C52.275 -9.742 50.651 -19.815 45.142 -29.280C39.454 -39.053 31.157 -45.546 23.882 -46.730C22.238 -58.321 24.943 -68.049 32.003 -72.158C43.647 -78.935 62.729 -67.861 74.624 -47.424Z"


def name_of(path: str) -> str:
    """/ -> home, /for/athletes -> for-athletes, /compare/habit-tracker -> compare-habit-tracker."""
    return path.strip("/").replace("/", "-") or "home"


def text_of(markup: str) -> str:
    return html.unescape(re.sub(r"<[^>]+>", "", markup.replace("<!-- -->", ""))).strip()


def read(url: str) -> str:
    with urllib.request.urlopen(url) as response:
        return response.read().decode("utf-8")


def card_of(page: str) -> tuple[str, list[str]]:
    """A page's label (its eyebrow, else what its title says it is) and its headline, line by line."""
    h1 = re.search(r"<h1[^>]*>(.*?)</h1>", page, re.S)
    if not h1:
        raise ValueError("no <h1>")
    lines = [text_of(part) for part in re.split(r"<br[^>]*>", h1.group(1))]
    lines = [re.sub(r"\s+", " ", line) for line in lines if line.strip()]
    before = page[: h1.start()]
    eyebrow = re.findall(r'<p class="text-sm text-blue-text">(.*?)</p>', before[before.rfind("<main") :], re.S)
    title = text_of(re.search(r"<title>(.*?)</title>", page, re.S).group(1))
    if eyebrow:
        label = text_of(eyebrow[-1])
    elif " — " in title:
        label = title.split(" — ", 1)[1]
    else:
        label = title.split(":", 1)[0]
    return label, lines


def two_lines(lines: list[str]) -> list[str]:
    """The headline on two lines, always: a headline set on one is broken after "vs", else at the space
    nearest its middle that doesn't leave a small word hanging; one set on more is run together first."""
    if len(lines) == 2:
        return lines
    words = " ".join(lines).split(" ")
    if len(words) < 2:
        return lines
    if "vs" in words[:-1]:
        cut = words.index("vs") + 1
    else:
        total = len(" ".join(words))
        hanging = {"a", "an", "the", "of", "to", "and", "or", "in", "on", "for"}
        cuts = [i for i in range(1, len(words)) if words[i - 1].lower() not in hanging] or list(range(1, len(words)))
        cut = min(cuts, key=lambda i: abs(len(" ".join(words[:i])) - total / 2))
    return [" ".join(words[:cut]), " ".join(words[cut:])]


# The two grounds a card can be drawn on: the site's night, or its blue with the mark large behind.
GROUNDS = {
    "night": {
        "ground": "#0f1115",
        "ink": "#ecece8",
        "label": "#8ea4ff",
        "rings": (
            ("E", "border:1.5px solid #2f5bff;background:#1f2a52;color:#8ea4ff"),
            ("S", "border:1.5px solid #2f5bff;background:#2f5bff;color:#fff"),
            ("P", "border:1.5px solid #ecece866;color:#ecece899"),
        ),
        "mark": "",
    },
    "blue": {
        "ground": "#2f5bff",
        "ink": "#ffffff",
        "label": "#ffffffcc",
        "rings": (
            # All three alike here: a white ring, lightly filled.
            ("E", "border:1.5px solid #fff;background:#ffffff33;color:#fff"),
            ("S", "border:1.5px solid #fff;background:#ffffff33;color:#fff"),
            ("P", "border:1.5px solid #fff;background:#ffffff33;color:#fff"),
        ),
        # As on the site's blue tiles: the mark, large and faint. On the card's right, centred top to
        # bottom and a little taller than the card, so it runs off the top, bottom and right edges.
        "mark": '<svg viewBox="-1.958 -78.935 88.68 84.734" fill="#161a22" style="position:absolute;top:50%;right:-90px;width:760px;height:auto;transform:translateY(-50%);opacity:0.12"><path d="{MARK}"/></svg>',
    },
}


def card_html(label: str, lines: list[str], ground: str = "blue") -> str:
    look = GROUNDS[ground]
    # Each line stays whole; the type starts at its largest and main() steps it down until both fit.
    headline = "".join(f'<span style="display:block;white-space:nowrap">{html.escape(line)}</span>' for line in two_lines(lines))
    rings = "".join(
        f'<span style="display:inline-flex;width:44px;height:44px;align-items:center;justify-content:center;border-radius:999px;'
        f'box-sizing:border-box;font-size:20px;{ring}">{letter}</span>'
        for letter, ring in look["rings"]
    )
    backdrop = look["mark"].replace("{MARK}", MARK)
    return f"""<!doctype html><meta charset="utf-8"><style>
@font-face {{ font-family: "Untitled Sans"; src: url("{FONT.as_uri()}") format("woff2"); font-weight: 400; }}
html, body {{ margin: 0; }}
body {{ width: 1200px; height: 630px; box-sizing: border-box; padding: 64px 72px; background: {look["ground"]}; color: {look["ink"]};
  position: relative; overflow: hidden;
  font-family: "Untitled Sans", system-ui, sans-serif; font-weight: 400; -webkit-font-smoothing: antialiased;
  display: flex; flex-direction: column; justify-content: space-between; }}
</style>
{backdrop}
<div style="position:relative;display:flex;align-items:center;justify-content:space-between">
  <div style="display:flex;align-items:center;gap:16px;font-size:30px;letter-spacing:-0.02em">
    <svg viewBox="-1.958 -78.935 88.68 84.734" fill="currentColor" style="width:40px;height:auto"><path d="{MARK}"/></svg>inCordo
  </div>
  <div style="display:flex;gap:10px">{rings}</div>
</div>
<div style="position:relative;text-align:center">
  <div style="font-size:28px;color:{look["label"]};letter-spacing:-0.01em">{html.escape(label)}</div>
  <div id="headline" style="margin-top:20px;font-size:92px;line-height:1.03;letter-spacing:-0.045em">{headline}</div>
</div>"""


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--base", default="http://localhost:3000")
    parser.add_argument("--chrome", default=None)
    parser.add_argument("--ground", choices=sorted(GROUNDS), default="blue")
    parser.add_argument("--out", default=str(OUT), help="where the images go (default: public/og)")
    args = parser.parse_args()
    base = args.base.rstrip("/")

    paths = [re.sub(r"^https?://[^/]+", "", loc) or "/" for loc in re.findall(r"<loc>(.*?)</loc>", read(f"{base}/sitemap.xml"))]
    paths = [path for path in paths if path not in SKIP]
    out = pathlib.Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    scratch = out / ".card.html"
    with sync_playwright() as play:
        browser = play.chromium.launch(executable_path=args.chrome) if args.chrome else play.chromium.launch()
        tab = browser.new_page(viewport={"width": 1200, "height": 630}, device_scale_factor=1)
        for path in paths:
            label, lines = card_of(read(base + path))
            scratch.write_text(card_html(label, lines, args.ground), encoding="utf-8")
            tab.goto(scratch.as_uri())
            tab.evaluate("document.fonts.ready")
            # Down from 92px, two at a time, until the longer line is inside the card's margins.
            tab.evaluate(
                """() => { const h = document.getElementById('headline'); let size = 92;
                   const wide = () => Math.max(...[...h.children].map((line) => line.scrollWidth));
                   while (size > 48 && wide() > h.clientWidth) { size -= 2; h.style.fontSize = size + 'px'; } }"""
            )
            tab.screenshot(path=str(out / f"{name_of(path)}.png"))
            print(f"{name_of(path)}.png  {label} | {' / '.join(lines)}")
        browser.close()
    scratch.unlink()


if __name__ == "__main__":
    main()
