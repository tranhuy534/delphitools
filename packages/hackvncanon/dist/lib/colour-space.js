import { lab, oklab, lch, oklch, hsb, hsl, clamped, cmyk, fromLab, fromOklab, fromLch, fromOklch, fromHsb, fromHsl, fromCmyk } from './colour.js';

/**
 * The spaces of CanonColourSolid (Swift `CanonColourSolid.Space`), named by
 * their Swift cases and listed in picker order.
 */

const solidSpaces = ['rgb', 'hsl', 'hsb', 'oklch', 'oklab', 'lch', 'lab', 'cmyk'];
const spaceNames = {
  rgb: 'RGB',
  hsl: 'HSL',
  hsb: 'HSB',
  oklch: 'OKLCH',
  oklab: 'OKLab',
  lch: 'LCH',
  lab: 'Lab',
  cmyk: 'CMYK'
};

/**
 * A pick's channels, each 0...1 (chroma may pass 1). Order: RGB r g b; HSL h
 * l s; Lab and OKLab a L b; CMYK c m y k; the rest hue, radius, height. Only
 * CMYK uses the fourth.
 */

/** CanonColourSolid.Geometry */
const oklabReach = 0.33;
const labReach = 110;
function channel(name, max, axis, decimals = 0, scale = max) {
  return {
    name,
    min: 0,
    max,
    axis,
    scale,
    decimals,
    offset: 0
  };
}

// a green/pink, b blue/yellow
function opponent(name, detail, axis, reach, decimals) {
  return {
    name,
    detail,
    min: -reach,
    max: reach,
    axis,
    scale: reach * 2,
    decimals,
    offset: -reach
  };
}
const hue = channel('Hue', 360, 0);

/** The channels in the order a tool lists them. */
function channels(space) {
  switch (space) {
    case 'rgb':
      return [channel('Red', 255, 0), channel('Green', 255, 1), channel('Blue', 255, 2)];
    case 'hsl':
      return [hue, channel('Saturation', 100, 2), channel('Lightness', 100, 1)];
    case 'hsb':
      return [hue, channel('Saturation', 100, 1), channel('Brightness', 100, 2)];
    case 'oklch':
      return [channel('Lightness', 1, 2, 2), channel('Chroma', oklabReach, 1, 3), hue];
    case 'oklab':
      return [channel('Lightness', 1, 1, 2), opponent('Component A', 'Pink-Green', 0, oklabReach, 3), opponent('Component B', 'Blue-Yellow', 2, oklabReach, 3)];
    case 'lab':
      return [channel('Lightness', 100, 1), opponent('Component A', 'Pink-Green', 0, labReach, 0), opponent('Component B', 'Blue-Yellow', 2, labReach, 0)];
    case 'cmyk':
      return [channel('Cyan', 100, 0), channel('Magenta', 100, 1), channel('Yellow', 100, 2), channel('Black', 100, 3)];
    case 'lch':
      return [channel('Lightness', 100, 2),
      // srgb blue reaches 134
      channel('Chroma', 134, 1, 0, labReach), hue];
  }
}

/** Channels run along the box's edges; the rest are hue, radius and height. */
function isCartesian(space) {
  return ['rgb', 'hsl', 'oklab', 'lab', 'cmyk'].includes(space);
}
function colourAt(space, [x, y, z, w]) {
  const h = (x - Math.floor(x)) * 360;
  switch (space) {
    case 'cmyk':
      return fromCmyk(x, y, z, w);
    case 'rgb':
      return [x, y, z];
    case 'hsl':
      return fromHsl(h, z * 100, y * 100);
    case 'hsb':
      return fromHsb(h, y, z);
    case 'oklch':
      return fromOklch(z, y * oklabReach, h);
    case 'lch':
      return fromLch(z * 100, y * labReach, h);
    case 'oklab':
      return fromOklab(y, (x * 2 - 1) * oklabReach, (z * 2 - 1) * oklabReach);
    case 'lab':
      return fromLab(y * 100, (x * 2 - 1) * labReach, (z * 2 - 1) * labReach);
  }
}
function pointFor(space, colour) {
  switch (space) {
    case 'cmyk':
      return cmyk(colour);
    case 'rgb':
      return [...clamped(colour), 0];
    case 'hsl':
      {
        const [h, s, l] = hsl(colour);
        return [h / 360, l / 100, s / 100, 0];
      }
    case 'hsb':
      {
        const [h, s, b] = hsb(colour);
        return [h / 360, s, b, 0];
      }
    case 'oklch':
      {
        const [l, c, h] = oklch(colour);
        return [h / 360, c / oklabReach, l, 0];
      }
    case 'lch':
      {
        const [l, c, h] = lch(colour);
        return [h / 360, c / labReach, l / 100, 0];
      }
    case 'oklab':
      {
        const [l, a, b] = oklab(colour);
        return [(a / oklabReach + 1) / 2, l, (b / oklabReach + 1) / 2, 0];
      }
    case 'lab':
      {
        const [l, a, b] = lab(colour);
        return [(a / labReach + 1) / 2, l / 100, (b / labReach + 1) / 2, 0];
      }
  }
}

/** `point` in `from` moved to `to`, through the colour it names. */
const convertPoint = (from, to, point) => pointFor(to, colourAt(from, point));

export { channels, colourAt, convertPoint, isCartesian, labReach, oklabReach, pointFor, solidSpaces, spaceNames };
//# sourceMappingURL=colour-space.js.map
