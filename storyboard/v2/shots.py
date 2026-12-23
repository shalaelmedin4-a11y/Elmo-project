"""Places and start images of the 2D version (what the first frame of each scene shows)."""

JONAS = ("Jonas, a slim 16-year-old boy with short messy dark brown hair, brown eyes, pale skin, dark red "
         "hoodie with ONE white horizontal chest stripe, dark blue jeans, white sneakers")
FATHER = ("the father, a tall man of 45 with short dark grey-brown hair swept back, short grey stubble beard, "
          "blue-grey crewneck sweatshirt, dark grey trousers")
MOTHER = ("the mother, a woman of 42 with shoulder-length chestnut brown hair, gentle round face, purple "
          "knitted cardigan, black jeans")
NEIGHBOR = ("the neighbor, a man of 75 with thick white hair combed back, full white beard, thin round metal "
            "glasses, olive-green field jacket over a pale blue shirt, dark trousers")
LOST_BOY = "a 16-year-old boy with short brown hair, white t-shirt, dark shorts and a brown backpack"
HOUSE = ("a narrow two-storey grey wooden house with a dark gabled roof, exactly ONE upstairs window in the "
         "middle, both ground-floor windows completely covered with nailed-on crossed wooden planks so no glass is "
         "visible there, a weathered front door locked with a heavy rusty chain and "
         "padlock, overgrown garden, a gravel path, two bare trees")
ROOM = "a small old bedroom at night in dim blue moonlight"
FIGURE = ("a slim teenage boy with short messy hair and a hoodie, his face completely hidden in deep black "
          "shadow, only two very faint pale eyes are visible")

PLACES = {
    "ref_house": f"Night, cold moonlight, thin fog, seen from across the street: {HOUSE}. The upstairs window is completely dark. Nobody is there.",
    "ref_bedroom": "A small old bedroom at night in dim blue moonlight, nobody is there: bed on the left, wooden nightstand with a black digital alarm clock, a simple wooden chair, one large window. Through the window the narrow grey wooden house from the reference image is visible across the street, small and at some distance, with its single dark upstairs window.",
    "ref_house_old": "Turn this picture into a warm faded sepia flashback at dusk, many years earlier, when the same house was well cared for. Remove all the crossed wooden planks from both ground-floor windows and show clean glass windows with white curtains there. The upstairs window has glass and curtains too, all windows are unlit. Remove the chain and the padlock from the front door. Freshly painted walls, tidy garden, no moon.",
}
PLACE_REFS = {"ref_bedroom": ["ref_house"], "ref_house_old": ["ref_house"]}

# Only the front view of a sheet is used as reference, otherwise a person shows up three times.
SHEET_CROPS = {n: (100, 15, 400, 815) for n in ("ref_jonas", "ref_father", "ref_mother", "ref_neighbor")}

J, F, M, N = "ref_jonas", "ref_father", "ref_mother", "ref_neighbor"
H, R, O = "ref_house", "ref_bedroom", "ref_house_old"

