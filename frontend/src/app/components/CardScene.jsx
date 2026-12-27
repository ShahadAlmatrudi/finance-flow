import { useEffect, useRef, useState } from "react";
import leaves from "../assets/scene/leaves.webp";
import plaster from "../assets/scene/plaster.webp";
import stillTall from "../assets/scene/still-tall.webp";
import stillWide from "../assets/scene/still-wide.webp";
import { FRAGMENT, VERTEX } from "./cardShader";

const FONT = '"Source Sans 3", sans-serif';
const CARD_RATIO = 1.586;
const CLEARANCE = 16;
// The part of the opening screen that has to scroll by for the card to finish its turn.
const TURN_LENGTH = 0.14;

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

function newCanvas(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return [canvas, canvas.getContext("2d")];
}

// The two sides of the card, printed next to each other: front, then back.
// The second picture says what the print is made of: red is metal, green is height.
function printCard() {
  const [ink, a] = newCanvas(2048, 1024);
  const [relief, b] = newCanvas(2048, 1024);
  a.fillStyle = "#1f5c4c";
  a.fillRect(0, 0, 2048, 1024);
  b.fillStyle = "rgb(0 128 0)";
  b.fillRect(0, 0, 2048, 1024);

  // The card is wider than its half of the picture, so everything is drawn squeezed.
  for (const c of [a, b]) c.scale(1024 / 1586, 1024 / 1000);

  // Logo ribbons, in raised foil.
  for (const [c, colors] of [
    [a, ["#d9e8e0", "#8fb9aa", "#c3d9cf"]],
    [b, ["rgb(120 190 0)", "rgb(120 190 0)", "rgb(120 190 0)"]],
  ]) {
    c.save();
    c.translate(110 - 309 * 0.72, 100 - 145 * 0.72);
    c.scale(0.72, 0.72);
    [
      "M309 272V215C309 175 340 145 382 145H550C541 181 517 205 483 205H400C356 205 324 234 309 272Z",
      "M309 348V318C309 278 340 246 382 246H511C502 281 479 305 446 305H364C334 305 314 322 309 348Z",
      "M309 418V350C313 322 335 305 364 305V395C364 409 355 418 341 418Z",
    ].forEach((path, i) => {
      c.fillStyle = colors[i];
      c.fill(new Path2D(path));
    });
    c.restore();
  }

  // Chip, with its contacts cut in.
  const chip = [110, 400, 210, 164];
  a.fillStyle = "#d8cfb4";
  b.fillStyle = "rgb(255 175 0)";
  for (const c of [a, b]) {
    c.beginPath();
    c.roundRect(...chip, 30);
    c.fill();
    c.lineWidth = 5;
    c.beginPath();
    c.roundRect(178, 436, 74, 92, 20);
    for (const y of [455, 510]) {
      c.moveTo(110, y); c.lineTo(178, y);
      c.moveTo(252, y); c.lineTo(320, y);
    }
    c.moveTo(215, 400); c.lineTo(215, 436);
    c.moveTo(215, 528); c.lineTo(215, 564);
  }
  a.strokeStyle = "#8d8468";
  a.stroke();
  b.strokeStyle = "rgb(200 90 0)";
  b.stroke();

  for (const [c, color] of [[a, "#d9e8e0"], [b, "rgb(120 180 0)"]]) {
    c.fillStyle = color;
    c.font = `600 84px ${FONT}`;
    c.letterSpacing = "6px";
    c.fillText("••••  4821", 110, 880);
    c.font = `600 60px ${FONT}`;
    c.letterSpacing = "0px";
    c.textAlign = "right";
    c.fillText("06/29", 1476, 880);
    c.textAlign = "left";
  }
  return [ink, relief];
}

// How the card stands: scrolled goes from 0 to 1, the pointer from -1 to 1.
function pose(scrolled, x = 0, y = 0) {
  return {
    turn: -0.4 + scrolled * 0.8 + x * 0.12,
    lean: -0.26 + scrolled * 0.12 + y * 0.08,
    roll: 0.13 - scrolled * 0.1,
    lift: 0.34 + 0.06 * scrolled,
  };
}

