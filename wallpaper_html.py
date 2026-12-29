"""Gazparium come sfondo animato del desktop (Windows).

  python wallpaper_html.py --setup   finestra normale, per preparare l'acquario
  python wallpaper_html.py           acquario come sfondo, cliccabile col mouse
"""
import ctypes
import functools
import http.server
import json
import os
import shutil
from ctypes import wintypes
from pathlib import Path
import socketserver
import sys
import threading
import time
import traceback
import urllib.request

# Evita che l'animazione si fermi quando Windows considera la finestra "coperta"
os.environ["WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS"] = (
    "--disable-features=CalculateNativeWinOcclusion "
    # non rallentare la pagina quando sta dietro le altre finestre
    "--disable-background-timer-throttling --disable-renderer-backgrounding "
    "--disable-backgrounding-occluded-windows "
    # prova: non aspettare il segnale dello schermo (il limite resta FPS)
    "--disable-gpu-vsync --disable-frame-rate-limit "
    # usa la GPU per disegnare; sui portatili con due schede sceglie la piu' potente
    "--ignore-gpu-blocklist --enable-gpu-rasterization --force_high_performance_gpu"
)

import webview

# Porta fissa: il salvataggio (localStorage) dipende dall'indirizzo della pagina
PORT = 8765
TITLE = "HTMLWallpaperHost"
LAYERED = True  # prova False se dietro le icone va a scatti (se sparisce, rimetti True)
STORAGE = Path(os.environ["LOCALAPPDATA"]) / "GazpariumWallpaper"

user32 = ctypes.windll.user32
user32.SetProcessDPIAware()  # dimensioni corrette anche con scala 125%/150%

H = wintypes.HWND
user32.FindWindowW.restype = H
user32.FindWindowW.argtypes = [wintypes.LPCWSTR, wintypes.LPCWSTR]
user32.FindWindowExW.restype = H
user32.FindWindowExW.argtypes = [H, H, wintypes.LPCWSTR, wintypes.LPCWSTR]
user32.SetParent.restype = H
user32.SetParent.argtypes = [H, H]
user32.SetWindowPos.argtypes = [H, H, ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_int, wintypes.UINT]
user32.GetWindowLongW.argtypes = [H, ctypes.c_int]
user32.SetWindowLongW.argtypes = [H, ctypes.c_int, wintypes.LONG]
user32.SetLayeredWindowAttributes.argtypes = [H, wintypes.COLORREF, wintypes.BYTE, wintypes.DWORD]
user32.SendMessageTimeoutW.argtypes = [H, wintypes.UINT, wintypes.WPARAM, wintypes.LPARAM,
                                       wintypes.UINT, wintypes.UINT, ctypes.c_void_p]


user32.WindowFromPoint.restype = H
user32.WindowFromPoint.argtypes = [wintypes.POINT]
user32.GetAncestor.restype = H
user32.GetAncestor.argtypes = [H, wintypes.UINT]
user32.GetClassNameW.argtypes = [H, wintypes.LPWSTR, ctypes.c_int]
user32.GetCursorPos.argtypes = [ctypes.POINTER(wintypes.POINT)]
user32.GetWindowRect.argtypes = [H, ctypes.POINTER(wintypes.RECT)]
user32.GetForegroundWindow.restype = H
user32.IsZoomed.argtypes = [H]


def work_area():
    """Schermo principale senza la barra delle applicazioni."""
    r = wintypes.RECT()
    user32.SystemParametersInfoW(0x0030, 0, ctypes.byref(r), 0)
    return r


def over_desktop(point):
    hwnd = user32.WindowFromPoint(point)
    name = ctypes.create_unicode_buffer(64)
    user32.GetClassNameW(user32.GetAncestor(hwnd, 2), name, 64)
    return name.value in ("Progman", "WorkerW")


