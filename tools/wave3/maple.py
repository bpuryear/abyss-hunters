"""Canadian fleet. A fictional rounded winter cover with a painted maple leaf."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).parent))
from arcade import begin, skin, fin, sides, export, add, ink, steel, deck

ice,pearl,trim,scarlet='b6c5c8','d6dcd8','607585','c14136'


def panel(x,z,depth,fill):
    add([(a,-depth,b) for a,b in [(-x,z[0]),(x,z[0]),(x,z[1]),(-x,z[1])]],fill)


def maple():
    begin('maple',2.4)
    def row(z,w,l,y):
        return [(a*w,b*l+y,z) for a,b in [
            (-.7,-1),(.7,-1),(.93,-.88),(1,-.62),(1,.55),
            (.8,.89),(.48,1),(-.48,1),(-.8,.89),(-1,.55),(-1,-.62),(-.93,-.88)]]
    skin(((row(z,w,l,y),color) for z,w,l,y,color in [
        (0,.68,.69,0,ink),(.12,.8,.8,0,deck),(.22,.81,.82,-.02,steel),
        (.4,.72,.82,-.08,trim),(.52,.61,.79,-.17,ice),
        (.56,.6,.77,-.18,pearl),(.6,.56,.745,-.185,ink),
        (.67,.55,.75,-.22,trim),(.72,.55,.75,-.22,scarlet),
        (1.13,.55,.75,-.22,ice),(1.19,.56,.756,-.22,trim),
        (1.23,.56,.756,-.22,pearl),(1.38,.47,.67,-.235,ice),
        (1.445,.27,.51,-.25,pearl)]),ice)
    panel(.32,(.745,1.1),.975,trim)
    panel(.305,(.755,1.09),.979,pearl)
    panel(.011,(.774,.861),.985,scarlet)
    for s in sides:
        fin(s)
        # Stencil each half in triangles, preserving the open notches.
        points=[(0,1.07),(.036,1.002),(.065,1.017),(.049,.942),
                (.096,.981),(.105,.959),(.151,.967),(.135,.917),
                (.154,.911),(.078,.858),(.091,.831),(0,.844)]
        for a,b in zip(points,points[1:]):
            add([(s*x,-.987,z) for x,z in [(0,.9),a,b]][::s],scarlet)
        for depth,pad,color in [(.555,0,trim),(.56,.021,ink)]:
            add([(s*depth,y,z) for y,z in [(-.62+pad,.94+pad),(.127-pad,.94+pad),
                (.127-pad,1.09-pad),(-.62+pad,1.09-pad)]][::s],color)
        for i in range(7):
            y=-.582+i*.093
            add([(s*.565,y+a,z) for a,z in [(0,.96),(.029,.96),(.064,1.073),(.035,1.073)]][::s],steel)
        for y in (-.51,-.43,-.35,-.27):
            add([(x*s,y+d,1.449) for x,d in [(.02,0),(.167,0),(.167,.043),(.02,.043)]][::s],trim)
    return export(1.48,1.9)


if __name__=='__main__':
    count=maple()
    print('maple triangles',count)
    assert count<1200
