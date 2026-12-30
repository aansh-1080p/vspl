"use client";

import { useEffect, useRef } from "react";
import styles from "./products.module.css";

export default function BushViewer() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = ref.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let disposed = false;
    let release: (() => void) | undefined;

    async function mount() {
      const [THREE, { gsap }] = await Promise.all([
        import("three"),
        import("gsap"),
      ]);
      if (disposed) return;
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("webgl2", {
        alpha: true,
        antialias: true,
      });
      if (!context) return;
      const renderer = new THREE.WebGLRenderer({
        canvas,
        context,
        alpha: true,
        antialias: true,
      });
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 20);
      camera.position.z = 5.8;
      // Revolve a closed, bevelled cross-section. Use face normals to keep the machined edges sharp.
      const profile = [
        [0.61, 0.84],
        [0.64, 0.87],
        [0.965, 0.87],
        [1, 0.835],
        [1, -0.835],
        [0.965, -0.87],
        [0.64, -0.87],
        [0.61, -0.84],
        [0.61, 0.84],
      ];
      const geometry = new THREE.LatheGeometry(
        profile.reverse().map(([x, y]) => new THREE.Vector2(x, y)),
        192,
      );
      const material = new THREE.ShaderMaterial({
        vertexShader: `
        varying vec3 vNormal, vPoint, vEye;
        void main(){
          vNormal=normalMatrix*normal;
          vPoint=position;
          vec4 p=modelViewMatrix*vec4(position,1.);
          vEye=-p.xyz;
          gl_Position=projectionMatrix*p;
        }`,
        fragmentShader: `
        varying vec3 vNormal, vPoint, vEye;
        float grain(vec3 p){
          p=fract(p*.1031);
          p+=dot(p,p.yzx+33.33);
          return fract((p.x+p.y)*p.z);
        }
        void main(){
          vec3 n=normalize(-cross(dFdx(vEye),dFdy(vEye)));
          n=normalize(mix(n,normalize(vNormal),.04));
          vec3 eye=normalize(vEye);
          vec3 r=reflect(-eye,n);
          float rim=pow(1.-clamp(dot(eye,n),0.,1.),3.);
          float radial=length(vPoint.xz);
          float bore=smoothstep(.611,.64,radial);
          float fleck=grain(floor(vPoint*350.));
          float lathe=grain(vec3(floor((radial+vPoint.y)*370.)));
          float key=max(0.,dot(n,normalize(vec3(-.8,1.,.45))));
          float strip=pow(max(0.,1.-abs(r.x+.68)),6.)+pow(max(0.,1.-abs(r.x-.8)),12.);
          float top=pow(max(0.,dot(r,normalize(vec3(-.25,.85,-.52)))),12.);
          float shade=(.12+key*.74+strip*.82+rim*.44+top*.8);
          shade*=mix(.22+.22*abs(vPoint.y),1.,bore);
          vec3 bronze=mix(vec3(.44,.18,.072),vec3(1.,.68,.36),shade);
          vec3 color=bronze*shade+vec3(.22,.19,.16)*strip;
          color*=.84+.22*fleck+.10*lathe;
          gl_FragColor=vec4(color,1.);
        }`,
      });
      const mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);
      const pose = { x: 0, y: 0, turn: 0 };
      function draw() {
        mesh.rotation.set(
          0.54 + pose.y + pose.turn * 0.9,
          pose.x,
          -0.47 + pose.x + pose.turn * 0.86,
          "ZXY",
        );
        renderer.render(scene, camera);
      }
      const header = host.parentElement!;
      function scroll() {
        const rect = header.getBoundingClientRect();
        const turn = reduced.matches
          ? 0
          : gsap.utils.clamp(0, 1, -rect.top / rect.height);
        if (pose.turn !== turn) {
          pose.turn = turn;
          draw();
        }
      }
      function resize() {
        const { clientWidth: w, clientHeight: h } = host;
        if (!w || !h) return;
        camera.aspect = w / h;
        camera.position.z = 5.8 / Math.min(1, camera.aspect);
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
        renderer.setSize(w, h);
        draw();
      }
      const tilt = (key: "x" | "y") =>
        gsap.quickTo(pose, key, {
          duration: 0.65,
          ease: "power3.out",
          onUpdate: draw,
        });
      const x = tilt("x"),
        y = tilt("y");
      function move(e: PointerEvent) {
        if (e.pointerType !== "mouse" || reduced.matches) return;
        x((e.clientX / innerWidth - 0.5) * 0.54);
        y((e.clientY / innerHeight - 0.5) * 0.45);
      }
      function reset() {
        x(0);
        y(0);
        scroll();
      }
      const observer = new ResizeObserver(resize);
      observer.observe(host);
      resize();
      scroll();
      host.append(canvas);
      header.addEventListener("pointermove", move);
      header.addEventListener("pointerleave", reset);
      window.addEventListener("scroll", scroll, { passive: true });
      reduced.addEventListener("change", reset);
      release = () => {
        observer.disconnect();
        header.removeEventListener("pointermove", move);
        header.removeEventListener("pointerleave", reset);
        window.removeEventListener("scroll", scroll);
        reduced.removeEventListener("change", reset);
        gsap.killTweensOf(pose);
        geometry.dispose();
        material.dispose();
        renderer.dispose();
        canvas.remove();
      };
    }
    // The static product photo stays visible if WebGL or its chunk is unavailable.
    mount().catch(() => release?.());
    return () => {
      disposed = true;
      release?.();
    };
  }, []);
  return <div className={styles.viewer} ref={ref} aria-hidden="true" />;
}
