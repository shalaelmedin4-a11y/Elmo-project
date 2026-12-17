# render_frames.py: renders every 3D frame of film.blend to render/frames/ (Cycles, CPU). Resumable.
#   blender -b film.blend -P render_frames.py
import bpy, os, time
HERE = bpy.path.abspath("//")
OUT = os.path.join(HERE, "render/frames"); os.makedirs(OUT, exist_ok=True)
sc = bpy.data.scenes["Scene"]
sc.render.engine = "CYCLES"; sc.cycles.device = "CPU"; sc.cycles.samples = 10; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 4; sc.cycles.diffuse_bounces = 2; sc.cycles.glossy_bounces = 1; sc.cycles.transmission_bounces = 2; sc.cycles.transparent_max_bounces = 4
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 720, 1280, 100
sc.render.use_motion_blur = False
sc.render.image_settings.media_type = "IMAGE"; sc.render.image_settings.file_format = "JPEG"; sc.render.image_settings.quality = 92
t0 = time.time(); n = 0
for f in range(sc.frame_start, sc.frame_end + 1):
    p = os.path.join(OUT, "f_%04d.jpg" % f)
    if os.path.exists(p): continue
    sc.frame_set(f); sc.render.filepath = p + ".tmp.jpg"
    bpy.ops.render.render(write_still=True); os.replace(p + ".tmp.jpg", p); n += 1
    print("[KL] frame %d/%d  %.1fs/frame" % (f, sc.frame_end, (time.time() - t0) / n), flush=True)
print("[KL] FRAMES DONE", flush=True)
