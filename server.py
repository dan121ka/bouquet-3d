"""Simple local HTTP server that opens the 3D bouquet app in your browser."""

from __future__ import annotations

import functools
import http.server
import os
import socketserver
import threading
import webbrowser


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "application/javascript; charset=utf-8",
        ".mjs": "application/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".html": "text/html; charset=utf-8",
        ".mp3": "audio/mpeg",
    }

    def end_headers(self) -> None:
        if self.path.endswith((".html", ".css", ".js", ".mjs")) or self.path == "/":
            self.send_header("Cache-Control", "no-store, no-cache, must-revalidate")
        super().end_headers()

    def log_message(self, format: str, *args: object) -> None:
        return


def main() -> int:
    root = os.path.dirname(os.path.abspath(__file__))
    handler = functools.partial(QuietHandler, directory=root)
    socketserver.TCPServer.allow_reuse_address = True

    port = 8090
    httpd = None
    for candidate in range(8090, 8110):
        try:
            httpd = socketserver.TCPServer(("127.0.0.1", candidate), handler)
            port = candidate
            break
        except OSError:
            continue

    if httpd is None:
        httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
        port = httpd.server_address[1]

    url = f"http://127.0.0.1:{port}/"
    print(f"Ramo de Flores 3D activo en: {url}")
    print("Presiona Ctrl+C en esta terminal para detener el servidor.")

    threading.Timer(0.6, lambda: webbrowser.open(url)).start()
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nServidor detenido.")
    finally:
        httpd.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