# scene -> (references, what the first frame shows)
SHOTS = {
    "szene_01": ([], "Wide shot, golden evening in a small northern German village with red brick houses and completely flat fields. A grey family car with luggage strapped on the roof drives along a dirt road toward the viewer, a little dust behind the wheels. All car windows are closed."),
    "szene_02": ([J, F, M], f"Medium shot in daylight in front of an old red brick house with moving boxes on the ground. On the left stands {JONAS}, looking uneasy. In the middle stands {MOTHER}, smiling. On the right {FATHER}, smiling and bending toward a moving box."),
    "szene_03": ([H], f"Night, cold moonlight, thin fog, wide view from across the street: {HOUSE}. All windows are dark. Nobody is there."),
    "szene_04": ([H], f"Night, frontal wide shot: {HOUSE}. The upstairs window is completely dark, a few dry leaves lie on the path. Nobody is there."),
    "szene_05": ([J, R], f"In {ROOM}, medium shot from the knees up: {JONAS}, stands directly at the large window beside the chair, both feet on the free floor, seen from behind at an angle, plain dark red back of the hoodie, looking out. Across the street the narrow grey wooden house, its single upstairs window glows warm orange."),
    "szene_06": ([J, R], f"In {ROOM}: {JONAS}, stands beside the bed, full body, about to walk to the large window. A simple wooden chair stands in the room. Outside the window the dark house across the street."),
    "szene_07": ([J, R], f'Close shot of a black digital alarm clock on a wooden nightstand in {ROOM}, its display reads "23:46" in red digits. Behind it, softly out of focus, {JONAS}, sits on a chair and looks tense. A window in the background.'),
    "szene_08": ([J], f'Extreme close shot at night in a dark blue bedroom. The lower third of the picture is filled by a large black digital alarm clock on a wooden nightstand, its display reads "23:47" in big red digits. Directly above and behind the clock the large face of {JONAS}, eyes on the clock, his face lit from below by the red glow. Head and shoulders only.'),
    "szene_09": ([H], f"Night, medium shot from slightly below of the upper floor of {HOUSE}. The single upstairs window with an old curtain inside is completely dark. Nobody is there."),
    "szene_10": ([], "Night, very close view from outside straight onto one old wooden sash window that fills most of the picture, set in a grey weathered wooden plank wall. Behind the glass a completely empty room in warm glowing orange light with an old curtain at the side. Nobody is there. Cold blue moonlight on the planks around the window."),
    "szene_11": ([J, R], f"In {ROOM}, medium shot from the waist up: {JONAS}, stands in front of the window, turned toward the right side of the picture, alarmed, mouth open, shouting. Behind him through the window the house across the street with its orange lit upstairs window. Nobody else is in the room."),
    "szene_12": ([J, N], f"Grey overcast autumn morning, plain white sky, daylight, bare trees, village street. On the right behind a low wooden garden fence {NEIGHBOR}, rakes fallen leaves with a rake. On the left in front of the fence {JONAS}, walks toward him. Both people have realistic similar heights. Far away in the background across the street a small narrow grey wooden house with one upstairs window and boarded ground-floor windows."),
    "szene_13": ([N], f"Close-up of the face of {NEIGHBOR}, relaxed friendly smile, looking slightly past the viewer, grey overcast autumn morning, blurred bare garden with a wooden fence behind him, muted grey-green colors."),
    "szene_14": ([N], f"Medium close shot of {NEIGHBOR}, both hands folded on top of the end of one single upright wooden rake handle in front of his chest, serious face, looking to the side, grey overcast autumn morning, blurred bare garden with a wooden fence behind him, muted grey-green colors."),
    "szene_15": ([O], f"The same house from the reference image in warm faded sepia colors at dusk, light evening mist. {LOST_BOY[0].upper() + LOST_BOY[1:]} walks on the gravel path away from the house toward the viewer, seen from the front, his face visible, full body, the backpack straps over his shoulders."),
    "szene_16": ([J, N], f"Two people talk at a wooden garden fence on a grey overcast morning, medium shot. On the left {JONAS}, looks at the old man. On the right behind the fence {NEIGHBOR}, holds the handle of a wooden rake."),
    "szene_17": ([O], f"The same house from the reference image in warm faded sepia colors at dusk, all windows unlit. {LOST_BOY[0].upper() + LOST_BOY[1:]}, seen from behind, full body, walks up the gravel path toward the front door."),
    "szene_18": ([J], f'Night, dim blue moonlight, close view of a bed. {JONAS}, lies on his side in bed, his head on a white pillow, covered up to the chest with a blue blanket, eyes wide open, awake. In the foreground beside the bed a wooden nightstand with a black digital alarm clock, its display reads "23:47" in red digits.'),
    "szene_19": ([H], f"Night, wide frontal shot: {HOUSE}. The single upstairs window glows warm orange. In the garden directly in front of the chained door stands {FIGURE}, facing the viewer, head lowered, motionless, full body."),
    "szene_20": ([J], "Close shot of the hands of a teenage boy in dark red hoodie sleeves holding a smartphone in a dark bedroom, the screen faces the viewer and is a plain blank light blue surface, completely empty. Blue light on the fingers."),
    "szene_21": ([H], "Night, over-the-shoulder shot from inside a dark bedroom. In the left foreground, large and cut off at the chest, the back of the head and shoulders of a slim teenage boy with short messy dark brown hair, plain dark red hoodie without any stripe on the back. He looks out through a window frame at the house from the reference image across the street. Its single upstairs window glows warm orange and shows the small dark silhouette of one teenage boy. The front door is closed with the chain, nobody is outside."),
    "szene_22": ([J], f"Night, straight close shot from outside of an old wooden window that fills the picture. Inside the warm orange lit room directly behind the glass stands {JONAS}, visible only from the waist up, the lower body is hidden by the window sill and the wall. He faces the viewer with a completely expressionless blank face, clearly lit, arms hanging down. Below the window sill there is only grey weathered plank wall."),
    "szene_23": ([J], f"Dark bedroom at night in dim blue moonlight. In the foreground {JONAS}, sits on a wooden chair, seen from the front, holding a phone, looking tense at the phone. Behind him at the back wall of the room a closed plain wooden bedroom door. There is no window in the picture. Nobody else is there."),
    "szene_24": ([F], f"Night, dark bedroom doorway seen from inside the room, weak hallway light from behind. In the doorway stands {FATHER}, full body, half in shadow, looking at the viewer. Nobody else is there."),
    "szene_25": ([J, F], f"Medium two-shot from the knees up in a dark bedroom at night in dim blue moonlight, plain wall and a window with a dark night sky behind them. On the left {JONAS}, sits on the edge of a bed and holds a phone, looking up uneasily. On the right {FATHER}, stands upright on the free floor and looks down at him with a slightly too wide smile."),
    "szene_26": ([J], "Close shot of one trembling hand of a teenage boy in a dark red hoodie sleeve holding a smartphone upright in a dark room, the screen faces the viewer and is a plain blank light blue surface, completely empty."),
    "szene_27": ([J], f"Dark downstairs hallway of an old house at night, wooden floor, a single closed front door at the far end. On the left the end of a wooden staircase with railing, on it {JONAS}, full body, coming down the last stairs with one hand on the railing."),
    "szene_28": ([], f"Dark downstairs hallway of an old house at night, wooden floor, at the far end the single front door stands wide open, blue moonlight and fog behind it. In the open doorway on the threshold stands {FIGURE}, dark red hoodie, full body, backlit by the blue moonlight."),
    "szene_29": ([H], f"Night, frontal wide shot with drifting fog: {HOUSE}. The single upstairs window glows warm orange, behind it two identical dark silhouettes of a teenage boy stand side by side."),
}
