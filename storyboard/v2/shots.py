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
OLD_HOUSE = ("the same narrow two-storey wooden house many years earlier, well cared for: no boards, no chain, "
             "clean windows with curtains, tidy garden, gravel path; everything in warm faded sepia colors")
ROOM = "a small old bedroom at night in dim blue moonlight"
FIGURE = ("a slim teenage boy with short messy hair and a hoodie, his face completely hidden in deep black "
          "shadow, only two very faint pale eyes are visible")

PLACES = {
    "ref_house": f"Night, cold moonlight, thin fog, seen from across the street: {HOUSE}. The upstairs window is completely dark. Nobody is there.",
    "ref_bedroom": "A small old bedroom at night in dim blue moonlight, nobody is there: bed on the left, wooden nightstand with a black digital alarm clock, a simple wooden chair, one large window. Through the window the narrow grey wooden house from the reference image is visible across the street, small and at some distance, with its single dark upstairs window.",
}

# Only the front view of a sheet is used as reference, otherwise a person shows up three times.
SHEET_CROPS = {n: (100, 15, 400, 815) for n in ("ref_jonas", "ref_father", "ref_mother", "ref_neighbor")}

J, F, M, N = "ref_jonas", "ref_father", "ref_mother", "ref_neighbor"
H, R = "ref_house", "ref_bedroom"

