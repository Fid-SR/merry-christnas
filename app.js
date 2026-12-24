const R = new THREE.WebGLRenderer({ antialias: true, alpha: true });
R.setPixelRatio(Math.min(devicePixelRatio, 2));
document.body.prepend(R.domElement);
const scene = new THREE.Scene(),
  cam = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
const world = new THREE.Group();
scene.add(world);
scene.add(new THREE.HemisphereLight(0xaac4ff, 0x223322, 0.8));
const sun = new THREE.DirectionalLight(0xffe2b0, 0.8);
sun.position.set(4, 8, 6);
scene.add(sun);

function add(geo, color, x, y, z, extra) {
  const m = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial(
      Object.assign({ color, roughness: 0.6 }, extra),
    ),
  );
  m.position.set(x, y, z);
  world.add(m);
  return m;
}
// Tree and trunk
add(new THREE.CylinderGeometry(0.3, 0.4, 1, 12), 0x6b4226, 0, 0.5, 0);
const tiers = [
  [2.2, 2, 1.9],
  [1.75, 1.8, 3],
  [1.3, 1.6, 4],
  [0.85, 1.3, 4.9],
]; // radius, height, center y
tiers.forEach(([r, h, y]) =>
  add(new THREE.ConeGeometry(r, h, 32), 0x14633a, 0, y, 0),
);

// Ornaments and lights on each tier
const lights = [],
  ball = new THREE.SphereGeometry(0.13, 16, 16),
  bulb = new THREE.SphereGeometry(0.06, 8, 8);
tiers.forEach(([r, h, y], t) => {
  const n = 11 - t * 2;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + t;
    add(
      ball,
      [0xc8243a, 0xffc94d, 0x3d8bfd][(i + t) % 3],
      Math.cos(a) * r * 0.82,
      y - h * 0.3,
      Math.sin(a) * r * 0.82,
      { metalness: 0.6, roughness: 0.25 },
    );
  }
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2,
      f = 0.25 + 0.3 * (i / (n * 2));
    lights.push(
      add(
        bulb,
        0xffffff,
        Math.cos(a) * r * (1 - f) * 1.04,
        y - h / 2 + h * f,
        Math.sin(a) * r * (1 - f) * 1.04,
      ),
    );
  }
});
lights.forEach((l, i) => {
  const c = [0xffd36b, 0xfff1c4][i % 2];
  l.material.color.set(c);
  l.material.emissive.set(c);
});

// Star
const s = new THREE.Shape();
for (let i = 0; i < 10; i++) {
  const a = (i * Math.PI) / 5 + Math.PI / 2,
    r = i % 2 ? 0.2 : 0.5;
  s[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
}
const star = add(
  new THREE.ExtrudeGeometry(s, {
    depth: 0.14,
    bevelSize: 0.04,
    bevelThickness: 0.04,
  }),
  0xffd36b,
  0,
  5.95,
  -0.07,
  { emissive: 0xb8860b },
);
const glow = new THREE.PointLight(0xffd36b, 1, 6);
glow.position.set(0, 6, 0.6);
world.add(glow);

// Gifts
[
  [1.7, 1.2, 0.8, 0xc8243a],
  [-1.8, 0.9, 0.7, 0x2f6fd6],
  [0.3, 2.2, 0.6, 0xffc94d],
  [-0.8, -1.9, 0.9, 0x8e44ad],
  [1.6, -1.3, 0.6, 0x1fa37a],
].forEach(([x, z, w, c]) => {
  add(new THREE.BoxGeometry(w, w, w), c, x, w / 2, z);
  add(
    new THREE.BoxGeometry(w * 1.03, w * 1.03, w * 0.18),
    0xf4f8ff,
    x,
    w / 2,
    z,
  );
  add(
    new THREE.BoxGeometry(w * 0.18, w * 1.04, w * 1.04),
    0xf4f8ff,
    x,
    w / 2,
    z,
  );
});
// Snowy ground
add(new THREE.CylinderGeometry(3.6, 3.9, 0.4, 48), 0xe8f0ff, 0, -0.2, 0);

// Falling snow
const N = 900,
  pos = new Float32Array(N * 3);
for (let i = 0; i < N; i++)
  pos.set(
    [
      (Math.random() - 0.5) * 18,
      Math.random() * 11 - 1,
      (Math.random() - 0.5) * 14,
    ],
    i * 3,
  );
const sg = new THREE.BufferGeometry();
sg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
scene.add(
  new THREE.Points(
    sg,
    new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.07,
      transparent: true,
      opacity: 0.85,
    }),
  ),
);

