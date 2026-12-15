#!/usr/bin/python3
import hashlib
from pathlib import Path
import tempfile
import unittest

import numpy as np
from signed_grid import gdal, project


class ChartGrid(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.src = Path(folder.name)/'sample.tif'

    def make(self, units='m', nodata=-9999):
        with gdal.GetDriverByName('GTiff').Create(str(self.src), 2, 2, 1, gdal.GDT_Float32) as ds:
            ds.SetProjection('EPSG:4326')
            ds.SetGeoTransform((15, 1, 0, 69.5, 0, -.5))
            band = ds.GetRasterBand(1)
            band.SetUnitType(units)
            if nodata is not None:
                band.SetNoDataValue(nodata)
            band.WriteArray(np.array([[-99.5, 0], [301, -9999]], dtype='f4'))

    def test_frame(self):
        self.make()
        grid = project(self.src, 'norway', 'fixture', 'test sea level')
        dest = self.src.with_name('tile.tif')
        gdal.GetDriverByName('GTiff').CreateCopy(str(dest), grid).Close()
        with gdal.Open(str(dest)) as output:
            self.assertEqual(output.GetGeoTransform(), (-90000, 500, 0, 65000, 0, -500))
            self.assertEqual(output.GetMetadataItem('SOURCE_SHA256'), hashlib.sha256(self.src.read_bytes()).hexdigest())
            self.assertEqual(output.GetMetadataItem('VERTICAL_DATUM'), 'test sea level')
            a = output.ReadAsArray()
            self.assertEqual(a.shape, (260, 360))
            np.testing.assert_equal(a[129:131, 179:181], [[-99.5, 0], [301, np.nan]])
            self.assertTrue(np.isnan(a[0, 0]))
            self.assertTrue(np.isnan(output.GetRasterBand(1).GetNoDataValue()))

    def test_missing_metadata(self):
        self.make(nodata=None)
        with self.assertRaisesRegex(ValueError, 'NoData'):
            project(self.src, 'norway', 'fixture', 'test')
        with self.assertRaisesRegex(ValueError, 'datum'):
            project(self.src, 'norway', 'fixture', ' ')
        self.make(units='ft')
        with self.assertRaisesRegex(ValueError, 'metres'):
            project(self.src, 'norway', 'fixture', 'test')

    def test_outside(self):
        self.make()
        with self.assertRaisesRegex(ValueError, 'No valid cells'):
            project(self.src, 'sicily', 'fixture', 'test')


if __name__ == '__main__':
    unittest.main()
