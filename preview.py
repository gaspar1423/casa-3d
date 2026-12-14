"""Local preview: run `python3 preview.py`, then open http://localhost:8123

Only this computer can connect. Files are never cached, so a refresh shows the latest edit.
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *args):
        pass


class Server(ThreadingHTTPServer):
    # The browser asks for all modules at once; the default queue of 5 drops some of them.
    request_queue_size = 128


if __name__ == "__main__":
    server = Server(("127.0.0.1", 8123), partial(Handler, directory=Path(__file__).parent))
    print("Preview at http://localhost:8123 (Ctrl+C to stop)", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
