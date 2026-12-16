"""Sea-grey canvas weather cover for the fictional deck pod."""
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).parent))
from arcade import begin, shell, skin, box, rod, sides, fin, export

olive, sun, fold = '829997', 'afb9ab', '445a5e'
webbing, edge, brass = 'dcc79b', '38434a', 'bf9251'


def cover():
    # Each cross-section gathers differently at the shoulders. The two
    # continuous bands pinch the fabric and share its edges at every fold.
    def drape(y, width, height, skew):
        return [(-width, y, .44), (-width, y, .55),
                (-width+.08+skew, y, height-.19),
                (-width+.19, y, height-.05+skew),
                (skew, y, height), (width-.19, y, height-.05-skew),
                (width-.08+skew, y, height-.19),
                (width, y, .55), (width, y, .44)]

    cloth = [fold, edge, olive, olive, sun, sun, olive, olive, edge]
    skin(((drape(y, w, h, skew), paint) for y, w, h, skew, paint in [
        (-1.10, .54, 1.15, 0, olive),
        (-1.06, .61, 1.22, .022, fold),
        (-.92, .63, 1.29, -.035, cloth),
        (-.85, .59, 1.24, -.015, fold),
        (-.82, .60, 1.26, -.015, edge),
        (-.68, .59, 1.27, 0, webbing),
        (-.65, .58, 1.25, 0, edge),
        (-.49, .60, 1.32, .041, cloth),
        (-.34, .53, 1.27, -.023, olive),
        (-.16, .51, 1.32, -.038, cloth),
        (-.04, .46, 1.24, .012, fold),
        (-.01, .47, 1.26, .012, edge),
        (.13, .46, 1.23, 0, webbing),
        (.16, .45, 1.21, 0, edge),
        (.25, .47, 1.23, .028, cloth),
        (.43, .43, 1.04, 0, olive),
        (.50, .39, .88, 0, fold),
    ]), olive)
    # A folded flap and three tarnished buttons on the exposed aft panel.
    box(0, -1.105, .73, .94, .045, .28, fold, .02)
    for x in (-.32, 0, .32):
        rod((x, -1.12, .805), (x, -1.15, .805), .047, brass, 6, .84)


def canvas_pod():
    begin('canvas_pod', 2.32)
    shell(10, [
        (0, 0, .77, .78, '222d2d'),
        (.10, 0, .85, .86, '384843'),
        (.27, -.07, .87, .97, '526570'),
        (.32, -.07, .87, .97, 'c7c3a3'),
        (.42, -.13, .81, 1.04, '81949a'),
        (.49, -.15, .75, 1.01, '45554e'),
        (.55, -.16, .72, .97, '91a2ae'),
    ], '56665d')
    cover()
    for s in sides:
        fin(s)
    return export(1.48, 1.9)


if __name__ == '__main__':
    count = canvas_pod()
    assert count < 1200, count
