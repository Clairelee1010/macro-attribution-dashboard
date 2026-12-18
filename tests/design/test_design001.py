from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
def read(p): return (ROOT/p).read_text(encoding="utf-8")
def test_design_scope_exists():
    for p in ["index.html","explore.html","school.html","intelligence/index.html"]:
        assert '<meta name="viewport"' in read(p)
def test_p02_soft_typography_override():
    assert "font:16px/1.65 system-ui" in read("explore.html")
    assert "font-weight:650" in read("explore.html")
def test_integrated_soft_typography_override():
    s=read("intelligence/index.html")
    assert "h1{font-weight:500" in s and ".big,.section h2,.value,.question,.prob{font-weight:500" in s
def test_home_and_p03_preview_alignment():
    assert 'href="explore.html#rwa"' in read("index.html")
    assert "function rwa()" in read("explore.html")
def test_p01_master_palette_reused():
    s=read("intelligence/index.html")
    assert "#fcfbf9" in s and "#f0eae1" in s
    assert "#f6f6fc" in read("explore.html")
