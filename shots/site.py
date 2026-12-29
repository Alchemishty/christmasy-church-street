"""Regenerate the three published pictures from the approved camera presets."""
from pathlib import Path
from PIL import Image
import json

root = Path('artifacts/photos')
passed = {row['id'] for row in json.loads((root/'screen.json').read_text()) if not row['reason']}
for frame, filename in [('40-landscape','wide.webp'), ('40-tall','tall.webp'), ('01-wide','street.png')]:
    if frame not in passed:
        raise ValueError(f'No approved render for {frame}')
    image = Image.open(root/(frame+'.png')).convert('RGB')
    target = Path('public')/filename
    if target.suffix == '.png':
        image.resize((1200,630), Image.Resampling.NEAREST).save(target,optimize=True)
    else:
        image.save(target,lossless=True,method=1)
