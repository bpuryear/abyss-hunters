"""Original Atlantic bluefin tuna, Thunnus thynnus. Metres, Blender +Y forward.
Build with blender -b -t 2 --factory-startup --python-exit-code 1 -P models/pelagic/bluefin.py
"""
from math import pi, tau, cos, sin, sqrt, exp, atan, radians
from functools import lru_cache
from bisect import bisect
from pathlib import Path

import bpy
import bmesh
from mathutils import Vector, Quaternion

OUT=Path('results/pelagic').resolve()
OUT.mkdir(parents=True,exist_ok=True)
L=2.35

# Distance from snout, half-beam and upper/lower margins. A compressed caudal
# peduncle carries the keels and the base of the lunate tail.
BODY=[
 (0,.003,.011,.003),(.006,.022,.023,-.003),(.024,.040,.041,-.017),
 (.060,.062,.063,-.037),(.095,.077,.079,-.057),(.140,.096,.100,-.080),
 (.200,.119,.124,-.112),(.275,.144,.153,-.151),(.36,.163,.180,-.192),
 (.46,.181,.210,-.230),(.58,.196,.246,-.264),(.72,.207,.270,-.289),
 (.86,.208,.281,-.296),(1.02,.202,.277,-.284),(1.20,.186,.254,-.263),
 (1.37,.159,.221,-.226),(1.55,.126,.172,-.175),(1.71,.094,.122,-.127),
 (1.85,.070,.079,-.085),(1.96,.053,.046,-.053),(2.03,.043,.031,-.039),
 (2.08,.037,.030,-.035),(2.114,.032,.039,-.042),(2.146,.022,.036,-.040),
 (2.17,.011,.021,-.024),(2.19,.003,.004,-.006)]
ST=[r[0] for r in BODY]

def lerp(a,b,t):
    return tuple(x+(y-x)*t for x,y in zip(a,b))

def fade(a,b,t):
    f=max(0,min(1,(t-a)/(b-a)))
    return f*f*(3-2*f)

def tint(c,t):
    return tuple(min(255,max(0,v*t)) for v in c)

def linear(c):
    return tuple(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
                 for v in (i/255 for i in c))+(1.,)

@lru_cache(None)
def profile(s):
    i=min(len(BODY)-2,max(0,bisect(ST,s)-1))
    j=i+1
    h=ST[j]-ST[i]
    t=(s-ST[i])/h
    a,b=max(0,i-1),min(len(ST)-1,j+1)
    def slope(q,r,k):
        return (BODY[r][k]-BODY[q][k])/(ST[r]-ST[q])
    return tuple((1-t)**2*((1+2*t)*BODY[i][k]+h*t*slope(a,j,k))
                 +t*t*((3-2*t)*BODY[j][k]-h*(1-t)*slope(i,b,k)) for k in [1,2,3])

def flank(s,z):
    w,top,bot=profile(s)
    return w*sqrt(max(.0001,1-((2*z-top-bot)/(top-bot))**2))

def skin(s,a):
    u=sin(a)+.025*sin(12*s)+.030*sin(26*s+2*a)*sin(9*s+a)
    # A very dark back, blue midtone and narrow iridescent reflection above the lateral line.
    c=lerp((224,224,211),(154,171,180),fade(-.75,-.25,u))
    c=lerp(c,(203,222,224),fade(-.33,.04,u))
    c=lerp(c,(88,160,177),fade(.03,.23,u))
    c=lerp(c,(13,69,114),fade(.21,.45,u))
    c=lerp(c,(8,28,55),fade(.45,.89,u))
    c=lerp(c,(43,104,130),.64*exp(-((u-.41-.12*sin(2*s))/.068)**2))
    # Flecked silver bars low on the flank. Modulate the strength and spacing.
    bars=cos(65*s+u*1.8+1.3*sin(12*s))
    f=fade(.40,.70,s)*(1-fade(1.49,1.93,s))
    c=lerp(c,(250,245,223),f*fade(.18,.95,bars)*exp(-((u+.40)/.32)**2)*.64)
    # Pearl and brass gill plates.
    c=lerp(c,(209,195,147),.49*exp(-((s-.385)/.134)**2-((u-.07)/.41)**2))
    c=lerp(c,(65,83,95),.55*exp(-((s-.525)/.075)**2-((u-.035)/.28)**2))
    # Tiny disruptions in the pearl bands suggest changes of scale direction.
    shimmer=sin(117*s+14*a)*sin(131*s-16*a)
    c=lerp(c,(112,192,201),.21*exp(-((u-.32-.15*sin(2*s))/.056)**2))
    c=lerp(c,(115,146,161),.52*exp(-((u+.485)/.083)**2)*f*fade(.12,.88,bars))
    return tint(c,1+.052*shimmer+.034*sin(33*s+9*a)*sin(17*s+22*a))

