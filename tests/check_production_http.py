#!/usr/bin/env python3
"""Check an already-running production nginx container; no external form requests."""
import argparse
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import urllib.error
import urllib.request

ROOT = Path(__file__).resolve().parents[1]


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def check(base):
    opener = urllib.request.build_opener(NoRedirect)
    checks = []

    def get(path, host="www.usable.dev"):
        request = urllib.request.Request(base.rstrip("/") + path, headers={"Host": host})
        try:
            with opener.open(request, timeout=15) as response:
                return response.status, response.headers, response.read()
        except urllib.error.HTTPError as error:
            return error.code, error.headers, error.read()

    public = ["/healthz", "/explore/", "/explore/fo/", "/explore/da/", "/explore/guide.js", "/explore/host.webp", "/explore/site.css", "/", "/fo/", "/da/", "/privacy", "/fo/privacy", "/pricing", "/fo/subscription-terms", "/blog/connect-an-ai-agent-to-usable-with-auth-md", "/assets/home/fonts/Outfit-VariableFont_wght.ttf", "/assets/home/usable-media-kit-v1.1.zip", "/.well-known/microsoft-identity-association.json", "/docs/evidence/auth-md/auth-md-guide-mobile.png"]
    for path in public:
        status, headers, body = get(path)
        assert status == 200, (path, status)
        checks.append({"path": path, "status": status, "type": headers.get("Content-Type")})
    for lang, path in [("en", "/"), ("en", "/en/"), ("fo", "/fo/"), ("da", "/da/")]:
        status, headers, body = get(path)
        assert f'<html lang="{lang}"'.encode() in body, path
        assert headers.get("Cache-Control") == "no-cache", path
    assert get("/en/?utm_source=vilt")[2] == get("/")[2]
    checks.append({"path": "/en/", "status": 200, "language": "en"})
    policies = ["terms-of-service", "privacy-policy", "fulfillment-policy"]
    for path in ["/flowcore", *["/flowcore/" + name for name in policies]]:
        status, _, body = get(path)
        assert status == 200 and f'href="https://www.usable.dev{path}"'.encode() in body, path
        checks.append({"path": path, "status": status})
    for host in ["flowcore.com", "www.flowcore.com"]:
        for old, new in [("/", ""), ("/index.html", ""), *[("/" + name + ".html", "/" + name) for name in policies]]:
            query = "?utm_source=old%20site&v=1"
            status, headers, _ = get(old + query, host)
            assert status == 308 and headers["Location"] == "https://www.usable.dev/flowcore" + new + query, (host, old)
            checks.append({"host": host, "path": old, "status": status})
        for path, mime in [("/sw.js", "javascript"), ("/public/images/flowcore-og-image.webp", "image/webp")]:
            status, headers, body = get(path, host)
            assert status == 200 and mime in headers["Content-Type"], (host, path)
            if path == "/sw.js":
                assert b"registration.unregister()" in body
            checks.append({"host": host, "path": path, "status": status})
        assert get("/unrelated", host)[0] == 404
    private = ["/explore/server.cjs", "/explore/runtime.cjs", "/guide/ask", "/guide/company", "/concepts/halo/", "/.env.local", "/.git/config", "/AGENTS.md", "/opendesign/index.html", "/homepage/en.html", "/build/homepage.js", "/dist/index.html", "/package.json", "/tmp/private-test", "/scripts/dev_server.py", "/scripts/validate-clearhaus-compliance.js"]
    for path in private:
        status, _, _ = get(path)
        assert status == 404, (path, status)
        checks.append({"path": path, "status": status, "private": True})
    redirects = [
        ("/?utm_source=launch", "usable.dev", "https://www.usable.dev/?utm_source=launch"),
        ("/?utm_source=launch", "www.usable.fo", "https://www.usable.dev/fo/?utm_source=launch"),
        ("/fo/privacy?test=1", "www.usable.fo", "https://www.usable.dev/fo/privacy?test=1"),
        ("/brand-kit?test=1", "www.usable.dev", "/?test=1#brand-guide"),
        ("/fo/media-kit?test=1", "www.usable.dev", "/fo/?test=1#brand-guide"),
        ("/da/brand-kit", "www.usable.dev", "/da/#brand-guide"),
        ("/fo?utm_source=launch", "www.usable.dev", "/fo/?utm_source=launch"),
        ("/da?utm_source=launch", "www.usable.dev", "/da/?utm_source=launch"),
        ("/index.html?x=1", "www.usable.dev", "/?x=1"),
        ("/fo/index.html?x=1", "www.usable.dev", "/fo/?x=1"),
        ("/da/index.html?x=1", "www.usable.dev", "/da/?x=1"),
    ]
    for path, host, expected in redirects:
        status, headers, _ = get(path, host)
        assert status in (301, 302, 308) and headers.get("Location") == expected, (path, status, headers.get("Location"), expected)
        checks.append({"path": path, "host": host, "status": status, "location": headers.get("Location")})
    _, _, kit = get("/assets/home/usable-media-kit-v1.1.zip")
    assert hashlib.sha256(kit).hexdigest() == hashlib.sha256((ROOT / "assets/home/usable-media-kit-v1.1.zip").read_bytes()).hexdigest()
    return {"checkedAt": datetime.now(timezone.utc).isoformat(), "result": "pass", "base": base, "checks": checks, "publicKitExact": True}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("base")
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    report = check(args.base)
    if args.output:
        args.output.write_text(json.dumps(report, indent=2) + "\n")
    print(json.dumps({"result": report["result"], "checks": len(report["checks"]), "base": args.base, "publicKitExact": True}))
