"""Run in Blender 4.5 in background mode. Coordinates are Z-up in metres."""
import bpy as b, math as m, random as r
from pathlib import Path
from mathutils import Vector
r.seed(77)
out=Path(__file__).resolve().parents[2]/'public/assets'
def begin():
    b.ops.wm.read_factory_settings(use_empty=True)
def paint(obj,color):
    mat=b.data.materials.get(color) or b.data.materials.new(color)
    mat.diffuse_color=[(int(color[i:i+2],16)/255)**2.2 for i in (0,2,4)]+[1]
    obj.data.materials.append(mat)
def export(name):
    b.ops.object.select_all(action='SELECT')
    b.context.view_layer.objects.active=b.context.scene.objects[0]
    b.ops.object.join()
    b.ops.object.transform_apply(location=True,rotation=True,scale=True)
    b.ops.export_scene.gltf(filepath=str(out/(name+'.glb')),export_format='GLB',export_yup=True)
def rod(a,c,radius,color,end=None):
    v=Vector(c)-Vector(a)
    b.ops.mesh.primitive_cone_add(vertices=20,radius1=radius,radius2=radius if end is None else end,depth=v.length,location=(Vector(a)+Vector(c))/2)
    obj=b.context.object
    obj.rotation_euler=v.to_track_quat('Z','Y').to_euler()
    paint(obj,color)
def sheet(pts,faces,color):
    mesh=b.data.meshes.new('skin')
    mesh.from_pydata(pts,[],faces)
    obj=b.data.objects.new('surface',mesh)
    b.context.scene.collection.objects.link(obj)
    paint(obj,color)
def grid(u,v,fn,color):
    pts=[fn(i/u,j/v) for i in range(u+1) for j in range(v+1)]
    faces=[(k,k+v+1,k+v+2,k+1) for i in range(u) for j in range(v) if (k:=i*(v+1)+j)>=0]
    sheet(pts,faces,color)
ivory='fff4de'
metal='203947'
brass='e6a246'
begin()
axis=Vector((-.71,-.34,.615)).normalized()
for a,c,size,col in [(-2,5,1.12,ivory),(-2.3,-1.8,1.24,metal),(1,1.32,1.17,metal),(4,4.42,1.28,brass),(4.85,7,.91,metal),(6.6,7.1,1.07,ivory),(7.1,7.22,.96,brass),(7.22,7.24,.84,'123245')]:
    rod(axis*a,axis*c,size,col)
for i in range(12):
    t=i*m.pi/6
    v=axis.cross(Vector((0,0,1))).normalized()
    off=(v*m.cos(t)+axis.cross(v)*m.sin(t))*1.21
    rod(off+axis*1.2,off+axis*4.2,.042,brass)
rod((0,0,-3),(0,0,0),1.4,metal,.6)
export('telescope')
begin()
grid(32,12,lambda t,s:((2*t-1)*5,m.sin(t*m.pi)**.67*1.55*m.cos(s*m.pi),1.12+.4*(2*t-1)**2-1.65*m.sin(s*m.pi)),ivory)
grid(32,1,lambda t,s:((2*t-1)*5,m.sin(t*m.pi)**.67*1.55*(2*s-1),1.12+.4*(2*t-1)**2),'ad7145')
rod((0,0,1),(0,0,13),.077,metal)
for side in [-1,1]:
    grid(14,12,lambda t,s:(side*(.1+s*4.1)*(1-t),.82*m.sin(s*m.pi)*(1-t),2+t*(10 if side==1 else 8)),ivory if side==1 else 'e58246')
    rod((side*4.8,0,1.5),(0,0,12.8),.022,metal)
export('sloop')
for lod in range(2):
    begin()
    for i in range(9):
        def trunk(j):return (.016*j*j,.11*j,.87*j)
        rod(trunk(i),trunk(i+1),.26-i*.013,'896346',.225-i*.013)
    for i in range(14):
        angle=i*2.4
        a,beta=m.cos(angle),m.sin(angle)
        length=r.uniform(3.5,5.5)
        def leaf(t,w):
            d=length*t*(1-i*.028)
            return (1.3+a*d-beta*w,1+beta*d+a*w,7.8+t*(3+i*.34)-5.4*t*t-abs(w)*.55)
        color=['446323','699137','96ad40','548232'][i%4]
        if lod:
            grid(6,2,lambda t,s:leaf(t,(s-.5)*1.42*m.sin(t*m.pi)**.6),color)
        else:
            grid(12,1,lambda t,s:leaf(t,(s-.5)*.18),color)
            pts=[]
            faces=[]
            for k in range(21):
                t=.05+k*.043
                for sign in [-1,1]:
                    w=sign*(.2+.61*m.sin(t*m.pi))*r.uniform(.8,1.1)
                    j=len(pts)
                    pts.extend([leaf(t,0),leaf(t+.058,0),leaf(t+.15,w),leaf(t+.09,w*.79)])
                    faces.append((j,j+1,j+2,j+3))
            sheet(pts,faces,color)
    export('palm'+str(lod))
