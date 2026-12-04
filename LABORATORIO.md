# Investing AI · Transparencia — Laboratorio 13 G5

Fernando Jose Saire Tello · Minería de Datos · UNMSM · 2026-II.

Tablero académico de transparencia, explicabilidad, monitoreo y auditoría. El modelo principal usa BVN y el portafolio académico de diez activos de la guía. Las explicaciones de clasificación y regresión se recalcularon sobre BVN; se integraron permutación de G1, cartera de G2, LIME de G3 y monitoreo de G4.

## Uso

El sitio de GitHub Pages se construye automáticamente cuando cambia la rama main. Para regenerarlo localmente:

    python validar_contrato_transparencia.py investing_ai_transparencia.json
    python generar_tablero.py

Abrir site/index.html en el navegador. El archivo JSON contiene las siete fichas, intervalos bootstrap, las contribuciones, resultados de monitoreo, auditoría y las decisiones campeón-retador. El workflow valida y vuelve a construir el sitio en cada push; el notebook del laboratorio genera el contrato con los datos del corte.

Material educativo.
