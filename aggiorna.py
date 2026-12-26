"""Aggiorna Gazparium dall'ultima versione su GitHub, prima dell'avvio.

Se non c'e' internet o qualcosa va storto non fa niente: parte la versione presente.
"""
import io
import os
import re
import shutil
import tempfile
import urllib.request
import zipfile
from pathlib import Path

VERSION = "1.3.3"
REPO = "JustGazpacho/Gazparium"  # da dove scaricare
FOLDER = Path(__file__).resolve().parent


def download(url, timeout):
    request = urllib.request.Request(url, headers={"User-Agent": "Gazparium"})
    with urllib.request.urlopen(request, timeout=timeout) as response:
        return response.read()


def number(text):
    """Legge VERSION = "1.2.3" e lo rende confrontabile: 1.10.0 viene dopo 1.9.0."""
    found = re.search(r'^VERSION = "(\d+)\.(\d+)\.(\d+)"', text, re.MULTILINE)
    return tuple(map(int, found.groups()))


def install(source):
    # aggiorna.py (che contiene la versione) per ultimo: se si ferma prima, riprova
    files = sorted((f for f in source.rglob("*") if f.is_file()), key=lambda f: f.name == "aggiorna.py")
    for file in files:
        target = FOLDER / file.relative_to(source)
        target.parent.mkdir(parents=True, exist_ok=True)
        # copia di lato e poi scambia: nessun file resta scritto a meta'
        temp = target.with_name(target.name + ".nuovo")
        shutil.copyfile(file, temp)
        os.replace(temp, target)


def update():
    online = download(f"https://raw.githubusercontent.com/{REPO}/HEAD/aggiorna.py", 5).decode()
    if number(online) <= number(f'VERSION = "{VERSION}"'):
        return
    print("Nuova versione disponibile, aggiorno...")
    data = download(f"https://codeload.github.com/{REPO}/zip/HEAD", 30)
    with tempfile.TemporaryDirectory() as temp:
        with zipfile.ZipFile(io.BytesIO(data)) as archive:
            archive.extractall(temp)
        source = next(Path(temp).iterdir())  # lo zip contiene una sola cartella
        if not (source / "Gazparium" / "index.html").is_file():
            raise ValueError("lo zip scaricato non contiene l'acquario")
        install(source)
    print("Aggiornato.")


if __name__ == "__main__":
    try:
        update()
    except Exception as error:
        print("Aggiornamento saltato:", error)