// The lowest point the card reaches on the screen while it turns, or follows the pointer.
function lowestPoint(cardWidth, centre, height) {
  const [halfWidth, halfHeight, eye] = [cardWidth / 2, cardWidth / 2 / CARD_RATIO, cardWidth * 4];
  let lowest = 0;
  for (const scrolled of [0, 0.5, 1]) for (const x of [-1, 1]) for (const y of [-1, 1]) {
    const { turn, lean, roll, lift } = pose(scrolled, x, y);
    const m = rotation(turn, lean, roll);
    for (const [cx, cy] of [[-halfWidth, -halfHeight], [halfWidth, -halfHeight]]) {
      const up = height / 2 - centre + m[1] * cx + m[4] * cy;
      const near = cardWidth * lift + m[2] * cx + m[5] * cy;
      lowest = Math.max(lowest, height / 2 - (up * eye) / (eye - near));
    }
  }
  return lowest;
}

// Where the name and the card sit, in pixels from the top left. The text starts at floor.
function arrange(width, height, floor) {
  const edge = Math.min(Math.max(width * 0.06, 20), 88);
  const tall = width <= 700 && height > width;
  const lines = tall ? ["Finance", "Flow"] : ["FinanceFlow"];
  const [, pen] = newCanvas(1, 1);
  pen.font = `700 100px ${FONT}`;
  pen.letterSpacing = "-4px";
  const size = (100 * (width - edge * 2)) / (pen.measureText(lines[0]).width - 4);
  const top = tall ? 92 : 64 + height * 0.035;
  const baseline = top + size * 0.7;
  const last = baseline + (lines.length - 1) * size * 0.84;

  // The card covers only the feet of the letters, and stops above the bar.
  const from = last - size * 0.27;
  const room = height - 88 - from;
  let cardWidth = tall ? Math.min(width * 0.74, height * 0.4) : Math.min(width * 0.4, room / 0.84);
  const middle = () => (tall ? last + cardWidth * 0.34 : from + Math.min(room / 2, cardWidth * 0.46));
  // Never let the card touch the text: make it smaller until it clears it.
  while (cardWidth > 120 && lowestPoint(cardWidth, middle(), height) > floor - CLEARANCE) cardWidth -= 2;
  const centre = middle();
  return { edge, lines, size, baseline, cardWidth, centre };
}

function paintName({ edge, lines, size, baseline }, width, height, scale) {
  const [canvas, pen] = newCanvas(Math.round(width * scale), Math.round(height * scale));
  pen.scale(scale, scale);
  pen.fillStyle = "#fff";
  pen.font = `700 ${size}px ${FONT}`;
  pen.letterSpacing = `${-size * 0.04}px`;
  lines.forEach((line, i) => pen.fillText(line, edge - size * 0.06, baseline + i * size * 0.84));
  return canvas;
}

function setUp(gl) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  const textures = {};
  return {
    uniform: (name) => gl.getUniformLocation(program, name),
    texture(name, image, { repeat = false, mipmap = false } = {}) {
      textures[name] ??= [gl.createTexture(), Object.keys(textures).length];
      const [texture, slot] = textures[name];
      const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
      gl.activeTexture(gl.TEXTURE0 + slot);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mipmap ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      if (mipmap) gl.generateMipmap(gl.TEXTURE_2D);
      gl.uniform1i(gl.getUniformLocation(program, name), slot);
    },
  };
}

// Turn (left to right), lean (back), then roll in the plane of the screen.
function rotation(turn, lean, roll) {
  const [ct, st, cl, sl, cr, sr] = [turn, lean, roll].flatMap((x) => [Math.cos(x), Math.sin(x)]);
  return [
    cr * ct - sr * sl * st, sr * ct + cr * sl * st, -cl * st,
    -sr * cl, cr * cl, sl,
    cr * st + sr * sl * ct, sr * st - cr * sl * ct, cl * ct,
  ];
}

