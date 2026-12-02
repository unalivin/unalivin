import { FRAGMENT_SOURCE, VERTEX_SOURCE } from "./shader";

export interface GlassFrame {
   width: number;
   height: number;
   pixelRatio: number;
   radius: number;
   extend: readonly [number, number, number, number];
   light: readonly [number, number];
   bend: number;
   rim: number;
   dispersion: number;
   zoom: number;
   shine: number;
}

export interface GlassRenderer {
   draw: (frame: GlassFrame, target: ImageBitmapRenderingContext) => void;
   dispose: () => void;
}

const UNIFORM_NAMES = [
   "uSize",
   "uPixelRatio",
   "uExtend",
   "uRadius",
   "uLight",
   "uBend",
   "uRim",
   "uDispersion",
   "uZoom",
   "uShine",
] as const;

type UniformName = (typeof UNIFORM_NAMES)[number];

const compile = (gl: WebGL2RenderingContext, type: number, source: string) => {
   const shader = gl.createShader(type);
   if (!shader) return null;
   gl.shaderSource(shader, source);
   gl.compileShader(shader);
   if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
   gl.deleteShader(shader);
   return null;
};

const link = (gl: WebGL2RenderingContext) => {
   const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX_SOURCE);
   const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SOURCE);
   if (!vertex || !fragment) return null;
   const program = gl.createProgram();
   gl.attachShader(program, vertex);
   gl.attachShader(program, fragment);
   gl.linkProgram(program);
   return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
};

export const createGlassRenderer = (): GlassRenderer | null => {
   if (typeof OffscreenCanvas === "undefined") return null;
   const surface = new OffscreenCanvas(1, 1);
   const gl = surface.getContext("webgl2", {
      alpha: true,
      antialias: false,
      premultipliedAlpha: true,
      depth: false,
      stencil: false,
   });
   if (!gl) return null;
   const program = link(gl);
   if (!program) return null;

   gl.useProgram(program);
   gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
   gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
   );
   const position = gl.getAttribLocation(program, "aPosition");
   gl.enableVertexAttribArray(position);
   gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

   const uniforms = Object.fromEntries(
      UNIFORM_NAMES.map((name) => [name, gl.getUniformLocation(program, name)]),
   ) as Record<UniformName, WebGLUniformLocation | null>;

   const draw = (frame: GlassFrame, target: ImageBitmapRenderingContext) => {
      if (gl.isContextLost()) return;
      const width = Math.max(1, Math.round(frame.width * frame.pixelRatio));
      const height = Math.max(1, Math.round(frame.height * frame.pixelRatio));
      if (surface.width !== width || surface.height !== height) {
         surface.width = width;
         surface.height = height;
      }
      gl.viewport(0, 0, width, height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uniforms.uSize, frame.width, frame.height);
      gl.uniform1f(uniforms.uPixelRatio, frame.pixelRatio);
      gl.uniform4f(uniforms.uExtend, ...frame.extend);
      gl.uniform1f(uniforms.uRadius, frame.radius);
      gl.uniform2f(uniforms.uLight, ...frame.light);
      gl.uniform1f(uniforms.uBend, frame.bend);
      gl.uniform1f(uniforms.uRim, frame.rim);
      gl.uniform1f(uniforms.uDispersion, frame.dispersion);
      gl.uniform1f(uniforms.uZoom, frame.zoom);
      gl.uniform1f(uniforms.uShine, frame.shine);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      target.transferFromImageBitmap(surface.transferToImageBitmap());
   };

   const dispose = () => gl.getExtension("WEBGL_lose_context")?.loseContext();

   return { draw, dispose };
};