def desktop_covered():
    """Vero se la finestra in primo piano e' massimizzata o a tutto schermo."""
    hwnd = user32.GetForegroundWindow()
    if not hwnd:
        return False
    name = ctypes.create_unicode_buffer(64)
    user32.GetClassNameW(hwnd, name, 64)
    if name.value in ("Progman", "WorkerW", "Shell_TrayWnd"):
        return False
    if user32.IsZoomed(hwnd):
        return True
    r = wintypes.RECT()
    user32.GetWindowRect(hwnd, ctypes.byref(r))
    return (r.right - r.left >= user32.GetSystemMetrics(0)
            and r.bottom - r.top >= user32.GetSystemMetrics(1))


def forward_mouse(window):
    """Legge il mouse sul desktop e lo passa alla pagina."""
    from System import Action  # disponibile con pywebview su Windows

    def send(kind, x, y, pressed):
        params = json.dumps({
            "type": kind, "x": x, "y": y,
            "button": "left" if pressed or kind != "mouseMoved" else "none",
            "buttons": 1 if pressed else 0,
            "clickCount": 0 if kind == "mouseMoved" else 1,
        })
        window.native.BeginInvoke(Action(lambda: window.native.webview.CoreWebView2
                                         .CallDevToolsProtocolMethodAsync("Input.dispatchMouseEvent", params)))

    hwnd = user32.FindWindowW("Progman", None)
    area = work_area()
    css_width = window.evaluate_js("window.innerWidth")
    scale = css_width / (area.right - area.left)
    button = 0x02 if user32.GetSystemMetrics(23) else 0x01  # tasti invertiti
    was_down = dragging = False
    last = None
    covered = False
    closed = threading.Event()
    window.events.closed += closed.set

    while hwnd and not closed.is_set():
        time.sleep(1 / 60)
        if desktop_covered() != covered:
            covered = not covered  # acquario nascosto: smette di disegnare
            window.evaluate_js(f"window.covered = {str(covered).lower()}")
        point = wintypes.POINT()
        if not user32.GetCursorPos(ctypes.byref(point)):
            continue
        down = bool(user32.GetAsyncKeyState(button) & 0x8000)
        inside = over_desktop(point)
        x = (point.x - area.left) * scale
        y = (point.y - area.top) * scale

        if down and not was_down and inside:
            dragging = True
            send("mouseMoved", x, y, False)
            send("mousePressed", x, y, True)
        elif not down and dragging:
            dragging = False
            send("mouseReleased", x, y, False)
        elif (x, y) != last and (dragging or (inside and not down)):
            send("mouseMoved", x, y, dragging)

        last = (x, y)
        was_down = down


app_window = None


def close_app():
    try:
        app_window.evaluate_js("save()")
    finally:
        app_window.destroy()


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def do_POST(self):
        # un secondo avvio chiede di spegnere; l'intestazione blocca le pagine web
        if self.path == "/quit" and self.headers.get("X-Gazparium") == "quit" and app_window:
            self.send_response(204)
            self.end_headers()
            threading.Thread(target=close_app).start()
        else:
            self.send_error(404)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")  # sempre i file aggiornati
        super().end_headers()

    def log_message(self, format, *args):
        pass


def start_local_server(folder: Path):
    handler = functools.partial(QuietHandler, directory=str(folder))
    try:
        server = socketserver.ThreadingTCPServer(("127.0.0.1", PORT), handler)
    except OSError:
        if user32.MessageBoxW(None, "L'acquario e' gia' acceso. Vuoi spegnerlo?", "Gazparium", 0x24) == 6:
            request = urllib.request.Request(f"http://127.0.0.1:{PORT}/quit", method="POST",
                                             headers={"X-Gazparium": "quit"})
            try:
                urllib.request.urlopen(request, timeout=5)
            except OSError:
                user32.MessageBoxW(None, "Non riesco a spegnerlo: chiudi python da Gestione attivita'.", "Gazparium", 0x10)
        sys.exit()
    server.daemon_threads = True
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server


