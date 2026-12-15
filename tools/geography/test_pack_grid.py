#!/usr/bin/python3
import json
import subprocess
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
import numpy as np
from signed_grid import gdal, project
from pack_grid import pack


class Pack(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.tile = Path(directory.name)/'tile.tif'
        src = self.tile.with_name('sample.tif')
        driver = gdal.GetDriverByName('GTiff')
        with driver.Create(str(src), 2, 2, 1, gdal.GDT_Float32) as ds:
            ds.SetProjection('EPSG:4326')
            ds.SetGeoTransform((15, 1, 0, 69.5, 0, -.5))
            b = ds.GetRasterBand(1)
            b.SetUnitType('m')
            b.SetNoDataValue(-9999)
            b.WriteArray(np.array([[-99.5, 0], [301, -9999]], dtype='f4'))
        self.grid = project(src, 'norway', 'fixture', 'test sea level', spacing=1000)
        driver.CreateCopy(str(self.tile), self.grid).Close()

    def test_json(self):
        t = json.loads(json.dumps(pack(self.tile), allow_nan=False))
        self.assertEqual([t[k] for k in ('width','height','west','north','spacing')],
                         [180,130,-90000,65000,1000])
        i = 64*180+89
        self.assertEqual(t['values'][i:i+2], [-99.5, 0])
        self.assertEqual(t['values'][i+180:i+182], [301, None])
        self.assertEqual(t['metadata']['SOURCE_SHA256'], self.grid.GetMetadataItem('SOURCE_SHA256'))

    def test_game_sampler(self):
        # Send a projected tile through the JSON boundary and the actual JS loader.
        script = """
          import {readFileSync} from 'node:fs'
          import {unpackGrid, reliefGrid} from './relief-grid.js'
          import assert from 'node:assert/strict'
          const sample=reliefGrid(unpackGrid(JSON.parse(readFileSync(0,'utf8'))))
          assert.equal(sample(-500,500),-99.5)
          assert.equal(sample(500,500),0)
          assert.equal(sample(-500,-500),301)
          assert.equal(sample(500,-500),null)
          assert.equal(sample(0,500),-49.75)
          assert.equal(sample(0,0),null)
        """
        subprocess.run(['node','--input-type=module','-e',script],
                       cwd=Path(__file__).resolve().parents[2], check=True,
                       input=json.dumps(pack(self.tile),allow_nan=False), text=True)

    def test_reject(self):
        for mutate in (lambda d: d.SetMetadataItem('VERTICAL_DATUM', ''),
                       lambda d: d.SetMetadataItem('POSITIVE', 'down'),
                       lambda d: d.SetMetadataItem('SOURCE_SHA256', 'bogus'),
                       lambda d: d.SetMetadataItem('REGION', 'sicily'),
                       lambda d: d.SetGeoTransform((-89999, 1000, 0, 65000, 0, -1000)),
                       lambda d: d.GetRasterBand(1).SetUnitType('ft'),
                       lambda d: d.GetRasterBand(1).Fill(np.inf),
                       lambda d: d.GetRasterBand(1).Fill(np.nan)):
            with gdal.GetDriverByName('GTiff').CreateCopy(str(self.tile), self.grid) as ds:
                mutate(ds)
            with self.assertRaises(ValueError):
                pack(self.tile)

    @patch('pack_grid.MAX_CELLS', 100)
    def test_limit(self):
        with self.assertRaisesRegex(ValueError, 'cell limit'):
            pack(self.tile)


if __name__ == '__main__':
    unittest.main()