// Santa Claus
const santa = new THREE.Group();
scene.add(santa);
function part(geo, color, x, y, z, parent = santa) {
  const m = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({ color, roughness: 0.8 }),
  );
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
const puff = (r, x, y, z, parent) =>
  part(new THREE.SphereGeometry(r, 14, 14), 0xffffff, x, y, z, parent);
const RED = 0xc8102e;
// 3D face
const ball3 = (r, c, x, y, z) =>
  part(new THREE.SphereGeometry(r, 24, 24), c, x, y, z);
ball3(0.65, 0xf0b493, 0, 0, 0);
[-1, 1].forEach((s) => {
  ball3(0.085, 0xffffff, s * 0.22, 0.13, 0.6);
  ball3(0.048, 0x1d3557, s * 0.22, 0.13, 0.67);
  ball3(0.12, 0xe8857a, s * 0.38, -0.14, 0.49);
  ball3(0.1, 0xffffff, s * 0.15, 0.3, 0.6).scale.set(1.5, 0.55, 0.7);
  ball3(0.14, 0xf0b493, s * 0.66, 0, 0);
  ball3(0.24, 0xffffff, s * 0.57, -0.12, -0.1);
});
ball3(0.14, 0xe07a6a, 0, -0.14, 0.68);
ball3(0.09, 0x8a2b2b, 0, -0.55, 0.55).scale.set(1.4, 0.6, 0.6);
// coat, belt, buttons
part(new THREE.CylinderGeometry(0.55, 1.15, 1.7, 24), RED, 0, -1.6, -0.2);
part(
  new THREE.CylinderGeometry(0.96, 1.02, 0.22, 24),
  0x151515,
  0,
  -1.93,
  -0.2,
);
part(new THREE.BoxGeometry(0.34, 0.28, 0.1), 0xffd36b, 0, -1.93, 0.82);
[-1.45, -2.25].forEach((y, i) => puff(0.09, 0, y, i ? 0.86 : 0.55));
// beard and moustache (the mouth stays visible)
[
  [-0.64, -0.4],
  [-0.58, -0.62],
  [-0.44, -0.82],
  [-0.22, -0.93],
  [0, -0.96],
  [0.22, -0.93],
  [0.44, -0.82],
  [0.58, -0.62],
  [0.64, -0.4],
  [-0.3, -1.12],
  [0, -1.17],
  [0.3, -1.12],
  [-0.15, -1.34],
  [0.15, -1.34],
  [0, -1.52],
].forEach(([x, y]) => puff(0.19, x, y, 0.42 - Math.abs(x) * 0.25));
[-1, 1].forEach((s) => {
  puff(0.11, s * 0.1, -0.38, 0.64);
  puff(0.09, s * 0.24, -0.4, 0.59);
  puff(0.06, s * 0.36, -0.36, 0.52);
});
// hat
const brim = part(
  new THREE.TorusGeometry(0.62, 0.14, 12, 32),
  0xffffff,
  0,
  0.46,
  0,
);
brim.rotation.x = Math.PI / 2;
const hat = new THREE.Group();
hat.position.set(0, 0.49, 0);
hat.rotation.z = -0.3;
santa.add(hat);
part(new THREE.ConeGeometry(0.62, 1.2, 32), RED, 0, 0.6, 0, hat);
puff(0.18, 0, 1.22, 0, hat);
// arms: the right one waves
const arm = (s) => {
  const a = new THREE.Group();
  a.position.set(s * 0.55, -1.1, -0.2);
  santa.add(a);
  part(new THREE.CylinderGeometry(0.2, 0.24, 1, 12), RED, 0, -0.5, 0, a);
  puff(0.22, 0, -1, 0, a);
  puff(0.21, 0, -1.2, 0, a).material.color.set(0x222222);
  return a;
};
const armL = arm(-1),
  armR = arm(1);