def attach_behind_desktop_icons():
    hwnd = user32.FindWindowW(None, TITLE)
    progman = user32.FindWindowW("Progman", None)
    if not hwnd or not progman:
        print("Finestra o desktop non trovati.")
        return

    # Chiede a Windows di creare il livello dello sfondo
    user32.SendMessageTimeoutW(progman, 0x052C, 0xD, 0x1, 0x0, 1000, None)

    # Windows 11 24H2 e successivi: le icone sono figlie dirette di Progman
    icons = user32.FindWindowExW(progman, None, "SHELLDLL_DefView", None)
    new_layout = bool(icons) and bool(user32.FindWindowExW(progman, None, "WorkerW", None))

    if new_layout:
        parent = progman
    else:
        # Windows 10 / 11 meno recenti
        found = []
        proc_type = ctypes.WINFUNCTYPE(wintypes.BOOL, H, wintypes.LPARAM)

        def callback(top, _):
            if user32.FindWindowExW(top, None, "SHELLDLL_DefView", None):
                found.append(user32.FindWindowExW(None, top, "WorkerW", None))
            return True

        user32.EnumWindows(proc_type(callback), 0)
        parent = found[0] if found else None

    if not parent:
        print("Livello dello sfondo non trovato.")
        return

    GWL_STYLE, GWL_EXSTYLE = -16, -20
    WS_CHILD, WS_POPUP = 0x40000000, 0x80000000
    WS_EX_LAYERED = 0x00080000

    style = user32.GetWindowLongW(hwnd, GWL_STYLE) & 0xFFFFFFFF
    new_style = (style & ~WS_POPUP) | WS_CHILD
    user32.SetWindowLongW(hwnd, GWL_STYLE, ctypes.c_long(new_style).value)

    print("Desktop nuovo (24H2):", new_layout)
    if new_layout and LAYERED:
        ex = user32.GetWindowLongW(hwnd, GWL_EXSTYLE)
        user32.SetWindowLongW(hwnd, GWL_EXSTYLE, ex | WS_EX_LAYERED)
        user32.SetLayeredWindowAttributes(hwnd, 0, 255, 0x2)

    user32.SetParent(hwnd, parent)

    # Copre lo schermo principale, lasciando libera la barra delle applicazioni
    area = work_area()
    x = area.left - user32.GetSystemMetrics(76)
    y = area.top - user32.GetSystemMetrics(77)
    w = area.right - area.left
    h = area.bottom - area.top
    insert_after = icons if new_layout else None  # subito sotto le icone
    user32.SetWindowPos(hwnd, insert_after, x, y, w, h, 0x0010 | 0x0020 | 0x0040)


LIGHT_MINUTES = 5  # minuti di luce accesa, poi altrettanti spenta

# Parte con le luci accese e poi "preme" il tasto del gioco a intervalli regolari
LIGHT_CYCLE_JS = """
if (!window.lightCycle) {
  const btn = document.getElementById('btnLight');
  if (btn.getAttribute('aria-pressed') === 'false') btn.click();
  window.lightCycle = setInterval(() => btn.click(), %d);
}
""" % (LIGHT_MINUTES * 60 * 1000)


FPS = 120
MAX_SCALE = 1.5

# Alleggerisce lo sfondo senza toccare i file del gioco
PERFORMANCE_JS = """
if (!window.lightened) {
  window.lightened = true;
  CONFIG.render.maxScale = %s;
  fitTank();
  window.fpsCap = %d;
  const stats = window.stats = { signals: 0, drawn: 0, ms: 0 };
  const raf = window.requestAnimationFrame.bind(window);
  let queue = [], next = 0;
  window.requestAnimationFrame = f => queue.push(f);
  raf(function tick(t) {
    raf(tick);
    stats.signals++;
    if (window.covered && !window.diagnosis) return;
    if (window.fpsCap) {
      // scadenze fisse: un segnale in anticipo di poco non fa saltare un giro
      const step = 1000 / window.fpsCap;
      if (t < next - 5) return;
      next = Math.max(next + step, t);
    }
    const q = queue, start = performance.now();
    queue = [];
    q.forEach(f => f(t));
    stats.drawn++;
    stats.ms += performance.now() - start;
  });
}
""" % (MAX_SCALE, FPS)


