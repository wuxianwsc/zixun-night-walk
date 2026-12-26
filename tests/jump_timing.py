"""Run with python3 tests/jump_timing.py (Playwright and Chromium required)."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread

from playwright.sync_api import sync_playwright


def check(page, port):
    # Drive the audio clock independently of frame delivery, including the
    # case where a frame declares a miss before the queued input is handled.
    page.add_init_script("""
        window.song = 0;
        Object.defineProperty(HTMLMediaElement.prototype, 'currentTime', {
            get() { return song }, set(t) { song = t }
        });
        HTMLMediaElement.prototype.play = async () => {};
    """)
    page.goto(f"http://127.0.0.1:{port}/")
    page.wait_for_selector("#watch:enabled")
    page.wait_for_load_state("networkidle")
    page.click("#watch")
    page.evaluate("song = 16.1")
    page.wait_for_selector("body:not(.opening)")
    assert page.evaluate("document.querySelector('canvas').width") == 1280
    page.keyboard.press("Space")
    page.wait_for_function("__OHMYGAME_PLAYTEST__.snapshot().started")
    # Leave room for the backdated events after the playback boundary.
    page.wait_for_timeout(400)
    page.evaluate("""() => {
        song = 16 * 60 / 126;
        const early = new KeyboardEvent('keydown', {code:'Space'});
        Object.defineProperty(early, 'timeStamp', {value: performance.now()-250});
        window.dispatchEvent(early);
    }""")
    assert page.evaluate("__OHMYGAME_PLAYTEST__.snapshot().marks") == 0
    for beat, kind, delay, offset in [
        (16, "keydown", 240, 0),
        (18, "pointerdown", 240, 0),
        (20, "pointerdown", 20, 210),
    ]:
        state = page.evaluate("""async ([beat, kind, delay, offset]) => {
            song = beat * 60 / 126 + (delay + offset) / 1000;
            await new Promise(requestAnimationFrame);
            const snap = __OHMYGAME_PLAYTEST__.snapshot;
            if (snap().fallAt == null) throw Error('expected a pending fall');
            const key = kind === 'keydown';
            const event = key ? new KeyboardEvent(kind, {code:'Space'})
                              : new PointerEvent(kind, {pointerType:'touch'});
            Object.defineProperty(event, 'timeStamp', {value: performance.now()-delay});
            (key ? window : document.querySelector('canvas')).dispatchEvent(event);
            return snap();
        }""", [beat, kind, delay, offset])
        if offset == 0:
            assert state["combo"] == state["perfect"] == (beat - 14) // 2, state
            assert state.get("fallAt") is None, state
        else:
            assert state["marks"] == 2 and state["fallAt"] is not None, state


if __name__ == "__main__":
    handler = partial(SimpleHTTPRequestHandler, directory=str(Path(__file__).resolve().parents[1]))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=which("chromium"))
        errors = []
        page = browser.new_page(viewport={"width": 1280, "height": 720}, device_scale_factor=2)
        page.on("pageerror", lambda error: errors.append(str(error)))
        check(page, server.server_port)
        assert not errors, errors
        browser.close()
        server.shutdown()
        print("PASS: canvas cap, delayed keyboard and touch, combo recovery, late miss")