armL.rotation.z = -0.5;
function placeSanta() {
  if (cam.aspect > 1.3) santa.position.set(-4.4, 2.6, 1);
  else santa.position.set(0, 1.5, 4.8);
}

function resize() {
  R.setSize(innerWidth, innerHeight);
  cam.aspect = innerWidth / innerHeight;
  const d = Math.max(13.5, 9.5 / cam.aspect);
  cam.position.set(0, 5, d);
  cam.lookAt(0, 3.6, 0);
  cam.updateProjectionMatrix();
  placeSanta();
}
addEventListener("resize", resize);
resize();

let drag = false,
  last = 0;
R.domElement.onpointerdown = (e) => {
  drag = true;
  last = e.clientX;
  R.domElement.setPointerCapture(e.pointerId);
};
R.domElement.onpointermove = (e) => {
  if (drag) {
    world.rotation.y += (e.clientX - last) * 0.01;
    last = e.clientX;
  }
};
R.domElement.onpointerup = R.domElement.onpointercancel = () => (drag = false);

const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
// Interactions
const $ = (id) => document.getElementById(id);
let timer,
  jump = 0;
function say(text) {
  const b = $("bubble");
  b.textContent = text;
  b.style.opacity = 1;
  clearTimeout(timer);
  timer = setTimeout(() => (b.style.opacity = 0), 2200);
}
const bursts = [],
  hops = [];
