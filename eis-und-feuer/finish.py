# finish.py: captions + edit over the rendered frames -> render/final.mp4
#   blender -b -P finish.py
import bpy, os, sys, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
exec(open(os.path.join(HERE, "build.py")).read())
import gigabyte_kit as gb
vo = os.path.join(HERE, "audio/vo.mp3")
gb.post.build(vo=vo if os.path.exists(vo) else None, music=None, sfx_dir=os.path.join(HERE, "sfx"))
ed = bpy.data.scenes["GB_EDIT"]
ed.render.resolution_x, ed.render.resolution_y, ed.render.resolution_percentage = 720, 1280, 100
ed.render.image_settings.media_type = "IMAGE"; ed.render.image_settings.file_format = "JPEG"; ed.render.image_settings.quality = 92
ed.render.filepath = os.path.join(HERE, "render/edit/e_")
bpy.ops.render.render(animation=True, scene="GB_EDIT")
cmd = ["ffmpeg", "-loglevel", "error", "-y", "-framerate", "30", "-start_number", str(ed.frame_start), "-i", os.path.join(HERE, "render/edit/e_%04d.jpg")]
if os.path.exists(vo): cmd += ["-i", vo, "-c:a", "aac", "-shortest"]
cmd += ["-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-movflags", "+faststart", os.path.join(HERE, "render/final.mp4")]
subprocess.run(cmd, check=True)
print("[EF] FINAL DONE", flush=True)
