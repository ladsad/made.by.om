let cachedIsSoftware: boolean | null = null;

/**
 * Detects CPU software WebGL rasterizers (e.g. SwiftShader, llvmpipe)
 * so we keep full clearcoat MeshPhysicalMaterial + PCF shadows on real GPUs
 * while using a fast glossy MeshStandardMaterial profile on software renderers.
 */
export function isSoftwareWebGL(): boolean {
  if (cachedIsSoftware !== null) return cachedIsSoftware;
  if (typeof document === 'undefined') {
    cachedIsSoftware = false;
    return false;
  }
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    if (!gl) {
      cachedIsSoftware = false;
      return false;
    }
    const webgl = gl as WebGLRenderingContext;
    const dbg = webgl.getExtension('WEBGL_debug_renderer_info');
    const renderer = dbg
      ? String(webgl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) ?? '')
      : String(webgl.getParameter(webgl.RENDERER) ?? '');
    cachedIsSoftware = /swiftshader|llvmpipe|software|mesa offscreen/i.test(
      renderer,
    );
  } catch {
    cachedIsSoftware = false;
  }
  return cachedIsSoftware;
}
