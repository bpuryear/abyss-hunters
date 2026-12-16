"""Animated details for the Atlantic and Four Eras surface hulls.

Positions follow the original unscaled Blender station plans. Positive Y is
forward. All moving equipment is illustrative, including its cycle time.
"""
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parent))
from slip import *

brass = 'c69554'
timber = '916342'
canvas = 'd4c5a5'
blue = '465f70'
signal_red = 'bc4d33'


def haul_down(x, end, z, run):
    # Two short tracks between the landing circle and twin hangar doors.
    # Each shuttle runs against the inside of a pair of steel channels.
    for s, label in zip(sides, ('Port', 'Starboard')):
        a = x*s
        y = end - 1.55
        with moving(label+' guide', (a,y,z), 'x', 0, 12):
            box(a,y-run/2,z+.015,1.31,run+2.22,.102,black,.16)
            for j in sides:
                box(a+.525*j,y-run/2,z+.11,.12,run+2,.099,ash)
                box(a,y-run/2+j*(run/2+.94),z+.115,1.1,.14,.19,orange)
            for i in range(int(run)+2):
                box(a,y+.45-i,z+.12,.82,.12,.026,shade)
        with moving(label+' flight deck shuttle', (a,y,z+.2), 'ty', -run, 12, s+1):
            box(a,y,z+.119,.92,1.49,.18,steel,.09)
            box(a,y,z+.294,1.74,1.16,.18,gold,.16)
            post(a,y,z+.47,.41,.14,deck,10)
            post(a,y,z+.61,.26,.09,steel,10)
            for j in sides:
                box(a+j*.61,y,z+.47,.28,1.05,.26,brass,.07,gold)
                box(a+j*.61,y,z+.73,.25,.21,.025,black)
                rod((a-.41,y+j*.34,z+.57),(a+.41,y+j*.34,z+.57),.074,pale)
    finish((x,end-1.55-run/2,z+.55))


def nets(x,y,z,length,width,n,angle,rim,port=False):
    # Drop panels, outboard of the catwalk. Offset the hinges above the
    # toe strip. The panel centre stays open even at full fold.
    s = -1 if port else 1
    x *= s
    with moving('Net brackets',(x,y,z),'y',0,12):
        for i in range(n+1):
            a = y+length*(i-n/2)
            box(x-.32*s,a,z-.21,.86,.23,.22,shade)
            rod((x-.67*s,a,z-.64),(x,a,z),.081,steel)
    for i in range(n):
        a = y+length*(i-(n-1)/2)
        h = length/2-.074
        with moving('Safety net '+str(i+1),(x,a,z),'y',-s*angle,6,.65*i):
            for dx,c in ((0,steel),(width,rim)):
                rod((x+dx*s,a-h,z),(x+dx*s,a+h,z),.068,c)
            for d in sides:
                rod((x,a+d*h,z),(x+s*width,a+d*h,z),.063,pale)
                rod((x+s*width,a+d*h,z),(x+s*width,a+d*(h-.38),z),.087,white)
            for j in range(8):
                b = a-h+j*h*.25
                for d in sides:
                    rod((x,b+h*.125*(1-d),z),
                        (x+s*width,b+h*.125*(1+d),z),.031,shade,3)
            rod((x+width*s*.5,a-h,z),(x+width*s*.5,a+h,z),.036,ash,3)
    finish((x+s*width*.46,y,z+.46))