function firework(at) {
  const n = 90,
    v = [],
    g = new THREE.BufferGeometry(),
    a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    a.set([at.x, at.y, at.z], i * 3);
    v.push(
      new THREE.Vector3(
        Math.random() - 0.5,
        Math.random() - 0.5,
        Math.random() - 0.5,
      )
        .normalize()
        .multiplyScalar(0.03 + Math.random() * 0.05),
    );
  }
  g.setAttribute("position", new THREE.BufferAttribute(a, 3));
  const m = new THREE.Points(
    g,
    new THREE.PointsMaterial({
      color: new THREE.Color().setHSL(Math.random(), 1, 0.65),
      size: 0.14,
      transparent: true,
    }),
  );
  scene.add(m);
  bursts.push({ m, v, life: 1 });
}
const ray = new THREE.Raycaster();
let start;
R.domElement.addEventListener(
  "pointerdown",
  (e) => (start = [e.clientX, e.clientY]),
);
R.domElement.addEventListener("pointerup", (e) => {
  if (!start || Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 8)
    return;
  ray.setFromCamera(
    {
      x: (e.clientX / innerWidth) * 2 - 1,
      y: 1 - (e.clientY / innerHeight) * 2,
    },
    cam,
  );
  const hit = ray.intersectObjects([santa, ...world.children], true)[0];
  let o = hit && hit.object;
  while (o && o !== santa) o = o.parent;
  if (o === santa && santa.visible) {
    jump = 1;
    say("Ho ho ho ! Joyeux Noël de la part du Père Noël Fidèle !");
  } else if (hit && hit.object.geometry.type === "BoxGeometry") {
    const q = hit.object.position;
    if (!hops.some((k) => k.m === hit.object))
      world.children
        .filter(
          (m) =>
            m.position.x === q.x &&
            m.position.z === q.z &&
            m.geometry.type === "BoxGeometry",
        )
        .forEach((m) => hops.push({ m, y: m.position.y, life: 1 }));
    const gifts = ["de la joie", "de la santé", "de la chance", "beaucoup d’amour", "la réussite"];
    say("Votre cadeau : " + gifts[Math.floor(Math.random() * gifts.length)] + " !");
    firework(hit.point);
  } else firework(ray.ray.at(cam.position.z, new THREE.Vector3()));
});
// Flying sleigh with reindeer
const sleigh = new THREE.Group();
scene.add(sleigh);
part(new THREE.BoxGeometry(1, 0.45, 0.5), RED, -1, 0, 0, sleigh);
part(new THREE.SphereGeometry(0.26, 12, 12), RED, -1.1, 0.4, 0, sleigh);
puff(0.15, -1.1, 0.72, 0, sleigh);
[0.2, 1.3].forEach((x) => {
  part(new THREE.BoxGeometry(0.6, 0.3, 0.25), 0x8b5a2b, x, 0, 0, sleigh);
  part(
    new THREE.SphereGeometry(0.18, 10, 10),
    0x8b5a2b,
    x + 0.4,
    0.3,
    0,
    sleigh,
  );
  part(
    new THREE.SphereGeometry(0.07, 8, 8),
    0xff2222,
    x + 0.57,
    0.3,
    0,
    sleigh,
  );
});
sleigh.scale.setScalar(0.7);
// Dancing snowman, shooting star, automatic fireworks
const snowman = new THREE.Group();
scene.add(snowman);
[
  [0.6, 0.5],
  [0.44, 1.35],
  [0.3, 1.98],
].forEach(([r, y]) =>
  part(new THREE.SphereGeometry(r, 20, 20), 0xffffff, 0, y, 0, snowman),
);
[-0.1, 0.1].forEach((x) =>
  part(new THREE.SphereGeometry(0.045, 8, 8), 0x111111, x, 2.06, 0.28, snowman),
);
part(
  new THREE.ConeGeometry(0.07, 0.35, 10),
  0xff8c1a,
  0,
  1.96,
  0.42,
  snowman,
).rotation.x = Math.PI / 2;
part(
  new THREE.CylinderGeometry(0.22, 0.22, 0.35, 16),
  0x222222,
  0,
  2.38,
  0,
  snowman,
);
part(
  new THREE.TorusGeometry(0.3, 0.08, 8, 24),
  0x2f9e5b,
  0,
  1.72,
  0,
  snowman,
).rotation.x = Math.PI / 2;
const comet = new THREE.Group();
scene.add(comet);
for (let i = 0; i < 14; i++)
  (comet.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(0.09 * (1 - i / 15), 8, 8),
      new THREE.MeshBasicMaterial({
        color: 0xfff1c4,
        transparent: true,
        opacity: 1 - i / 15,
      }),
    ),
  ),
    comet.children[i].position.set(-i * 0.16, i * 0.07, 0));
if (!calm)
  setInterval(() => {
    if (!document.hidden)
      firework(
        new THREE.Vector3(Math.random() * 10 - 5, 6 + Math.random() * 2, -2),
      );
  }, 2800);
