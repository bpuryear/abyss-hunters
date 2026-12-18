"""Steam and missile escorts. Dimensions in metres. Rebuild with the wave2 batch."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from slip import *

# overall length, beam, moulded draft, freeboard, stern fullness, hull numerals
ships = {
    'kidd': (171.6,16.8,5.85,6.14,.76,'993'),
    'knox': (133.5,14.25,4.45,5.5,.71,'1052'),
    'garcia': (126.3,13.5,4.3,5.18,.66,'1040'),
    'brooke': (126.3,13.5,4.3,5.18,.66,'1'),
    'rommel': (133.2,14.3,4.7,5.16,.61,'187'),
    'adams': (133.2,14.3,4.7,5.16,.61,'2'),
}


def markings(patch,s):
    # Narrow strokes, with shadow offsets on the flared shell
    glyphs = {'0':'abcdef','1':'bc','2':'abdeg','3':'abcdg','4':'bcfg',
              '5':'acdfg','9':'abcdfg'}
    bars = [(.03,0,.94,.12),(.81,.055,.19,.445),(.81,.5,.19,.45),
            (.03,.88,.94,.12),(0,.5,.19,.45),(0,.055,.19,.445),(.03,.44,.94,.12)]
    for i,digit in enumerate(number):
        strokes=[bar for j,bar in enumerate(bars) if 'abcdefg'[j] in glyphs[digit]]
        if number=='1':
            strokes=[(.34,0,.32,1),(.07,0,.27,.18),(.02,.81,.32,.19),(.66,.81,.32,.19)]
        for x,y,w,h in strokes:
            a=(i-len(number)/2)*1.28+x+.14
            for dx,dy,c in [(-.09,.033,ink),(0,0,white)]:
                patch(.52+.157*(s*(a+dx+w/2)-w/2),.195+.46*y+dy,.157*w,.46*h,c,.065 if dx else .097)


def stencil(number,s,breadth):
    # Continuous bevelled strokes keep the full figure connected in Economy.
    paths={
        '0':[(.37,.2),(1.51,.2),(1.68,.37),(1.68,2.49),(1.51,2.66),
             (.37,2.66),(.2,2.49),(.2,.37),(.37,.2)],
        '1':[(.25,2.28),(.64,2.66),(1.02,2.66),(1.02,.01)],
        '2':[(.2,2.04),(.2,2.49),(.37,2.66),(1.51,2.66),(1.68,2.49),
             (1.68,1.95),(.2,.71),(.2,.2),(1.87,.2)],
        '5':[(1.84,2.66),(.2,2.66),(.2,1.49),(1.51,1.49),(1.68,1.32),
             (1.68,.37),(1.51,.2),(.37,.2),(.2,.37),(.2,.72)]
    }
    for index,digit in enumerate(number):
        points=list(map(V,paths[digit]))
        station=(57.65 if number=='2' else 55.81+(index-1.5)*2.36)
        for shadow in (True,False):
            def stroke(p):
                y=station+s*(p.x-.94-(.15 if shadow else 0))
                z=3.07+p.y-(.17 if shadow else 0)
                return (s*(breadth(y,z)+(.06 if shadow else .104)),y,z)
            norms=[]
            for a,b in zip(points,points[1:]):
                delta=(b-a).normalized()
                norms.append(V((-delta.y,delta.x)))
            closed=points[0]==points[-1]
            edges=[]
            for j,p in enumerate(points):
                a=norms[j-1 if j or closed else 0]
                b=norms[j] if j<len(norms) else norms[0 if closed else -1]
                n=(a+b)*(.195/(1+a.dot(b)))
                edges.append((stroke(p-n),stroke(p+n)))
            for (a,b),(c,d) in zip(edges,edges[1:]):
                add([a,c,d,b][::s],ink if shadow else white)


def shell():
    stations=[(-1,stern,stern*.77,.29),(-.94,stern+.092,stern*.92,.43),
              (-.84,.872,.778,.65),(-.7,.955,.916,.86),(-.5,.995,.982,.98),
              (-.29,1,1,1),(.14,1,1,1),(.32,.994,.97,.974),(.465,.96,.90,.916),
              (.58,.889,.788,.811),(.69,.786,.655,.69),(.815,.591,.443,.475),
              (.89,.41,.282,.32),(.95,.227,.136,.2),(1,.009,.007,.11)]
    previous=None
    flank=[]
    for u,w,m,d in stations:
        y=u*L
        sheer=Z+2.76*(max(0,u-.45)/.55)**1.6
        rake=(5.9 if key=='kidd' else 4.95)*max(0,u)**3
        water=y-rake
        half=[(w*B,y,sheer),(.995*w*B,y-.035*rake,sheer-.21),
              (m*B,water,.57),(.99*m*B,water-.022*rake,.23),
              (.968*m*B,water-.048*rake,-.42),(.94*m*B,water-.076*rake,-.78),
              (.834*m*B,water-.55,-D*d*.76),(.624*m*B,water-.79,-D*d*.94),
              (.276*m*B,water-.93,-D*d)]
        half=[(x,max(yy,-L+max(-z,0)*.64),z) for x,yy,z in half]
        row=half+[(-x,yy,z) for x,yy,z in half[::-1]]
        flank.append(row)
        if previous:
            bands=[pale,'909fa5','63737b',black,'2c3438','9a5040',red,'783939']
            join(previous,row,[deck]+bands+['613638']+bands[::-1])
            for s in sides:
                a,b=[(s*q[0][0],*q[0][1:]) for q in (previous,row)]
                if u<-.5 and key not in ('adams','rommel'):
                    rod(a,b,.106,steel,4)
                else:
                    rail(a,b)

                def patch(t,v,width,height,c,offset=.035):
                    def point(i,j):
                        a,b=[V(q[1]).lerp(V(q[2]),j) for q in (previous,row)]
                        x,yy,z=a.lerp(b,i)
                        return (s*(x+offset),yy,z)
                    add([point(t,v),point(t,v+height),point(t+width,v+height),point(t+width,v)][::s],c)
                if .815<=u<=.95:
                    continue
                for i in range(2):
                    t=random.uniform(.07,.89)
                    patch(t,.03,.036,.06,deck)
                    patch(t,.09,.017,random.uniform(.07,.39),random.choice(['829297','828684','868e8b']))
                for i in range(3):
                    patch(random.uniform(0,.72),random.uniform(.8,.96),.19,.026,'819195')
        else:
            add(row[::-1],steel)
        previous=row
    add(row,steel)
    # Project the number in profile, above the hawse. Interpolate
    # longitudinally at constant height to counter the stem rake.
    def breadth(y,z):
        last=None
        for section in flank:
            a,b=map(V,section[1:3])
            q=a.lerp(b,(z-a.z)/(b.z-a.z))
            if last and last.y<=y<=q.y:
                return last.lerp(q,(y-last.y)/(q.y-last.y)).x
            last=q
        raise ValueError((y,z))
    for s in sides:
        def paint(t,v,w,h,c,offset):
            def point(i,j):
                z=(8.32-7.02*j) if key=="kidd" else (6.98-6.2*j)
                if key=='kidd':
                    y=67.4+(i-.52)*9.48+s*(.45-j)*1.48
                else:
                    station={'brooke':54.08,'garcia':52.46}
                    y=station[key]+(i-.52)*7.59
                return (s*(breadth(y,z)+offset),y,z)
            if key=='kidd':
                # Low-visibility hull numbers seen on the 1987 homecoming.
                c='27333b' if c==white else '0b1319'
            add([point(t,v),point(t,v+h),point(t+w,v+h),point(t+w,v)][::s],c)
        if key=='rommel':
            from rommel_marks import markings as pennant_number
            pennant_number(s,breadth)
        elif key in ('knox','adams'):
            stencil(number,s,breadth)
        else:
            markings(paint,s)
        if key=='rommel':
            from rommel import anchor
            anchor(s,breadth)
            continue
        y,z=(75.21,5.82) if key=='kidd' else (46.03,4.32)
        a=V((s*breadth(y,z),y,z))
        out=V((s*.51,.11,-.09))
        rod(a-out*.34,a+out*.53,.69,steel,12)
        rod(a+out*.53,a+out*.62,.48,black,12)
        rod(a,a+out,.175,shade,7)
        for j in sides:
            b=a+out+V((0,j*.68,-.21))
            rod(a+out,b,.154,deck,5)
            rod(b,b+V((0,j*.18,.72)),.245,shade,5,.23)
    loft([[(a*B*cos(i*tau/16),L*u+b*sin(i*tau/16),z) for i in range(16)]
          for a,b,u,z in [(.28,5.65,.79,-D+.16),(.346,7.57,.777,-D+1.16),
                          (.325,8.6,.752,-1.38),(.225,9.42,.746,.06)]],red)
    oval(0,.79*L,-D+.72,B*.375,7.4,2.44,'443e40',14)
    for s in (sides if key in ('kidd','adams','rommel') else [0]):
        x=s*B*.42
        rod((x,-.63*L,-D*.65),(x,-.89*L,-D*.85),.34,red)
        box(x,-.934*L,-D*1.2,.46,3.3,D,red,.15,dy=.4)
        for i in range(5):
            a=i*tau/5
            rod((x,-L*.884,-D*.85),(x+1.64*cos(a),-L*.884-.4,-D*.85+1.64*sin(a)),.46,'957446',6,.55)
    steam=key in ('adams','knox','rommel')
    for s in sides:
        for u in (.67,-.76,-.9):
            x=s*B*.56
            rise=.72 if u>0 else 0
            box(x,L*u,Z+rise-.08,.92,1.88,.32,shade,.15)
            for j in sides:
                post(x,L*u+j*.5,Z+rise+.24,.2,.47,black)
                if steam and u>0:
                    post(x,L*u+j*.5,Z+rise+.69,.237,.058,shade,10,.94)
        if key=='kidd':
            # Keep the windlass and anchor cables well ahead of the gun.
            post(s*1.54,65.52,Z+.66,.68,.98,steel,10)
            post(s*1.54,65.52,Z+1.64,.74,.16,pale,10)
            rod((s*1.54,65.52,Z+1.47),(s*1.82,75.4,Z+2.15),.145,black,7)
            continue
        a=(s*.93,L*.706,Z+.82)
        b=(s*1.12,L*.921,Z+2.29)
        if steam:
            # Cast base, dark cable groove, flared lip and brake cover.
            x,y=a[:2]
            post(x,y,Z+.65,.639,.39,shade,14,.92)
            post(x,y,Z+1.04,.58,.085,steel,14)
            post(x,y,Z+1.125,.466,.238,black,14,1.06)
            post(x,y,Z+1.363,.609,.081,steel,14,.96)
            post(x,y,Z+1.444,.291,.091,shade,10,.84)
            post(x,y,Z+1.535,.164,.043,pale,6)
            # Keep the cable just above the rising forecastle and drop
            # its end into the dark oval of the hawse.
            if key=='rommel':
                from rommel import chain
                chain((x,y,Z+1.21),b,L,Z)
            else:
                rod((x,y,Z+1.21),b,.11,black,6)
            for i in range(0 if key=='rommel' else 6):
                u=(i+1)*.022+.023
                rod((x-.14,y+u*(b[1]-y),Z+1.21+u*1.08),
                    (x+.14,y+u*(b[1]-y),Z+1.21+u*1.08),.048,shade,4)
            oval(*b,.56,.72,.19,ink,7)
            continue
        post(*a[:2],Z+.53,.55,.79,shade)
        post(*a[:2],Z+1.32,.66,.13,pale)
        rod(a,b,.135,black)
        oval(*b,.56,.72,.19,ink,7)


if __name__=='__main__':
    selected=sys.argv[sys.argv.index("--")+2:]
    for key,(length,beam,D,Z,stern,number) in ships.items():
        if selected and key not in selected:
            continue
        L=length/2
        B=beam/2
        begin(key,length)
        shell()
        # Fairleads, capstans, deck lockers and stern safety rail.
        rail((-B*stern,-L,Z),(B*stern,-L,Z))
        for s in sides:
            for u in (-.95,.82):
                if key=='kidd' and u>0:
                    continue
                x=s*B*.269
                box(x,L*u,Z+(.96 if u>0 else 0),1.37,1.78,.65,steel,.19,shade)
                post(x,L*u,Z+(1.61 if u>0 else .65),.44,.28,deck)
            x=s*(B*stern-.53)
            box(x,-L+.55,Z,.46,.92,.43,shade)
            post(x,-L+.55,Z+.43,.16,.28,orange)
        if key=='kidd':
            from kidd import draw as draw_kidd
            draw_kidd(Z)
            continue
        if key in ('brooke','garcia'):
            from frigate_pair import draw
            draw(key,Z)
            continue
        if key=='rommel':
            from rommel import draw
            draw(Z)
            continue
        from steam_escorts import draw
        draw(key,Z)