points=[]
faces=[]
colors=[]
charts=[]
regions=[]
def rings(rows,n,section,region='body'):
    start=len(points)
    for i,row in enumerate(rows):
        for j in range(n):
            x,s,z,c=section(row,tau*j/n)
            points.append((x,L/2-s,z))
            colors.append(linear(c))
            regions.append(region)
            if i:
                k=start+i*n
                b=(j+1)%n
                faces.append((k-n+j,k-n+b,k+b,k+j))
                charts.append([(v/(len(rows)-1),a/n) for v,a in
                               [(i-1,j),(i-1,j+1),(i,j+1),(i,j)]])
    for k in (start,len(points)-n):
        faces.append(tuple(range(k,k+n)))
        charts.append([(.5+.49*cos(tau*j/n),.5+.49*sin(tau*j/n)) for j in range(n)])

def body():
    def section(s,a):
        w,t,b=profile(s)
        return w*cos(a),s,(t+b+(t-b)*sin(a))/2,skin(s,a)
    stations=[a+(b-a)*j/4 for a,b in zip(ST,ST[1:]) for j in range(4)]+[ST[-1]]
    rings(stations,44,section)

def line(side,path,color,offset=0):
    # A bevel follows the changing cheek tangent. Radii are in metres.
    # Interpolate cheek curves to keep highlights smooth in close views.
    curved=[]
    for j in range(len(path)-1):
        a,b,c,d=[path[min(len(path)-1,max(0,j+k))] for k in [-1,0,1,2]]
        mid=tuple((-i+9*j+9*k-l)/16 for i,j,k,l in zip(a,b,c,d))
        curved.extend((b,mid))
    path=curved+[path[-1]]
    def section(i,a):
        s,z,r=path[i]
        ds,dz,_=[b-a for a,b in zip(path[max(i-1,0)],path[min(i+1,len(path)-1)])]
        k=sin(a)*r/max(.0001,(ds*ds+dz*dz)**.5)
        v,h=s-dz*k,z+ds*k
        return side*(flank(v,h)+offset+r*cos(a)),v,h,color
    rings(range(len(path)),7,section)