# --diagnosi: per ogni prova scrive fotogrammi disegnati, segnali ricevuti e tempo del gioco
DIAGNOSIS_JS = """
if (!window.diagnosis) {
  window.diagnosis = true;
  const hide = '.tank canvas:not(#layer-fx), #shade, #lamps {display:none !important}';
  const tests = [['limite 30', 30, ''], ['senza limite', 0, ''], ['senza limite, solo animali', 0, hide]];
  const style = document.head.appendChild(document.createElement('style'));
  const box = document.body.appendChild(document.createElement('pre'));
  box.style.cssText = 'position:fixed;left:25%;top:25%;z-index:999;padding:16px;background:#000;color:#fff;font:20px monospace';
  const wait = ms => new Promise(r => setTimeout(r, ms));
  (async () => {
    box.textContent = 'attendo...';
    await wait(8000);
    const cap = window.fpsCap;
    let report = 'prova                         FPS  segnali  ms gioco\\n';
    for (const [name, limit, css] of tests) {
      window.fpsCap = limit;
      style.textContent = css;
      box.textContent = report + name + '...';
      await wait(3000);
      const s = window.stats, a = { ...s }, t = performance.now();
      await wait(6000);
      const sec = (performance.now() - t) / 1000, n = s.drawn - a.drawn;
      report += name.padEnd(28) + String(Math.round(n / sec)).padStart(5)
        + String(Math.round((s.signals - a.signals) / sec)).padStart(9)
        + ((s.ms - a.ms) / Math.max(1, n)).toFixed(1).padStart(10) + '\\n';
    }
    window.fpsCap = cap;
    style.textContent = '';
    box.textContent = report + 'FINE';
  })();
}
true;  // pywebview non accetta un oggetto come risultato
"""


# Nasconde lo schermo intero del browser, che sposterebbe la finestra sopra la barra
HIDE_JS = """
CONFIG.render.showFps = false;  // niente contatore sullo sfondo
if (typeof fpsBox !== 'undefined' && fpsBox) { fpsBox.remove(); fpsBox = null; }
document.getElementById('btnFull').style.display = 'none';
document.documentElement.requestFullscreen = () => Promise.resolve();
document.body.classList.add('desktop');  // comandi a scomparsa e liste trascinabili
dispatchEvent(new Event('load'));
true;
"""


def prefer_high_performance_gpu():
    """Come Impostazioni > Grafica > Prestazioni elevate, ma in automatico (solo per l'utente)."""
    import winreg
    exes = []
    for var in ("ProgramFiles(x86)", "ProgramFiles", "LOCALAPPDATA"):
        base = os.environ.get(var)
        if base:
            exes += Path(base, "Microsoft", "EdgeWebView", "Application").glob("*/msedgewebview2.exe")
    try:
        with winreg.CreateKey(winreg.HKEY_CURRENT_USER,
                              r"Software\Microsoft\DirectX\UserGpuPreferences") as key:
            for exe in exes:
                winreg.SetValueEx(key, str(exe), 0, winreg.REG_SZ, "GpuPreference=2;")
    except OSError as error:
        print("Preferenza GPU non impostata:", error)


class ProcessEntry(ctypes.Structure):
    _fields_ = [("dwSize", wintypes.DWORD), ("cntUsage", wintypes.DWORD),
                ("pid", wintypes.DWORD), ("heap", ctypes.c_size_t),
                ("module", wintypes.DWORD), ("threads", wintypes.DWORD),
                ("parent", wintypes.DWORD), ("priority", wintypes.LONG),
                ("flags", wintypes.DWORD), ("exe", wintypes.WCHAR * 260)]


class PowerThrottling(ctypes.Structure):
    _fields_ = [("version", wintypes.ULONG), ("control", wintypes.ULONG), ("state", wintypes.ULONG)]


