# Prompts for the realistic versions of the twist-story shorts (SDXL-Turbo, local CPU).
# One entry per image: (video, segment, prompt). The compositor splits each segment's time between its images.
import json, sys
THIEF = "a thin man in his thirties wearing a black beanie and a dark grey sweater"
GRANDPA = "a kind old grandfather with a white beard and round glasses wearing blue striped pajamas"
TOMAS = "a young man with curly brown hair wearing a green hoodie"
GENIE = "a giant muscular blue-skinned genie with glowing golden eyes and a smoky tail"
SOFIA = "a young latina woman with long dark hair wearing a beige knit sweater"
MAN = "an elegant latino man in his thirties in a dark navy suit"
GIRL = "a young latina waitress in a red apron over a white shirt"
KID = "a thin dirty hungry teenage boy in ragged clothes"
MOM = "a kind middle-aged latina waitress with glasses and a red apron"
PROF = "a grey-bearded university professor with glasses in a brown tweed jacket"
ROSA = "an older latina cleaning lady with grey hair in a bun wearing a light blue uniform"
PILOT = "a serious airline captain in his forties in a white shirt with gold epaulettes and a black pilot cap"
S = {
 'ladron': [
  (0, f"{THIEF} climbing through the window of a huge mansion at night, moonlight, blue tones"),
  (1, "a huge luxurious mansion at night with one open window, full moon, blue night"),
  (1, f"{THIEF} sneaking into a dark luxurious living room, flashlight beam"),
  (2, f"close-up of hands putting gold watches and jewelry into a black sack, flashlight"),
  (2, f"{THIEF} carrying a big black sack and a television in a dark living room"),
  (3, f"{THIEF} frozen in shock as the lights suddenly turn on, warm lamp light"),
  (4, f"{GRANDPA} standing in a doorway in a lit hallway, looking calmly"),
  (5, f"{GRANDPA} smiling warmly and holding a coffee pot, cozy kitchen"),
  (5, f"close-up of {THIEF}, eyes wide, frozen in fear"),
  (6, f"{THIEF} and {GRANDPA} sitting at a kitchen table drinking coffee at night, warm light"),
  (7, f"{THIEF} looking guilty, putting watches and jewelry back on a kitchen table"),
  (7, "close-up of banknotes left on a wooden kitchen table next to a coffee mug"),
  (8, f"{THIEF} hugging {GRANDPA} at the front door of a mansion at night"),
  (9, f"{GRANDPA} walking out of a mansion at night carrying a full black sack, sly smile"),
  (10, f"{GRANDPA} smirking under a street lamp at night carrying a heavy sack, mansion behind"),
 ],
 'genio': [
  (0, f"{GENIE} rising from a golden oil lamp in purple smoke, dramatic"),
  (1, f"{TOMAS} in a dusty antique shop holding an old golden oil lamp, warm light"),
  (1, "close-up of an old golden oil lamp on a dusty shelf in an antique shop"),
  (2, f"{TOMAS} rubbing an old golden lamp as glowing blue smoke bursts out"),
  (2, f"{GENIE} towering over a terrified young man in an antique shop"),
  (3, f"{TOMAS} amazed in a mansion room overflowing with piles of gold coins"),
  (3, "a luxurious mansion hall filled with mountains of gold coins and treasure"),
  (4, f"{TOMAS} on a red carpet surrounded by camera flashes and screaming fans at night"),
  (4, "a crowd of screaming fans holding phones at a red carpet event at night"),
  (5, f"{TOMAS} hiding from paparazzi behind dark curtains in a mansion, sad and tired"),
  (5, f"{TOMAS} sitting alone on a huge empty bed in a dark mansion, lonely"),
  (6, f"{TOMAS} begging the {GENIE}, hands together"),
  (7, f"close-up of {GENIE} smiling with relief, soft golden light"),
  (8, "golden smoke swirling into darkness, almost black frame"),
  (9, f"interior of a tiny round chamber with curved ornate shiny gold walls and golden light, {TOMAS} sitting on the golden floor looking around confused, wide shot"),
  (10, "a man in a dark coat holding an old golden oil lamp in a street at night, mysterious smile, glowing eyes"),
 ],
 'sofia': [
  (0, f"{SOFIA} in a dark bedroom staring at her glowing phone, face lit by the screen"),
  (1, f"{SOFIA} sitting on her bed looking at her phone, morning light, curious"),
  (2, "a clear sunny blue sky over a city street, bright day"),
  (2, f"{SOFIA} with an umbrella in a heavy thunderstorm in a city street, lightning"),
  (3, f"a smiling boss in a suit shaking hands with {SOFIA} in a modern office"),
  (4, f"{SOFIA} looking at her phone with a worried face, office background"),
  (5, f"{SOFIA} in bed at night, phone glowing, dark bedroom"),
  (6, "a closed apartment front door at night, a thin line of light under the door, ominous"),
  (7, "a closed apartment door at night seen from inside, shadow of feet under the door, horror"),
  (7, f"{SOFIA} frozen with fear in a dark hallway, staring at the front door"),
  (8, f"close-up of {SOFIA}'s terrified face lit by her phone screen at night"),
  (9, f"{SOFIA} pale, eyes wide in horror, holding her phone, dark room"),
  (10, f"a dark silhouette of a young woman with long dark hair standing outside an apartment door in a dim corridor, horror"),
 ],
 'propina': [
  (0, "close-up of a hand leaving a thick stack of hundred dollar bills on a cafe table next to a coffee cup"),
  (1, f"{GIRL} in a cozy small cafe looking at a stack of money on a table, surprised"),
  (1, f"{GIRL} running out of the door of a small cafe onto the street"),
  (2, f"{MAN} on a city sidewalk turning back toward the camera with a gentle smile, cafe behind"),
  (2, f"{GIRL} holding money out toward {MAN} on a sidewalk in front of a small cafe"),
  (3, f"medium shot of {MAN} looking at an old small cafe with nostalgia, golden hour"),
  (4, f"{KID} staring hungrily at pastries through a cafe display case, faded muted colors, vintage photo"),
  (4, f"{KID} sitting on the sidewalk outside a cafe, weak and hungry, faded vintage colors"),
  (5, f"{MOM} serving a plate of food to {KID} at a cafe table, winking, faded vintage colors"),
  (5, f"{KID} eating hungrily at a small cafe table, grateful, faded vintage colors"),
  (6, f"close-up of {GIRL} with tears in her eyes, emotional, warm light"),
  (7, f"wide shot of {MAN} and {GIRL} in front of a small cafe at golden hour, she is crying, emotional"),
 ],
 'examen': [
  (0, f"close-up of a university exam sheet on a wooden desk with a single question and a pen"),
  (0, f"{PROF} handing out exam sheets in a lecture hall, smug smile"),
  (1, "confident university students laughing in a classroom, sunny"),
  (2, "a university student turning over an exam sheet, his smile fading, classroom"),
  (2, "close-up of a confused university student staring at an exam sheet"),
  (3, "extreme close-up of a handwritten exam question on white paper, pen, desk"),
  (4, "confused university students in a classroom, one raising his hand, annoyed"),
  (4, "an annoyed university student arguing with raised hand in class"),
  (5, f"{ROSA} pushing a cleaning cart past an open classroom door"),
  (5, f"{ROSA} mopping a classroom floor alone, quiet, early morning light"),
  (6, f"{PROF} smiling and greeting {ROSA} at a classroom door"),
  (6, f"{ROSA} smiling warmly, classroom background, soft light"),
  (7, f"university students looking at {ROSA} with respect in a classroom, she smiles"),
 ],
 'piloto': [
  (0, f"close-up of a pilot's hand pulling away from the throttle levers in an airliner cockpit, dusk"),
  (0, f"{PILOT} in an airliner cockpit with a stern expression, dusk light through the windshield"),
  (1, "angry airline passengers in their seats checking their watches, airplane cabin"),
  (1, "an angry middle-aged passenger shouting in an airplane cabin"),
  (2, f"{PILOT} speaking into a cockpit microphone, serious face"),
  (2, "airplane cabin full of passengers looking up at the speakers in shock"),
  (3, "angry passengers getting off an airplane, insulting, one man filming with his phone"),
  (3, "close-up of a man filming with a smartphone in an airplane aisle, angry"),
  (4, f"{PILOT} on the tarmac at dusk inspecting an airliner wing and engine with a flashlight, frowning, faded colors"),
  (4, f"{PILOT} looking through an airplane window at the wing, frowning, faded colors"),
  (5, "two aircraft mechanics in orange vests inspecting an open jet engine on the tarmac at dusk"),
  (5, "extreme close-up of a cracked metal part inside a jet engine, mechanic's gloved hand, flashlight"),
  (6, "a pale shocked aircraft mechanic in an orange vest looking at a pilot on the tarmac at dusk"),
  (6, f"{PILOT} on the tarmac at dusk next to an airliner, quiet serious expression"),
  (7, "an ashamed man in an airport terminal looking down at his smartphone, deleting a video"),
  (7, "close-up of a thumb pressing delete on a smartphone screen, airport lights"),
 ],
}
jobs = []
for v, lst in S.items():
    seed = 1000 + sum(map(ord, v))
    for i, (seg, p) in enumerate(lst): jobs.append(dict(id=f"{v}_{i:02d}", video=v, seg=seg, prompt=p, seed=seed + i))
json.dump(jobs, open(sys.argv[1], 'w'), indent=0, ensure_ascii=False)
print(len(jobs))