def head(side):
    # Recess rim, silvery iris, dark convex pupil and corneal catchlight.
    profile_eye=[
       (.050,-.005,(79,96,104)),(.047,.002,(171,183,174)),(.043,.006,(58,70,75)),
       (.040,.007,(19,29,36)),(.036,.008,(181,179,143)),(.032,.010,(166,149,107)),
       (.026,.012,(137,146,132)),(.025,.012,(7,12,16)),(.018,.016,(9,17,25)),
       (.009,.018,(13,22,33)),(.002,.019,(18,27,39))]
    def eye(row,a):
        r,d,c=row
        r*=.755
        s=.235+cos(a)*r
        z=.031+sin(a)*r*.94
        k=exp(-((s-.226)**2+(z-.045)**2)/.000021)
        c=lerp(c,(218,244,255),k*.96)
        return side*(flank(s,z)+d),s,z,c
    rings(profile_eye,24,eye)
    gill=[(.345,.144,.001),(.399,.122,.004),(.454,.085,.005),(.479,.053,.006),
          (.49,.024,.0065),(.494,-.012,.0065),(.490,-.047,.0065),
          (.472,-.085,.006),(.448,-.118,.006),(.411,-.145,.004),(.376,-.160,.001)]
    line(side,gill,(50,68,78),.0014)
    line(side,[(s-.013,z,r*1.15) for s,z,r in gill],(141,159,164),.001)
    line(side,[(.291,.068,.001),(.34,.042,.0019),(.386,.009,.0018),
               (.402,-.028,.0016),(.392,-.064,.002),(.343,-.105,.001)],(101,123,133),.001)
    lip=[(.003,.006,.001),(.018,.002,.0026),(.042,-.008,.004),(.083,-.024,.005),
         (.129,-.041,.005),(.173,-.053,.005),(.218,-.059,.004),(.242,-.057,.001)]
    line(side,lip,(24,28,37),.0016)
    line(side,[(s+.004,z-.009,r*1.5) for s,z,r in lip],(218,214,196),.0015)
    line(side,[(.106,.041,.001),(.110,.041,.0035),(.119,.043,.003),(.122,.045,.001)],(19,34,49),.002)
    line(side,[(.130,.051,.001),(.135,.053,.0025),(.140,.055,.001)],(22,34,45),.002)

# Fin sections consist of span, leading and trailing stations, foil thickness,
# and optional fifth coordinate locating the paired fins on the flank.
def fin(rows,tip,base,side=0,n=14,region='body',vertical=1,rootx=0):
    def blade(row,a):
        r,l,h,w,*v=row
        q=.5-.5*cos(a)
        s=l+(h-l)*q
        y=(r-rows[0][0])/(rows[-1][0]-rows[0][0])
        p=w*sin(a)*(1.28-.72*q)
        if region=='caudal':y=abs(r)/.426
        c=lerp(base,tip,fade(.02,.84,y))
        if region=='finlet':
            c=lerp(c,(53,75,90),.86*fade(.72,.99,q))
        if region=='dorsal':
            rays=cos(2*tau*(s-.60-(r-.23)*1.1)/.121)
            c=tint(c,1+.19*rays*fade(.23,.28,r))
        if region=='caudal':
            c=tint(c,1+.070*sin(14*q+17*r))
        c=tint(c,.77+.23*sin(a)**2+.15*(q<.055)+.058*sin(41*q+3*y))
        if side:return side*r,s,v[0]+p,c
        return rootx+p,s,r*vertical,c
    rings(rows,n,blade,region)

