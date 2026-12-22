"""Storyboard prompts. Each entry: file name -> (scenes, reference images, prompt)."""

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
NEIGHBOR_REF = "szene_12"

SCENES = {
    "szene_01": ([1], [FAMILY_REF], f"A loaded family car arriving in a tiny northern German village at golden sunset, red brick houses, flat fields; {BOY} looks out of the rear window."),
    "szene_02": ([2], [], f"{BOY}, uneasy, stands behind his mother, {MOTHER} and {FATHER}, both smiling in front of their old brick house with moving boxes."),
    "szene_03": ([3], [], f"Night, {HOUSE}, seen from across a narrow street, cold moonlight, thin fog, bare trees."),
    "szene_04_06": ([4, 6], [FAMILY_REF, HOUSE_REF], f"Over-the-shoulder view from a dark bedroom: {BOY} sits at the window looking at {HOUSE} across the street, all windows dark."),
    "szene_05_09": ([5, 9], [HOUSE_REF], f"Night, {HOUSE}, the upstairs window suddenly glows warm orange, light spilling into the fog."),
    "szene_07": ([7], [], "Close-up of a bedside digital clock showing 23:46 in red, dark bedroom, blurred window behind."),
    "szene_08_18": ([8, 18], [FAMILY_REF, "szene_07"], f"Close-up of a bedside digital clock showing 23:47 in red, the red glow on the face of {BOY}."),
    "szene_10_21_29": ([10, 21, 29], [HOUSE_REF], f"A black silhouette of a boy stands behind the lit upstairs window of {HOUSE}, staring straight at the viewer, faint pale eyes."),
    "szene_11": ([11], [FAMILY_REF, HOUSE_REF], f"In the bedroom, {FATHER} leans toward the window next to {BOY}; across the street the lit window is empty."),
    "szene_12": ([12], [FAMILY_REF, HOUSE_REF], f"Overcast morning in bright grey daylight, plain white cloudy sky without any moon, {BOY} talks to {NEIGHBOR} at a wooden garden fence, {HOUSE} in the background."),
    "szene_13_14_16": ([13, 14, 16], [NEIGHBOR_REF], f"Extreme close-up of {NEIGHBOR}, face suddenly tense and frightened, eyes wet, grey morning light."),
    "szene_15_17": ([15, 17], [HOUSE_REF], "Sepia flashback: a teenage boy walking home at dusk toward the same house when it was cared for, warm light in the upstairs window."),
    "szene_19": ([19], [HOUSE_REF], f"Night, {HOUSE}, upstairs light on, a dark boy-shaped figure standing motionless in the overgrown garden right in front of the chained door."),
    "szene_20_26": ([20, 26], [], "Close-up of trembling teenage hands holding a smartphone in a dark room, screen glowing, chat screen left empty."),
    "szene_22": ([22], [FAMILY_REF, HOUSE_REF], f"Zoomed view through the lit window: a figure that looks exactly like {BOY}, same red hoodie, expressionless, unnaturally still."),
    "szene_23": ([23], [FAMILY_REF], f"Dark bedroom, {BOY} seen from behind turning slowly, a man's silhouette in the doorway."),
    "szene_24_25": ([24, 25], [FAMILY_REF], f"{FATHER} stands in the bedroom doorway, backlit, a slightly wrong, too wide smile."),
    "szene_27": ([27], [], "Dark hallway at night, the front door stands wide open, blue moonlight and fog creeping in."),
    "szene_28": ([28], [FAMILY_REF, "szene_27"], "Low angle: a boy-shaped silhouette in a red hoodie stands in the open front door at the end of the dark hallway, pale glowing eyes."),
}
