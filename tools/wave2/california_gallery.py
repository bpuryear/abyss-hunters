"""CGN-36 waist, estimated from 6449880, 6419090 and 6476712."""
from slip import *


def screen(a,b,n,corner=False):
    # Grey dodgers hang just off the stanchions. A dark bound edge
    # runs below the bright top rail. Leave the aft inboard entry clear.
    a,b=V(a),V(b)
    step=(b-a)/n
    up=V((0,0,1))
    rod(a+.98*up,b+.98*up,.037,pale,6)
    rod(a+.89*up,b+.89*up,.044,deck,4)
    rod(a+.08*up,b+.08*up,.043,shade,4)
    for i in range(n):
        p=a+i*step
        if i or not corner:
            rod(p,p+.98*up,.041,steel,5)
            for k in (.18,.78):
                rod(p+k*up,p+(k+.047)*up,.049,pale,5)
        lo=p+.018*step
        hi=p+.982*step
        # Give the cloth thickness so it reads from either camera.
        t=up.cross(step).normalized()*.018
        loft([[k+h*up for k in (lo-t,hi-t,hi+t,lo+t)] for h in (.065,.89)],
             ('8b989c','939fa2','909da2')[i%3])


def wing(s,z):
    x,y,h=s*7.06,-17.3,z+9
    # Flat outer face with bevels in elevation, not just plan view.
    loft([ring(s*6.41,y,h+dz,5.78,length,.19) for dz,length in
          ((-.65,4.31),(-.19,5.56),(0,5.56))],ash,deck)
    box(s*9.29,y,h-.12,.064,5.18,.095,pale)
    for j in sides:
        a=y+j*2.68
        screen((s*9.19,a,h),(s*3.91,a,h),5)
        end=a-j*.95
        box(s*3.91,(a+end)/2,h,.09,1,.14,steel)
        rail((s*3.91,a,h),(s*3.91,end,h),.98)
    screen((s*9.19,y-2.68,h),(s*9.19,y+2.68,h),6,corner=True)

    # Plate knees flare out from the first tier. The lower flange
    # follows the rake and terminates in the transverse deck beam.
    for v in (y-1.72,y+1.72):
        loft([ring(s*(4.04+w/2),v,z+a,w,.18)
              for a,w in ((3.09,.26),(7.98,4.71),(8.36,4.71))],steel)
        rod((s*4.21,v,z+3.09),(s*8.73,v,z+8.04),.153,ash,4)
        box(s*6.41,v,z+7.99,4.91,.29,.36,shade)
        box(s*6.41,v,z+7.98,4.91,.4,.08,ash)
    box(s*7.06,y,z+8.08,.33,4.01,.27,steel)
    # A dark opening under the platform is visible in the 1986
    # broadside. The raised frame and drain run are interpretations.
    box(s*4.13,y,z+4.34,.09,1.24,.71,shade,.04)
    box(s*4.19,y,z+4.41,.05,1.11,.57,ink)
    box(s*4.23,y,z+5.04,.29,1.36,.08,ash)
    for j in sides:
        box(s*4.23,y+j*.58,z+4.36,.12,.06,.68,ash)
    u=y-1.09
    rod((s*6.13,u,z+8.35),(s*6.13,u,z+7.75),.088,steel,8)
    rod((s*6.13,u,z+7.75),(s*4.5,u,z+7.44),.088,steel,8)
    post(s*4.5,u,z,.088,7.44,ash,8)
    for k in (1.17,3.91,5.55):
        box(s*4.33,u,z+k,.43,.09,.09,shade)
        post(s*4.5,u,z+k,.115,.1,pale,8)
    circle(x,y,h+.02,1.86,.07,'99885f')
    return ('phalanx',x,y,h,s)
