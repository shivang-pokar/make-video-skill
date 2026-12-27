import { Img, staticFile, useCurrentFrame } from "remotion";

// Logo PNG (2048x2854) + SVG mouth whose opening follows voice loudness.
const W = 2048, H = 2854;
const POSE_MARGIN = 500; // pose PNGs (avatar-poses/*) have 500 px extra canvas each side; see scripts/align-pose.py
const SKIN = "#E9A987", LIP = "#A35B42", INSIDE = "#5A1E1A";

// `src` lets a reel swap in a pose image (public/avatar-poses/<pose>.png). Every pose must keep the
// same 2048×2854 canvas and the head in the same place, so the mouth overlay still lines up.
export const Avatar: React.FC<{ loudness: number[]; width: number; still?: boolean; src?: string }> = ({ loudness, width, still, src = "avatar.png" }) => {
  const frame = useCurrentFrame();
  const l = still ? 0 : loudness[frame] ?? 0;
  const open = Math.pow(l, 0.8) * 62; // px in image space
  const bob = Math.sin(frame / 18) * 6 + l * -8;
  const tilt = still ? 0 : Math.sin(frame / 41) * 0.8;

  const L = 900 + open * 0.5, R = 1152 - open * 0.5; // corners pull in a bit when open
  const closed = `M 892 1052 Q 1026 1100 1160 1042`;
  const mouth = `M ${L} 1050 Q 1026 ${1062 - open * 0.15} ${R} 1046 Q 1026 ${1084 + open * 1.1} ${L} 1050 Z`;

  return (
    <div style={{ width, height: (width * H) / W, transform: `translateY(${bob}px) rotate(${tilt}deg)`, transformOrigin: "50% 100%", position: "relative" }}>
      {src === "avatar.png" ? (
        <Img src={staticFile(src)} style={{ width: "100%", height: "100%" }} />
      ) : (
        <Img src={staticFile(src)} style={{ position: "absolute", top: 0, height: "100%", left: `${(-POSE_MARGIN / W) * 100}%`, width: `${((W + 2 * POSE_MARGIN) / W) * 100}%`, maxWidth: "none" }} />
      )}
      <svg viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <ellipse cx={1026} cy={1064} rx={150} ry={30} fill={SKIN} />
        {open < 4 ? (
          <path d={closed} stroke={LIP} strokeWidth={15} strokeLinecap="round" fill="none" />
        ) : (
          <>
            <path d={mouth} fill={INSIDE} stroke={LIP} strokeWidth={10} strokeLinejoin="round" />
            <path d={`M ${L + 30} 1056 Q 1026 ${1066 + open * 0.1} ${R - 30} 1052`} stroke="#fff" strokeWidth={Math.min(12, open * 0.3)} strokeLinecap="round" fill="none" opacity={0.9} />
          </>
        )}
      </svg>
    </div>
  );
};
