/**
 * 024 S32 — the Buddha of the main hall (spec §7 "Chánh điện" #1): a golden statue seated in the lotus position on a lotus
 * throne, a halo behind — drawn procedurally (NFR-1), in the gentle, rounded style of the owner's reference picture
 * (2026-12-01): a large, slender oval head with closed eyes, a soft smile, the ūrṇā and long earlobes, hair of snail-shell curls with
 * the uṣṇīṣa; the robe over the left shoulder with a bordered sash, the right shoulder bare; a bead necklace and bracelets;
 * the hands resting in the lap (dhyāna mudrā), the soles of both feet turned up in front. Gilded skin, a deeper gold robe,
 * lapis-blue hair (as on gilded statues). Still and serious: no motion, no effect (AC-5.2, AC-5.3).
 * Local frame: x right, z towards the camera, ground at y = 0.
 */
import { Matrix4, Quaternion, TorusGeometry, Vector3 } from 'three';
import { type Builder, template, unitCyl, unitSphere } from '../village/city-art';

const Y = new Vector3(0, 1, 0);
const Z = new Vector3(0, 0, 1);

/** Width (x) and depth (z) of the body against its height: slimmer than the round chibi head. */
const BODY = [0.64, 1, 0.78] as const;
const SKIN = 'gold';
const ROBE = 'goldDeep';
const HAIR = 'hairBlack';
const BEAD = 'trunk';
/** The hair's base under the curls; each curl's tip a little lighter so the curls read on black. */
const HAIR_CORE = 'hairBlack';
const HAIR_TIP = 'post';

/** A half-ring (∩ when `down` is false, ∪ when true) facing +z: closed eyes, brows, the smile. */
const arc = (span: number) =>
  template(`buddha-arc-${span}`, () => new TorusGeometry(1, 0.16, 6, 18, span));

function ellipsoid(
  b: Builder,
  key: string,
  p: Vector3,
  r: Vector3,
  rot = new Quaternion(),
  seg = 18,
): void {
  b.add(key, unitSphere(seg, Math.max(4, Math.round(seg * 0.7))), new Matrix4().compose(p, rot, r));
}

/** A rounded limb (capsule) of radius r from a to b. */
function limb(b: Builder, key: string, a: Vector3, c: Vector3, r: number, seg = 10): void {
  const dir = c.clone().sub(a);
  const len = dir.length();
  const rot = new Quaternion().setFromUnitVectors(Y, dir.clone().normalize());
  b.add(
    key,
    unitCyl(seg),
    new Matrix4().compose(a.clone().add(c).multiplyScalar(0.5), rot, new Vector3(r, len, r)),
  );
  ellipsoid(b, key, a, new Vector3(r, r, r), new Quaternion(), seg);
  ellipsoid(b, key, c, new Vector3(r, r, r), new Quaternion(), seg);
}

/** A ring of beads of radius `r` round `centre`, in the plane perpendicular to `axis`. */
function beads(
  b: Builder,
  centre: Vector3,
  axis: Vector3,
  r: number,
  bead: number,
  n: number,
): void {
  const rot = new Quaternion().setFromUnitVectors(Y, axis.clone().normalize());
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const p = new Vector3(Math.cos(a) * r, 0, Math.sin(a) * r).applyQuaternion(rot).add(centre);
    ellipsoid(b, BEAD, p, new Vector3(bead, bead, bead), new Quaternion(), 5);
  }
}

/** A curved stroke on the face: an arc of radius r (tube t) at p, opening up (∪) or down (∩). */
function stroke(
  b: Builder,
  key: string,
  p: Vector3,
  r: number,
  t: number,
  up: boolean,
  span = Math.PI * 0.8,
): void {
  // the torus arc runs from angle 0 upwards; centre it on the top (∩) or turn it over (∪)
  const turn = new Quaternion().setFromAxisAngle(Z, (up ? Math.PI : 0) + Math.PI / 2 - span / 2);
  b.add(key, arc(span), new Matrix4().compose(p, turn, new Vector3(r, r, t / 0.16)));
}

/**
 * The lotus throne and the statue at (x, base, z) — `base` is the altar's top. Returns the head's centre (for the halo)
 * and the statue's top.
 */
