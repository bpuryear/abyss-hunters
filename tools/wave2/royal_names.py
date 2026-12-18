"""Royal Navy pennants, quarter lettering and draught scales."""
from slip import *

# Stroke centre lines, baseline 0 and cap line 10.
_glyphs = {
    'F': [[(0,0),(0,10),(5,10)], [(0,5),(4,5)]],
    '1': [[(0,0),(0,10)]],
    '6': [[(5,8.5),(5,9),(4,10),(1,10),(0,9),(0,1),(1,0),(4,0),
           (5,1),(5,4),(4,5),(0,5)]],
    'D': [[(0,0),(0,10),(3,10),(5,8),(5,2),(3,0),(0,0)]],
    '2': [[(0,8.5),(0,9),(1,10),(4,10),(5,9),(5,7),(0,1.5),(0,0),(5,0)]],
    '3': [[(0,10),(5,10),(5,8.5),(2,5.5)], [(2,5.5),(4,5.5),(5,5),(5,1),(4,0),(1,0),(0,1)]],
    'A': [[(0,0),(2,10),(4,10),(6,0)], [(1,3),(5,3)]],
    'M': [[(0,0),(0,10)], [(0,10),(3.5,4),(7,10)], [(7,10),(7,0)]],
    'Z': [[(0,10),(6,10),(0,0),(6,0)]],
    'O': [[(0,2),(0,8),(2,10),(4,10),(6,8),(6,2),(4,0),(2,0),(0,2)]],
    'N': [[(0,0),(0,10)], [(0,10),(6,0)], [(6,0),(6,10)]],
    'B': [[(0,0),(0,10),(4,10),(5,9),(5,6),(4,5),(6,4),(6,1),(5,0),(0,0)],
          [(0,5),(4,5)]],
    'R': [[(0,0),(0,10),(5,10),(6,9),(6,6),(5,5),(0,5)], [(2,5),(6,0)]],
    'I': [[(0,0),(0,10)]],
    'S': [[(6,9),(5,10),(1,10),(0,9),(0,6),(1,5),(5,5),(6,4),(6,1),(5,0),(1,0),(0,1)]],
    'T': [[(0,10),(6,10)], [(3,10),(3,0)]],
    'L': [[(0,10),(0,0),(5,0)]],
    '4': [[(4,0),(4,10)], [(4,10),(0,3),(6,3)]],
    '5': [[(5,10),(0,10),(0,5),(4,5),(5,4),(5,1),(4,0),(1,0),(0,1)]],
    '8': [[(1,5),(0,6),(0,9),(1,10),(4,10),(5,9),(5,6),(4,5),(1,5),
           (0,4),(0,1),(1,0),(4,0),(5,1),(5,4),(4,5)]],
    '7': [[(0,10),(5,10),(1,0)]],
}
_glyphs['9'] = [[(5-x,10-z) for x,z in _glyphs['6'][0]]]
_glyphs['0'] = _glyphs['O']


def _beam(rows,y,z):
    # Intersect each raked frame at the paint height, then span the plating.
    for row in rows:
        a,b = row[1:3] if z >= row[2][2] else row[2:4]
        t = (z-a[2])/(b[2]-a[2])
        x = a[0]+t*(b[0]-a[0])
        station = a[1]+t*(b[1]-a[1])
        if station >= y:
            return prev_x+(x-prev_x)*(y-prev_y)/(station-prev_y)
        prev_x,prev_y = x,station
    raise ValueError('Lettering beyond stem')


def _stroke(path,r,project,color):
    points = list(map(V,path))
    dirs = [(b-a).normalized() for a,b in zip(points,points[1:])]
    closed = points[0] == points[-1]
    for i,p in enumerate(points):
        if not closed and i in (0,len(dirs)):
            d = dirs[0] if i == 0 else dirs[-1]
            p = p+d*(-r if i == 0 else r)
        else:
            a,b = dirs[i-1],dirs[i%len(dirs)]
            d = (a+b)/(1+a.dot(b))
        n = V((-d.y,d.x))*r
        lo,hi = project(p-n),project(p+n)
        if i:
            add([last_lo,lo,hi,last_hi],color)
        last_lo,last_hi = lo,hi


def markings(rows,bristol):
    length = rows[-1][0][1]
    for side in sides:
        def paint(text,y,z,height,width,gap,color,offset):
            widths = [max(x for line in _glyphs[c] for x,_ in line) for c in text]
            scale = height/(10+width)
            start = -(sum(widths)+gap*(len(text)-1))/2

            def project(p):
                station = y+side*(start+p.x)*scale
                h = z+(p.y-5)*scale
                return (side*(_beam(rows,station,h)+offset),station,h)

            for c,w in zip(text,widths):
                for line in _glyphs[c]:
                    _stroke(line,width/2,project,color)
                start += w+gap

        number,y,z,h = ('D23',19,3.05,2.25) if bristol else ('F169',12,2.45,2)
        paint(number,y,z,h*11.65/11,1.65,3,white,.075)
        paint(number,y,z,h,1,3,'151a20',.095)
        paint('BRISTOL' if bristol else 'AMAZON',5-length,rows[0][0][2]-.93,
              .34,1.65,3.8,'942e24',.082)

        # Feet, with a full figure every fifth foot. Reverse paint on the boot top.
        for station in ((-.82,-.5,.79) if bristol else (-.82,-.5)):
            for tick,label in enumerate(('20','1','2','3','4','25','6','7')):
                paint(label,station*length,.14+tick*.3048,.16,1.75,3,
                      white if tick < 2 else black,.082)
