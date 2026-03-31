from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import URLError, HTTPError

'''
This script can be used to test the routeviewsMap.html locally. Instead of opening with Live Server,
which will not currently display the data from the archive2.routeviews.org geojsons, please
run this following command in the terminal, making sure you have python installed and that
you are currently in the RouteviewsMapMB:

python server.py

Then, open http://127.0.0.1:8080/routeviewsMap.html in your browser
'''


ROOT_DIR = Path(__file__).resolve().parent
PORT = 8080
REMOTE_GEOJSON_BASE = "https://archive2.routeviews.org/geojson"


class RouteviewsHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT_DIR), **kwargs)

    def do_GET(self):
        if self.path == "/" or self.path == "/routeviewsMap.html":
            self.path = "/routeviewsMap.html"
            return super().do_GET()

        if self.path == "/geojson" or self.path.startswith("/geojson/"):
            self._proxy_geojson()
            return

        return super().do_GET()

    def do_HEAD(self):
        if self.path == "/" or self.path == "/routeviewsMap.html":
            self.path = "/routeviewsMap.html"
            return super().do_HEAD()

        if self.path == "/geojson" or self.path.startswith("/geojson/"):
            self._proxy_geojson(head_only=True)
            return

        return super().do_HEAD()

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
    server = ThreadingHTTPServer(("127.0.0.1", PORT), RouteviewsHandler)
    print(f"Routeviews map server running at http://127.0.0.1:{PORT}/routeviewsMap.html")
    print(f"Proxying /geojson/* to {REMOTE_GEOJSON_BASE}")
    server.serve_forever()


if __name__ == "__main__":
    main()