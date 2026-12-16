"""Surface transit animations, on retained boats. Dimensions in Blender metres."""
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parent))
from slip import *

rubber, iron, zinc, canvas, bronze = '17232b','354551','899999','d5c9a8','ba8d55'


def stanchions(y,z,half,length,height,paint,brace=False):
    # Fold outboard, clear of the centre hatch. Chamfer the two top corners.
    for s,side in [(-1,'Port'),(1,'Starboard')]:
        x = s*half
        p = x,y,z+.16
        with moving(side+' hinge sockets',p,'x',0,6):
            for j in sides:
                yy=y+j*length/2
                box(x,yy,z-.17,.25,.35,.33,iron,.04,zinc)
                rod((x,yy-.19,p[2]),(x,yy+.19,p[2]),.087,rubber,8)
        def pt(u,v):return (x+s*u,y+length*v,p[2])
        with moving(side+' folding handrail',p,'y',-s*78,6,.62*s+.7):
            for j in sides:
                rod(pt(0,j*.5),pt(height-.1,j*.5),.047,zinc)
                rod(pt(height-.11,j*.5),pt(height,j*.43),.047,zinc)
            rod(pt(height,-.44),pt(height,.44),.058,paint,8)
            rod(pt(.48*height,-.5),pt(.48*height,.5),.029,shade)
            for j in sides:rod(pt(height,j*.32),pt(height,j*.415),.062,canvas,8)
            if brace:
                rod(pt(0,-.5),pt(height,0),.031,zinc)
                rod(pt(0,.5),pt(height,0),.031,zinc)
    return half,y,z+.61


def deck_warp(y,z,d,paint,split=False):
    """A short capstan with a scalloped head and a disappearing pair of bitts."""
    with moving('Warping bed',(0,y,z),'x',0,6):
        post(0,y,z-.22,.48,.32,iron,16,.91)
        post(0,y,z+.10,.39,.05,zinc,16)
        box(0,y+d,z-.36,.55,1.29,.48,iron,.13,shade)
        for s in sides:post(0,y+d+s*.36,z+.12,.212,.07,rubber,12)
    with moving('Warping head',(0,y,z),'z',360 if d>0 else -360,4):
        post(0,y,z+.15,.39,.18,shade,16,.69)
        post(0,y,z+.33,.269,.18,iron,16,1.34)
        post(0,y,z+.51,.39,.081,zinc,16)
        post(0,y,z+.591,.31,.046,rubber,16)
        post(0,y,z+.63,.117,.065,bronze,6)
        for j in range(5):
            a=tau*j/5
            rod((.13*cos(a),y+.13*sin(a),z+.638),
                (.31*cos(a),y+.31*sin(a),z+.638),.043,paint if j==0 else shade)
        for j in range(3):
            post(0,y,z+.27+j*.044,.301 if j!=1 else .288,.037,'977c59',16)
    for s in sides:
        yy=y+d+s*.36
        with moving(('Fore' if s==1 else 'Aft')+' rising bitt',(0,yy,z),'tz',
                    .51 if split else .39,6 if split else 4,1+s*(.54 if split else 0)):
            post(0,yy,z-.4,.152,.76,shade,10)
            post(0,yy,z+.29,.159,.072,paint,10)
            post(0,yy,z+.36,.197,.066,zinc,10)
    return .22,y+d*.47,z+.45


def drums(x,y,z,paint,width,spokes):
    # Separate guide runs across the drum, with clearance at each cheek.
    h=z+.58
    with moving('Reel cheeks and guide rods',(x,y,h),'x',0,4):
        box(x,y,z-.13,width+.51,1.76,.226,iron,.09,shade)
        for s in sides:
            xx=x+s*(width/2+.16)
            box(xx,y,z+.096,.12,.76,.54,shade,t=.41)
            rod((xx-.09,y,h),(xx+.09,y,h),.13,zinc,10)
            post(xx,y+.69,z+.096,.054,.58,shade)
        for dz in (-.12,.12):
            rod((x-width/2-.16,y+.69,h+dz),(x+width/2+.16,y+.69,h+dz),.034,zinc)
    with moving('Heaving line drum',(x,y,h),'x',-360,4):
        def axle(a,b,r,c):rod((x+a,y,h),(x+b,y,h),r,c,16)
        axle(-width/2-.25,width/2+.25,.08,bronze)
        for j in range(9):
            a=width*(j/9-.5)
            axle(a,a+width*.11,.289,'a48964' if j%2 else 'c6ac7d')
        for s in sides:
            u=s*width/2
            axle(u,u+.044*s,.41,iron)
            for j in range(spokes):
                a=j*tau/spokes
                xx=x+u+.045*s
                rod((xx,y,h),(xx,y+.38*cos(a),h+.38*sin(a)),.033,paint if not j else zinc)
            if spokes in (4,6):
                # A broad painted index on the rim, visible past the cheek.
                box(x+u+s*.056,y+.25,h-.063,.042,.31,.126,paint,.018)
                box(x+u+s*.059,y+.355,h-.094,.048,.098,.188,paint,.016)
                box(x+u+s*.060,y+.303,h-.064,.05,.034,.128,canvas)
                box(x+u+s*.019,y+.41,h-.082,.057,.014,.164,paint)
    with moving('Reel traverse',(x-width*.37,y+.69,h),'tx',width*.74,6):
        box(x-width*.37,y+.69,h-.17,.166,.14,.34,paint,.03)
        rod((x-width*.37,y+.69,h),(x-width*.37,y+.8,h),.087,zinc,8)
        rod((x-width*.37,y+.8,h),(x-width*.37,y+.81,h),.054,rubber,8)
    return x+.21,y+.27,h