export function buildBuddha(
  b: Builder,
  x: number,
  base: number,
  z: number,
): { head: Vector3; top: number } {
  const at = (dx: number, dy: number, dz: number) => new Vector3(x + dx, base + dy, z + dz);
  // the throne: an octagonal stone plinth, the lotus with two rings of petals, a gold seat
  b.cyl('stone', x, base, z, 1.55, 0.18, 8);
  b.cyl('kerb', x, base + 0.18, z, 1.42, 0.12, 8);
  b.cyl('blossom2', x, base + 0.3, z, 1.25, 0.45, 24, 1.08);
  for (let ring = 0; ring < 2; ring++) {
    const n = ring ? 12 : 16;
    const rr = ring ? 1.05 : 1.38;
    const y = ring ? 0.82 : 0.58;
    for (let i = 0; i < n; i++) {
      const a = ((i + ring * 0.5) / n) * Math.PI * 2;
      const out = new Vector3(Math.cos(a), 0, Math.sin(a));
      // a pointed petal: an ellipsoid leaning out, its tip tinted
      const tilt = new Quaternion().setFromAxisAngle(
        new Vector3(-out.z, 0, out.x),
        ring ? -0.35 : -0.75,
      );
      const face = new Quaternion().setFromUnitVectors(Z, out);
      const rot = tilt.multiply(face);
      ellipsoid(
        b,
        i % 2 ? 'blossom' : 'flower1',
        at(out.x * rr, y, out.z * rr),
        new Vector3(0.24, 0.34, 0.1),
        rot,
        10,
      );
      ellipsoid(
        b,
        'blossom2',
        at(out.x * (rr + 0.1), y + 0.24, out.z * (rr + 0.1)),
        new Vector3(0.07, 0.1, 0.05),
        rot,
        6,
      );
    }
  }
  b.cyl('gold', x, base + 0.9, z, 1.12, 0.1, 28);
  const s = base + 1.0; // the seat
  const sat = (dx: number, dy: number, dz: number) => new Vector3(x + dx, s + dy, z + dz);

  // the body is drawn in a slimmer frame (narrower and shallower, same height) — the head and the throne are not
  b.push(x, 0, z, 0, BODY);
  {
    // The statue faces the viewer (+z), so ITS left is the viewer's right (+x): the body below is written with "left" at
    // −x and mirrored here (x → −x) — the robe covers the statue's left shoulder, the sash runs from its left shoulder to
    // its right hip, its right hand rests on the left (§7 "Chánh điện" #1, V26-68).
    const sat = (dx: number, dy: number, dz: number) => new Vector3(-dx, s + dy, dz);
    // the crossed legs under the robe, its hem and the cream inner cloth between the knees
    ellipsoid(b, ROBE, sat(0, 0.32, 0.12), new Vector3(1.38, 0.38, 0.88), new Quaternion(), 24);
    limb(b, ROBE, sat(-1.0, 0.38, 0.32), sat(0.55, 0.42, 0.86), 0.27);
    limb(b, ROBE, sat(1.0, 0.36, 0.34), sat(-0.5, 0.36, 0.9), 0.26);
    ellipsoid(b, 'wall3', sat(0, 0.24, 0.92), new Vector3(0.62, 0.16, 0.22), new Quaternion(), 16);
    // the hem's folds along the front
    for (let i = 0; i < 5; i++) {
      const fx = -0.9 + i * 0.45;
      ellipsoid(
        b,
        ROBE,
        sat(fx, 0.08, 0.95 - Math.abs(fx) * 0.3),
        new Vector3(0.24, 0.07, 0.12),
        new Quaternion(),
        10,
      );
    }
    // both soles turned up in front, toes towards the viewer
    for (const side of [-1, 1]) {
      const fx = side * 0.3;
      const rot = new Quaternion().setFromAxisAngle(Y, side * 0.35);
      ellipsoid(b, SKIN, sat(fx, 0.66 - side * 0.04, 0.9), new Vector3(0.17, 0.12, 0.27), rot, 14);
      for (let t = 0; t < 5; t++) {
        const tx = fx + side * (t - 2) * 0.062 - side * 0.04;
        const big = t === (side > 0 ? 0 : 4) ? 1.25 : 1;
        ellipsoid(
          b,
          SKIN,
          sat(tx, 0.74 - side * 0.04, 1.12 - Math.abs(t - 2) * 0.02),
          new Vector3(0.04 * big, 0.045 * big, 0.045 * big),
          new Quaternion(),
          8,
        );
      }
    }

    // the torso: bare skin, the robe over the left side and shoulder, the bordered sash across the chest
    ellipsoid(b, SKIN, sat(0, 1.25, 0), new Vector3(0.74, 0.78, 0.56), new Quaternion(), 22);
    ellipsoid(b, ROBE, sat(-0.24, 1.2, 0.0), new Vector3(0.62, 0.8, 0.6), new Quaternion(), 22);
    ellipsoid(b, ROBE, sat(0.05, 0.86, 0.12), new Vector3(0.78, 0.4, 0.55), new Quaternion(), 20);
    // the sash: a broad band of the robe from the left shoulder across the chest to the right hip, laid on the body, with a
    // red border showing along both edges and a row of gold dots
    const band = (key: string, along: number, wide: number, thick: number, push: number) => {
      for (let i = 0; i <= 30; i++) {
        const t = i / 30;
        // along the chest's curve: from the shoulder (high, back) over the front to the hip
        const px = -0.6 + t * 1.22;
        const py = 1.86 - t * 1.08;
        const pz = 0.2 + Math.sin(t * Math.PI) * 0.36 + t * 0.18 + push;
        const rot = new Quaternion().setFromAxisAngle(Z, 0.72);
        ellipsoid(b, key, sat(px, py, pz), new Vector3(along, wide, thick), rot, 8);
      }
    };
    band(ROBE, 0.12, 0.2, 0.08, 0.012);
    // its red borders: two continuous cords along both edges
    const across = new Vector3(-Math.sin(0.72), Math.cos(0.72), 0);
    const edgeAt = (t: number, e: number) =>
      sat(
        -0.6 + t * 1.22,
        1.86 - t * 1.08,
        0.24 + Math.sin(t * Math.PI) * 0.36 + t * 0.18,
      ).addScaledVector(across, e * 0.19);
    for (const e of [-1, 1])
      for (let i = 0; i < 12; i++)
        limb(b, 'awning', edgeAt(i / 12, e), edgeAt((i + 1) / 12, e), 0.028, 6);
    for (let i = 1; i < 6; i++) {
      const t = i / 6;
      ellipsoid(
        b,
        'flower2',
        sat(-0.6 + t * 1.22, 1.86 - t * 1.08, 0.3 + Math.sin(t * Math.PI) * 0.36 + t * 0.18),
        new Vector3(0.035, 0.035, 0.02),
        new Quaternion(),
        6,
      );
    }
    // shoulders, narrow and sloping: the left under the robe, the right bare
    ellipsoid(b, ROBE, sat(-0.6, 1.66, 0), new Vector3(0.29, 0.24, 0.31), new Quaternion(), 16);
    ellipsoid(b, SKIN, sat(0.58, 1.64, 0), new Vector3(0.25, 0.22, 0.27), new Quaternion(), 16);
    // arms down to the hands in the lap: the right bare, the left in its sleeve
    limb(b, SKIN, sat(0.64, 1.56, 0.02), sat(0.8, 0.98, 0.26), 0.17);
    limb(b, SKIN, sat(0.8, 0.98, 0.26), sat(0.22, 0.8, 0.66), 0.15);
    limb(b, ROBE, sat(-0.66, 1.56, 0.02), sat(-0.82, 0.98, 0.26), 0.2);
    limb(b, ROBE, sat(-0.82, 0.98, 0.26), sat(-0.26, 0.8, 0.64), 0.18);
    // the hands, right resting on left, thumbs joined (dhyāna mudrā)
    ellipsoid(b, SKIN, sat(-0.06, 0.76, 0.72), new Vector3(0.32, 0.1, 0.2), new Quaternion(), 14);
    ellipsoid(b, SKIN, sat(0.06, 0.84, 0.75), new Vector3(0.3, 0.1, 0.19), new Quaternion(), 14);
    stroke(b, SKIN, sat(0, 0.9, 0.86), 0.1, 0.045, false, Math.PI);
    // bracelets of beads at both wrists
    beads(b, sat(0.3, 0.81, 0.62), new Vector3(0.66, -0.18, 0.4), 0.17, 0.035, 11);
    beads(b, sat(-0.34, 0.81, 0.6), new Vector3(-0.64, -0.18, 0.38), 0.19, 0.035, 11);

    // the neck and the bead necklace hanging onto the chest
    b.cyl(SKIN, 0, s + 1.85, 0.02, 0.25, 0.3, 16);
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2;
      const front = Math.max(0, Math.cos(a));
      ellipsoid(
        b,
        BEAD,
        sat(Math.sin(a) * 0.48, 1.98 - front * 0.3, Math.cos(a) * 0.36 + 0.06 + front * 0.12),
        new Vector3(0.05, 0.05, 0.05),
        new Quaternion(),
        6,
      );
    }
  }
  b.pop();

  // the head: large and round, tipped a little back so its face meets the camera looking down (54°); every part of the
  // head is placed in its own frame (offsets from its centre, turned with it)
  const head = sat(0, 2.7, 0.04);
  // the head's size against its first round design: smaller, and narrower still (a slender face)
  const HS = new Vector3(0.74, 0.88, 0.86);
  const qh = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -0.26);
  const hp = (dx: number, dy: number, dz: number) =>
    new Vector3(dx, dy, dz).multiply(HS).applyQuaternion(qh).add(head);
  const part = (key: string, o: [number, number, number], r: [number, number, number], seg = 14) =>
    ellipsoid(b, key, hp(...o), new Vector3(...r).multiply(HS), qh, seg);
  part(SKIN, [0, 0, 0], [0.72, 0.86, 0.76], 28);
  for (const side of [-1, 1]) {
    part(SKIN, [side * 0.75, -0.12, 0.0], [0.07, 0.19, 0.1]); // ears, small, standing out a little
    part(SKIN, [side * 0.75, -0.32, 0.03], [0.06, 0.1, 0.07], 12); // the long earlobes
    part(SKIN, [side * 0.26, 0.03, 0.64], [0.15, 0.09, 0.09], 12); // the closed lids
  }
  part(SKIN, [0, -0.12, 0.77], [0.065, 0.075, 0.06], 10); // nose
  part(SKIN, [0, -0.5, 0.58], [0.19, 0.12, 0.15], 12); // a small, tapered chin
  const face = (
    key: string,
    o: [number, number, number],
    r: number,
    t: number,
    up: boolean,
    span: number,
  ) => {
    const turn = new Quaternion().setFromAxisAngle(Z, (up ? Math.PI : 0) + Math.PI / 2 - span / 2);
    b.add(
      key,
      arc(span),
      new Matrix4().compose(
        hp(...o),
        qh.clone().multiply(turn),
        new Vector3(r * HS.x, r * HS.y, (t / 0.16) * HS.z),
      ),
    );
  };
  for (const side of [-1, 1]) {
    face('trim', [side * 0.26, -0.03, 0.71], 0.115, 0.026, false, Math.PI * 0.7); // closed eyes
    face(HAIR, [side * 0.27, 0.13, 0.7], 0.155, 0.032, false, Math.PI * 0.6); // brows
  }
  // the gentle smile: a soft red-brown line standing out of the gilded face (seen from the camera's height)
  face('awning', [0, -0.25, 0.77], 0.13, 0.034, true, Math.PI * 0.62);
  part('awning', [0, 0.26, 0.73], [0.045, 0.045, 0.03], 8); // the ūrṇā

  // the hair: snail-shell curls over the crown and the back, the hairline well above the brows and over the ears
  part(HAIR_CORE, [0, 0.2, -0.1], [0.7, 0.76, 0.7], 22);
  const curl = (o: Vector3, r: number) => {
    const p = o.clone().multiply(HS).applyQuaternion(qh).add(head);
    const rr = r * HS.y;
    ellipsoid(b, HAIR, p, new Vector3(rr, rr, rr), new Quaternion(), 6);
    const tip = p.clone().add(
      p
        .clone()
        .sub(head)
        .normalize()
        .multiplyScalar(rr * 0.8),
    );
    ellipsoid(b, HAIR_TIP, tip, new Vector3(rr * 0.3, rr * 0.3, rr * 0.3), new Quaternion(), 4);
  };
  for (let lat = 0; lat < 9; lat++) {
    const phi = (lat / 9) * Math.PI * 0.68; // from the top down
    const n = Math.max(1, Math.round(23 * Math.sin(phi) + 1));
    for (let i = 0; i < n; i++) {
      const th = (i / n) * Math.PI * 2 + lat * 0.4;
      const d = new Vector3(
        Math.sin(phi) * Math.sin(th),
        Math.cos(phi),
        Math.sin(phi) * Math.cos(th),
      );
      // no fringe: over the forehead the curls start high on the crown; lower over the temples and the back
      const limit = 0.66 - 1.0 * Math.max(0, -d.z) - 0.22 * Math.abs(d.x);
      if (d.y < limit) continue;
      curl(new Vector3(d.x * 0.73, 0.1 + d.y * 0.84, -0.05 + d.z * 0.77), 0.09);
    }
  }
  // the uṣṇīṣa: a separate, narrower bun of curls raised on the crown (a visible waist under it) and, on its top, a small
  // gilded knob that reads against the black curls
  const bunO = new Vector3(0, 1.1, -0.12);
  part(HAIR_CORE, [bunO.x, bunO.y - 0.12, bunO.z], [0.3, 0.2, 0.3], 14);
  part(HAIR_CORE, [bunO.x, bunO.y, bunO.z], [0.36, 0.3, 0.36], 16);
  for (let lat = 0; lat < 4; lat++) {
    const phi = 0.3 + (lat / 4) * 1.3;
    const n = Math.round(11 * Math.sin(phi)) + 1;
    for (let i = 0; i < n; i++) {
      const th = (i / n) * Math.PI * 2 + lat * 0.5;
      curl(
        new Vector3(
          bunO.x + Math.sin(phi) * Math.sin(th) * 0.36,
          bunO.y + Math.cos(phi) * 0.3,
          bunO.z + Math.sin(phi) * Math.cos(th) * 0.36,
        ),
        0.085,
      );
    }
  }
  part(SKIN, [0, bunO.y + 0.36, bunO.z], [0.14, 0.12, 0.14], 12);
  return { head, top: s + 4.25 };
}
