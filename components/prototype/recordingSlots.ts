// Recording slots for the homepage prototype.
//
// Every application window in the hero is a slot. While `recording` is null the
// window plays a temporary animated illustration drawn in code (no real data,
// no screenshots of real apps) and its title bar carries an "Illustrative" mark.
// To replace one with a real walkthrough, put a muted MP4 and a poster frame in
// /public/prototype/ and fill in `recording`. Nothing else changes.
//
// Recommended recording: 1600x1000 (16:10), 8 to 15 seconds, H.264, no audio,
// seamless loop, under 2 MB. Poster: the first frame as a JPG.

export type Recording = { src: string; poster: string };

export type Scene = {
  id: "reporting" | "planning" | "footage";
  /** Address shown in the window's title bar. Illustrative, not a live URL. */
  address: string;
  /** What will eventually play here. For reviewers, not shown to visitors. */
  intendedFor: string;
  recording: Recording | null;
};

/** The primary window rotates through these, with a crossfade. */
export const PRIMARY_SCENES: Scene[] = [
  {
    id: "reporting",
    address: "ideatoplan.to / work / reporting",
    intendedFor: "QYLAT Analytics walkthrough, after its separate visual refresh",
    recording: null,
  },
  {
    id: "planning",
    address: "ideatoplan.to / work / planning-engine",
    intendedFor: "IdeaToPlan planning engine: intake to finished plan",
    recording: null,
  },
];

/** The smaller window behind it. */
export const SECONDARY_SCENE: Scene = {
  id: "footage",
  address: "ideatoplan.to / work / footage",
  intendedFor: "Video production and footage discovery tool walkthrough",
  recording: null,
};

/** How long each primary scene plays before the crossfade, in ms. */
export const ROTATE_MS = 12000;