def davits(x,y,z,spacing,span,swing):
    # Short swivelling deck-edge davits with a hanging tackle and eye.
    for s,label in zip(sides,('After','Forward')):
        a = y+s*spacing/2
        pivot = x,a,z+1.16
        with moving(label+' pedestal',pivot,'z',0,12):
            post(x,a,z-.045,.47,.24,deck)
            post(x,a,z+.17,.34,1,steel,8,.73)
            post(x,a,z+1,.36,.2,red)
        with moving(label+' davit',pivot,'z',-s*swing,12,1+s):
            tip = x+.5,a+s*span,z+3.7
            post(*pivot,.218,2.71,ash,8,.61)
            rod((x,a,z+2),tip,.171,ash,6,.65)
            rod((x,a,z+3.8),tip,.08,pale)
            rod((x,a,z+1.53),(x+.24,a+s*.48*span,z+2.82),.072,steel)
            b,c,h = tip
            rod((b-.15,c,h),(b+.15,c,h),.23,deck,8)
            for d in sides:
                rod((b,c+d*.18,h),(b,c+d*.09,h-1.86),.041,black,4)
            box(b,c,h-2.08,.29,.36,.53,gold,.07)
            for i in range(8):
                def eye(k):
                    return b,c+.19*cos(k*pi/4),h-2.23+.19*sin(k*pi/4)
                rod(eye(i),eye(i+1),.047,steel,4)
    finish((x+span*.49,y,z+2.4))


def workshop():
    # Land has workshop apertures on 17 m centres from station -51.
    for i,y in enumerate((-34,-17,0,17)):
        p = 11.61,y,11.24
        with moving('Workshop sill '+str(i+1), p,'z',0,12):
            for j in sides:
                box(11.58,y+j*2.77,11.21,.26,.22,3.99,ash)
            box(11.61,y,15.08,.45,5.76,.46,steel,.11)
        # Two sliding leaves stay outside the earlier dark jambs.
        for s,label in zip(sides,(' aft',' forward')):
            a=y+s*1.33
            with moving('Bay '+str(i+1)+label,p,'ty',s*2.59,12,.9*i):
                box(11.63,a,11.26,.12,2.63,3.79,shade)
                for j in range(7):
                    box(11.71,a,11.39+.508*j,.08,2.43,.443,steel)
                box(11.77,a,11.31,.08,2.49,.16,gold)
                box(11.78,a-s*.91,12.57,.12,.09,.64,black)
    finish((11.7,0,13.3))


def hold(y,z,w,l,slide,paint,trim):
    # Protective covers run sideways over the original battened hatch.
    with moving('Coaming runners',(0,y,z),'x',0,12):
        # Shadow the narrow reveal underneath the travelling covers.
        box(0,y,z+.022,w-.17,l-.58,.074,'1b282e',.13)
        for i in sides:
            box(0,y+i*(l/2-.39),z+.096,w-.24,.09,.025,shade)
        for j in sides:
            box(0,y+j*(l/2-.09),z-.1,w+2*slide+.41,.19,.24,deck)
            for s in sides:
                box(s*(w/2+slide+.105),y+j*(l/2-.09),z,.21,.25,.34,trim)
    for s,label in zip(sides,('Port','Starboard')):
        x = s*w/4
        with moving(label+' hatch leaf',(x,y,z),'tx',s*slide,12):
            box(x,y,z+.136,w/2-.065,l,.187,paint,.09)
            for j in range(7):
                box(x,y+l*(j-3)/7,z+.32,w*.45,.103,.093,trim)
            for i in sides:
                box(x+i*w*.209,y,z+.317,.14,l-.12,.14,trim)
                rod((x+i*w*.19,y-.44,z+.45),(x+i*w*.19,y+.44,z+.45),.076,black)
    finish((w/4,y,z+.5))


def ugra():
    # The cargo falls already terminate over the after hatch. Hang a
    # light spreading frame from each gold block, free to swing in roll.
    for s,label in zip(sides,('Port','Starboard')):
        x,y,z = s*5,-75,19.85
        with moving(label+' spreader',(x,y,z),'y',s*16,6,1+s):
            post(x,y,z-.42,.16,.51,shade)
            for d in sides:
                rod((x,y,z-.29),(x,y+2.69*d,z-3.86),.065,black)
                for j in sides:
                    rod((x,y+2.69*d,z-3.86),(x+j*.93,y+2.69*d,z-5.36),.054,deck)
                    post(x+j*.93,y+2.69*d,z-5.48,.12,.23,orange)
                box(x,y+2.69*d,z-5.39,2.16,.18,.16,brass)
            box(x,y,z-4.12,.36,5.81,.42,gold)
            box(x,y,z-4.18,.53,5.88,.09,deck)
            for i in range(5):
                box(x,y+1.15*(i-2),z-4.14,.39,.21,.46,black)
    finish((5,-75,16))


