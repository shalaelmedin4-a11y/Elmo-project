# build.py: builds the whole Short in a background Blender:  blender -b -P build.py [-- proof]
import bpy, os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import gigabyte_kit as gb, mo_style            # mo_style adds Mo's faces before any actor exists
exec(open(os.path.join(HERE, "world.py")).read())
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "film.blend"))
r = gb.story.run(open(os.path.join(HERE, "build/story_compiled.json")).read())
print("[EF] story", r.get("ok"), r.get("shots"), r.get("frames"), "warnings:", r.get("warnings"))
exec(open(os.path.join(HERE, "props.py")).read())
bpy.ops.wm.save_mainfile()
if "proof" in sys.argv:
    os.makedirs(os.path.join(HERE, "out"), exist_ok=True)
    only = [int(a) for a in sys.argv[-1].split(",")] if sys.argv[-1][0].isdigit() else None
    for i, t in enumerate(gb.story.proof_times()):
        if only and i + 1 not in only: continue
        t0 = time.time(); gb.render.still(t, os.path.join(HERE, "out/proof_%02d.png" % (i + 1)), pct=30, samples=16)
        print("[EF] still %d t=%.2f %.0fs" % (i + 1, t, time.time() - t0))
