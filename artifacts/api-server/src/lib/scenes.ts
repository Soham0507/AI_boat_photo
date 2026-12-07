export type SceneId = "pontoon-sunset" | "wakesurfing" | "bass-fishing";

export type Scene = {
  id: SceneId;
  name: string;
  tagline: string;
  description: string;
  photoPrompt: string;
  videoPrompt: string;
};

export const SCENES: Scene[] = [
  {
    id: "pontoon-sunset",
    name: "Sunset Pontoon Cruise",
    tagline: "Golden hour on the water",
    description: "A relaxed pontoon ride as the sun sets over the lake.",
    photoPrompt:
      "Place this exact person, keeping their face and identity unchanged, onto the deck of a pontoon boat cruising a calm lake at golden-hour sunset. Photoreal, warm light, relaxed candid pose, same person's face clearly visible.",
    videoPrompt:
      "Gentle cinematic motion: the pontoon boat drifts slowly across the water, warm sunset light flickering, subtle water ripples, hair and clothing moving slightly in the breeze.",
  },
  {
    id: "wakesurfing",
    name: "Wakesurf Session",
    tagline: "Carve the wake",
    description: "Riding the boat's wake on a surfboard, spray flying.",
    photoPrompt:
      "Place this exact person, keeping their face and identity unchanged, wakesurfing behind a boat on a sunny lake, carving on a surfboard with spray flying off the wake. Photoreal, dynamic action pose, same person's face clearly visible.",
    videoPrompt:
      "Dynamic cinematic motion: water spray flying off the board, the wake rippling behind, sunlight glinting off the splashing water.",
  },
  {
    id: "bass-fishing",
    name: "Trophy Bass Catch",
    tagline: "The big one didn't get away",
    description: "Hoisting a trophy bass on the boat deck.",
    photoPrompt:
      "Place this exact person, keeping their face and identity unchanged, on a fishing boat deck proudly holding up a large trophy bass, big smile. Photoreal, bright daylight, same person's face clearly visible.",
    videoPrompt:
      "Subtle cinematic motion: the fish wiggles slightly, water droplets catching the light, the boat rocking gently on the water.",
  },
];

export function getScene(id: string): Scene | undefined {
  return SCENES.find((s) => s.id === id);
}
