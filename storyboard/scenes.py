"""Storyboard prompts. Each entry: file name -> (scenes, references, prompt).

References are other scenes or a name from CROPS.
"""

BOY = ("a 16-year-old boy with short messy dark brown hair, pale face, red hoodie "
       "with one white chest stripe, dark blue jeans")
MOTHER = "a woman in her early 40s with shoulder-length brown hair, purple cardigan"
FATHER = ("his father, a man in his mid 40s with short dark grey hair, stubble, "
          "blue-grey sweatshirt")
NEIGHBOR = ("an elderly neighbor with white hair, white beard, round glasses, "
            "worn olive-green jacket")
HOUSE = ("an abandoned two-storey wooden house, all ground-floor windows completely "
         "covered with nailed-on wooden planks so no glass is visible there, only "
         "one single intact glass window upstairs in the middle above the door, "
         "overgrown garden, front door locked with a heavy rusty chain and padlock")
STYLE = ("Cinematic semi-realistic 3D animated film still, detailed textures, "
         "volumetric light, shallow depth of field, moody color grading, "
         "vertical 9:16, no text.")

FAMILY_REF = "szene_02"   # boy, mother, father
HOUSE_REF = "szene_03"
LIT_HOUSE_REF = "szene_05_09"

# Crops of a single person, so the rest of the picture is not copied along:
# name -> (source image, (left, top, right, bottom))
CROPS = {
    "boy": ("szene_02", (60, 235, 295, 1010)),
    "father": ("szene_02", (440, 190, 720, 900)),
    "neighbor": ("szene_12", (420, 540, 640, 1100)),
}

# These scenes change the reference picture itself instead of using it as a design.
EDITS = {"szene_15_17", "szene_19"}

SCENES = {
    "szene_01": ([1], ["boy"], f"A family car loaded with luggage, suitcases and boxes strapped to the roof rack, arriving in a tiny northern German village at golden sunset, red brick houses, completely flat fields to a level horizon without hills; {BOY} looks out of the rear side window. No lettering on the car."),
    "szene_02": ([2], [], f"{BOY}, uneasy, stands behind his mother, {MOTHER} and {FATHER}, both smiling in front of their old brick house with moving boxes."),
    "szene_03": ([3], [], f"Night, {HOUSE}, seen from across a narrow street, cold moonlight, thin fog, bare trees."),
    "szene_04_06": ([4, 6], [FAMILY_REF, HOUSE_REF], f"Over-the-shoulder view from a dark bedroom: {BOY} sits at the window looking at {HOUSE} across the street, all windows dark."),
    "szene_05_09": ([5, 9], [HOUSE_REF], f"Night, {HOUSE}, the upstairs window suddenly glows warm orange, light spilling into the fog."),
    "szene_07": ([7], [], 'Close-up of a bedside digital alarm clock at night, its display reads "23:46" in red seven-segment digits, very dark bedroom, blurred window with black night sky and faint moonlight behind.'),
    "szene_08_18": ([8, 18], ["boy"], f'Night, very dark bedroom. In the foreground a bedside digital alarm clock, its display reads "23:47" in red seven-segment digits; right behind it the frightened face of {BOY}, lying in bed and staring at the clock, red glow on his face.'),
    "szene_10_21_29": ([10, 21, 29], [], "Night, close view of a single old upstairs window in a dark weathered wooden plank wall. The window glows bright warm orange from inside and light spills into the fog. Behind the glass stands a completely black silhouette of a slim 16-year-old boy with short messy hair wearing a hoodie, upper body visible, sharp black shape against the orange light, no facial features except two faint pale eyes staring straight at the viewer."),
    "szene_11": ([11], ["boy", "father", LIT_HOUSE_REF], f"Night, dark bedroom seen from behind the two people. {FATHER} leans toward the window next to {BOY}; both look out through the window. Outside across the street stands the old wooden house with its glowing upstairs window, the lit window is empty."),
    "szene_12": ([12], [FAMILY_REF, HOUSE_REF], f"Overcast morning in bright grey daylight, plain white cloudy sky without any moon, {BOY} talks to {NEIGHBOR} at a wooden garden fence, {HOUSE} in the background."),
    "szene_13_14_16": ([13, 14, 16], ["neighbor"], f"Extreme close-up of {NEIGHBOR}, face suddenly tense and frightened, eyes wet, grey morning light."),
    "szene_15_17": ([15, 17], [HOUSE_REF], "Turn this into a sepia flashback from decades ago when the same house was cared for: remove all wooden planks and show clean glass windows with curtains instead, remove the chain and padlock from the door, freshly painted walls, tidy garden with flowers and mown lawn, dusk sky without moon, warm light in the upstairs window. A teenage boy with a school bag, seen from behind, walks home along the path toward the house."),
    "szene_19": ([19], [LIT_HOUSE_REF], "Keep the picture and the glowing orange upstairs window exactly as they are. Add a pure black featureless shadow figure of a teenage boy in a hoodie with messy hair, a flat black silhouette without face, standing motionless in the overgrown garden in front of the chained door, about two thirds of the door height."),
    "szene_20_26": ([20, 26], [], "Close-up of trembling teenage hands holding a smartphone in a dark room, screen glowing, chat screen left empty."),
    "szene_22": ([22], ["boy"], f"Night, zoomed view from outside through an old wooden window into a room lit in warm orange: inside, behind the glass, stands a figure that looks exactly like {BOY}, same red hoodie, facing the camera, completely expressionless blank face, unnaturally still. Dark weathered wooden wall planks around the window."),
    "szene_23": ([23], ["boy"], f"Dark bedroom, {BOY} seen from behind turning slowly, the back of the hoodie is plain red, a man's black silhouette in the doorway."),
    "szene_24_25": ([24, 25], ["father"], f"Night, {FATHER} stands alone in the bedroom doorway, nobody else in the picture, strongly backlit from the hallway, face half in shadow, looking into the camera with a slightly wrong, too wide smile."),
    "szene_27": ([27], [], "Dark hallway at night, the front door stands wide open, blue moonlight and fog creeping in."),
    "szene_28": ([28], [FAMILY_REF, "szene_27"], "Low angle: a boy-shaped silhouette in a red hoodie stands in the open front door at the end of the dark hallway, pale glowing eyes."),
}