def drums(x,ys,z,r,turn,paint):
    # Fit exposed, keyed winding heads to the original horizontal axles.
    for index,y in enumerate(ys):
        with moving('Winding head '+str(index+1),(x,y,z),'x',
                    turn*(-1)**index,6,index*.85):
            rod((x-.12,y,z),(x+.19,y,z),r,deck,16)
            rod((x+.18,y,z),(x+.26,y,z),r*.91,paint,16)
            rod((x+.26,y,z),(x+.48,y,z),r*.36,black,10)
            rod((x+.47,y,z),(x+.51,y,z),r*.25,brass,8)
            for j in range(6):
                u,v = r*cos(j*pi/3),r*sin(j*pi/3)
                rod((x+.283,y+.27*u,z+.27*v),(x+.283,y+.93*u,z+.93*v),
                    r*.066,gold if not j else shade,4)
                rod((x+.28,y+.74*u,z+.74*v),(x+.37,y+.74*u,z+.74*v),
                    r*.077,black,6)
    finish((x+.35,sum(ys)/len(ys),z))


def skylight(y,z,w,l,angle,paint):
    # A centre ridge and butterfly shutters, aligned with the five old
    # glass lights to each side. Let light through the slatted timber.
    z += .71
    with moving('Ridge beam',(0,y,z),'y',0,12):
        box(0,y,z-.18,.27,l,.22,paint,.039)
        rod((0,y-l/2,z+.04),(0,y+l/2,z+.04),.074,brass)
    for s,label in zip(sides,('Port','Starboard')):
        x = w*.245*s
        with moving(label+' engine room shutters',(0,y,z+.04),'y',-s*angle,12,1+s):
            for d in sides:
                box(x+d*w*.202,y,z+.025,.096,l*.934,.108,paint)
            for i in range(5):
                a = y+(i-2)*l*.184
                for d in sides:
                    box(x,a+d*l*.063,z,w*.442,l*.042,.081,timber)
                box(x,a,z,w*.446,l*.036,.09,paint)
                rod((0,a-.12,z+.04),(0,a+.12,z+.04),.091,deck,6)
                box(x*.5,a,z+.075,w*.24,.083,.065,brass)
            rod((x*1.78,y-.32,z+.11),(x*1.78,y+.32,z+.11),.069,brass)
    finish((w*.18,y,z+w*.18))


def cowls(y,z,x,r,h,angle,paint):
    # Bell mouth above a gooseneck with a dark throat and contrasting
    # flared lip. Opposite offsets keep the cowls facing the same wind.
    for s,label in zip(sides,('Port','Starboard')):
        a = s*x
        pivot = (a,y,z+h)
        with moving(label+' air trunk',pivot,'z',0,12):
            post(a,y,z-.04,r*1.13,.18,deck,10)
            post(a,y,z+.12,r*.72,h-.12,paint,10)
            post(a,y,z+h-.21,r*.86,.18,brass,10)
        with moving(label+' cowl',pivot,'z',angle,12,s*.52+1):
            post(a,y,z+h-.033,r*.73,r*1.81,paint,10)
            b = z+h+r*1.56
            oval(a,y,b,r*.76,r*.79,r*.82,paint)
            rod((a,y,b),(a+r*1.27,y,b),r*.76,paint,12,1.47)
            rod((a+r*1.25,y,b),(a+r*1.46,y,b),r*1.14,pale,12)
            rod((a+r*1.458,y,b),(a+r*1.5,y,b),r*.966,signal_red,12)
            rod((a+r*1.5,y,b),(a+r*1.53,y,b),r*.68,ink,12)
            for d in sides:
                rod((a+r*1.55,y+d*r*.31,b-r*.99),
                    (a+r*1.55,y+d*r*.31,b+r*.99),.032,steel,4)
    finish((x,y,z+h+r))


