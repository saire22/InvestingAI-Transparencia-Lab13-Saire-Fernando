"""Regenera el tablero estático a partir de un contrato validado."""
import json
import re
from pathlib import Path
from validar_contrato_transparencia import validar

root = Path(__file__).resolve().parent
datos = json.loads((root / "investing_ai_transparencia.json").read_text(encoding="utf-8"))
errores = validar(datos)
if errores:
    raise SystemExit("\n".join(errores))
js = (root / "panel_transparencia.js").read_text(encoding="utf-8")
estilos = re.search(r"const ESTILOS = `(.*?)`;", js, re.S).group(1)
plantilla = (root / "plantilla_tablero.html").read_text(encoding="utf-8")
html = (plantilla.replace("__ESTILOS__", estilos).replace("__JS__", js)
        .replace("__DATA__", json.dumps(datos, ensure_ascii=False, allow_nan=False).replace("</", "<\\/")))
salida = root / "site"
salida.mkdir(exist_ok=True)
(salida / "index.html").write_text(html, encoding="utf-8")
(salida / "investing_ai_transparencia.json").write_text(
    json.dumps(datos, ensure_ascii=False, indent=2, allow_nan=False), encoding="utf-8")
print("Contrato validado y site/index.html generado.")