function extra(t) {
  const s = calm ? 0 : t * 0.001;
  snowman.position.set(
    cam.aspect > 1.3 ? 4.6 : 2.1,
    Math.abs(Math.sin(s * 3)) * 0.4,
    cam.aspect > 1.3 ? 1 : 3.6,
  );
  snowman.scale.setScalar(cam.aspect > 1.3 ? 1 : 0.7);
  snowman.rotation.z = Math.sin(s * 3) * 0.15;
  snowman.rotation.y = Math.sin(s * 1.5) * 0.5;
  comet.visible = !calm && s % 5 < 1.6;
  comet.position.set(-7 + (s % 5) * 9, 9 - (s % 5) * 2.5, -4);
  star.scale.setScalar(1 + Math.sin(s * 4) * 0.15);
  sleigh.position.set(
    calm ? 2 : ((t * 0.0022) % 22) - 11,
    7 + Math.sin(t * 0.003) * 0.3,
    -3,
  );
  santa.position.y =
    (cam.aspect > 1.3 ? 2.6 : 1.5) + Math.sin(jump * Math.PI) * 0.9;
  jump = Math.max(0, jump - 0.025);
  hops.forEach((k) => {
    k.life = Math.max(0, k.life - 0.03);
    k.m.position.y = k.y + Math.sin(k.life * Math.PI) * 0.8;
  });
  for (let i = hops.length - 1; i >= 0; i--)
    if (!hops[i].life) hops.splice(i, 1);
  for (let i = bursts.length - 1; i >= 0; i--) {
    const b = bursts[i],
      a = b.m.geometry.attributes.position;
    b.v.forEach((v, j) => {
      v.y -= 0.001;
      a.setXYZ(j, a.getX(j) + v.x, a.getY(j) + v.y, a.getZ(j) + v.z);
    });
    a.needsUpdate = true;
    b.life -= 0.015;
    b.m.material.opacity = Math.max(0, b.life);
    if (b.life <= 0) {
      scene.remove(b.m);
      b.m.geometry.dispose();
      b.m.material.dispose();
      bursts.splice(i, 1);
    }
  }
}
// Second page
// Carte : toujours fermée au chargement, ouverte uniquement par le bouton
function showCard(open) {
  $("card").hidden = !open;
  santa.visible = !open;
  $("toggle").textContent = open ? "Fermer" : "Faire un vœu";
  if (open) $("notice").hidden = true;
  $("toggle").setAttribute("aria-expanded", open);
}
$("toggle").onclick = () => showCard($("card").hidden);
if (location.hash) history.replaceState(null, "", location.pathname + location.search);
showCard(false);
// Vœux envoyés par e-mail avec Web3Forms
const ACCESS_KEY = "7ea2ef07-1029-45a8-b648-7b019a2c24bd";
$("send").onclick = async () => {
  const from = $("from").value.trim();
  const who = $("who").value.trim();
  const wish = $("msg").value.trim();
  const out = $("out");
  const show = (text) => {
    out.textContent = text;
    out.scrollIntoView({ block: "nearest" });
  };
  if (!from || !wish) return show("Écrivez votre nom et votre vœu.");

  $("send").disabled = true;
  show("Envoi en cours…");
  try {
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: ACCESS_KEY,
        subject: "Nouveau vœu de Noël de " + from,
        from_name: "Page de Noël",
        sender: from,
        recipient: who || "-",
        message: wish,
      }),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.message);
    show((who ? "Bonjour " + who + ",\n" : "") + wish + "\n— " + from + "\n\nVœu envoyé ✔");
    $("msg").value = "";
    [-3, 0, 3].forEach((x, i) =>
      setTimeout(() => firework(new THREE.Vector3(x, 6 - (i % 2), 2)), i * 350),
    );
  } catch (error) {
    console.error(error);
    show("Votre vœu n’a pas été envoyé. Vérifiez votre connexion et réessayez.");
  } finally {
    $("send").disabled = false;
  }
};

// Notification
setTimeout(() => {
  if ($("card").hidden) $("notice").hidden = false;
}, 1500);
setTimeout(() => ($("notice").hidden = true), 9000);
$("notice").onclick = () => showCard(true);
setTimeout(() => say("Touchez le Père Noël, les cadeaux ou le ciel !"), 10000);

(function loop(t = 0) {
  if (!calm) {
    if (!drag) world.rotation.y += 0.004;
    for (let i = 0; i < N; i++) {
      let y = pos[i * 3 + 1] - 0.012;
      pos[i * 3 + 1] = y < -1 ? 10 : y;
      pos[i * 3] += Math.sin(t * 0.001 + i) * 0.002;
    }
    sg.attributes.position.needsUpdate = true;
    lights.forEach(
      (l, i) =>
        (l.material.emissiveIntensity =
          0.6 + 0.6 * Math.sin(t * 0.004 + i * 1.7)),
    );
    star.rotation.y = -world.rotation.y + Math.sin(t * 0.001) * 0.5;
  }
  const w = calm ? 0 : t * 0.001;
  santa.rotation.y = Math.sin(w * 1.2) * 0.25;
  santa.rotation.z = Math.sin(w * 2) * 0.03;
  santa.scale.setScalar(1 + Math.sin(w * 2.4) * 0.015);
  armR.rotation.z = 2.3 + Math.sin(w * 6) * 0.35;
  extra(t);
  R.render(scene, cam);
  requestAnimationFrame(loop);
})();