def keep_full_speed():
    """Impedisce a Windows di rallentare lo script e il suo browser perche' "in secondo piano"."""
    k = ctypes.WinDLL("kernel32", use_last_error=True)
    k.CreateToolhelp32Snapshot.restype = k.OpenProcess.restype = wintypes.HANDLE
    k.Process32FirstW.argtypes = k.Process32NextW.argtypes = [wintypes.HANDLE, ctypes.POINTER(ProcessEntry)]
    k.OpenProcess.argtypes = [wintypes.DWORD, wintypes.BOOL, wintypes.DWORD]
    k.SetProcessInformation.argtypes = [wintypes.HANDLE, ctypes.c_int, ctypes.c_void_p, wintypes.DWORD]
    k.SetPriorityClass.argtypes = [wintypes.HANDLE, wintypes.DWORD]
    k.CloseHandle.argtypes = [wintypes.HANDLE]
    reported = None
    while True:
        snapshot = k.CreateToolhelp32Snapshot(0x2, 0)  # elenco dei processi
        entry = ProcessEntry(dwSize=ctypes.sizeof(ProcessEntry))
        parents = {}
        ok = k.Process32FirstW(snapshot, ctypes.byref(entry))
        while ok:
            parents[entry.pid] = entry.parent
            ok = k.Process32NextW(snapshot, ctypes.byref(entry))
        k.CloseHandle(snapshot)

        ours = {os.getpid()}  # questo script e tutti i suoi discendenti
        while True:
            more = {pid for pid, parent in parents.items() if parent in ours} - ours
            if not more:
                break
            ours |= more

        done = 0
        for pid in ours:
            handle = k.OpenProcess(0x0200, False, pid)
            if not handle:
                continue
            state = PowerThrottling(1, 0x1, 0)  # velocita' di esecuzione: mai ridotta
            if k.SetProcessInformation(handle, 4, ctypes.byref(state), ctypes.sizeof(state)):
                done += 1
            k.SetPriorityClass(handle, 0x8000)  # priorita' sopra il normale
            k.CloseHandle(handle)
        if (done, len(ours)) != reported:
            reported = (done, len(ours))
            print(f"Piena velocita' impostata su {done} processi di {len(ours)}")
        time.sleep(5)  # il browser puo' aprire processi nuovi


def run(folder_path: str, setup: bool, diagnosis: bool = False):
    folder = Path(folder_path).resolve()
    if not (folder / "index.html").is_file():
        raise FileNotFoundError(f"index.html non trovato in: {folder}")

    prefer_high_performance_gpu()
    server = start_local_server(folder)
    # butta le vecchie copie dei file del gioco (il salvataggio sta altrove e resta)
    for name in ("Cache", "Code Cache"):
        shutil.rmtree(STORAGE / "EBWebView" / "Default" / name, ignore_errors=True)
    url = f"http://127.0.0.1:{PORT}/index.html?v={int(time.time())}"

    global app_window  # serve a "SALVA e ESCI" per chiudere la finestra
    if setup:
        app_window = webview.create_window("Gazparium - preparazione", url, maximized=True)
    else:
        window = webview.create_window(
            TITLE, url, x=0, y=0,
            width=user32.GetSystemMetrics(0), height=user32.GetSystemMetrics(1),
            frameless=True, easy_drag=False,
        )
        app_window = window
        window.events.shown += attach_behind_desktop_icons
        window.events.loaded += lambda: window.evaluate_js(LIGHT_CYCLE_JS)
        window.events.loaded += lambda: window.evaluate_js(PERFORMANCE_JS)
        window.events.loaded += lambda: window.evaluate_js(HIDE_JS)
        if diagnosis:
            window.events.loaded += lambda: window.evaluate_js(DIAGNOSIS_JS)
        window.events.loaded += lambda: threading.Thread(
            target=forward_mouse, args=(window,), daemon=True).start()

    threading.Thread(target=keep_full_speed, daemon=True).start()

    try:
        # private_mode=False: conserva il salvataggio tra un avvio e l'altro
        webview.start(private_mode=False, storage_path=str(STORAGE))
    finally:
        server.shutdown()
        server.server_close()


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if a not in ("--setup", "--diagnosi")]
    default_folder = Path(__file__).resolve().parent / "Gazparium"
    try:
        run(args[0] if args else str(default_folder), "--setup" in sys.argv, "--diagnosi" in sys.argv)
    except Exception:
        # avviato senza terminale: l'errore va mostrato in una finestra
        user32.MessageBoxW(None, traceback.format_exc(), "Gazparium: errore", 0x10)