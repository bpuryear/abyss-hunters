"""1943 Atlantic escort class studies. Metres, stern to bow, z=0 waterline."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from yard import *
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'wave2'))
import north_atlantic

# LOA, half beam, draft, after deck height, raised deck height, break, stem rise,
# transom fullness, forward rake, base finish, disruptive paint, weather deck
designs = {
    'flower': (62.5,5.05,3.5,2.12,4.08,-6,1.14,.355,1.32,'d6ded8','629598','66675e'),
    'river': (91.8,5.6,3.7,2.42,4.58,-9,1.22,.31,1.48,'c8d7d7','7394a7','506164'),
    'tribal': (115,5.565,3.43,2.89,5.19,12,1.55,.27,3.43,'acbfc4','465e6e','444d52'),
    'z36': (127,6,4.65,3.23,5.64,10,1.95,.63,3.88,'9faeb5','59616a','50585d')
}

def shell():
    # Deck edge rails follow longitudinal sheer. The narrower waterline leaves
    # room under the counter stern and a pronounced flare at the bow.
    knuckles=[(-1,stern),(-.993,stern+.14),(-.97,stern+.30),(-.93,stern+.405),
              (-.86,.75),(-.75,.85),(-.6,.935),(-.45,.977),(-.3,.997),(-.15,1),
              (0,1),(.15,1),(.3,.985),(.45,.94),(.56,.88),(.67,.78),
              (.76,.66),(.84,.509),(.905,.34),(.96,.155),(1,.012)]
    if key=='z36':
        knuckles[:5]=[(-1,.63),(-.978,.687),(-.94,.735),(-.9,.78),(-.86,.81)]
    if key=='flower':
        knuckles[:8]=[(-1,.355),(-.99,.462),(-.96,.575),(-.91,.668),(-.86,.738),(-.75,.903),(-.6,.982),(-.45,.997)]
    if key=='river':
        knuckles[4]=(-.86,.798)
    cut=step/L
    for i,((u,w),(v,a)) in enumerate(zip(knuckles,knuckles[1:])):
        if u<cut<v:
            knuckles.insert(i+1,(cut,w+(a-w)*(cut-u)/(v-u)))
            break

    # Preserve the historic end stations for the projection of the bow fittings.
    rows=[]
    prev=None
    for u,w in knuckles:
        y=u*L
        h=(high if u>=cut else low)+rise*max(0,(u-.55)/.45)**1.6
        x=B*w
        run=max(0,-u)**5
        m=x*(1-.33*max(u,0)**3-.37*run)
        waterY=y-rake*max(u,0)**3.85+1.6*run
        dz=D*(1-.73*run-.38*max(0,u)**6)
        if key=='flower':
            # More clearance beneath the counter for the single centre screw.
            dz*=1-.39*max(0,min(1,(-u-.7)/.17))
        half=[(x,y,h),(x*.998,y-.02,h-.15),(m,waterY,.45),
              (m*.994,waterY,-.32),(m*.95,waterY+.28*run,-dz*.52),
              (m*.85,waterY+.55*run,-dz*.78),(m*.61,waterY+run,-dz*.94),
              (m*.31,waterY+1.4*run,-dz)]
        q=half+[(-x1,y1,z1) for x1,y1,z1 in reversed(half)]
        rows.append(q)
        if not prev:
            for i,c in enumerate([pale,paint,black,'9d5244',red,'793c39','683637']):
                add([q[-1-i],q[-2-i],q[i+1],q[i]],c)
            prev=q
            continue
        if u==cut:
            aft=q.copy()
            for i in [0,1,-1,-2]:
                aft[i]=(*q[i][:2],low-(.15 if i in [1,-2] else 0))
            add([aft[0],q[0],q[-1],aft[-1]],shade)
        else:
            aft=q
        colors=[pale,paint,black,'9d5244',red,'793c39','683637']
        # Split the hull skin at the paint line. Offset quads cut into
        # the changing flare near the stem and leave triangular gaps.
        def split(r):
            u=r[0][1]/L
            t=north_atlantic.paint_edge(key,u)
            p=V(r[1]).lerp(V(r[2]),t)
            return r[:2]+[p]+r[2:-2]+[(-p.x,p.y,p.z)]+r[-2:]
        colors.insert(2,{'river':'8ca5ab','tribal':'536b77','z36':'697d89',
                         'flower':'527572' if -.6<u<=.15 else '80a3ae'}[key])
        join(split(prev),split(aft),[floor]+colors+['552e30']+colors[::-1])
        span=aft[0][1]-prev[0][1]
        for s in sides:
            def point(a,b,offset=.038):
                def p(r):
                    return V(r[1]).lerp(V(r[2]),b)
                xx,yy,zz=p(prev).lerp(p(aft),a)
                return (s*(xx+offset),yy,zz)
            def patch(poly,c,d=.038):
                add([point(a,b,d) for a,b in poly][::s],c)
            if -.92<u<.97:
                count=round(span/2.2)
                for i in range(count):
                    a=(i+.5)/count
                    b=.83/(h-.6)
                    dx=.118/span
                    dy=.118/(h-.6)
                    if key=='flower' and 13.5<point(a,b)[1]<19.6:continue
                    patch([(a+dx*cos(j*tau/8),b-dy*sin(j*tau/8)) for j in range(8)],ink,.076)
                    if random.random()<.37:
                        length=random.uniform(.12,.42)
                        dx*=random.uniform(.29,.78)
                        length*=random.uniform(.55,1.16)
                        if key=="river" and 22.6<point(a,b)[1]<27.4:
                            continue
                        patch([(a-dx,b+dy),(a,b+dy+length),(a+dx,b+dy)],'94887a',.079)
            def edge(r):
                return (r[0][0]*s,r[0][1],r[0][2])
            rail(edge(prev),edge(aft),.83)
            rod(edge(prev),edge(aft),.069,ash,4)
        prev=q
    add(q,paint)
    north_atlantic.build(key,rows,low,high,rise,D)

if __name__=='__main__':
    selected=[k for k in sys.argv[sys.argv.index('--')+2:] if not k.startswith('--')]
    for key,(length,B,D,low,high,step,rise,stern,rake,paint,accent,floor) in designs.items():
        if selected and key not in selected:continue
        L=length/2
        begin(key,length)
        shell()