def fins():
    navy=(26,50,74)
    slate=(86,119,143)
    yellow=(244,192,53)
    # Cutwater first dorsal, folding toward the second dorsal.
    fin([(.225,.584,1.233,.024),(.267,.648,1.173,.016),(.280,.666,1.145,.014),(.29,.681,1.076,.012),
         (.310,.713,.927,.010),(.339,.758,.873,.009),(.372,.802,.859,.006),
         (.396,.832,.864,.0035),(.407,.852,.862,.0015)],navy,(111,149,160),n=46,region='dorsal')
    for v in [-1,1]:
        a=.102 if v<0 else 0
        fin([(r-a*.26,l+a,h+a,w) for r,l,h,w in
             [(.170,1.15,1.56,.020),(.216,1.19,1.48,.014),(.244,1.218,1.396,.012),
              (.262,1.245,1.372,.011),(.293,1.291,1.364,.009),(.324,1.339,1.381,.007),
              (.350,1.377,1.395,.003),(.359,1.393,1.398,.001)]],
             (215,165,61),(90,116,124) if v>0 else (229,218,160),vertical=v,n=18)
        # Finlets emerge independently along the taper.
        count=9 if v==1 else 8
        for i in range(count):
            s=1.472+(.052 if v<0 else 0)+i*.061
            t=profile(s)[1 if v>0 else 2]*v
            k=1-.057*i
            fin([(t-.025,s-.027,s+.063,.006*k),(t+.005,s-.010,s+.046,.005*k),
                 (t+.022*k,s+.018,s+.038,.004*k),(t+.039*k,s+.047,s+.053,.0014*k)],
                yellow,(218,164,53),vertical=v,n=10,region='finlet')
    # Continuous curved foil through the peduncle.
    upper=[(0,2.072,2.209,.031),(.036,2.085,2.199,.029),(.08,2.099,2.191,.024),
             (.139,2.124,2.202,.019),(.211,2.163,2.229,.014),(.28,2.208,2.265,.010),
             (.338,2.253,2.296,.008),(.388,2.298,2.326,.005),(.414,2.331,2.344,.003),
             (.426,2.346,2.350,.0013)]
    lower=[(-h,a,b,w) for h,a,b,w in reversed(upper[1:])]
    fin(lower+upper,navy,(59,91,116),region='caudal',n=18)
    for side in (-1,1):
        fin([(.166,.457,.62,.039,.009),(.196,.50,.654,.026,.007),
             (.225,.531,.679,.018,.003),(.259,.583,.724,.014,-.004),
             (.304,.659,.777,.011,-.013),(.345,.729,.819,.008,-.024),
             (.387,.814,.856,.005,-.036),(.411,.873,.886,.002,-.043)],
            navy,slate,side,18,'pectoral')
        fin([(.03,.522,.676,.013,-.224),(.063,.576,.746,.011,-.264),
             (.085,.642,.773,.008,-.293),(.106,.721,.807,.005,-.317),
             (.126,.803,.813,.002,-.335)],slate,(200,192,141),side,12)
        # Lateral caudal keels
        fin([(.023,1.839,2.165,.010,-.003),(.050,1.871,2.146,.009,-.003),
             (.065,1.924,2.122,.005,-.003),(.073,1.984,2.056,.0015,-.003)],
            (185,171,78),(72,101,113),side,16)

def assemble():
    mesh=bpy.data.meshes.new('Bluefin • skin and foils')
    mesh.from_pydata(points,[],faces)
    uv=mesh.uv_layers.new(name='Local span and chord')
    for poly,chart in zip(mesh.polygons,charts):
        for k,coord in zip(poly.loop_indices,chart):uv.data[k].uv=coord
        poly.use_smooth=True
    bm=bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bm.to_mesh(mesh)
    bm.free()
    attr=mesh.color_attributes.new(name='Iridescent flanks',type='FLOAT_COLOR',domain='POINT')
    mesh.color_attributes.active_color=attr
    for row,c in zip(attr.data,colors):row.color=c
    mat=bpy.data.materials.new('Atlantic • blue steel')
    mat.use_nodes=True
    bs=mat.node_tree.nodes['Principled BSDF']
    bs.inputs['Roughness'].default_value=.36
    bs.inputs['Metallic'].default_value=.22
    pigment=mat.node_tree.nodes.new('ShaderNodeVertexColor')
    pigment.layer_name=attr.name
    mat.node_tree.links.new(pigment.outputs[0],bs.inputs['Base Color'])
    mesh.materials.append(mat)
    obj=bpy.data.objects.new('Thunnus thynnus',mesh)
    bpy.context.collection.objects.link(obj)
    return obj

