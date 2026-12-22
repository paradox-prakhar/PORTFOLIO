"""Optional asset rebuild with fonttools and brotli. The resulting WOFF2 files are committed."""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

dest = Path("app/fonts")
dest.mkdir(exist_ok=True)
for name, weight in [("jetbrains-mono", 800), ("space-grotesk", (500, 700))]:
    src = Path("node_modules/@fontsource-variable") / name / "files"
    font = TTFont(src / f"{name}-latin-wght-normal.woff2", recalcTimestamp=False)
    options = subset.Options()
    options.hinting = False
    options.layout_features = ["kern"]
    sub = subset.Subsetter(options)
    sub.populate(unicodes=list(range(32, 127)) + list(range(0x2000, 0x2060)) + [0xA0, 0x2197])
    sub.subset(font)
    instantiateVariableFont(font, {"wght": weight}, inplace=True)
    font.flavor = "woff2"
    font.save(dest / f"{name}.woff2")
