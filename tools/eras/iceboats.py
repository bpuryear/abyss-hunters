"""Late Cold War exterior studies. Blender metres, bow +Y, surfaced at Z=0."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from yard import *

coal, edge, shadow, salt = '28353e', '566873', '101a21', 'c2c8ba'
bronze = '987450'


def skin(rows, paint, cap=coal):
    """Share vertices across the rolling surfaces, keeping paint per corner."""
    n = len(rows[0])
    start = len(base.v)
    for row in rows:
        base.v.extend(row)
    for j in range(len(rows)-1):
        for i in range(n):
            a = start+j*n+i
            b = start+j*n+(i+1)%n
            smooth.add(len(base.f))
            base.f.append((a,b,b+n,a+n))
            c = paint(i,j) if callable(paint) else paint
            for tone in ([c]*4 if isinstance(c,str) else c):
                base.colors.extend([int(tone[k:k+2],16)/255 for k in (0,2,4)]+[1.])
    add(rows[0][::-1],cap)
    add(rows[-1],cap)


def curve(x,p):
    return copysign(abs(x)**p,x)


def body(stations, exponent, paint, belly):
    # Stations run from the tail to the stem. Keel flattens on the ice boat.
    rows = []
    for y,r in stations:
        row = []
        for i in range(56):
            a = tau*i/56
            row.append((r*beam*curve(sin(a),exponent), y,
                        axis+r*height*curve(cos(a),exponent)))
        rows.append(row)

    def color(i,j):
        if j >= len(rows)-3:
            return '1c262d'
        upper = random.choice([paint]*10+['313f49','34424b'])
        def tone(k,u):
            z = rows[u][k%56][2]
            if z < -draft*.48:
                return belly
            if z < -.65:
                return '232d34'
            return upper
        return tone(i,j),tone(i+1,j),tone(i+1,j+1),tone(i,j+1)

    skin(rows,color)
    # Trace the boot stripe along the actual frame edges.
    if draw in (typhoon,kilo):
        last = None
        for row in rows:
            if row[0][2]<.21:
                continue
            band = []
            for level in (.035,.165):
                k = next(i for i in range(1,15) if row[i][2]<=level)
                a,b = V(row[k-1]),V(row[k])
                x,y,z = a.lerp(b,(level-a.z)/(b.z-a.z))
                band.append((x+.036,y,z+.024))
            if last:
                for sign in sides:
                    add([(sign*x,y,z) for x,y,z in (last[0],band[0],band[1],last[1])][::sign],'a9ae9e')
            last = band
    # Broken paint at the upper shoulder, paired draft ladders and drainage slots.
    for sign in sides:
        for j,((y,r),(end,q)) in enumerate(zip(stations,stations[1:])):
            if min(r,q)<.94:
                continue
            def decal(t,i,v,w,h,c,offset=.023):
                def corner(u,f):
                    a,b = rows[j],rows[j+1]
                    p = V(a[i]).lerp(V(b[i]),u)
                    s = V(a[i+1]).lerp(V(b[i+1]),u)
                    x,y,z = p.lerp(s,f)
                    return (sign*(x+offset),y,z+offset)
                add([corner(t,v),corner(t,v+h),corner(t+w,v+h),corner(t+w,v)][::sign],c)
            count = int((end-y)/(1.5 if twin else .97))
            for k in range(count):
                if k%9==6:
                    continue
                t = (k+.08)/count
                decal(t,7,.15,.67/count,.29,shadow)
                decal(t,7,.44,.67/count,.055,edge)
                if k%4==1:
                    decal(t,7,.5,.14/count,.46,'434e51')
            if r==1 and (stations[j-1][1]<1 or q<1):
                for k in range(6):
                    decal(.22,8+k//3,.02+k%3*.32,(.37 if k%3 else .59)/(end-y),.08,salt)


def casing(rows, color):
    # Raised casing with separate rounded shoulders and recessed central tread.
    sections = []
    for y,w,z in rows:
        half = [(0,z),(.76*w,z),(.95*w,z-.09),(w,z-.28),(1.02*w,z-1.3),(.85*w,z-3)]
        sections.append([(x,y,h) for x,h in half]+[(-x,y,h) for x,h in half[:0:-1]])
    skin(sections,lambda i,j: [coal,edge,color,color,coal,coal,coal,color,color,edge,coal][i])


def hatch(y,z,r,check=True):
    post(0,y,z-.12,r,.17,shadow,20)
    post(0,y,z+.05,r*.84,.045,edge,20)
    post(0,y,z+.095,r*.69,.04,coal,20)
    if check:
        for i in range(20):
            add([(0,y,z+.14)]+[(r*.62*cos(t*pi/10),y+r*.62*sin(t*pi/10),z+.14)
                               for t in (i,i+1)],salt if i//5%2 else 'ba4734')
    else:
        box(0,y,z+.13,r,.085,.08,ash)


def walk(a,b,w,z):
    for sign in sides:
        x = w*sign
        stripe(x,a,z+.022,x,b,.092,edge)
        for i in range(int((b-a)/3.1)):
            yy = a+3.1*i
            stripe(x,yy,z+.031,x,yy+.74,.072,salt if i%4==0 else steel)
        for yy in (a+.8,b-1):
            for i in range(6):
                box(x*.74,yy+.13*i,z,.43,.077,.04,shadow)
    for y in range(ceil(a)+3,floor(b)-1,4):
        stripe(-w+.14,y,z+.018,w-.14,y,.045,shadow)


def sail(y,z,w,d,h,levels,color,masts):
    # A curved brow and a tighter run aft. Levels define height, breadth,
    # half-length and longitudinal offset relative to the bridge centre.
    rows = []
    for t,r,l,o in levels:
        rows.append([(w*r*curve(cos(a),.69)*(1+.15*sin(a)),
                      y+d*(l*curve(sin(a),.69)+o),z+h*t) for a in (i*tau/32 for i in range(32))])
    skin(rows,lambda i,j: edge if j==len(rows)-2 else color,coal)
    top = z+h
    for i in range(2,14):
        p,q = V(rows[-3][i]),V(rows[-3][i+1])
        def at(f,t):
            v = p.lerp(q,f)
            return (v.x*1.016,y+(v.y-y)*1.012,v.z+t)
        add([at(.06,.04),at(.94,.04),at(.94,.48),at(.06,.48)],shadow)
        add([at(.11,.33),at(.89,.33),at(.89,.44),at(.11,.44)],'6995a4')
    box(0,y+d*.34,top,1.5,1.8,.16,edge,.37,shadow)
    for s in sides:
        x = s*.63
        rod((x,y+d*.34-.72,top+.16),(x,y+d*.34+.63,top+.16),.055,ash)
        post(x,y+d*.34+.61,top+.16,.087,.29,orange if s<0 else '58c692')
    for off,x,r,k in masts:
        yy = y+d*off
        post(x,yy,top-.7,r*1.42,.95,edge)
        post(x,yy,top+.24,r,k,steel,10,.81)
        post(x,yy,top+k,r*1.12,.52,shadow)
        post(x,yy,top+k+.52,r,.11,salt)
        if r>.25:
            box(x,yy,top+k+.6,2.1,.42,.32,edge,.14,ash)
        else:
            post(x,yy,top+k+.6,.042,1.15,edge,5)


def fin(x,y,z,span,chord,sweep,vertical=False):
    rows = []
    for t,c,r in [(0,1,1),(.61,.85,.72),(.93,.59,.4),(1,.48,.21)]:
        row = []
        for i in range(16):
            a = tau*i/16
            dy = chord*.5*c*cos(a)-sweep*t
            dz = chord*.083*r*sin(a)*(1+.45*cos(a))
            row.append((x-dz,y+dy,z+t*span) if vertical else (x+t*span,y+dy,z+dz))
        rows.append(row[::1 if span>0 else -1])
    skin(rows,lambda i,j: edge if i in (0,15) else coal)


def screw(x,y,r):
    rod((x,y+4,axis),(x,y,axis),r*.27,coal,16,.55)
    for i in range(7):
        rows = []
        for a,b,w in [(.13,0,.12),(.54,.2,.21),(.83,.42,.18),(.98,.61,.1),(1,.74,.025)]:
            u = i*tau/7+b
            row = []
            for j in range(8):
                v = tau*j/8
                t = w*cos(v)
                row.append((x+r*(a*cos(u)-t*sin(u)),y+r*(.33+.46*t+.03*sin(v)),
                            axis+r*(a*sin(u)+t*cos(u))))
            rows.append(row[::-1])
        skin(rows,bronze,bronze)


def tail(y,span,chord,up,down,radius):
    fin(0,y,axis,up,chord*1.23,1.9,True)
    fin(0,y,axis,-down,chord,1.2,True)
    for sign in sides:
        fin(0,y,axis,span*sign,chord,1.23)
        if twin:
            x = sign*5.7
            rod((x,y+12,axis),(x,y-9,axis),3.24,coal,24,.41)
            # Deep annular shrouds at the twin sterns.
            for i in range(40):
                def point(j,r,t):
                    return (x+r*sin(j*tau/40),-base.L+t,axis+r*cos(j*tau/40))
                rim = [(radius+.38,.3),(radius+.55,2.8),(radius+.4,4.2),
                       (radius+.2,4.2),(radius+.14,.3)]
                for j,(a,b) in enumerate(zip(rim,rim[1:]+rim[:1])):
                    add([point(i,*a),point(i+1,*a),point(i+1,*b),point(i,*b)],edge if j==4 else coal)
            for s in sides:
                rod((x,-84.5,axis),(x+s*(radius+.25),-84.5,axis),.33,coal,8)
                rod((x,-84.5,axis),(x,-84.5,axis+s*(radius+.25)),.33,coal,8)
            screw(x,-base.L,radius)
    if not twin:
        screw(0,-base.L,radius)


def typhoon():
    body([(-82,.16),(-77,.32),(-73,.44),(-65,.69),(-56,.89),(-48,.98),
          (-40,1),(-32,1),(-23,1),(-12,1),(0,1),(13,1),(26,1),(39,1),
          (52,1),(62,.99),(69,.965),(75,.91),(80,.81),(83,.69),(85,.55),
          (86.5,.36),(87.3,.18),(87.5,.06)],.63,'32404a','673c39')
    casing([(-61,1,.2),(-50,4,3.4),(-37,6,4.5),(-16,7,4.5),
            (54,7,4.5),(66,5.7,4.1),(76,2.5,2.2),(81,.5,.1)],'35424c')
    walk(-35,52,1.27,4.5)
    for sign in sides:
        for i in range(10):
            x,y = sign*4.08,-3+5.35*i
            box(x,y,4.49,4.37,5,.06,shadow,.66)
            box(x,y,4.55,4.13,4.79,.05,'404c55',.57)
            stripe(x-1.44,y,4.62,x+1.44,y,.08,edge)
    hatch(51,4.5,1.04)
    hatch(-33,4.5,1)
    sail(-18,4.5,3.42,10.6,10.4,[(-.4,2.35,2.32,-.45),(.09,2.08,1.9,-.46),
         (.23,1.73,1.49,-.23),(.29,1.39,1.27,-.12),(.34,1.05,1.08,-.03),(.49,1,1,0),(.9,.97,.98,0),(.98,.97,.98,0),
         (1,.93,.95,0)],'2d3c48',[(.07,.66,.15,4),(-.1,-.3,.19,3.1),(-.37,.5,.38,2),(-.59,0,.12,4.8)])
    tail(-76,12.2,8.4,10.6,7.7,3.5)


def kilo():
    body([(-34,.093),(-32,.15),(-29,.245),(-25,.414),(-21,.59),(-17,.746),
          (-12,.89),(-7,.973),(-2,1),(5,1),(11,1),(17,.99),(21,.96),(25,.91),
          (28,.84),(31,.75),(33,.63),(34.6,.47),(35.6,.33),(36.1,.18),(36.3,.045)],
         .95,'344047','713e36')
    casing([(-20,.5,1),(-13,1.43,3),(-5,2,3.94),(17,2,3.94),(24,1.45,3.34),(31,.62,1.4)],coal)
    walk(-5,17,1.39,3.94)
    hatch(-3.6,3.94,.66)
    hatch(15.4,3.94,.69,False)
    sail(5,3.94,1.54,7.65,5.83,[(-.25,1.27,1.17,-.06),(.1,1.1,1.05,0),
        (.74,1,1,0),(.86,1,.98,0),(.983,1,.98,0),(1,.96,.95,0)],'354650',
        [(.05,0,.13,3.6),(-.18,.36,.12,2.4),(-.41,-.22,.32,1.7),(-.69,0,.12,3)])
    for s in sides:
        for z in (5.16,7.48):
            box(s*1.61,5.97,z,.085,.78,.69,ash,.03)
            box(s*1.66,5.97,z+.08,.071,.61,.53,shadow,.027)
        for i in range(7):
            box(s*1.56,3.23+i*.32,5.28,.08,.14,.65,shadow)
        rod((s*1.7,2.74,4.98),(s*1.7,8.31,4.98),.062,edge)
        fin(0,24,-1,s*6.7,2.93,.88)
    tail(-30,5.93,3.52,6.2,4.53,2.44)


def alfa():
    body([(-38,.086),(-35,.147),(-31,.28),(-26,.446),(-21,.62),(-16,.78),
          (-11,.88),(-6,.95),(0,.99),(6,1),(13,1),(18,.984),(23,.949),(28,.88),
          (32,.79),(35,.68),(37,.56),(39,.396),(40,.26),(40.54,.122),(40.7,.035)],
         1,'374852','28333a')
    casing([(-14,.56,.34),(-7,1.1,1.62),(1,1.51,2.08),(22,1.51,2.08),(31,.5,.77)],coal)
    walk(1,22,.97,2.08)
    hatch(20.5,2.08,.61)
    sail(9,2.08,1.61,5.35,5.2,[(-.34,2.25,3,-.63),(.04,1.84,2.45,-.48),
        (.17,1.41,1.85,-.29),(.39,1.15,1.42,-.2),(.68,1,1.1,-.14),
        (.855,.87,.88,-.09),(.977,.87,.88,-.09),(1,.78,.8,-.1)],'394a53',
        [(.02,.19,.15,2.8),(-.31,-.14,.23,1.5),(-.58,.12,.09,3.17)])
    for s in sides:
        fin(0,26,-2.53,s*6.42,2.38,.65)
    tail(-33,6.75,4.5,7,4.5,2.8)


def resolution():
    body([(-62,.095),(-59,.16),(-55,.3),(-51,.49),(-47,.66),(-42,.835),
          (-37,.94),(-31,.99),(-23,1),(-12,1),(0,1),(12,1),(22,1),(33,1),
          (43,.996),(49,.97),(54,.905),(58,.79),(61,.635),(63,.46),
          (64.1,.282),(64.6,.133),(64.75,.034)],1,'2c3942','242f37')
    casing([(-43,1,-1.5),(-36,2.9,1.22),(-30,3.8,2.49),(18,3.8,2.49),
            (26,2,1.5),(39,1.52,1.43),(49,1.19,1.09),(55,.5,.1)],'364550')
    walk(-29,17,.81,2.49)
    for s in sides:
        for i in range(8):
            y = -25.1+i*4.78
            box(s*2.12,y,2.48,2.25,4.26,.06,shadow,.37)
            box(s*2.12,y,2.54,2.04,4.07,.054,'394853',.32)
        fin(0,42,-2.47,s*7.09,3.36,.88)
    hatch(-28,2.49,.74,False)
    hatch(13,2.49,.69,False)
    sail(23.4,2.49,1.36,7.5,6.54,[(-.47,1.52,1.29,-.04),(.1,1.1,1.04,0),
         (.46,1,1,0),(.88,.96,.96,0),(.985,.96,.96,0),(1,.91,.94,0)],coal,
         [(.11,-.26,.16,4.13),(-.11,.3,.13,3.43),(-.27,-.24,.14,1.76),(-.52,0,.26,2.33)])
    tail(-55,7.32,5.56,7.88,4.83,3.3)


def export():
    mesh = bpy.data.meshes.new(base.name)
    mesh.from_pydata(base.v,[],base.f)
    mesh.update()
    paint = mesh.color_attributes.new(name='Paint',type='BYTE_COLOR',domain='CORNER')
    paint.data.foreach_set('color_srgb',base.colors)
    uv = mesh.uv_layers.new(name='Tile 4m')
    for face in mesh.polygons:
        face.use_smooth = face.index in smooth
        k = max(range(3),key=lambda i:abs(face.normal[i]))
        for j in face.loop_indices:
            p = base.v[mesh.loops[j].vertex_index]
            uv.data[j].uv = [p[i]/4 for i in range(3) if k!=i]
    obj = bpy.data.objects.new(base.name,mesh)
    bpy.context.collection.objects.link(obj)
    mat = bpy.data.materials.new('Weathered marine finish')
    mat.use_nodes = True
    tree = mat.node_tree
    node = tree.nodes.new('ShaderNodeVertexColor')
    node.layer_name = 'Paint'
    node.location = (-480,280)
    bsdf = tree.nodes['Principled BSDF']
    tree.links.new(node.outputs['Color'],bsdf.inputs['Base Color'])
    bsdf.inputs['Roughness'].default_value = .64
    mesh.materials.append(mat)
    bpy.context.view_layer.objects.active = obj
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            s = area.spaces.active
            s.shading.color_type = 'VERTEX'
            s.overlay.show_overlays = False
            s.region_3d.view_distance = base.L*2.65
            s.region_3d.view_rotation = V((1,.48,.36)).to_track_quat('Z','Y')
    print(base.name,len(mesh.loop_triangles),tuple(obj.dimensions))
    assert len(mesh.loop_triangles)<22000
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(base.out/(base.name+'.blend')),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(base.out/(base.name+'.glb')),export_vertex_color='ACTIVE',export_animations=False)


for draw,length,beam,height,draft in [(typhoon,175,11.5,8,12),(kilo,72.6,4.95,4.95,6.2),
                                      (alfa,81.4,4.75,4.75,7.6),(resolution,129.5,5.05,5.05,9.1)]:
    begin(draw.__name__,length)
    axis = height-draft
    twin = draw==typhoon
    smooth = set()
    draw()
    export()