def scuttle(y,z,w,l,paint):
    # Split weather shutters on the raised companionway.
    z += 1.86
    with moving('Companion frame',(0,y,z),'x',0,12):
        box(0,y,z-.082,.76*w,.78*l,.11,deck,.18,ink)
        for i in range(5):
            box(0,y+(i-2)*l*.132,z+.031,.64*w,.064,.031,shade)
    for s,label in zip(sides,('Port','Starboard')):
        x = w*.36*s
        with moving(label+' storm cover',(x,y,z+.089),'y',s*76,6,.47*(s+1)):
            box(x*.51,y,z+.073,w*.352,l*.74,.096,paint,.055)
            for j in sides:
                a = y+j*.236*l
                box(x*.51,a,z+.167,w*.34,.112,.067,ash)
                rod((x,a-.21,z+.093),(x,a+.21,z+.093),.081,brass)
            rod((x*.19,y-.27,z+.22),(x*.19,y+.27,z+.22),.056,black)
            for j in sides:
                post(x*.19,y+.27*j,z+.156,.054,.074,black)
    finish((w*.15,y,z+w*.21))


def barrier(y,z,w,dy,paint):
    # Two transverse aircraft barriers. Each folds longitudinally, leaving
    # the landing stripes between its padded upper and lower members.
    for i,label in enumerate(('After','Forward')):
        a = y+i*dy
        with moving(label+' barrier shoes',(0,a,z),'x',0,12):
            for s in sides:
                box(w*s,a,z-.19,.76,1.1,.42,blue,.115)
                rod((w*s-.34,a,z+.22),(w*s+.34,a,z+.22),.196,steel,8)
        with moving(label+' barrier',(0,a,z+.22),'x',79,6,.73*i):
            for s in sides:
                rod((w*s,a,z+.22),(w*s,a+2.46,z+.22),.142,paint,6,.64)
                rod((w*s,a+1.83,z+.22),(w*s,a+2.17,z+.22),.129,white)
            for b in (.56,1.33,2.35):
                rod((-w,a+b,z+.22),(w,a+b,z+.22),.057,black,4)
            for j in range(-6,7):
                x = w*j/7
                rod((x,a+.56,z+.22),(x,a+2.35,z+.22),.055,canvas,4)
    finish((w*.84,y+dy/2,z+1))


# Keyed to deck elevations and stations in tools/atlantic12/tools and tools/eras.
plans = {
    'perry': (haul_down,2.55,-41,5.17,6.6),
    'spruance': (haul_down,3.1,-29,6.14,9.4),
    'type42': (nets,6.78,-51,4.71,4.32,1.57,3,66,signal_red),
    'type22': (nets,7.08,-49,4.71,4.51,1.86,4,77,white,True),
    'udaloy': (davits,7.15,-63,5,4.4,3.44,71),
    'sovremenny': (davits,7.47,-25,9.84,3.56,3.14,65),
    'emory': (workshop,),
    'yellowstone': (hold,64,10.9,10.7,12.74,2.77,steel,pale),
    'ugra': (ugra,),
    'edenton': (drums,3.31,(-21,-14),5.57,1.44,360,steel),
    'huszar': (skylight,-22,1.54,2.6,4,58,'675342'),
    'sloop': (skylight,-26,2.77,4.72,5,41,'a58563'),
    'gaa': (hold,23,5.14,7.22,8.4,.92,timber,canvas),
    'novara': (skylight,-50,3.66,4.51,5,68,'89958b'),
    'flower': (scuttle,13.22,4.08,2.57,3.14,'739e9e'),
    'river': (cowls,-30.94,4.22,.53,.32,.91,96,'c8d7d7'),
    'tribal': (scuttle,-41.12,2.89,3.78,4.61,'596c76'),
    'z36': (cowls,-38.52,7.31,1.16,.54,1.24,117,'94a0a7'),
    'essex': (barrier,-29,17.56,14.39,5.4,brass),
    'casablanca': (nets,13.86,-9,12.65,3.28,1.69,3,71,canvas),
    'cimarron': (drums,9.69,(-28.79,-27.21),5.4,.67,360,blue),
    'lst': (drums,1.58,(-44,-40),5.85,.87,250,steel),
}

for key,(draw,*args) in plans.items():
    refit(key)
    draw(*args)