# scene -> (references, what the first frame shows)
SHOTS = {
    "szene_01": ([], "Wide shot, golden evening in a small northern German village with red brick houses and completely flat fields. A grey family car with luggage strapped on the roof drives along a dirt road toward the viewer, a little dust behind the wheels. All car windows are closed."),
    "szene_02": ([J, F, M], f"Medium shot in daylight in front of an old red brick house with moving boxes on the ground. On the left stands {JONAS}, looking uneasy. In the middle stands {MOTHER}, smiling. On the right {FATHER}, smiling and bending toward a moving box."),
    "szene_03": ([H], f"Night, cold moonlight, thin fog, wide view from across the street: {HOUSE}. All windows are dark. Nobody is there."),
    "szene_04": ([H], f"Night, frontal wide shot: {HOUSE}. The upstairs window is completely dark, a few dry leaves lie on the path. Nobody is there."),
    "szene_05": ([J, R], f"In {ROOM}: {JONAS}, stands at the large window in the dark, seen from the side, looking out. Across the street stands the narrow grey wooden house, its single upstairs window glows warm orange."),
    "szene_06": ([J, R], f"In {ROOM}: {JONAS}, stands beside the bed, full body, about to walk to the large window. A simple wooden chair stands in the room. Outside the window the dark house across the street."),
    "szene_07": ([J, R], f'Close shot of a black digital alarm clock on a wooden nightstand in {ROOM}, its display reads "23:46" in red digits. Behind it, softly out of focus, {JONAS}, sits on a chair and looks tense. A window in the background.'),
    "szene_08": ([J, R], f'Close shot in {ROOM}: a black digital alarm clock in the foreground, its display reads "23:47" in red digits. Close behind it the face of {JONAS}, looking at the clock, lit by the red glow. A window in the background.'),
    "szene_09": ([H], f"Night, medium shot from slightly below of the upper floor of {HOUSE}. The single upstairs window with an old curtain inside is completely dark. Nobody is there."),
    "szene_10": ([H], "Night, close shot from outside of the single upstairs window in the grey weathered wooden wall of the abandoned house. The window glows warm orange, behind the glass is an empty orange room with an old curtain. Nobody is there."),
    "szene_11": ([J, F, R], f"In {ROOM}: {JONAS}, has jumped up from a wooden chair beside the window and turns toward the closed bedroom door on the right, alarmed, shouting. Outside the window the house across the street with its orange lit upstairs window. Nobody else is in the room."),
    "szene_12": ([J, N, H], f"Grey overcast morning, white cloudy sky, daylight. On the right {NEIGHBOR}, rakes leaves with a wooden rake behind a wooden garden fence. On the left {JONAS}, walks along the fence toward him. In the background across the street the narrow grey wooden house with boarded windows."),
    "szene_13": ([N], f"Close-up of the face of {NEIGHBOR}, relaxed friendly smile, looking slightly past the viewer, grey morning light, blurred garden behind him."),
    "szene_14": ([N], f"Close-up of {NEIGHBOR}, leaning with both hands on the handle of a wooden rake, serious face, looking to the side, grey morning light, blurred garden behind him."),
    "szene_15": ([H], f"Flashback at dusk: {OLD_HOUSE}. {LOST_BOY[0].upper() + LOST_BOY[1:]} walks away from the house down the gravel path toward the viewer, full body. Light evening mist."),
    "szene_16": ([J, N], f"Two people talk at a wooden garden fence on a grey overcast morning, medium shot. On the left {JONAS}, looks at the old man. On the right behind the fence {NEIGHBOR}, holds the handle of a wooden rake."),
    "szene_17": ([H], f"Flashback at dusk: {OLD_HOUSE}. All windows are dark. {LOST_BOY[0].upper() + LOST_BOY[1:]}, seen from behind, full body, walks up the gravel path toward the front door."),
    "szene_18": ([J, R], f'In {ROOM}: {JONAS}, lies awake in bed under a blanket, eyes open, head on the pillow. Beside the bed on a wooden nightstand a black digital alarm clock, its display reads "23:47" in red digits.'),
    "szene_19": ([H], f"Night, wide frontal shot: {HOUSE}. The single upstairs window glows warm orange. In the garden directly in front of the chained door stands {FIGURE}, facing the viewer, head lowered, motionless, full body."),
    "szene_20": ([J], "Close shot of the hands of a teenage boy in dark red hoodie sleeves holding a smartphone in a dark bedroom, the screen faces the viewer and is a plain blank light blue surface, completely empty. Blue light on the fingers."),
    "szene_21": ([J, H], f"Night, over-the-shoulder shot from behind {JONAS}, who stands at his bedroom window with a glowing phone in his hand, only his back and the back of his head are visible. Through the window across the street the narrow grey wooden house with its glowing orange upstairs window, in it the small dark silhouette of a boy."),
    "szene_22": ([J], f"Night, close shot from outside of an old window in a grey weathered wooden wall. Behind the glass in a warm orange lit room stands {JONAS}, clearly lit, facing the viewer, completely expressionless blank face, arms hanging down."),
    "szene_23": ([J, R], f"In {ROOM}: {JONAS}, sits on a wooden chair in the foreground, seen from the front, holding a phone, looking tense. Behind him in the background a closed bedroom door. Nobody else is there."),
    "szene_24": ([F], f"Night, dark bedroom doorway seen from inside the room, weak hallway light from behind. In the doorway stands {FATHER}, full body, half in shadow, looking at the viewer. Nobody else is there."),
    "szene_25": ([J, F, R], f"Medium two-shot in {ROOM}: on the left {JONAS}, sits on a wooden chair and holds a phone, looking up uneasily. On the right {FATHER}, stands and looks down at him with a slightly too wide smile."),
    "szene_26": ([J], "Close shot of one trembling hand of a teenage boy in a dark red hoodie sleeve holding a smartphone upright in a dark room, the screen faces the viewer and is a plain blank light blue surface, completely empty."),
    "szene_27": ([J], f"Dark downstairs hallway of an old house at night, wooden floor, a single closed front door at the far end. On the left the end of a wooden staircase with railing, on it {JONAS}, full body, coming down the last stairs with one hand on the railing."),
    "szene_28": ([], f"Dark downstairs hallway of an old house at night, wooden floor, at the far end the single front door stands wide open, blue moonlight and fog behind it. In the open doorway on the threshold stands {FIGURE}, dark red hoodie, full body, backlit by the blue moonlight."),
    "szene_29": ([H], f"Night, frontal wide shot with drifting fog: {HOUSE}. The single upstairs window glows warm orange, behind it two identical dark silhouettes of a teenage boy stand side by side."),
}
