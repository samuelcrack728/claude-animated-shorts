import sys, json, time, torch, os
from diffusers import AutoPipelineForText2Image
torch.set_num_threads(4)
pipe = AutoPipelineForText2Image.from_pretrained("stabilityai/sdxl-turbo", torch_dtype=torch.bfloat16, variant="fp16")
jobs = json.load(open(sys.argv[1])); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
STYLE = ", cinematic film still, photorealistic, 35mm photo, dramatic lighting, shallow depth of field, rich vivid colors, high detail"
for j in jobs:
    p = f"{out}/{j['id']}.png"
    if os.path.exists(p): continue
    t = time.time()
    img = pipe(prompt=j['prompt'] + STYLE, num_inference_steps=j.get('steps', 4), guidance_scale=0.0, width=j.get('w', 576), height=j.get('h', 1024), generator=torch.Generator().manual_seed(j.get('seed', 7))).images[0]
    img.save(p); print(j['id'], round(time.time() - t, 1), 's', flush=True)
