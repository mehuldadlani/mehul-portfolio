"use client";

import { useEffect, useRef } from "react";
import { INKS, getPlate, hexToRgb, subscribe } from "@/lib/plate";

/* The landing shader from the previous site, kept as it was: fbm domain-warped
   value noise, Bayer 8x8 ordered dither, a three-ink ramp, mouse-reactive warp.
   The only additions are uniforms for the control panel (levels, base warp)
   and a buffer sized in dither cells so the dots stay square on any DPR. */

const VERT = `
attribute vec2 a_pos;
void main(){ gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform vec3 u_c0;
uniform vec3 u_c1;
uniform vec3 u_c2;
uniform float u_levels;
uniform float u_warp;

float hash(vec2 p){
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float vnoise(vec2 p){
  vec2 i = floor(p); vec2 f = fract(p);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0; float a = 0.5;
  for (int i = 0; i < 5; i++){ v += a * vnoise(p); p *= 2.0; a *= 0.5; }
  return v;
}
float bayer2(vec2 a){ a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
#define bayer4(a) (bayer2(0.5*(a))*0.25 + bayer2(a))
#define bayer8(a) (bayer4(0.5*(a))*0.25 + bayer2(a))

void main(){
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 p = uv;
  p.x *= u_res.x / u_res.y;
  float t = u_time * 0.05;

  vec2 q = vec2(fbm(p * 2.2 + t), fbm(p * 2.2 + vec2(3.1, 1.7) + t * 0.8));
  float md = distance(uv, u_mouse);
  float warp = u_warp + (1.0 - smoothstep(0.0, 0.6, md)) * 1.6;
  float f = fbm(p * 2.2 + warp * q - t * 0.6);
  f = clamp(f * 1.18 + 0.05, 0.0, 1.0);

  float dith = bayer8(gl_FragCoord.xy);
  float quant = floor(f * (u_levels - 1.0) + dith) / (u_levels - 1.0);

  vec3 col = quant < 0.5
    ? mix(u_c0, u_c1, quant * 2.0)
    : mix(u_c1, u_c2, (quant - 0.5) * 2.0);

  gl_FragColor = vec4(col, 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

export type ShaderMode = "live" | "still" | "poster";

export function DitherShader({
  canvasRef,
  onMode,
}: {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  onMode: (m: ShaderMode) => void;
}) {
  const modeRef = useRef(onMode);
  useEffect(() => {
    modeRef.current = onMode;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let gl: WebGLRenderingContext | null = null;
    try {
      gl = canvas.getContext("webgl", {
        antialias: false,
        alpha: false,
        preserveDrawingBuffer: true, // lets "Save frame" read the buffer
      }) as WebGLRenderingContext | null;
    } catch {
      gl = null;
    }
    const vs = gl && compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = gl && compile(gl, gl.FRAGMENT_SHADER, FRAG);
    const prog = gl && vs && fs ? gl.createProgram() : null;
    if (!gl || !vs || !fs || !prog) {
      // no WebGL: the CSS poster underneath is the picture
      canvas.style.display = "none";
      modeRef.current("poster");
      return;
    }
    const g = gl;
    g.attachShader(prog, vs);
    g.attachShader(prog, fs);
    g.linkProgram(prog);
    g.useProgram(prog);

    const buf = g.createBuffer();
    g.bindBuffer(g.ARRAY_BUFFER, buf);
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
    const loc = g.getAttribLocation(prog, "a_pos");
    g.enableVertexAttribArray(loc);
    g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);

    const U = (n: string) => g.getUniformLocation(prog, n);
    const uRes = U("u_res"), uTime = U("u_time"), uMouse = U("u_mouse");
    const uC = [U("u_c0"), U("u_c1"), U("u_c2")];
    const uLevels = U("u_levels"), uWarp = U("u_warp");

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    modeRef.current(reduce ? "still" : "live");

    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    let rect = canvas.getBoundingClientRect();
    const onMove = (e: PointerEvent) => {
      mouse.tx = (e.clientX - rect.left) / rect.width;
      mouse.ty = 1.0 - (e.clientY - rect.top) / rect.height;
    };
    // mouse warp only matters while the loop is drawing
    if (!reduce) window.addEventListener("pointermove", onMove, { passive: true });

    let lastT = 12.0; // frozen frame for reduced motion, same as the poster
    function draw(t: number) {
      lastT = t;
      const s = getPlate();
      const ink = INKS[s.ink];
      [ink.c0, ink.c1, ink.c2].forEach((hex, i) => {
        const [r, gg, b] = hexToRgb(hex);
        g.uniform3f(uC[i], r / 255, gg / 255, b / 255);
      });
      g.uniform1f(uLevels, s.levels);
      g.uniform1f(uWarp, s.warp);
      g.uniform2f(uRes, canvas!.width, canvas!.height);
      g.uniform1f(uTime, t);
      g.uniform2f(uMouse, mouse.x, mouse.y);
      g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    }

    let cell = getPlate().cell;
    function resize() {
      // one buffer pixel per dither cell; CSS scales it up with hard edges
      const w = Math.max(1, Math.round(canvas!.clientWidth / cell));
      const h = Math.max(1, Math.round(canvas!.clientHeight / cell));
      if (canvas!.width !== w || canvas!.height !== h) {
        canvas!.width = w;
        canvas!.height = h;
      }
      g.viewport(0, 0, w, h);
      rect = canvas!.getBoundingClientRect();
      // changing canvas dimensions clears the buffer; repaint so the
      // frozen reduced-motion frame doesn't go blank on resize
      draw(lastT);
    }
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // only draw while on screen and the tab is visible; ~30fps is plenty
    // for a field that drifts at 0.05x
    let raf = 0;
    let onScreen = true;
    let last = 0;
    let elapsed = 12; // start on the poster's frame so the handover is seamless
    let prev = 0;
    function frame(now: number) {
      raf = 0;
      if (!onScreen || document.hidden) return;
      raf = requestAnimationFrame(frame);
      if (now - last < 33) return;
      elapsed += prev ? Math.min(now - prev, 100) / 1000 : 0;
      prev = now;
      last = now;
      mouse.x += (mouse.tx - mouse.x) * 0.12;
      mouse.y += (mouse.ty - mouse.y) * 0.12;
      draw(elapsed);
    }
    const kick = () => {
      if (!reduce && !raf && onScreen && !document.hidden) {
        prev = 0;
        raf = requestAnimationFrame(frame);
      }
    };
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      if (onScreen) rect = canvas.getBoundingClientRect();
      kick();
    });
    io.observe(canvas);
    document.addEventListener("visibilitychange", kick);
    const onScroll = () => {
      if (onScreen) rect = canvas.getBoundingClientRect();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    const onLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(raf);
      raf = 0;
      onScreen = false;
      canvas.style.display = "none";
      modeRef.current("poster");
    };
    canvas.addEventListener("webglcontextlost", onLost);
    // control panel changes: resize if the cell changed, and repaint the
    // still frame when the loop isn't running
    const off = subscribe(() => {
      const c = getPlate().cell;
      if (c !== cell) {
        cell = c;
        resize();
      } else if (!raf) draw(lastT);
    });
    kick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      off();
      document.removeEventListener("visibilitychange", kick);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("webglcontextlost", onLost);
    };
  }, [canvasRef]);

  return <canvas ref={canvasRef} aria-hidden data-shader />;
}
