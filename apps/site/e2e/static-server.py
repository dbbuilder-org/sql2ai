"""Serve the static export for E2E tests the way Render does: directory index files, and 404.html for unknown paths.

python3 -m http.server answers unknown paths with Python's own error page, so tests of the site's 404 page would pass
against the wrong page. It also lists a directory that has no index.html, which Render never does; that is a 404 here
too. The server listens on 127.0.0.1 only.
"""
import functools
import http.server
import sys
from pathlib import Path

port, root = int(sys.argv[1]), Path(sys.argv[2]).resolve()


class Handler(http.server.SimpleHTTPRequestHandler):
    def list_directory(self, path):
        self.send_error(404)
        return None

    def send_error(self, code, message=None, explain=None):
        page = root / '404.html'
        if code != 404 or not page.is_file():
            return super().send_error(code, message, explain)
        body = page.read_bytes()
        self.send_response(404)
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        if self.command != 'HEAD':
            self.wfile.write(body)


http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Handler, directory=str(root))).serve_forever()