def rig(obj):
    # Pose each station by integrating the turns of the spine backwards
    # from the centre of mass. Fin sweep is coupled to the tail beat.
    data=bpy.data.armatures.new('Bluefin swim')
    skeleton=bpy.data.objects.new('Lateral swim and pectorals',data)
    bpy.context.collection.objects.link(skeleton)
    bpy.context.view_layer.objects.active=skeleton
    skeleton.select_set(True)
    data.display_type='STICK'
    bpy.ops.object.mode_set(mode='EDIT')
    joints=[.20,.55,.82,1.11,1.35,1.55,1.72,1.85,1.96,2.046,2.125,2.209]
    names=['Spine %02d'%i for i in range(len(joints))]+['Port','Starboard']
    for i,name in enumerate(names):
        b=data.edit_bones.new(name)
        x,s,z=(0,joints[i],0) if i<len(joints) else ((-1 if i==len(joints) else 1)*.177,.55,.01)
        b.head=(x,L/2-s,z)
        b.tail=(x,L/2-s+.063,z)
    bpy.ops.object.mode_set(mode='OBJECT')
    obj.parent=skeleton
    obj.modifiers.new('Flexible tail stock','ARMATURE').object=skeleton
    groups=[obj.vertex_groups.new(name=name) for name in names]
    for i,(x,y,z) in enumerate(points):
        s=L/2-y
        j=max(0,min(len(joints)-2,bisect(joints,s)-1))
        a=max(0,min(1,(s-joints[j])/(joints[j+1]-joints[j])))
        pec=fade(.186,.265,abs(x)) if regions[i]=='pectoral' else 0
        if pec:groups[-2+int(x>0)].add([i],pec,'REPLACE')
        if pec<1 and a<1:groups[j].add([i],(1-pec)*(1-a),'REPLACE')
        if pec<1 and a>0:groups[j+1].add([i],(1-pec)*a,'REPLACE')
    scene=bpy.context.scene
    scene.render.fps=30
    scene.frame_start=0
    period=27
    scene.frame_end=period
    for frame in range(period+1):
        phase=tau*(frame%period)/period
        # Strongest bend is just upstream of the tail. The fin turns back
        # towards the swimming direction at the end of each stroke.
        yaw=[radians(amp)*sin(phase-2.42*(s-1.5)-late) for s,amp,late in zip(joints,
             [1.4,.86,.51,2.2,5.4,10,17,24,29,31,27,21],
             [0,0,0,0,0,0,0,0,0,.18,.87,1.48])]
        dx,dy=[0.]*len(yaw),[0.]*len(yaw)
        for inc in (1,-1):
            for j in range(2+inc,len(joints) if inc>0 else -1,inc):
                i=j-inc
                arc=joints[j]-joints[i]
                angle=(yaw[j]+yaw[i])*.5
                dx[j]=dx[i]+arc*sin(angle)
                dy[j]=dy[i]+arc*(1-cos(angle))
        for j,name in enumerate(names):
            pb=skeleton.pose.bones[name]
            if j<len(joints):
                pb.location=(dx[j],dy[j],0)
                pb.rotation_quaternion=Quaternion((0,0,1),yaw[j])
            else:
                side=-1 if j==len(joints) else 1
                pb.location=(dx[1],dy[1]+.177*side*yaw[1],0)
                pb.rotation_quaternion=Quaternion((0,0,1),yaw[1]) @ Quaternion((0,1,0),radians(5)*side*sin(phase+.32*side))
            pb.keyframe_insert(data_path='location',frame=frame)
            pb.keyframe_insert(data_path='rotation_quaternion',frame=frame)
    skeleton.animation_data.action.name='Bluefin • cruising'
    scene.frame_set(0)

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version=0
    bpy.context.scene.unit_settings.system='METRIC'
    body()
    head(-1)
    head(1)
    fins()
    obj=assemble()
    print('BLUEFIN',len(points),'points',sum(len(f)-2 for f in faces),'triangles')
    rig(obj)
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'bluefin.blend'),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(OUT/'bluefin.glb'),export_format='GLB',
         export_yup=True,export_animations=True,export_animation_mode='ACTIONS',
         export_force_sampling=True,export_skins=True,export_rest_position_armature=True,
         export_texcoords=True,export_normals=True,export_vertex_color='ACTIVE',
         export_cameras=False,export_lights=False)

if __name__=='__main__':
    build()
