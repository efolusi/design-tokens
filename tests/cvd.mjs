// Shared by the colour tests (category, terminal, severity): sRGB linear light, colour-vision simulation and OKLab distance.
const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
// Distance between two colours: OKLab, times 100. Under three kinds of colour-vision deficiency the colours are simulated first (Machado 2009,
// full severity, applied in linear light), so two categories that protan, deutan or tritan vision cannot tell apart fail here.
const unlin = (v) => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.max(0, v) ** (1 / 2.4) - 0.055);
export const CVD = {
  normal: null,
  protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  tritan: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
};
export const simulate = (c, kind) => {
  const M = CVD[kind];
  if (!M) return c.slice(0, 3);
  const v = c.slice(0, 3).map((x) => lin(x / 255));
  return M.map((row) => Math.min(255, Math.max(0, unlin(row[0] * v[0] + row[1] * v[1] + row[2] * v[2]))));
};
export const oklab = (c) => {
  const [R, G, B] = c.map((x) => lin(x / 255));
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};
export const distance = (a, b, kind) => {
  const x = oklab(simulate(a, kind)), y = oklab(simulate(b, kind));
  return 100 * Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
};
