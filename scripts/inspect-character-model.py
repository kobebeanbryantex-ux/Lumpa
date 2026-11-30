"""Read-only Blender inspection before accepting a character asset.

blender --background --factory-startup --disable-autoexec --python scripts/inspect-character-model.py -- INPUT --report OUTPUT.json
"""
import argparse
import bpy
import json
import sys
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument("model")
parser.add_argument("--report", required=True)
args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:])
source = Path(args.model).resolve(strict=True)
destination = Path(args.report).resolve()
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
suffix = source.suffix.lower()
if suffix in (".glb", ".gltf"):
    bpy.ops.import_scene.gltf(filepath=str(source))
elif suffix == ".fbx":
    bpy.ops.import_scene.fbx(filepath=str(source), use_anim=True)
elif suffix == ".blend":
    bpy.ops.wm.open_mainfile(filepath=str(source), load_ui=False, use_scripts=False)
else:
    raise ValueError("Expected GLB, glTF, FBX or Blender source")

meshes = [obj for obj in bpy.context.scene.objects if obj.type == "MESH"]
armatures = [obj for obj in bpy.context.scene.objects if obj.type == "ARMATURE"]
images = []
for image in bpy.data.images:
    if image.type != "IMAGE":
        continue
    images.append({
        "name": image.name,
        "pixels": list(image.size),
        "packed": bool(image.packed_file or image.packed_files),
        "hasData": image.has_data,
        "path": image.filepath,
    })
mesh_rows = []
for mesh in meshes:
    bound = any(mod.type == "ARMATURE" and mod.object is not None for mod in mesh.modifiers)
    weighted = sum(any(group.weight > .0001 for group in vertex.groups) for vertex in mesh.data.vertices)
    mesh_rows.append({
        "name": mesh.name,
        "vertices": len(mesh.data.vertices),
        "polygons": len(mesh.data.polygons),
        "uvLayers": len(mesh.data.uv_layers),
        "materials": [slot.material.name if slot.material else None for slot in mesh.material_slots],
        "armatureBound": bound,
        "weightedVertexFraction": weighted / max(1, len(mesh.data.vertices)),
        "shapeKeys": len(mesh.data.shape_keys.key_blocks) if mesh.data.shape_keys else 0,
    })
report = {
    "input": str(source),
    "sourceUnmodified": True,
    "meshes": mesh_rows,
    "armatures": [{"name": obj.name, "bones": [bone.name for bone in obj.data.bones]} for obj in armatures],
    "animations": [{"name": action.name, "frames": list(action.frame_range)} for action in bpy.data.actions],
    "textures": images,
    "requiresVisualReview": ["face front/side/back", "uniform and shoes", "shoulder/elbow/knee deformation", "hand and ball contact", "floor contact and landing", "action transitions"],
    "readyForBasketballActions": False,
}
destination.parent.mkdir(parents=True, exist_ok=True)
destination.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
print("Character inspection saved: " + str(destination))
