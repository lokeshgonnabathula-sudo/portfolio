"""Build a static site from the Flask application for GitHub Pages."""

from pathlib import Path
import shutil

from app import app

OUTPUT_DIR = Path("_site")


def build() -> None:
    """Render the Flask index route and copy static assets into _site/."""
    if OUTPUT_DIR.exists():
        shutil.rmtree(OUTPUT_DIR)
    OUTPUT_DIR.mkdir(parents=True)

    with app.test_client() as client:
        response = client.get("/")
        if response.status_code != 200:
            raise RuntimeError(f"Unexpected status code: {response.status_code}")
        html = response.get_data(as_text=True)

    # Convert root-relative /static/ paths to relative paths for GitHub Pages subpaths.
    html = html.replace('href="/static/', 'href="static/').replace('src="/static/', 'src="static/')
    (OUTPUT_DIR / "index.html").write_text(html, encoding="utf-8")
    shutil.copytree("static", OUTPUT_DIR / "static")
    (OUTPUT_DIR / ".nojekyll").write_text("", encoding="utf-8")


if __name__ == "__main__":
    build()
