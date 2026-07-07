import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export interface LiquidEtherProps {
  mouseForce?: number;
  cursorSize?: number;
  isViscous?: boolean;
  viscous?: number;
  iterationsViscous?: number;
  iterationsPoisson?: number;
  dt?: number;
  BFECC?: boolean;
  resolution?: number;
  isBounce?: boolean;
  colors?: string[];
  style?: React.CSSProperties;
  className?: string;
  autoDemo?: boolean;
  autoSpeed?: number;
  autoIntensity?: number;
  takeoverDuration?: number;
  autoResumeDelay?: number;
  autoRampDuration?: number;
}

function makePaletteTexture(stops: string[]): THREE.DataTexture {
  const arr = stops.length === 0 ? ['#ffffff', '#ffffff'] : stops.length === 1 ? [stops[0], stops[0]] : stops;
  const w = arr.length;
  const data = new Uint8Array(w * 4);
  for (let i = 0; i < w; i++) {
    const c = new THREE.Color(arr[i]);
    data[i * 4 + 0] = Math.round(c.r * 255);
    data[i * 4 + 1] = Math.round(c.g * 255);
    data[i * 4 + 2] = Math.round(c.b * 255);
    data[i * 4 + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, w, 1, THREE.RGBAFormat);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

const defaultColors = ['#ff1744', '#ff6b6b', '#b71c1c'];

export default function LiquidEther({
  mouseForce = 20,
  cursorSize = 100,
  isViscous = false,
  viscous = 30,
  iterationsViscous = 32,
  iterationsPoisson = 32,
  dt = 0.014,
  BFECC = true,
  resolution = 0.5,
  isBounce = false,
  colors = defaultColors,
  style = {},
  className = '',
  autoDemo = true,
  autoSpeed = 0.5,
  autoIntensity = 2.2,
  takeoverDuration = 0.25,
  autoResumeDelay = 3000,
  autoRampDuration = 0.6,
}: LiquidEtherProps): React.ReactElement {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    let W = Math.max(1, Math.floor(rect.width));
    let H = Math.max(1, Math.floor(rect.height));
    const simW = Math.max(1, Math.floor(W * resolution));
    const simH = Math.max(1, Math.floor(H * resolution));

    // --- Renderer ---
    const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true });
    renderer.setPixelRatio(1);
    renderer.setSize(W, H, false);
    renderer.autoClear = false;
    const canvas = renderer.domElement;
    canvas.style.position = 'absolute';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    // --- FBO helpers ---
    function makeFBO(w: number, h: number) {
      return new THREE.WebGLRenderTarget(w, h, {
        type: THREE.FloatType,
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        depthBuffer: false,
        stencilBuffer: false,
      });
    }

    let velFBO0 = makeFBO(simW, simH);
    let velFBO1 = makeFBO(simW, simH);
    let presFBO0 = makeFBO(simW, simH);
    let presFBO1 = makeFBO(simW, simH);
    let divFBO = makeFBO(simW, simH);

    const paletteTex = makePaletteTexture(colors);

    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    const scene = new THREE.Scene();
    scene.add(quad);
    const camera = new THREE.Camera();

    function renderPass(mat: THREE.RawShaderMaterial, target: THREE.WebGLRenderTarget | null) {
      quad.material = mat;
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
    }

    const px = new THREE.Vector2(1 / simW, 1 / simH);
    const pxFull = new THREE.Vector2(1 / W, 1 / H);

    // --- Shaders ---
    const vert = `attribute vec3 position; varying vec2 uv; void main(){uv=position.xy*0.5+0.5;gl_Position=vec4(position,1.0);}`;

    const advectionMat = new THREE.RawShaderMaterial({
      vertexShader: vert,
      fragmentShader: `precision highp float;
      varying vec2 uv; uniform sampler2D vel; uniform vec2 px; uniform float dt;
      void main(){vec2 v=texture2D(vel,uv).xy;vec2 p=uv-v*dt;gl_FragColor=vec4(texture2D(vel,p).xy,0,1);}`,
      uniforms: { vel: { value: velFBO0.texture }, px: { value: px }, dt: { value: dt } },
    });

    const divergenceMat = new THREE.RawShaderMaterial({
      vertexShader: vert,
      fragmentShader: `precision highp float;
      varying vec2 uv; uniform sampler2D vel; uniform vec2 px;
      void main(){float x0=texture2D(vel,uv-vec2(px.x,0)).x;float x1=texture2D(vel,uv+vec2(px.x,0)).x;
      float y0=texture2D(vel,uv-vec2(0,px.y)).y;float y1=texture2D(vel,uv+vec2(0,px.y)).y;
      gl_FragColor=vec4((x1-x0+y1-y0)*0.5,0,0,1);}`,
      uniforms: { vel: { value: velFBO0.texture }, px: { value: px } },
    });

    const poissonMat = new THREE.RawShaderMaterial({
      vertexShader: vert,
      fragmentShader: `precision highp float;
      varying vec2 uv; uniform sampler2D pre; uniform sampler2D div; uniform vec2 px;
      void main(){float p0=texture2D(pre,uv+vec2(px.x*2.,0)).r;float p1=texture2D(pre,uv-vec2(px.x*2.,0)).r;
      float p2=texture2D(pre,uv+vec2(0,px.y*2.)).r;float p3=texture2D(pre,uv-vec2(0,px.y*2.)).r;
      float d=texture2D(div,uv).r;gl_FragColor=vec4((p0+p1+p2+p3)/4.-d,0,0,1);}`,
      uniforms: { pre: { value: presFBO0.texture }, div: { value: divFBO.texture }, px: { value: px } },
    });

    const gradSubMat = new THREE.RawShaderMaterial({
      vertexShader: vert,
      fragmentShader: `precision highp float;
      varying vec2 uv; uniform sampler2D pre; uniform sampler2D vel; uniform vec2 px; uniform float dt;
      void main(){float p0=texture2D(pre,uv+vec2(px.x,0)).r;float p1=texture2D(pre,uv-vec2(px.x,0)).r;
      float p2=texture2D(pre,uv+vec2(0,px.y)).r;float p3=texture2D(pre,uv-vec2(0,px.y)).r;
      vec2 v=texture2D(vel,uv).xy-vec2(p0-p1,p2-p3)*0.5*dt;gl_FragColor=vec4(v,0,1);}`,
      uniforms: { pre: { value: presFBO0.texture }, vel: { value: velFBO0.texture }, px: { value: px }, dt: { value: dt } },
    });

    const splatMat = new THREE.RawShaderMaterial({
      vertexShader: vert,
      fragmentShader: `precision highp float;
      varying vec2 uv; uniform sampler2D vel; uniform vec2 point; uniform vec2 force; uniform float radius;
      void main(){float d=distance(uv,point);float f=exp(-d*d/radius);
      vec2 v=texture2D(vel,uv).xy+force*f;gl_FragColor=vec4(v,0,1);}`,
      uniforms: {
        vel: { value: velFBO0.texture },
        point: { value: new THREE.Vector2(0.5, 0.5) },
        force: { value: new THREE.Vector2(0, 0) },
        radius: { value: (cursorSize / simW) * 0.1 },
      },
    });

    const displayMat = new THREE.RawShaderMaterial({
      vertexShader: vert,
      fragmentShader: `precision highp float;
      varying vec2 uv; uniform sampler2D vel; uniform sampler2D palette;
      void main(){vec2 v=texture2D(vel,uv).xy;float len=clamp(length(v),0.,1.);
      vec3 col=texture2D(palette,vec2(len,0.5)).rgb;gl_FragColor=vec4(col,len);}`,
      uniforms: { vel: { value: velFBO0.texture }, palette: { value: paletteTex } },
      transparent: true,
    });

    // --- Mouse/auto state ---
    let mx = 0.5, my = 0.5;
    let prevMx = 0.5, prevMy = 0.5;
    let lastInteraction = 0;
    let autoAngle = 0;
    let autoCx = 0.5, autoCy = 0.5;
    let rampTime = 0;

    const onMouseMove = (e: MouseEvent) => {
      const r = container.getBoundingClientRect();
      mx = (e.clientX - r.left) / r.width;
      my = 1 - (e.clientY - r.top) / r.height;
      lastInteraction = performance.now();
    };
    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      const r = container.getBoundingClientRect();
      mx = (t.clientX - r.left) / r.width;
      my = 1 - (t.clientY - r.top) / r.height;
      lastInteraction = performance.now();
    };

    container.addEventListener('mousemove', onMouseMove);
    container.addEventListener('touchmove', onTouchMove, { passive: true });

    // --- Simulation loop ---
    let last = performance.now();

    function simulate() {
      const now = performance.now();
      const elapsed = (now - last) / 1000;
      last = now;

      const idle = now - lastInteraction;
      const isAuto = autoDemo && idle > autoResumeDelay;

      if (isAuto) {
        if (rampTime === 0) rampTime = now;
        const ramp = Math.min(1, (now - rampTime) / (autoRampDuration * 1000));
        autoAngle += autoSpeed * elapsed * 2;
        const tx = 0.5 + Math.cos(autoAngle) * 0.3;
        const ty = 0.5 + Math.sin(autoAngle * 0.7) * 0.3;
        autoCx += (tx - autoCx) * 0.05;
        autoCy += (ty - autoCy) * 0.05;
        mx = autoCx;
        my = autoCy;
        prevMx = mx - Math.cos(autoAngle) * autoSpeed * ramp * 0.02 * autoIntensity;
        prevMy = my - Math.sin(autoAngle * 0.7) * autoSpeed * ramp * 0.02 * autoIntensity;
      } else {
        rampTime = 0;
      }

      const dx = (mx - prevMx) * mouseForce;
      const dy = (my - prevMy) * mouseForce;
      prevMx = mx;
      prevMy = my;

      // Splat
      if (Math.abs(dx) + Math.abs(dy) > 0.0001) {
        splatMat.uniforms.vel.value = velFBO0.texture;
        splatMat.uniforms.point.value.set(mx, my);
        splatMat.uniforms.force.value.set(dx, dy);
        renderPass(splatMat, velFBO1);
        [velFBO0, velFBO1] = [velFBO1, velFBO0];
      }

      // Advection
      advectionMat.uniforms.vel.value = velFBO0.texture;
      renderPass(advectionMat, velFBO1);
      [velFBO0, velFBO1] = [velFBO1, velFBO0];

      // Divergence
      divergenceMat.uniforms.vel.value = velFBO0.texture;
      renderPass(divergenceMat, divFBO);

      // Poisson iterations
      for (let i = 0; i < iterationsPoisson; i++) {
        poissonMat.uniforms.pre.value = presFBO0.texture;
        poissonMat.uniforms.div.value = divFBO.texture;
        renderPass(poissonMat, presFBO1);
        [presFBO0, presFBO1] = [presFBO1, presFBO0];
      }

      // Gradient subtraction
      gradSubMat.uniforms.pre.value = presFBO0.texture;
      gradSubMat.uniforms.vel.value = velFBO0.texture;
      renderPass(gradSubMat, velFBO1);
      [velFBO0, velFBO1] = [velFBO1, velFBO0];

      // Display
      displayMat.uniforms.vel.value = velFBO0.texture;
      renderer.setSize(W, H, false);
      renderPass(displayMat, null);

      rafRef.current = requestAnimationFrame(simulate);
    }

    rafRef.current = requestAnimationFrame(simulate);

    // --- Resize ---
    const resizeObs = new ResizeObserver(() => {
      const r2 = container.getBoundingClientRect();
      W = Math.max(1, Math.floor(r2.width));
      H = Math.max(1, Math.floor(r2.height));
      renderer.setSize(W, H, false);
    });
    resizeObs.observe(container);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      resizeObs.disconnect();
      container.removeEventListener('mousemove', onMouseMove);
      container.removeEventListener('touchmove', onTouchMove);
      renderer.dispose();
      velFBO0.dispose(); velFBO1.dispose();
      presFBO0.dispose(); presFBO1.dispose();
      divFBO.dispose();
      paletteTex.dispose();
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    };
  }, [colors, mouseForce, cursorSize, resolution, iterationsPoisson, autoDemo, autoSpeed, autoIntensity, autoResumeDelay, autoRampDuration, dt]);

  return (
    <div
      ref={mountRef}
      className={`relative overflow-hidden ${className}`}
      style={{ width: '100%', height: '100%', ...style }}
    />
  );
}
