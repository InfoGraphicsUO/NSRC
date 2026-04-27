from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import argparse
import json
import threading
import time
from urllib.request import Request, urlopen
from urllib.error import URLError, HTTPError

'''
This script can be used to test the routeviewsMap.html locally. Instead of opening with Live Server,
which will not currently display the data from the archive2.routeviews.org geojsons, please
run this following command in the terminal, making sure you have python installed and that
you are currently in the directory RouteviewsMapMB (.../nsrcwebmapdev/mapDev/RouteviewsMapMB):

python server.py

Then, open http://127.0.0.1:8080/routeviewsMap.html in your browser

If you want live reload (i.e. when you save a file ctrl+s, it reloads the site for you),
instead run this line in the terminal:

python server.py --live-reload

If you edit this python file, do note that you will have to kill the terminal to see
any changes applied. This does not apply to any other file in the directory.
'''


ROOT_DIR = Path(__file__).resolve().parent
PORT = 8080
REMOTE_GEOJSON_BASE = "https://archive2.routeviews.org/geojson"
RELOAD_CHECK_PATH = "/__reload-check"
ENABLE_LIVE_RELOAD = False
RELOAD_SCRIPT = """
<script>
(function () {
    let lastVersion = null;

    async function checkForReload() {
        try {
            const response = await fetch('/__reload-check', { cache: 'no-store' });
            const data = await response.json();

            if (lastVersion === null) {
                lastVersion = data.version;
            } else if (data.version !== lastVersion) {
                window.location.reload();
                return;
            }
        } catch (error) {
            // Ignore transient reload check failures.
        }

        setTimeout(checkForReload, 1000);
    }

    checkForReload();
})();
</script>
"""

_reload_lock = threading.Lock()
_reload_version = 0
_last_mtimes = {}


def _snapshot_mtimes():
    mtimes = {}
    for path in ROOT_DIR.rglob("*"):
        if not path.is_file():
            continue
        if ".git" in path.parts:
            continue
        try:
            mtimes[str(path)] = path.stat().st_mtime_ns
        except OSError:
            continue
    return mtimes


def _watch_files_for_changes():
    if not ENABLE_LIVE_RELOAD:
        return

    global _reload_version, _last_mtimes

    _last_mtimes = _snapshot_mtimes()

    while True:
        time.sleep(1)
        current_mtimes = _snapshot_mtimes()
        if current_mtimes != _last_mtimes:
            with _reload_lock:
                _reload_version += 1
            _last_mtimes = current_mtimes


def _html_with_reload_script(path):
    html = path.read_text(encoding="utf-8")
    if not ENABLE_LIVE_RELOAD:
        return html

    if RELOAD_SCRIPT.strip() in html:
        return html

    insertion_point = html.lower().rfind("</body>")
    if insertion_point == -1:
        return html + RELOAD_SCRIPT

    return html[:insertion_point] + RELOAD_SCRIPT + html[insertion_point:]


class RouteviewsHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT_DIR), **kwargs)

    def log_message(self, format, *args):
        if getattr(self, "path", "") == RELOAD_CHECK_PATH:
            return
        super().log_message(format, *args)

    def do_GET(self):
        if self.path == RELOAD_CHECK_PATH:
            return self._send_reload_state()

        if self.path == "/" or self.path == "/routeviewsMap.html":
            return self._send_html_with_reload(ROOT_DIR / "routeviewsMap.html")

        if self.path.endswith(".html"):
            candidate = ROOT_DIR / self.path.lstrip("/")
            if candidate.exists():
                return self._send_html_with_reload(candidate)

        if self.path == "/geojson" or self.path.startswith("/geojson/"):
            self._proxy_geojson()
            return

        return super().do_GET()

    def do_HEAD(self):
        if self.path == RELOAD_CHECK_PATH:
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            return

        if self.path == "/" or self.path == "/routeviewsMap.html":
            self.path = "/routeviewsMap.html"
            return super().do_HEAD()

        if self.path == "/geojson" or self.path.startswith("/geojson/"):
            self._proxy_geojson(head_only=True)
            return

        return super().do_HEAD()

    def _send_reload_state(self):
        with _reload_lock:
            payload = json.dumps({"version": _reload_version}).encode("utf-8")

        self.send_response(200)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def _send_html_with_reload(self, path):
        if not path.exists():
            self.send_error(404, "File not found")
            return

        html = _html_with_reload_script(path)
        payload = html.encode("utf-8")

        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def _proxy_geojson(self, head_only=False):
        suffix = self.path.removeprefix("/geojson")
        upstream_url = f"{REMOTE_GEOJSON_BASE}{suffix}"

        try:
            request = Request(
                upstream_url,
                method="HEAD" if head_only else "GET",
                headers={
                    "User-Agent": self.headers.get("User-Agent", "routeviews-map-proxy"),
                    "Accept": self.headers.get("Accept", "*/*"),
                },
            )
            with urlopen(request) as upstream_response:
                self.send_response(upstream_response.status)
                content_type = upstream_response.headers.get_content_type()
                content_charset = upstream_response.headers.get_content_charset() or "utf-8"
                self.send_header("Content-Type", f"{content_type}; charset={content_charset}")
                self.send_header("Access-Control-Allow-Origin", "*")
                self.end_headers()
                if not head_only:
                    self.wfile.write(upstream_response.read())
        except HTTPError as error:
            self.send_error(error.code, error.reason)
        except URLError as error:
            self.send_error(502, f"Proxy error: {error.reason}")


def main():
    global ENABLE_LIVE_RELOAD

    parser = argparse.ArgumentParser(description="Serve the Routeviews map locally")
    parser.add_argument(
        "--live-reload",
        action="store_true",
        help="Enable browser auto-refresh when files change",
    )
    args = parser.parse_args()
    ENABLE_LIVE_RELOAD = args.live_reload

    if ENABLE_LIVE_RELOAD:
        watcher = threading.Thread(target=_watch_files_for_changes, daemon=True)
        watcher.start()
    server = ThreadingHTTPServer(("127.0.0.1", PORT), RouteviewsHandler)
    print(f"Routeviews map server running at http://127.0.0.1:{PORT}/routeviewsMap.html")
    print(f"Proxying /geojson/* to {REMOTE_GEOJSON_BASE}")
    if ENABLE_LIVE_RELOAD:
        print("Live reload enabled: saving a file under RouteviewsMapMB will refresh the browser")
    server.serve_forever()


if __name__ == "__main__":
    main()