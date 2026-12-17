"""Cormorant, a Dutch frigate mount miniature. Blender +Y points forward."""
from math import cos, hypot, sin, tau
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).parent))
from arcade import add, base, begin, export, save, shell, sides, skin
from puffin import angles
from slip import box, rod

void, soot, iron = '14171b', '22272a', '394246'
slate, steel, ash, worn = '525e63', '758289', '95a1a6', 'aeb8ba'
oxide, mist, bone = '736557', 'c2c8c6', 'dbdcd2'


def reflector():
    # A shallow oval with a turned lip, distinctly separate from the side pod.
    def local(x, y, z):
        return (-.117+.96*x+.28*y-.077*z, -.266-.28*x+.96*y-.264*z,
                2.119+z+.275*y)

    def rim(y, scale):
        return [local(.716*scale*cos(a), y, -.364*scale*sin(a))
                for a in angles(18)]

    skin(((rim(y,r),c) for y,r,c in [
        (-.115,.27,steel), (-.082,.62,ash), (.018,1,worn),
        (.061,1,mist), (.061,.934,worn), (-.035,.60,steel),
        (-.064,.25,slate)]), iron)
    for s in sides:
        rod(local(.591*s,.023,-.12), local(0,.319,0), .015, steel, 4)
        rod(local(.205*s,-.115,0), local(.623*s,.011,0), .026, steel, 4)
    rod(local(0,.274,0), local(0,.379,0), .057, iron, 8)
    rod(local(0,-.245,0), local(0,-.104,0), .106, slate, 8)
    box(-.165,-.431,1.58,.13,.128,.585,steel,top=worn)


def pod():
    def disk(y, r):
        return [(.469+r*cos(a), y, 1.485-r*sin(a)) for a in angles(14)]
    skin(((disk(y,r),c) for y,r,c in [
        (-.281,.147,slate), (-.16,.261,steel), (.161,.261,ash),
        (.161,.277,worn), (.226,.277,steel), (.226,.257,slate),
        (.327,.247,mist), (.414,.186,bone), (.454,.095,bone)]), bone)


def pedestal():
    begin('cormorant', 2.6)
    shell(16, [(0,0,.854,.854,iron), (.074,0,.854,.854,ash),
               (.074,0,.705,.705,slate), (.211,0,.671,.671,steel),
               (.211,0,.778,.778,iron), (.305,0,.778,.778,ash)], steel)
    box(0,-.121,.295,1.323,1.025,.124,steel,.068,worn)
    box(0,-.476,.39,.928,.373,.952,steel,.05,ash)
    for s in sides:
        # Uprights and triangular braces, with daylight through the cradle.
        box(.376*s,-.042,.412,.168,.354,.804,ash,top=worn)
        rod((.375*s,.331,.387),(.375*s,.08,.961),.068,steel,4)
        rod((.247*s,0,1.05),(.516*s,0,1.05),.153,steel,10)
        box(.247*s,-.672,.475,.409,.038,.731,iron)
        box(.247*s,-.687,.492,.38,.028,.699,ash)
        for z in (.561,1.082):
            box(.425*s,-.705,z,.045,.038,.07,steel,top=worn)
        for i in range(4):
            box(.247*s,-.708,.921+i*.049,.242,.024,.028,slate,top=worn)
        for x, length in [(.409,.126),(.435,.069),(.186,.094)]:
            add([(s*a,-.703,z) for a,z in [
                (x-.009,.562), (x,.562-length), (x+.014,.562)][::s]], oxide)
    box(-.547,-.22,.421,.266,.694,.477,steel,.026,ash)
    box(-.681,-.217,.466,.024,.618,.36,slate)
    box(-.696,-.217,.481,.021,.585,.321,ash)
    for y in (-.443,-.007):
        box(-.711,y,.517,.034,.048,.091,slate,top=worn)
    rod((-.697,-.326,.714),(-.757,-.326,.714),.018,iron)
    rod((-.757,-.326,.714),(-.757,-.11,.714),.018,iron)
    rod((-.757,-.11,.714),(-.697,-.11,.714),.018,iron)
    for y,z in [(-.39,.587),(-.511,.727)]:
        rod((.443,y,z),(.543,y,z),.043,slate,6)
        rod((.543,y,z),(.543,y,.395),.023,iron,6)
    box(.47,-.151,1.16,.3,.41,.237,steel,top=worn)
    box(-.16,-.381,1.333,.425,.462,.223,ash,.033,worn)
    rod((-.16,-.36,1.542),(-.16,-.36,1.667),.175,slate,12)
    reflector()
    pod()
    return export(1.645,2.54)


def crest():
    begin('cormorant_top', 3.2)
    def circle(y, r, n=10, x=0, z=0):
        return [(x+r*cos(a), y, z-r*sin(a)) for a in angles(n)]

    skin(((circle(y,r),c) for y,r,c in [
        (-.201,.268,iron), (.225,.268,slate), (.294,.211,steel),
        (.317,.211,iron), (.317,.166,slate), (.51,.166,iron)]), soot)
    for y,w in [(.649,.047),(1.404,.109)]:
        skin(((circle(y+d,r),c) for d,r,c in [
            (0,.13,soot), (w,.13,iron), (w+.012,.118,slate)]), soot)
    for i in range(7):
        t = i*tau/7
        skin(((circle(y,r,6,.083*sin(t),.083*cos(t)),c)
              for y,r,c in [(.499,.032,soot), (1.601,.032,iron),
                            (1.601,.022,steel), (1.573,.022,soot)]), void)
    for x,y,z in base.v:
        assert hypot(x,y,z) <= 1.645
        assert abs(z)+abs(y)*sin(.32) <= .97
    save()
    return sum(len(f)-2 for f in base.f)


if __name__ == '__main__':
    lower, upper = pedestal(), crest()
    print('Cormorant triangles', lower, upper, lower+upper)
    assert lower+upper <= 2100