// A bank card in front of the product name, drawn live so its light and shadow are real.
// It makes one slow turn while the page scrolls through the element in trackRef.
export default function CardScene({ trackRef }) {
  const canvasRef = useRef(null);
  const [state, setState] = useState("loading");

  useEffect(() => {
    const canvas = canvasRef.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cleanUp = [];
    let stopped = false;
    let frame;

    const start = ([leafImage, plasterImage]) => {
      if (stopped) return;
      const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
      const scene = gl && setUp(gl);
      if (!scene) throw new Error("WebGL is not available");
      const { uniform, texture } = scene;
      const at = Object.fromEntries(
        ["view", "scale", "eye", "centre", "extent", "turn", "time", "sun"].map((name) => [name, uniform(name)]),
      );

      const [ink, relief] = printCard();
      texture("leaves", leafImage);
      texture("plaster", plasterImage, { repeat: true, mipmap: true });
      texture("ink", ink, { mipmap: true });
      texture("relief", relief, { mipmap: true });

      let layout;
      let visible = true;
      let began;
      let scrolled = 0;
      const pointer = { x: 0, y: 0, nearX: 0, nearY: 0 };

      const draw = (now) => {
        began ??= now;
        const seconds = still ? 0 : (now - began) / 1000;
        const enter = still ? 1 : 1 - (1 - Math.min(seconds / 2.4, 1)) ** 4;

        const past = -trackRef.current.getBoundingClientRect().top / (canvas.clientHeight * TURN_LENGTH);
        const target = still ? 0 : Math.min(Math.max(past, 0), 1);
        // Everything the person does is followed a little late, so the card feels heavy.
        scrolled += (target - scrolled) * (still ? 1 : 0.07);
        pointer.nearX += (pointer.x - pointer.nearX) * 0.05;
        pointer.nearY += (pointer.y - pointer.nearY) * 0.05;

        const { cardWidth, centre, height } = layout;
        const { turn, lean, roll, lift } = pose(scrolled, pointer.nearX, pointer.nearY);
        gl.uniformMatrix3fv(at.turn, false, rotation(turn - (1 - enter) * 1.1, lean, roll));
        gl.uniform3f(at.centre, 0, height / 2 - centre, cardWidth * lift);
        gl.uniform1f(at.time, seconds);
        gl.uniform1f(at.sun, enter);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (!still && visible) frame = requestAnimationFrame(draw);
      };

      const fit = () => {
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;
        if (!width || !height) return;
        const scale = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2.6e6 / (width * height)));
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);
        const edge = canvas.getBoundingClientRect().top;
        const texts = [...canvas.closest(".hero").children].filter((child) => !child.contains(canvas));
        const floor = Math.min(...texts.map((text) => text.getBoundingClientRect().top - edge));
        layout = { ...arrange(width, height, floor), height };
        texture("name", paintName(layout, width, height, scale));
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(at.view, width, height);
        gl.uniform1f(at.scale, scale);
        gl.uniform1f(at.eye, layout.cardWidth * 4);
        gl.uniform2f(at.extent, layout.cardWidth / 2, layout.cardWidth / 2 / CARD_RATIO);
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(draw);
      };

      const follow = (event) => {
        if (event.pointerType === "touch") return;
        pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
        pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
      };

      const resize = new ResizeObserver(fit);
      resize.observe(canvas);
      const seen = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        cancelAnimationFrame(frame);
        if (visible && layout) frame = requestAnimationFrame(draw);
      });
      seen.observe(canvas);
      if (!still) window.addEventListener("pointermove", follow);
      cleanUp.push(
        () => resize.disconnect(),
        () => seen.disconnect(),
        () => window.removeEventListener("pointermove", follow),
      );
      setState("live");
    };

    Promise.all([
      loadImage(leaves),
      loadImage(plaster),
      document.fonts.load(`700 100px ${FONT}`),
      document.fonts.load(`600 100px ${FONT}`),
    ])
      .then(start)
      .catch(() => !stopped && setState("still"));

    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      cleanUp.forEach((undo) => undo());
    };
  }, [trackRef]);

  return (
    <div className="scene" aria-hidden="true">
      {/* Browsers without WebGL get a photo of the same scene. */}
      {state === "still" ? (
        <picture>
          <source media="(max-width: 700px)" srcSet={stillTall} />
          <img src={stillWide} alt="" />
        </picture>
      ) : (
        <canvas ref={canvasRef} className={state === "live" ? "isReady" : ""} />
      )}
    </div>
  );
}
