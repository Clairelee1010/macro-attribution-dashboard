from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
def read(p): return (ROOT/p).read_text(encoding="utf-8")
def test_home_uses_product_names():
    h=read("index.html")+read("hub53.js")
    for label in ["市場行情","事件預測","我的關注","代幣化資產","Web3 學堂","Prices","Predictions","Watchlist","Tokenization","Web3 School"]: assert label in h
def test_shared_navigation_uses_product_names():
    s=read("assets/navigation-core.js")
    for label in ["首頁","今日情報","市場探索","Web3 學堂","作者","代理沙盒"]: assert label in s
def test_home_ctas_are_product_facing():
    s=read("hub53.js")
    for route in ["explore.html#market","explore.html#events","explore.html#rwa","school.html"]: assert route in s
    assert "Open district" in s
def test_internal_version_identifiers_preserved():
    assert 'P01 v1.0 · NEWS-005' in read('p01/index.html')
    assert 'P02 v1.0' in read('p02/index.html')
def test_routes_unchanged():
    for r in ["p01","p02","intelligence"]: assert (ROOT/r/"index.html").exists()
    s=read("assets/research-bridge.js")
    for old,new in [("p01","market"),("p02","events"),("intelligence","market")]: assert f"['{old}','{new}']" in s
