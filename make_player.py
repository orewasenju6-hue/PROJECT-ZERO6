# Blender: Scripting tab > Open this file > Run Script
import bpy, os, json

def material(name, rgb):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*rgb, 1)
    return m

skin = material("skin", (.85, .62, .48))
jacket = material("jacket", (.18, .36, .34))
dark = material("dark", (.12, .12, .15))
leather = material("leather", (.35, .2, .1))
parts = {"body": [], "legL": [], "legR": []}

def block(part, size, pos, mat, bevel=.07):
    bpy.ops.mesh.primitive_cube_add(size=1, location=pos)
    o = bpy.context.object
    o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    b = o.modifiers.new("bevel", "BEVEL")
    b.width, b.segments = bevel, 2
    o.data.materials.append(mat)
    parts[part].append(o)

# Z is up, the character faces -Y, feet are at Z = 0
block("body", (.8, .45, .9), (0, 0, 1.35), jacket, .14)    # torso
block("body", (.82, .48, .14), (0, 0, .93), leather, .04)  # belt
block("body", (.55, .28, .65), (0, .34, 1.42), leather, .1)  # backpack
block("body", (.52, .5, .52), (0, 0, 2.08), skin, .18)     # head
block("body", (.58, .56, .2), (0, .03, 2.36), dark, .08)   # hair
for x in (-.12, .12):
    block("body", (.08, .03, .07), (x, -.26, 2.12), dark, .01)  # eyes
for x in (-.54, .54):
    block("body", (.22, .28, .72), (x, 0, 1.38), jacket, .09)  # arms
    block("body", (.2, .22, .2), (x, 0, .92), skin, .07)       # hands
for part, x in (("legL", -.22), ("legR", .22)):
    block(part, (.3, .34, .72), (x, 0, .55), dark)
    block(part, (.34, .5, .24), (x, -.06, .12), leather)

deps = bpy.context.evaluated_depsgraph_get()
model = {}
for name, objects in parts.items():
    data = []
    for o in objects:
        ev = o.evaluated_get(deps)
        mesh = ev.to_mesh()
        mesh.calc_loop_triangles()
        color = o.data.materials[0].diffuse_color[:3]
        for tri in mesh.loop_triangles:
            n = tri.normal
            for i in tri.vertices:
                v = o.matrix_world @ mesh.vertices[i].co
                # convert Blender Z-up to the game's Y-up
                data += [round(a, 3) for a in (v.x, v.z, -v.y, n.x, n.z, -n.y, *color)]
        ev.to_mesh_clear()
    model[name] = data

path = os.path.join(os.path.expanduser("~"), "player_model.js")
with open(path, "w") as f:
    f.write("window.PLAYER=" + json.dumps(model) + ";")
print("Saved", path)
