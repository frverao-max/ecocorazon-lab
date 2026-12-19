import hashlib
import os
import sys
import tempfile
import webbrowser
from pathlib import Path


def main():
    root = Path(getattr(sys, "_MEIPASS", Path(__file__).resolve().parent.parent))
    visor = root / "dist" / "Corazon interactivo.html"
    content = visor.read_bytes()
    fingerprint = hashlib.sha256(content).hexdigest()
    if "--verificar" in sys.argv:
        print(fingerprint)
        return

    with tempfile.NamedTemporaryFile(
        prefix="EcoCorazon-", suffix=".html", delete=False,
    ) as exported:
        exported.write(content)
        destination = Path(exported.name)
    if os.name == "nt":
        os.startfile(destination)
    elif not webbrowser.open(destination.as_uri()):
        print(destination)


if __name__ == "__main__":
    main()
