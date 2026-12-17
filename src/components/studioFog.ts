import fog from "vanta/src/vanta.fog.js";
import {
  Camera,
  Color,
  Mesh,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";

export function mountFog(el: HTMLElement) {
  // Keep the shader resolution low even on high-DPI displays.
  const ratio = Math.max(1, window.devicePixelRatio);
  const effect = fog({
    el,
    THREE: {
      Camera,
      Color,
      Mesh,
      PlaneGeometry,
      Scene,
      ShaderMaterial,
      Vector2,
      Vector3,
      WebGLRenderer,
    },
    baseColor: 0xfffcf0,
    highlightColor: 0xfff4d6,
    midtoneColor: 0x87baa2,
    lowlightColor: 0x608f82,
    blurFactor: 0.32,
    speed: 0.28,
    zoom: 1.05,
    scale: 3 * ratio,
    scaleMobile: 4 * ratio,
    mouseControls: false,
    touchControls: false,
  });

  return () => {
    const renderer = effect.renderer;
    effect.destroy();
    renderer?.dispose();
  };
}