def louvres(y,z,w,wood,count,angle):
    # Original recessed rectangular gratings remain visible through the slots.
    with moving('Grille coaming',(0,y,z),'x',0,6):
        for s in sides:
            box(s*w/2,y,z-.04,.084,1.42,.256,iron,.02,zinc)
    pitch=1.32/count
    for j in range(count):
        yy=y-.66+j*pitch+.061
        h=z+.20
        with moving('Vent leaf '+str(j+1),(0,yy,h),'x',angle,6,j*.18):
            rod((-w*.56,yy,h),(w*.56,yy,h),.046,bronze,7)
            box(0,yy+pitch*.42,h-.024,w-.12,pitch*.78,.056,shade,.022,wood)
            for s in sides:
                box(s*w*.28,yy+pitch*.40,h+.032,.045,pitch*.77,.022,zinc)
    return w*.27,y,z+.32


def cowls(y,z,sep,r,paint):
    for s,side in [(-1,'Aft'),(1,'Fore')]:
        yy=y+s*sep
        h=z+.64+.13*s
        with moving(side+' vent collar',(0,yy,z),'z',0,6):
            post(0,yy,z-.08,r*1.3,.25,iron,12,.85)
            post(0,yy,z+.17,r*.69,h-z-.17,paint,12)
            post(0,yy,h-.14,r*.84,.097,bronze,12)
        with moving(side+' wind scoop',(0,yy,h),'z',s*92,12,2+s):
            post(0,yy,h-.04,r*.69,r+.046,paint,12)
            oval(0,yy,h+r,r*.8,r*.81,r*.8,paint)
            def mouth(a,b,rad,tone,t=1):
                rod((0,yy+r*a,h+r),(0,yy+r*b,h+r),r*rad,tone,12,t)
            mouth(0,1.25,.76,paint,1.45)
            mouth(1.25,1.41,1.16,bronze)
            mouth(1.41,1.43,.97,'813d32')
            mouth(1.43,1.45,.68,rubber)
    return .11,y,z+.75


def cradle():
    # Both saddles ride the two existing runners outside the hangar.
    for s,name in [(-1,'Aft'),(1,'Fore')]:
        y=19+s*1.2
        with moving(name+' travelling saddle',(0,y,2.40),'ty',5.85,12,.8):
            for j in sides:
                box(j*.49,y,2.4,.24,.97,.16,iron,.04,zinc)
                rod((j*.48,y,2.54),(j*.91,y,3.13),.083,shade,8)
                box(j*.91,y,3.09,.31,.39,.13,bronze,.04,rubber)
                rod((0,y,2.64),(j*.9,y,3.12),.058,zinc)
            box(0,y,2.55,1.33,.26,.18,shade,.05,'9a845d')
    return .38,22,2.84


def outfit(k):
    if k=='losangeles':return stanchions(.77,2.27,.75,2.1,.83,'d39e45')
    if k=='sturgeon':return deck_warp(-2.7,2.27,-1.52,'d5b66f',True)
    if k=='swiftsure':return drums(0,-4,2.27,'f18045',.89,6)
    if k=='foxtrot':return cowls(-9,1.83,.77,.33,'697b7c')
    if k=='tango':return drums(0,18,2.23,'ffc54b',1.03,4)
    if k=='oscar':return stanchions(-20.84,3.13,1.24,2.86,1.05,'ce633b',True)
    if k=='alfa':return deck_warp(23,1.94,1.32,'bf7052')
    if k=='kilo':return stanchions(15.4,3.94,.89,1.67,.8,'b7644b')
    if k=='typhoon':return stanchions(51,4.5,1.43,3.25,1.28,'e19a4e',True)
    if k=='resolution':return deck_warp(38,1.46,-1.61,'abbcb7')
    if k=='u27':return louvres(-.28*18.5,1.07,.87,'987858',3,60)
    if k=='eclass':return cowls(7.7,1.29,.38,.246,'89958b')
    if k=='viic':return louvres(.28*33.55,1.56,1.38,'79756a',4,68)
    if k=='tclass':return drums(.96,-8.41,1.72,'bc9959',.85,5)
    if k=='b1':return cradle()
    if k=='gato':return louvres(-.28*47.5,1.89,2.39,'586365',3,52)
    raise KeyError(k)


for key in ('losangeles','sturgeon','swiftsure','foxtrot','tango','oscar','alfa','kilo',
            'typhoon','resolution','u27','eclass','viic','tclass','b1','gato'):
    refit(key)
    finish(outfit(key))
