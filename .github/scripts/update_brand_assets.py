#!/usr/bin/env python3
"""Download/read a brand image and generate PWA icons, favicon, and/or OG share image."""

import io
import os
import re
import sys
import urllib.request
from pathlib import Path
from PIL import Image, ImageOps


def normalize_url(raw_url: str) -> str:
    url = raw_url.strip()
    m = re.search(r"drive\.google\.com/file/d/([a-zA-Z0-9_-]+)", url)
    if m:
        return f"https://drive.google.com/uc?export=download&id={m.group(1)}"
    m = re.search(r"drive\.google\.com/(?:open|uc)\?(?:[^#]*&)?id=([a-zA-Z0-9_-]+)", url)
    if m:
        return f"https://drive.google.com/uc?export=download&id={m.group(1)}"
    return url


def load_image(source: str, public_dir: Path) -> Image.Image:
    if source.startswith("http://") or source.startswith("https://"):
        url = normalize_url(source)
        req = urllib.request.Request(
            url,
            headers={"User-Agent": "Mozilla/5.0 (compatible; BrandAssetUpdater/1.0)"},
        )
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = resp.read()
        img = Image.open(io.BytesIO(data))
    else:
        rel = source.lstrip("/")
        if rel.startswith("public/"):
            rel = rel[len("public/") :]
        local_path = (public_dir / rel).resolve()
        if not str(local_path).startswith(str(public_dir.resolve())) or not local_path.is_file():
            raise FileNotFoundError(f"Local image not found: {source}")
        img = Image.open(local_path)

    img = ImageOps.exif_transpose(img)
    return img.convert("RGBA")


def center_square(img: Image.Image) -> Image.Image:
    w, h = img.size
    side = min(w, h)
    left = (w - side) // 2
    top = (h - side) // 2
    return img.crop((left, top, left + side, top + side))


def update_index_og_image(index_path: Path, og_url: str) -> None:
    html = index_path.read_text(encoding="utf-8")
    # Update og:image, twitter:image, and JSON-LD image pointing to /assets/(icon-512|og-share).png
    updated = re.sub(
        r'https://[^"\'\s]+/assets/(?:icon-512|og-share)\.png',
        og_url,
        html,
    )
    if updated != html:
        index_path.write_text(updated, encoding="utf-8")


def main() -> int:
    image_url = os.environ.get("IMAGE_URL", "").strip()
    target = os.environ.get("TARGET", "both").strip() or "both"
    site_url = os.environ.get("SITE_URL", "https://weihao-wang.web.app").strip().rstrip("/")

    if not image_url:
        print("ERROR: IMAGE_URL is required.", file=sys.stderr)
        return 1
    if target not in ("both", "og_only", "pwa_only"):
        print(f"ERROR: Invalid TARGET '{target}'.", file=sys.stderr)
        return 1

    repo_root = Path(__file__).resolve().parents[2]
    public_dir = repo_root / "public"
    assets_dir = public_dir / "assets"
    assets_dir.mkdir(parents=True, exist_ok=True)

    img = load_image(image_url, public_dir)
    sq = center_square(img)

    if target in ("both", "pwa_only"):
        sq.resize((512, 512), Image.Resampling.LANCZOS).save(assets_dir / "icon-512.png", format="PNG", optimize=True)
        sq.resize((192, 192), Image.Resampling.LANCZOS).save(assets_dir / "icon-192.png", format="PNG", optimize=True)
        sq.resize((48, 48), Image.Resampling.LANCZOS).save(assets_dir / "favicon-48.png", format="PNG", optimize=True)
        sq.resize((48, 48), Image.Resampling.LANCZOS).save(
            public_dir / "favicon.ico",
            format="ICO",
            sizes=[(48, 48), (32, 32), (16, 16)],
        )
        print("Updated PWA icons (512, 192, 48) and favicon.ico")

    if target == "both":
        update_index_og_image(public_dir / "index.html", f"{site_url}/assets/icon-512.png")
        print(f"Updated OG image URL to {site_url}/assets/icon-512.png")
    elif target == "og_only":
        sq.resize((512, 512), Image.Resampling.LANCZOS).save(assets_dir / "og-share.png", format="PNG", optimize=True)
        update_index_og_image(public_dir / "index.html", f"{site_url}/assets/og-share.png")
        print(f"Updated OG share image to {site_url}/assets/og-share.png")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
