// mimic.js: a natural 1. The die that rolled it splits open, grows teeth and
// jumps at the screen. Everything is built from the landed die's own faces, so
// it starts out looking exactly like it. Units: 1 = the die's radius
const mimic = (() => {
  const { PI, sin, cos, exp, max, min, pow, hypot, abs } = Math,
    clamp = (x) => max(0, min(1, x)),
    ease = (a, b, x) => ((x = clamp((x - a) / (b - a))), x * x * (3 - 2 * x)),
    mix = (a, b, k) => a + (b - a) * k,
    // the same "random" teeth every time
    odd = (n) => ((n = sin(n * 127.1) * 43758.5453), n - Math.floor(n)),
    NU = 144,
    NV = 34,
    NW = 26,
    ROUND = 46; // how sharp the die's edges are

  const VERT = `
    attribute vec3 tint; attribute vec4 dir;
    varying vec3 vN, vP, vT, vD, vO; varying float vSoft;
    void main() {
      vN = normalize(mat3(modelMatrix) * normal); vT = tint; vD = dir.xyz; vSoft = dir.w; vO = position;
      vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz;
      gl_Position = projectionMatrix * viewMatrix * w;
    }`,
    FRAG = `
    precision highp float;
    uniform float gloss, wet, heat; uniform vec3 body, ink; uniform mat3 turn; uniform sampler2D nums;
    uniform vec3 fn[20], fu[20], fv[20]; uniform float cell[20];
    varying vec3 vN, vP, vT, vD, vO; varying float vSoft;
    float h3(vec3 p) { return fract(sin(dot(p, vec3(12.99, 78.23, 37.72))) * 43758.55); }
    float noise(vec3 p) {
      vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
                 mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z);
    }
    void main() {
      vec3 V = normalize(cameraPosition - vP), n = normalize(vN), c = vT; float shine = gloss;
      if (dot(n, V) < 0.0) n = -n;
      #ifdef DIE
        vec3 d = normalize(vD), g = vec3(0.0), U, W, F; float best = -1.0, id = 0.0;
        for (int i = 0; i < 20; i++) {
          float k = dot(d, fn[i]);
          if (k > 0.0) g += fn[i] * pow(k, ROUND);
          if (k > best) { best = k; id = cell[i]; U = fu[i]; W = fv[i]; }
        }
        n = normalize(mix(normalize(turn * g), n, vSoft));
        vec2 uv = 0.5 + vec2(dot(d, U), dot(d, W)) / best;
        float num = 0.0, lip = 0.0;
        if (uv.x > 0.0 && uv.x < 1.0 && uv.y > 0.0 && uv.y < 1.0) {
          vec2 at = vec2(mod(id, 5.0), 3.0 - floor(id / 5.0));
          num = texture2D(nums, (at + uv) / vec2(5.0, 4.0)).r;
          lip = texture2D(nums, (at + uv + vec2(0.012, -0.012)) / vec2(5.0, 4.0)).r - num;
        }
        c = mix(body, vT, vSoft * 0.55);
        c = mix(c, ink, num) * (1.0 + 0.55 * lip);
        shine = mix(gloss, 70.0, max(vSoft, num));
      #endif
      if (wet > 0.0) {
        vec3 q = vO * 9.0;
        n = normalize(n + wet * (vec3(noise(q), noise(q + 7.0), noise(q + 13.0)) - 0.5));
      }
      vec3 k = normalize(vec3(-0.45, 0.75, 0.75)), r1 = normalize(vec3(0.9, 0.25, -0.25)), r2 = normalize(vec3(-0.95, -0.1, 0.05));
      float rim = pow(1.0 - max(dot(n, V), 0.0), 3.0);
      vec3 col = c * (0.34 + 1.05 * max(dot(n, k), 0.0) + 0.16 * max(n.y, 0.0));
      col += c * vec3(1.0, 0.75, 0.9) * (0.55 * max(dot(n, r1), 0.0) + 0.5 * max(dot(n, r2), 0.0));
      float ao = clamp(dot(vT, vec3(1.6)), 0.0, 1.0);
      #ifdef DIE
        ao = 1.0;
      #endif
      col += (0.75 * pow(max(dot(n, normalize(k + V)), 0.0), shine) + 0.55 * pow(max(dot(n, normalize(r2 + V)), 0.0), shine * 0.6)
            + 0.5 * pow(max(dot(n, normalize(r1 + V)), 0.0), shine * 0.6)) * ao * min(1.0, shine / 45.0);
      col += rim * ao * mix(c, vec3(0.75, 0.7, 0.95), 0.5) * 0.45;
      gl_FragColor = vec4(col, 1.0);
    }`;

  // a sheet of points, nu × nv, whose corners can move every frame
  function sheet(nu, nv, mat) {
    const n = nu * nv,
      g = new THREE.BufferGeometry(),
      A = (k) => new THREE.BufferAttribute(new Float32Array(n * k), k),
      ix = [];
    for (let i = 0; i < nu - 1; i++)
      for (let j = 0; j < nv - 1; j++) {
        const a = i * nv + j;
        ix.push(a, a + nv, a + 1, a + 1, a + nv, a + nv + 1);
      }
    for (const [k, s] of [["position", 3], ["normal", 3], ["tint", 3], ["dir", 4]]) g.addAttribute(k, A(s));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(ix), 1));
    const mesh = new THREE.Mesh(g, mat),
      P = g.attributes.position.array,
      N = g.attributes.normal.array;
    mesh.frustumCulled = false;
    // seam: the first and last rows are the same line. sep: every `sep` rows is a separate piece
    const smooth = (seam, sep = nu) => {
      for (let i = 0; i < nu; i++) {
        const piece = Math.floor(i / sep) * sep,
          a = i > piece ? i - 1 : seam ? piece + sep - 2 : i,
          b = i < piece + sep - 1 ? i + 1 : seam ? piece + 1 : i;
        for (let j = 0; j < nv; j++) {
          const p = (a * nv + j) * 3,
            q = (b * nv + j) * 3,
            r = (i * nv + max(0, j - 1)) * 3,
            s = (i * nv + min(nv - 1, j + 1)) * 3,
            ux = P[q] - P[p], uy = P[q + 1] - P[p + 1], uz = P[q + 2] - P[p + 2],
            vx = P[s] - P[r], vy = P[s + 1] - P[r + 1], vz = P[s + 2] - P[r + 2],
            x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx,
            l = hypot(x, y, z),
            o = (i * nv + j) * 3;
          // a point has no direction of its own: use its neighbour's
          if (l < 1e-9 && j) {
            N.set([N[o - 3], N[o - 2], N[o - 1]], o);
            continue;
          }
          (N[o] = x / (l || 1)), (N[o + 1] = y / (l || 1)), (N[o + 2] = z / (l || 1));
        }
      }
      g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
    };
    return { mesh, P, tint: g.attributes.tint.array, dir: g.attributes.dir.array, smooth, nu, nv };
  }

  function numbers() {
    const c = document.createElement("canvas"),
      x = c.getContext("2d");
    c.width = c.height = 1024;
    x.scale(0.8, 1);
    x.fillStyle = "#000";
    x.fillRect(0, 0, 1280, 1024);
    x.fillStyle = "#fff";
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.font = 256 / 3.4 + "pt Arial";
    for (let i = 0; i < 20; i++) {
      const cx = (i % 5) * 256 + 128,
        cy = Math.floor(i / 5) * 256 + 128;
      x.fillText(i + 1, cx, cy);
      if (i == 5 || i == 8) x.fillText("  .", cx, cy);
    }
    const t = new THREE.Texture(c);
    t.needsUpdate = true;
    return t;
  }

  // the landed die → a creature that can be posed
  function build(die, body, ink) {
    const geo = die.geometry,
      R = die.body.shape.vertices[0].norm(),
      faces = geo.faces.slice(0, 20).map((f) => {
        const [a, b, c] = [f.a, f.b, f.c].map((i) => geo.vertices[i].clone().divideScalar(R).applyQuaternion(die.quaternion)),
          mid = a.clone().add(b).add(c).divideScalar(3),
          n = mid.clone().normalize(),
          e0 = a.clone().sub(mid),
          size = e0.length(),
          e1 = new THREE.Vector3().crossVectors(n, e0.normalize()),
          t = -PI / 8,
          k = mid.length() / (2 * 0.8 * size); // the die's own way of placing its numbers
        return {
          n,
          h: mid.length(),
          u: e0.clone().multiplyScalar(cos(t) * k).sub(e1.clone().multiplyScalar(sin(t) * k)),
          v: e0.clone().multiplyScalar(sin(t) * k).add(e1.clone().multiplyScalar(cos(t) * k)),
          cell: f.materialIndex - 2,
        };
      }),
      h = faces[0].h,
      group = new THREE.Group(),
      shared = {
        body: { type: "c", value: new THREE.Color(body) },
        ink: { type: "c", value: new THREE.Color(ink) },
        nums: { type: "t", value: numbers() },
        fn: { type: "v3v", value: faces.map((f) => f.n) },
        fu: { type: "v3v", value: faces.map((f) => f.u) },
        fv: { type: "v3v", value: faces.map((f) => f.v) },
        cell: { type: "fv1", value: faces.map((f) => f.cell) },
      },
      mat = (gloss, wet, die) =>
        new THREE.ShaderMaterial({
          uniforms: { ...shared, gloss: { type: "f", value: gloss }, wet: { type: "f", value: wet }, turn: { type: "m3", value: new THREE.Matrix3() } },
          defines: die ? { DIE: 1, ROUND: ROUND.toFixed(1) } : { ROUND: "1.0" },
          vertexShader: VERT,
          fragmentShader: FRAG,
          side: THREE.DoubleSide,
        }),
      reach = (x, y, z) => {
        let s = 0;
        for (const { n } of faces) {
          const k = n.x * x + n.y * y + n.z * z;
          if (k > 0) s += pow(k, ROUND);
        }
        return h * pow(s, -1 / ROUND);
      };

    // ---- the two jaws: s = 1 above, -1 below ----
    const skin = new THREE.Color(body).multiplyScalar(0.62),
      jaws = [1, -1].map((s) => {
        const g = sheet(NU, NV, mat(26, 0, true)),
          rest = new Float32Array(NU * NV * 3),
          teeth = [];
        const count = s > 0 ? 15 : 14;
        for (let k = 0; k < count; k++) {
          const a = mix(-2.0, 2.0, (k + 0.5 + (odd(k + s * 9) - 0.5) * 0.35) / count),
            fang = 0.45 + 0.55 * pow(max(0, cos(a * 0.72)), 1.2);
          teeth.push({ a, len: (s > 0 ? 0.6 : 0.4) * fang * mix(0.78, 1.18, odd(k * 3 + s)), wide: (s > 0 ? 0.105 : 0.095) * mix(0.8, 1.1, odd(k * 5 + s)) * (0.6 + 0.4 * fang), lean: (odd(k * 7 + s) - 0.5) * 0.28, late: odd(k * 11 + s) });
          if (k % 4 == 1) teeth.push({ a: a + 0.11, len: (s > 0 ? 0.24 : 0.17) * fang, wide: 0.055, lean: 0.2, late: 0.9, out: 0.05 });
        }
        for (let i = 0; i < NU; i++)
          for (let j = 0; j < NV; j++) {
            const a = -PI + (i / (NU - 1)) * 2 * PI,
              e = pow(j / (NV - 1), 1.7) * (PI / 2),
              x = sin(a) * cos(e), y = s * sin(e), z = cos(a) * cos(e),
              r = reach(x, y, z),
              o = (i * NV + j) * 3;
            (rest[o] = x * r), (rest[o + 1] = y * r), (rest[o + 2] = z * r);
            g.dir.set([x, y, z, 0], (i * NV + j) * 4);
            g.tint.set([skin.r, skin.g, skin.b], o);
          }
        group.add(g.mesh);
        return { s, g, rest, teeth, lip: new Float32Array(NU * 3) };
      }),
      bag = sheet(NU, NW, mat(60, 0.5)),
      TR = 9,
      TV = 11,
      all = jaws.flatMap((w) => w.teeth.map((t) => [w, t])),
      bone = sheet(all.length * TR, TV, mat(55, 0.06)),
      LU = 17,
      LV = 60,
      tongue = sheet(LU, LV, mat(62, 0.75));
    // teeth are separate pieces: drop the triangles that would join them
    {
      const ix = bone.mesh.geometry.index.array,
        keep = [];
      for (let q = 0; q < ix.length; q += 3) if (Math.floor(ix[q] / TV / TR) == Math.floor(ix[q + 1] / TV / TR) && Math.floor(ix[q] / TV / TR) == Math.floor(ix[q + 2] / TV / TR)) keep.push(ix[q], ix[q + 1], ix[q + 2]);
      bone.mesh.geometry.setIndex(new THREE.BufferAttribute(new Uint16Array(keep), 1));
    }
    for (let i = 0; i < NU; i++)
      for (let j = 0; j < NW; j++) {
        const d = pow(sin((PI * j) / (NW - 1)), 0.8),
          k = mix(1, 0.05, d);
        bag.tint.set([0.24 * k, 0.12 * k, 0.4 * k], (i * NW + j) * 3);
      }
    for (let i = 0; i < all.length * TR; i++)
      for (let j = 0; j < TV; j++) {
        const q = j / (TV - 1),
          k = ease(0, 0.45, q);
        bone.tint.set([mix(0.3, 0.78, k), mix(0.14, 0.67, k), mix(0.12, 0.5, k)], (i * TV + j) * 3);
      }
    for (let i = 0; i < LU; i++)
      for (let j = 0; j < LV; j++) {
        const k = ease(0.02, 0.4, j / (LV - 1)),
          groove = 1 - 0.45 * exp(-pow((i / (LU - 1) - 0.25) * 11, 2));
        tongue.tint.set([0.19 * k * groove, 0.085 * k * groove, 0.3 * k * groove], (i * LV + j) * 3);
      }
    group.add(bag.mesh, bone.mesh, tongue.mesh);

    // open: how far the jaws swing (radians, both together). flesh: how much of the
    // die has turned to gum and lip. grow: teeth. lick: how far the tongue is out
    function pose({ open, flesh, grow, lick, time, whip = 0 }) {
      const HZ = -0.78;
      jaws.forEach((w) => {
        const { s, g, rest, lip } = w,
          an = open * (s > 0 ? 0.62 : 0.38) * s,
          C = cos(an), S = sin(an),
          m = g.mesh.material.uniforms.turn.value.elements;
        // turn about the jaw joint at the back: the front swings up (or down)
        m.set([1, 0, 0, 0, C, -S, 0, S, C]);
        for (let i = 0; i < NU; i++) {
          const a = -PI + (i / (NU - 1)) * 2 * PI,
            front = ease(-0.75, 0.25, cos(a));
          let gum = 0;
          for (const t of w.teeth) gum = max(gum, exp(-pow((a - t.a) / (t.wide * 1.05), 2)));
          for (let j = 0; j < NV; j++) {
            const e = pow(j / (NV - 1), 1.7) * (PI / 2),
              near = exp(-pow(e / 0.17, 2)),
              wide = exp(-pow(e / 0.5, 2)),
              o = (i * NV + j) * 3,
              fold = sin(e * 34 + 2.2 * sin(a * 3)) * 0.012 * exp(-pow((e - 0.28) / 0.16, 2)),
              puff = 1 + flesh * front * (near * (0.03 + 0.085 * gum) + fold);
            let x = rest[o] * puff,
              z = rest[o + 2] * puff,
              // lips peel back, further between the teeth than on them
              y = rest[o + 1] + s * flesh * front * wide * (0.17 + 0.05 * sin(a * 2.3 + s) - 0.075 * gum * near);
            if (j == 0) lip.set([x, y, z], i * 3);
            g.P[o] = x;
            g.P[o + 1] = C * y + S * (z - HZ);
            g.P[o + 2] = HZ + C * (z - HZ) - S * y;
            g.dir[(i * NV + j) * 4 + 3] = flesh * front * exp(-pow(e / 0.36, 2));
          }
        }
        w.C = C;
        w.S = S;
        g.mesh.geometry.attributes.dir.needsUpdate = true;
        g.smooth(true);
      });
      const swing = (w, x, y, z) => [x, w.C * y + w.S * (z - HZ), HZ + w.C * (z - HZ) - w.S * y];

      // ---- the inside: from the upper lip, round the throat, to the lower lip ----
      const [up, lo] = jaws;
      for (let i = 0; i < NU; i++) {
        const a = -PI + (i / (NU - 1)) * 2 * PI,
          A = [0, 1, 2].map((k) => up.g.P[i * NV * 3 + k]),
          B = [0, 1, 2].map((k) => lo.g.P[i * NV * 3 + k]),
          sx = sin(a), cz = cos(a),
          deep = ease(-0.95, 0.1, cz),
          roof = swing(up, sx * 0.52, 0.2, cz * 0.52),
          floor = swing(lo, sx * 0.52, -0.18, cz * 0.52),
          mid = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2],
          web = [mid[0] * 0.84, mid[1], mid[2] * 0.84 + 0.02],
          M1 = roof.map((v, k) => mix(mix(A[k], web[k], 0.6), v, deep)),
          M3 = floor.map((v, k) => mix(mix(B[k], web[k], 0.6), v, deep)),
          M2 = [sx * 0.2, mid[1] * 0.3, -0.5 + cz * 0.1].map((v, k) => mix(web[k], v, deep)),
          K = [A, A, M1, M2, M3, B, B];
        for (let j = 0; j < NW; j++) {
          const q = (j / (NW - 1)) * 3.9999,
            s = Math.floor(q),
            t = q - s;
          for (let k = 0; k < 3; k++) {
            const [p0, p1, p2, p3] = [K[s][k], K[s + 1][k], K[s + 2][k], K[s + 3][k]];
            bag.P[(i * NW + j) * 3 + k] = 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t);
          }
        }
      }
      bag.smooth(true);

      // ---- teeth ----
      all.forEach(([w, t], n) => {
        const f = ((t.a + PI) / (2 * PI)) * (NU - 1),
          i = Math.floor(f),
          L = [0, 1, 2].map((k) => mix(w.lip[i * 3 + k], w.lip[i * 3 + 3 + k], f - i)),
          ox = sin(t.a), oz = cos(t.a),
          g = ease(t.late * 0.45, 0.55 + t.late * 0.45, grow),
          len = t.len * g,
          out = t.out || 0;
        for (let r = 0; r < TR; r++)
          for (let j = 0; j < TV; j++) {
            const q = j / (TV - 1),
              rad = t.wide * min(1, g * 1.6) * pow(1 - q, 0.72) * (1 + 0.25 * sin(q * PI)) * mix(0.15, 1, ease(-0.05, 0.3, q)),
              th = (r / (TR - 1)) * 2 * PI,
              // out from the lip first, then hooking back in
              push = -0.055 - 0.1 * pow(1 - q, 3) + out + (0.3 * q - 0.42 * q * q) * len,
              side = cos(th) * rad + t.lean * q * q * len,
              fore = sin(th) * rad * 0.9 + push;
            bone.P.set(swing(w, L[0] + ox * fore + oz * side, L[1] - w.s * (q * (len + 0.09) - 0.16), L[2] + oz * fore - ox * side), ((n * TR + r) * TV + j) * 3);
          }
      });
      bone.smooth(true, TR);

      // ---- tongue: up from the throat, over the lower lip, and down ----
      const mid = Math.floor(NU / 2),
        ly = lo.g.P[mid * NV * 3 + 1],
        lz = lo.g.P[mid * NV * 3 + 2],
        sw = sin(time * 5.2) * 0.07,
        K = [
          [0, -0.3, -0.75],
          [0, -0.2, -0.5],
          [0, mix(ly, 0, 0.45), 0.0],
          [0.02, ly + 0.43, lz * 0.62],
          [0.1 + sw * 0.4, ly + 0.38, lz + 0.2],
          [0.2 + sw, mix(ly - 0.22, ly + 0.3, whip), lz + mix(0.42, 0.75, whip)],
          [0.26 + sw * 1.6, mix(ly - 0.66, ly + 0.2, whip), lz + mix(0.36, 1.2, whip)],
          [0.38 + sw * 2, mix(ly - 0.92, ly + 0.45, whip), lz + mix(0.55, 1.55, whip)],
          [0.6 + sw * 2.4, mix(ly - 0.74 + sin(time * 7) * 0.08, ly + 0.8, whip), lz + mix(0.78, 1.7, whip)],
          [0.72, ly - 0.5, lz + 0.8],
        ],
        at = (u) => {
          const q = clamp(u) * 6.9999,
            s = Math.floor(q),
            t = q - s;
          return [0, 1, 2].map((k) => {
            const [p0, p1, p2, p3] = [K[s][k], K[s + 1][k], K[s + 2][k], K[s + 3][k]];
            return 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t);
          });
        };
      tongue.mesh.visible = lick > 0.02;
      for (let j = 0; j < LV; j++) {
        const q = j / (LV - 1),
          p = at(q * lick),
          b = at(q * lick + 0.01),
          c = at(q * lick - 0.01),
          T = new THREE.Vector3(b[0] - c[0], b[1] - c[1], b[2] - c[2]).normalize(),
          X = new THREE.Vector3(1, 0, 0).addScaledVector(T, -T.x).normalize(),
          Y = new THREE.Vector3().crossVectors(T, X),
          body = pow(max(0, 1 - pow(q, 5)), 0.5) * mix(1, 0.42, ease(0.35, 0.95, q)) * min(1, lick * 2),
          W = 0.29 * body,
          H = 0.15 * body;
        for (let i = 0; i < LU; i++) {
          const th = (i / (LU - 1)) * 2 * PI,
            x = cos(th) * W,
            y = sin(th) * H - (sin(th) > 0 ? 0.55 * H * exp(-pow(cos(th) / 0.3, 2)) : 0);
          tongue.P.set([p[0] + X.x * x + Y.x * y, p[1] + X.y * x + Y.y * y, p[2] + X.z * x + Y.z * y], (i * LV + j) * 3);
        }
      }
      tongue.smooth(true);
    }
    return { group, pose, R };
  }

  const LENGTH = 3.05; // seconds, until the result shows

  // box: the dice table. die: the one that rolled a 1. gold: it was a roll to hit. Resolves once it has bitten
  function run(box, die, gold) {
    const m = build(die, ...(gold ? ["#b5944a", "#a3121f"] : ["#9c1a2c", "#f6d27a"])),
      felt = box.container,
      cam = box.camera,
      from = die.position.clone(),
      shade = felt.style.background,
      BITE = 2.5;
    felt.style.transition = "none";
    box.scene.remove(die);
    box.scene.add(m.group);
    function frame(t) {
      const wake = ease(0.25, 0.95, t), // rattles, then comes to the middle
        roar = ease(0.95, 1.35, t),
        crouch = ease(1.72, 2.0, t) * (1 - ease(2.06, 2.16, t)),
        leap = pow(clamp((t - 2.06) / (BITE - 2.06 - 0.09)), 2.1),
        snap = pow(clamp((t - BITE + 0.09) / 0.09), 2),
        shut = t >= BITE,
        fov = mix(20, 62, ease(0.3, 1.2, t)),
        rattle = ease(0.05, 0.3, t) * (1 - ease(0.75, 1.0, t)),
        growl = roar * (1 - ease(1.65, 1.9, t)),
        small = min(box.w, box.h),
        big = mix(m.R, small * 0.5, wake); // its size once it's awake
      cam.fov = fov;
      cam.position.z = box.h / Math.tan((fov * PI) / 360);
      cam.far = cam.position.z * 2;
      cam.updateProjectionMatrix();
      const g = m.group,
        hop = abs(sin(t * 26)) * rattle,
        near = cam.position.z - small * 0.62;
      g.scale.set(1, 1, 1).multiplyScalar(big * (1 - 0.1 * crouch + 0.035 * growl * sin(t * 47)));
      g.position.set(
        mix(from.x, 0, wake) * (1 - leap) + sin(t * 61) * big * 0.035 * (rattle + growl * 0.5),
        mix(from.y, box.h * 0.06, wake) * (1 - leap) + hop * big * 0.1 - crouch * big * 0.16 + sin(leap * PI) * small * 0.12,
        mix(from.z, big * 0.6, wake) + hop * big * 0.15 - crouch * big * 0.7 + leap * (near - big * 0.6),
      );
      g.rotation.set(
        mix(0, 0.2, roar) - 0.1 * growl * ease(1.1, 1.3, t) + 0.28 * crouch - 0.05 * leap + sin(t * 53) * 0.05 * rattle,
        mix(0, 0.72, roar) * (1 - ease(1.95, 2.3, t)) + sin(t * 9) * 0.05 * growl,
        sin(t * 44) * 0.13 * rattle + sin(t * 57) * 0.02 * growl + 0.05 * roar * (1 - leap),
      );
      m.pose({
        open: (0.16 * ease(0.55, 0.8, t) * (0.7 + 0.3 * sin(t * 40)) * (1 - roar) + 0.66 * roar + 0.05 * growl * sin(t * 38)) * (1 - 0.62 * crouch) * (1 - snap) + 0.5 * leap * (1 - snap),
        flesh: ease(0.5, 1.15, t),
        grow: ease(0.6, 1.4, t),
        lick: ease(1.0, 1.55, t) * (1 - 0.35 * crouch) * (1 - 0.75 * snap),
        whip: ease(2.1, 2.4, t),
        time: t,
      });
      // the bite: the lights go out and the table shakes
      const jolt = shut ? exp(-(t - BITE) * 9) : 0;
      felt.style.transform = jolt > 0.02 ? `translate(${sin(t * 90) * 22 * jolt}px, ${cos(t * 77) * 18 * jolt}px) scale(1.08)` : "";
      felt.style.background = shut ? `rgba(8, 2, 6, ${mix(1, 0.53, ease(BITE + 0.22, LENGTH, t))})` : `rgba(0, 0, 0, ${mix(mix(0.47, 0.82, wake), 1, leap)})`;
      m.group.visible = t < BITE + 0.05;
      box.renderer.render(box.scene, cam);
    }
    return new Promise((ok) => {
      let start;
      const step = (now) => {
        start ??= now;
        const t = (now - start) / 1000;
        frame(min(t, LENGTH));
        if (t < LENGTH) return requestAnimationFrame(step);
        box.scene.remove(m.group);
        m.group.traverse((o) => o.geometry && (o.geometry.dispose(), o.material.dispose()));
        felt.style.transform = felt.style.transition = "";
        felt.style.background = shade;
        cam.fov = 20;
        cam.position.z = box.wh;
        cam.far = box.wh * 1.3;
        cam.updateProjectionMatrix();
        box.renderer.render(box.scene, cam);
        ok();
      };
      DICE.roar();
      requestAnimationFrame(step);
    });
  }
  return run;
})();
