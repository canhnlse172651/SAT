/**
 * 022 V26-55 S31 — the 3D dining room (lazy `three` chunk; REQ-15, REQ-16, AC-21.4, AC-21.5): the room, the HV's own
 * chibi (ring, "Bạn" by the page), the companion who follows, the waiter / chef / cashier and the guests; walking on the
 * free floor along `roomPath`, the scripted moves of the story (§7 "Đoạn nối"), an automatic camera (whole room from
 * 1024 px, following the HV below), taps on the floor or a character (≤ 10 px drag), and the projected anchors the page
 * puts its bubble, names and marker on. Under reduced motion / a slow device everything stands still and walks jump.
 */
import {
  FIGURE_SCALE,
  FRIEND_NEAR,
  MEETS,
  type MeetId,
  ROOM,
  ROOM_CHARACTERS,
  ROOM_INNER,
  ROOM_WALK_SPEED,
  type RoomCharacter,
  type RoomPoint,
  type RoomSpot,
  type RoomState,
  SEATS,
  type StoryMove,
  type DrawableFigure,
  applyMove,
  buildRoomGrid,
  moveWalks,
  nearestRoomPoint,
  roomPath,
} from '@sat/shared';
import {
  DirectionalLight,
  Group,
  HemisphereLight,
  type Material,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  PCFSoftShadowMap,
  Plane,
  Raycaster,
  RingGeometry,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import {
  type ChibiFigureObject,
  buildFigure,
  disposeTree,
  readChibiPalette,
  toonRamp,
} from '../chibi/figure';
import {
  Builder,
  disposeTemplates,
  makeTextures,
  materialFor,
  readPalette,
} from '../village/city-art';
import { NPC_FIGURES, buildRoom, dishGroups, propsFor, wallSigns } from './restaurant-art';

export interface Anchor {
  /** Feet, px from the host's top-left. */
  x: number;
  y: number;
  /** Top of the head, px. */
  head: number;
  /** Inside the view. */
  on: boolean;
}
export type AnchorId = RoomCharacter | `meet:${MeetId}`;
export type Anchors = Partial<Record<AnchorId, Anchor>>;

export interface RestaurantSceneOptions {
  figure: DrawableFigure;
  /** Reduced motion from the start (AC-21.4). */
  still: boolean;
  onFrame: (a: Anchors, px: number) => void;
  onTapFloor: (p: RoomPoint) => void;
  onTapCharacter: (who: RoomCharacter) => void;
  /** The context was lost or the room cannot be drawn: the page switches to 2D (AC-21.1). */
  onError: () => void;
  /** Under 20 fps for 5 s (AC-21.5). */
  onLowFps: () => void;
}

export interface RestaurantSceneHandle {
  setState: (s: RoomState) => void;
  /** The HV walks to `to` (a meet point: sits at the table / faces the speaker); the companion follows. */
  walkYou: (to: RoomPoint, meet: MeetId | null, onArrive: () => void) => void;
  isAt: (meet: MeetId) => boolean;
  faceTo: (who: RoomCharacter) => void;
  runMove: (move: StoryMove, onDone: () => void) => void;
  /** The speaker the narrow camera keeps in view with the HV (AC-15.5). */
  setFocus: (who: RoomCharacter | null, bubble: boolean) => void;
  setStill: (still: boolean) => void;
  dispose: () => void;
}

const ELEVATION = (54 * Math.PI) / 180;
/** Height of a standing chibi's head top, scene units. */
const HEAD = 2.32 * FIGURE_SCALE;
const TAP_PX = 10;
const FOLLOW_DELAY = 0.3;

interface Walk {
  path: RoomPoint[];
  t0: number;
  length: number;
  done: () => void;
}
interface Actor {
  who: RoomCharacter;
  group: Group;
  idle: ChibiFigureObject;
  run: ChibiFigureObject | null;
  sit: ChibiFigureObject | null;
  pose: 'stand' | 'sit' | 'cook';
  heading: number;
  walk: Walk | null;
  phase: number;
  box?: Group;
  pan?: Group;
}

export function mountRestaurant(
  host: HTMLElement,
  o: RestaurantSceneOptions,
): RestaurantSceneHandle {
  const renderer = new WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  renderer.domElement.className = 'story-canvas';
  host.appendChild(renderer.domElement);
  const lost = (e: Event) => {
    e.preventDefault();
    o.onError();
  };
  renderer.domElement.addEventListener('webglcontextlost', lost);

  const P = readPalette(host);
  renderer.setClearColor(P.wall5);
  const textures = makeTextures(Math.min(8, renderer.capabilities.getMaxAnisotropy()));
  const scene = new Scene();
  scene.add(new HemisphereLight(P.wall5, P.wood, 1.6));
  const sun = new DirectionalLight(P.lamp, 1.5);
  sun.position.set(5, 14, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.02;
  const sc = sun.shadow.camera;
  sc.left = -11;
  sc.right = 11;
  sc.top = 11;
  sc.bottom = -11;
  sc.near = 1;
  sc.far = 40;
  scene.add(sun, sun.target);

  const materials = new Map<string, Material>();
  const material = (key: string): Material => {
    let m = materials.get(key);
    if (!m) {
      m = materialFor(key, P, textures);
      materials.set(key, m);
    }
    return m;
  };
  const room = new Builder();
  buildRoom(room);
  for (const m of room.meshes(material)) scene.add(m);
  const font = getComputedStyle(host).getPropertyValue('--font-han').trim() || 'sans-serif';
  const signs = wallSigns(font);
  for (const m of signs.meshes) scene.add(m);
  const dishes = dishGroups(material);
  for (const g of Object.values(dishes)) {
    g.visible = false;
    scene.add(g);
  }

  /* ---------- characters ---------- */
  const ramp = toonRamp();
  const chibi = readChibiPalette(host);
  const ringMat = new MeshBasicMaterial({ color: P.ring, transparent: true, opacity: 0.9 });
  const targetMat = new MeshBasicMaterial({ color: P.marker, transparent: true, opacity: 0.85 });
  const ringGeo = new RingGeometry(0.34, 0.46, 32).rotateX(-Math.PI / 2);
  const actors = new Map<RoomCharacter, Actor>();
  for (const who of ROOM_CHARACTERS) {
    const fig = who === 'you' ? o.figure : NPC_FIGURES[who];
    const crowd = who.startsWith('guest');
    const group = new Group();
    const body = new Group();
    body.scale.setScalar(FIGURE_SCALE);
    group.add(body);
    const phase = ROOM_CHARACTERS.indexOf(who) * 0.7;
    const idle = buildFigure(chibi, ramp, fig, { pose: 'idle', lowDetail: crowd, phase });
    body.add(idle.root);
    const walks = who === 'you' || who === 'friend' || who === 'waiter';
    const run = walks
      ? buildFigure(chibi, ramp, fig, { pose: 'run', lowDetail: true, phase })
      : null;
    if (run) {
      run.root.visible = false;
      body.add(run.root);
    }
    const sits = who === 'you' || who === 'friend' || crowd;
    const sit = sits
      ? buildFigure(chibi, ramp, fig, { pose: 'sit', lowDetail: crowd, phase })
      : null;
    if (sit) {
      sit.root.visible = false;
      body.add(sit.root);
    }
    const props = propsFor(who, material);
    body.add(props.group);
    if (who === 'you') group.add(new Mesh(ringGeo, ringMat));
    scene.add(group);
    actors.set(who, {
      who,
      group,
      idle,
      run,
      sit,
      pose: 'stand',
      heading: 0,
      walk: null,
      phase,
      box: props.box,
      pan: props.pan,
    });
  }
  const actor = (who: RoomCharacter) => actors.get(who) as Actor;
  const target = new Mesh(ringGeo, targetMat);
  target.visible = false;
  target.position.y = 0.02;
  scene.add(target);

  let state: RoomState | null = null;
  let still = o.still;
  let focus: RoomCharacter | null = null;
  let roomForBubble = false;

  const showPose = (a: Actor) => {
    const walking = !!a.walk;
    a.idle.root.visible = !walking && (a.pose !== 'sit' || !a.sit);
    if (a.run) a.run.root.visible = walking;
    if (a.sit) a.sit.root.visible = !walking && a.pose === 'sit';
  };
  const place = (a: Actor, s: RoomSpot, pose: Actor['pose']) => {
    a.walk = null;
    a.group.position.set(s.x, 0, s.z);
    a.heading = s.heading;
    a.group.rotation.y = s.heading;
    a.pose = pose;
    showPose(a);
  };
  const applyDishes = (s: RoomState) => {
    for (const [k, g] of Object.entries(dishes)) g.visible = s.dishes.includes(k as never);
    const box = actor('waiter').box;
    if (box) box.visible = s.box;
  };

  /** A walk along the free floor; the other standing characters are obstacles (AC-16.4). */
  const walkTo = (a: Actor, to: RoomPoint, done: () => void, delay = 0) => {
    const others = [...actors.values()]
      .filter(
        (x) => x !== a && x.pose !== 'sit' && !x.walk && x.who !== 'chef' && x.who !== 'cashier',
      )
      .filter(
        (x) => !(a.who === 'you' && x.who === 'friend') && !(a.who === 'friend' && x.who === 'you'),
      )
      .map((x) => ({ x: x.group.position.x, z: x.group.position.z, r: 0.22 }));
    const grid = buildRoomGrid(others);
    const from = nearestRoomPoint(grid, { x: a.group.position.x, z: a.group.position.z });
    const end = nearestRoomPoint(grid, to);
    if (a.pose === 'sit') a.pose = 'stand';
    if (still) {
      a.group.position.set(end.x, 0, end.z);
      a.walk = null;
      showPose(a);
      window.setTimeout(done, 0);
      return;
    }
    const p = roomPath(grid, from, end);
    a.walk = { path: p.points, t0: performance.now() / 1000 + delay, length: p.length, done };
    showPose(a);
  };

  const seat = (who: 'you' | 'friend') => place(actor(who), SEATS[who], 'sit');
  const faceTowards = (a: Actor, p: RoomPoint) => {
    a.heading = Math.atan2(p.x - a.group.position.x, p.z - a.group.position.z);
    if (still) a.group.rotation.y = a.heading;
  };

  /* ---------- camera ---------- */
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
  let width = 1;
  let height = 1;
  const look = new Vector3(0, 0, 0);
  let scale = 40;
  let first = true;
  const desired = (): { x: number; z: number; s: number } => {
    const wide = window.innerWidth >= 1024;
    const sinE = Math.sin(ELEVATION);
    const cosE = Math.cos(ELEVATION);
    const you = actor('you').group.position;
    const sp = focus ? actor(focus).group.position : null;
    const pts = sp ? [you, sp] : [you];
    const minX = Math.min(...pts.map((p) => p.x));
    const maxX = Math.max(...pts.map((p) => p.x));
    const feet = Math.max(...pts.map((p) => p.z * sinE));
    const heads = Math.min(...pts.map((p) => p.z * sinE - HEAD * cosE));
    // the room fills the whole stage on every width (owner 2026-11-27: full screen, no empty bands): never zoomed out
    // past "cover", never looking past the room's edges. Screen y below the centre = (dz·sin − dy·cos)·s.
    const roomW = ROOM.x1 - ROOM.x0 - 0.2; // the side walls' outer faces stay just outside the picture
    const top = ROOM.z0 * sinE - 2.6 * cosE; // the top of the back wall (WALL_H = 2.6, restaurant-art.ts)
    const bottom = ROOM.z1 * sinE; // the front edge of the floor
    const cover = Math.max(width / roomW, height / (bottom - top));
    const inRoom = (scale: number, x: number, y: number) => {
      const halfW = width / scale / 2;
      const halfH = height / scale / 2;
      const lo = top + halfH;
      const hi = bottom - halfH;
      return {
        x: Math.min(Math.max(x, ROOM.x0 + 0.1 + halfW), ROOM.x1 - 0.1 - halfW),
        z: (lo > hi ? (top + bottom) / 2 : Math.min(Math.max(y, lo), hi)) / sinE,
        s: scale,
      };
    };
    // wide: the pair in the middle, a little lower while a bubble needs room above the heads (AC-17.3)
    if (wide) return inRoom(cover, (minX + maxX) / 2, (feet + heads) / 2 - (roomForBubble ? 0.6 : 0));
    // narrower: the HV (and the speaker of the stage) framed with their feet just above the bottom edge and room for
    // the bubble above the highest head (AC-15.5, AC-17.3)
    const topRoom = roomForBubble ? Math.min(170, height * 0.45) : Math.min(70, height * 0.3);
    const bottomRoom = 26;
    const sc = Math.max(
      cover,
      Math.min(
        width / 8.5,
        (width - 60) / (maxX - minX + 1.2),
        (height - topRoom - bottomRoom) / Math.max(0.5, feet - heads),
      ),
    );
    return inRoom(sc, (minX + maxX) / 2, feet - (height / 2 - bottomRoom) / sc);
  };
  const placeCamera = () => {
    const dir = new Vector3(0, Math.sin(ELEVATION), Math.cos(ELEVATION));
    camera.position.copy(look).addScaledVector(dir, 40);
    camera.up.set(0, 1, 0);
    camera.lookAt(look);
    camera.left = -width / 2 / scale;
    camera.right = width / 2 / scale;
    camera.top = height / 2 / scale;
    camera.bottom = -height / 2 / scale;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  };
  const resize = () => {
    width = Math.max(1, host.clientWidth);
    height = Math.max(1, host.clientHeight);
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    first = true;
  };
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(host);

  /* ---------- anchors ---------- */
  const v = new Vector3();
  const project = (x: number, y: number, z: number) => {
    v.set(x, y, z).project(camera);
    return { x: ((v.x + 1) / 2) * width, y: ((1 - v.y) / 2) * height };
  };
  const anchors = (): Anchors => {
    const out: Anchors = {};
    for (const a of actors.values()) {
      const p = a.group.position;
      const f = project(p.x, 0, p.z);
      const h = project(p.x, HEAD, p.z);
      out[a.who] = {
        x: f.x,
        y: f.y,
        head: h.y,
        on: f.x >= 0 && f.x <= width && h.y >= 0 && f.y <= height,
      };
    }
    for (const [id, m] of Object.entries(MEETS)) {
      const f = project(m.x, 0, m.z);
      out[`meet:${id as MeetId}`] = {
        x: f.x,
        y: f.y,
        head: f.y,
        on: f.x >= 0 && f.x <= width && f.y >= 0 && f.y <= height,
      };
    }
    return out;
  };

  /* ---------- taps ---------- */
  let down: { x: number; y: number } | null = null;
  const onDown = (e: PointerEvent) => {
    down = { x: e.clientX, y: e.clientY };
  };
  const ray = new Raycaster();
  const floor = new Plane(new Vector3(0, 1, 0), 0);
  const onUp = (e: PointerEvent) => {
    if (!down) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    down = null;
    if (moved > TAP_PX) return;
    const r = host.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    // a character under the pointer: the front-most one whose figure covers the point
    const a = anchors();
    let hit: RoomCharacter | null = null;
    let hitY = -Infinity;
    for (const who of ROOM_CHARACTERS) {
      const an = a[who];
      if (!an) continue;
      const half = Math.max(22, 0.42 * scale);
      if (Math.abs(px - an.x) <= half && py >= an.head - 6 && py <= an.y + 8 && an.y > hitY) {
        hit = who;
        hitY = an.y;
      }
    }
    if (hit) {
      o.onTapCharacter(hit);
      return;
    }
    ray.setFromCamera(new Vector2((px / width) * 2 - 1, -(py / height) * 2 + 1), camera);
    const point = new Vector3();
    if (!ray.ray.intersectPlane(floor, point)) return;
    if (
      point.x < ROOM_INNER.x0 ||
      point.x > ROOM_INNER.x1 ||
      point.z < ROOM_INNER.z0 ||
      point.z > ROOM_INNER.z1
    )
      return;
    o.onTapFloor({ x: point.x, z: point.z });
  };
  renderer.domElement.addEventListener('pointerdown', onDown);
  renderer.domElement.addEventListener('pointerup', onUp);

  /* ---------- frame loop ---------- */
  let raf = 0;
  let frames = 0;
  let fpsAt = performance.now();
  let slow = 0;
  let anchorsAt = 0;
  const frame = () => {
    raf = requestAnimationFrame(frame);
    const nowMs = performance.now();
    const t = nowMs / 1000;
    for (const a of actors.values()) {
      if (a.walk) {
        const w = a.walk;
        const elapsed = t - w.t0;
        if (elapsed >= 0) {
          let left = elapsed * ROOM_WALK_SPEED;
          let x = w.path[0]?.x ?? a.group.position.x;
          let z = w.path[0]?.z ?? a.group.position.z;
          let arrived = true;
          for (let i = 1; i < w.path.length; i++) {
            const p0 = w.path[i - 1] as RoomPoint;
            const p1 = w.path[i] as RoomPoint;
            const len = Math.hypot(p1.x - p0.x, p1.z - p0.z);
            if (len < 1e-6) continue;
            a.heading = Math.atan2(p1.x - p0.x, p1.z - p0.z);
            if (left < len) {
              x = p0.x + ((p1.x - p0.x) * left) / len;
              z = p0.z + ((p1.z - p0.z) * left) / len;
              arrived = false;
              break;
            }
            left -= len;
            x = p1.x;
            z = p1.z;
          }
          a.group.position.set(x, 0, z);
          if (arrived) {
            a.walk = null;
            showPose(a);
            w.done();
          } else a.run?.tick(t * 1.5 + a.phase);
        }
      }
      // turn smoothly towards the heading
      let d = a.heading - a.group.rotation.y;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      a.group.rotation.y += still ? d : d * 0.2;
      if (!a.walk) {
        const fig = a.pose === 'sit' && a.sit ? a.sit : a.idle;
        fig.tick(still ? 0 : t + a.phase);
      }
      if (a.pan) a.pan.position.y = still ? 0 : Math.max(0, Math.sin(t * 7)) * 0.08;
    }
    const want = desired();
    if (first || still) {
      look.set(want.x, 0, want.z);
      scale = want.s;
      first = false;
    } else {
      look.x += (want.x - look.x) * 0.1;
      look.z += (want.z - look.z) * 0.1;
      scale += (want.s - scale) * 0.1;
    }
    placeCamera();
    renderer.render(scene, camera);
    const an = anchors();
    o.onFrame(an, scale);
    if (nowMs - anchorsAt > 250) {
      anchorsAt = nowMs;
      const round: Record<string, { x: number; y: number; head: number }> = {};
      for (const [k, val] of Object.entries(an))
        if (val)
          round[k] = { x: Math.round(val.x), y: Math.round(val.y), head: Math.round(val.head) };
      host.setAttribute('data-anchors', JSON.stringify(round));
    }
    // AC-21.5: under 20 fps for 5 s in a row → still for the rest of the visit
    frames++;
    if (nowMs - fpsAt >= 1000) {
      const fps = (frames * 1000) / (nowMs - fpsAt);
      frames = 0;
      fpsAt = nowMs;
      slow = fps < 20 ? slow + 1 : 0;
      if (slow >= 5 && !still) {
        still = true;
        o.onLowFps();
      }
    }
  };
  raf = requestAnimationFrame(frame);

  const walkers = (who: RoomCharacter) => actor(who);

  return {
    setState(s) {
      state = s;
      for (const who of ROOM_CHARACTERS) {
        const p = s.at[who];
        place(actor(who), p, p.pose);
      }
      applyDishes(s);
      target.visible = false;
      first = true;
    },

    walkYou(to, meet, onArrive) {
      const you = walkers('you');
      const friend = walkers('friend');
      if (you.pose === 'sit') {
        // stand up beside the chair first
        place(you, MEETS.table, 'stand');
        if (friend.pose === 'sit') place(friend, FRIEND_NEAR.table, 'stand');
      }
      const dest = meet ? MEETS[meet] : to;
      target.visible = !meet;
      target.position.set(dest.x, 0.02, dest.z);
      walkTo(you, dest, () => {
        target.visible = false;
        if (meet === 'table') seat('you');
        else if (meet)
          faceTowards(you, {
            x: dest.x + Math.sin(MEETS[meet].heading),
            z: dest.z + Math.cos(MEETS[meet].heading),
          });
        onArrive();
      });
      // the companion follows: beside the meet point, or a step behind a floor target (AC-15.4)
      const dx = you.group.position.x - dest.x;
      const dz = you.group.position.z - dest.z;
      const len = Math.hypot(dx, dz) || 1;
      const near = meet
        ? FRIEND_NEAR[meet]
        : { x: dest.x + (dx / len) * 0.9, z: dest.z + (dz / len) * 0.9 };
      walkTo(
        friend,
        near,
        () => {
          if (meet === 'table') seat('friend');
          else faceTowards(friend, dest);
        },
        FOLLOW_DELAY,
      );
    },

    isAt(meet) {
      const you = walkers('you');
      if (meet === 'table') return you.pose === 'sit';
      const m = MEETS[meet];
      return !you.walk && Math.hypot(you.group.position.x - m.x, you.group.position.z - m.z) < 0.3;
    },

    faceTo(who) {
      faceTowards(walkers('you'), actor(who).group.position);
    },

    runMove(move, onDone) {
      const before = state;
      const after = before ? applyMove(before, move) : null;
      const finish = () => {
        if (after) {
          state = after;
          applyDishes(after);
          for (const who of ['waiter', 'you', 'friend'] as const) {
            const a = actor(who);
            const p = after.at[who];
            if (!a.walk) {
              if (p.pose === 'sit') place(a, p, 'sit');
              else a.heading = p.heading;
            }
          }
        }
        onDone();
      };
      const walks = moveWalks(move);
      if (move === 'chefCooks') {
        window.setTimeout(finish, still ? 0 : 1400);
        return;
      }
      if (!walks.length) {
        window.setTimeout(finish, still ? 0 : 450);
        return;
      }
      let left = walks.length;
      for (const w of walks) {
        const a = actor(w.who);
        const delay = move === 'leadToTable' && w.who !== 'waiter' ? 0.35 : 0;
        walkTo(
          a,
          w.to,
          () => {
            a.heading = w.to.heading;
            left--;
            if (left === 0) finish();
          },
          delay,
        );
      }
    },

    setFocus(who, bubble) {
      focus = who;
      roomForBubble = bubble;
    },

    setStill(s) {
      still = s || still;
    },

    dispose() {
      cancelAnimationFrame(raf);
      observer.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', lost);
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointerup', onUp);
      for (const a of actors.values()) disposeTree(a.group);
      scene.traverse((obj) => {
        if (obj instanceof Mesh) obj.geometry.dispose();
      });
      signs.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      targetMat.dispose();
      ramp.dispose();
      for (const m of materials.values()) m.dispose();
      for (const t of textures.all) t.dispose();
      disposeTemplates();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
