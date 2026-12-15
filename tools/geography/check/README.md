Norway orientation and scale sanity check

Run from /tmp/no164 with curl, GDAL and NumPy. The NOAA zip (99,311,014 bytes) is held in memory. No source zip is written. Temporary outputs here are for independent validation only.

```
/usr/bin/python3 etopo.py
curl -fsSL https://raw.githubusercontent.com/ismoilovdevml/seafloor-atlas/32ccb331cd930690882cfd075b7a000e4edb5797/web/public/tiles/dem/5/17/7.webp -o norway.webp
/usr/bin/python3 check.py
```

The first script validates the NOAA ETOPO2v2g 2006 archive against SHA256 4c51cce1b10c10c636679c68978c7b4434a88e977dd615736043f10f856b6ecc and extracts regional windows of 2 arcminute samples registered at even minutes. The second decodes a Seafloor Atlas GEBCO 2026 derivative and compares its containing pixels to the original NOAA centre elevations in the Norway window. Window bounds 68°20′ N to 69°40′ N, 13°38′ E to 18°22′ E. The 143 × 41 samples extend beyond the game frame. Expected tile SHA256 a02c42c3112741cb3a7cbb8b559b2fc13d15fdb091af10b427175182fcc82e24. For 5,863 pairs the Pearson correlation is 0.986864, median absolute elevation difference 51 m, agreement on marine vs nonmarine 92.137%. Native tile nearest and NOAA nearest are distinct from game interpolated elevations. Sources may share underlying observations. These metrics check orientation and scale only and cannot establish local depth accuracy.
