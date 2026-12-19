// Original variations on the field, halo, spline and axial themes. Each
// [target, ticks] pair sweeps from the editable starting value and back.
const cycleKeys = ['orbLife', null, 'orbSpeed', 'coreMult', 'haloPercent', null,
  'haloHueOff', 'haloSpeed', null, 'splineBiasSpeed', 'roll', 'blend'];

export function classicVariations(presets) {
  const make = (source, name, params, sweeps) => {
    const base = presets.find(p => p.name === source);
    const p = {
      ...base, name, group: 'Classic Variations', flight: true, cycleProps: true,
      stars: 65000, grain: 0, diffusion: 44, bloom: 65, whiteFloor: 6,
      depthFog: 4, orbSpin: 20, brightness: 52, ctrlFrames: 105,
      ctrlVector: 2, ctrlOrbs: 3, visitOrbs: 5, burstFrames: 260,
      wedgeFrames: 1350, hueFrames: 9200, ...params
    };
    p.cycles = cycleKeys.map(key => key && sweeps[key]
      ? [p[key], ...sweeps[key]] : null);
    return p;
  };
  const stars = 'Fire Burst', rings = 'Oscillating Halos';
  const plasma = 'Nebula Plasma Arc Ribbons', axes = 'Matrix Space:  2 Axes';
  return [
    // Star fields
    make(stars, 'Firefly Passage', {
      flyby: 0.45, radiusMax: 200, radiusExp: 12, burstSpeed: 285, burstBias: 52,
      hue: 334, wedge: 128, maxWedge: 290, orbSpin: 86, orbLife: 3850, haloPercent: 3
    }, { orbSpeed: [1750, 570], haloPercent: [12, 820], blend: [93, 490] }),
    make(stars, 'White Rapids', {
      distType: 'Disk in X-Z Plane', pattern: 'Mix Star Lines', ctrlFrames: 63,
      orbs: 720, radiusMax: 185, orbBias: 140, burstSpeed: 465, orbSpeed: 4600,
      hue: 200, wedge: 24, maxWedge: 75, twist: 0, whiteFloor: 18, haloPercent: 0
    }, { orbSpeed: [650, 410], roll: [153, 725], blend: [98, 550] }),
    make(stars, 'Autumn Constellations', {
      pattern: 'Mix Lines, Arcs, Sphere', orbs: 340, distType: 'Star Lines - 12',
      radiusMax: 340, radiusExp: 16, coreMult: 220, ctrlFrames: 162, burstSpeed: 255,
      hue: 16, hueFrames: 32000, wedge: 58, maxWedge: 95, twist: -12, haloPercent: 1
    }, { coreMult: [15, 790], orbSpeed: [2900, 940], roll: [100, 1200] }),
    make(stars, 'Violet Snow', {
      pattern: 'Spherical Shell', radiusMax: 130, radiusExp: 6, orbBias: 66,
      burstBias: 15, burstSpeed: 158, hue: 238, wedge: 54, maxWedge: 81, twist: 0, hueFrames: 24000,
      brightness: 60, whiteFloor: 12, ctrlFrames: 187, haloPercent: 0, blend: 91, diffusion: 19
    }, { coreMult: [650, 720], blend: [97, 1160], orbLife: [5200, 1420] }),
    make(stars, 'Starburst Cavalcade', {
      flyby: 0.29, pattern: 'Star Lines - 8', orbs: 530, radiusMax: 470, radiusExp: 28,
      burstSpeed: 330, orbSpeed: 4900, orbSpin: 95, hue: 40, wedge: 300,
      maxWedge: 150, ctrlFrames: 145, haloPercent: 0, orbLife: 4250, blend: 94
    }, { orbSpeed: [350, 390], coreMult: [270, 560], roll: [180, 1050] }),
    make(stars, 'Pearl Divers', {
      pattern: 'Globe Arcs - 4', distType: 'Disk in Y-Z Plane', orbs: 220, radiusMax: 430,
      burstSpeed: 280, radiusExp: 18, hue: 151, wedge: 42, maxWedge: 120,
      coreMult: 410, orbBias: 385, haloPercent: 8, orbSpin: 85, ctrlFrames: 125
    }, { coreMult: [80, 770], haloSpeed: [2400, 530], haloHueOff: [155, 910] }),

    // Halos and core crossings
    make(rings, 'Eclipse Season', {
      distType: 'Spherical Shell', orbs: 175, radiusMax: 390, haloPercent: 42,
      haloMult: 220, haloExp: 450, haloBright: 72, coreMult: 26, hue: 345,
      wedge: 46, maxWedge: 100, haloHueOff: 52, orbBias: 430, ctrlFrames: 148
    }, { haloPercent: [12, 630], haloSpeed: [3700, 440], haloHueOff: [190, 1100] }),
    make('Brilliant Pulsars', 'Green Flash', {
      orbs: 690, radiusMax: 455, radiusExp: 24, burstSpeed: 410, ctrlFrames: 215,
      hue: 123, hueFrames: 26000, orbWedge: 32, haloHueOff: 115, haloPercent: 5,
      haloMult: 280, whiteFloor: 11, bloom: 88, brightness: 46, splineBiasPts: 7
    }, { orbSpeed: [7800, 650], haloPercent: [1, 740], coreMult: [45, 960] }),
    make(rings, 'Bubble Chamber', {
      flyby: 0.58, distType: 'Spherical Shell', pattern: 'Spherical Shell', orbs: 440,
      radiusExp: 11, radiusMax: 260, haloPercent: 47, haloMult: 115, haloExp: 670,
      haloBright: 93, coreMult: 680, orbBias: 490, hue: 190, brightness: 36, blend: 91
    }, { haloSpeed: [2900, 350], coreMult: [70, 460], haloHueOff: [175, 860] }),
    make(rings, 'Double Suns', {
      distType: 'Disks in All Planes', pattern: 'Mix Globe Arcs', radiusMax: 490,
      orbs: 130, burstSpeed: 210, hue: 27, wedge: 20, maxWedge: 48, twist: 0,
      haloHueOff: 198, haloPercent: 22, haloMult: 245, haloBright: 74, whiteFloor: 9
    }, { haloPercent: [4, 510], orbSpeed: [5800, 670], haloSpeed: [3500, 590] }),
    make('Brilliant Pulsars', 'Crimson Giants', {
      pattern: 'Globe Arcs - 10', radiusMax: 770, radiusExp: 32, burstSpeed: 310,
      orbs: 190, ctrlFrames: 263, hue: 347, hueFrames: 50000, haloPercent: 3,
      orbWedge: 33, orbBias: 335, coreMult: 40, orbSpeed: 270, brightness: 38
    }, { coreMult: [370, 620], haloSpeed: [2900, 850], orbSpeed: [3400, 1150] }),
    make(rings, 'Halo Cascade', {
      distType: 'Star Lines - 8', pattern: 'Star Lines - 16', orbs: 850, radiusMax: 210,
      burstSpeed: 370, haloPercent: 35, haloMult: 360, haloBright: 60, haloExp: 265,
      ctrlFrames: 77, hue: 205, wedge: 300, maxWedge: 90, blend: 94, roll: 120
    }, { haloSpeed: [3800, 320], haloPercent: [6, 770], roll: [12, 730] }),

    // Spline filaments and plasma
    make(plasma, 'Solar Prominences', {
      orbs: 120, radiusMax: 1320, radiusExp: 28, splinePts: 18, splineArcs: 9,
      splineBiasPts: 24, hue: 8, hueFrames: 35000, wedge: 33, maxWedge: 66, twist: 0,
      orbWedge: 39, orbSpin: 60, brightness: 36, ctrlFrames: 145, blend: 97
    }, { coreMult: [560, 850], splineBiasSpeed: [82, 490], orbSpeed: [3900, 1270] }),
    make(plasma, 'Indigo Current', {
      distType: 'Disk in X-Z Plane', radiusMax: 1890, radiusExp: 16, splinePts: 14,
      splineBiasPts: 2, splineBiasExp: 3700, splineArcs: 2, orbSpin: 0, hue: 221,
      wedge: 28, maxWedge: 75, orbLife: 4400, ctrlFrames: 118, blend: 98, diffusion: 62
    }, { orbSpeed: [6400, 540], splineBiasSpeed: [3, 720], roll: [95, 1010] }),
    make(plasma, 'Dancing Electrons', {
      flyby: 0.44, orbs: 280, radiusMax: 435, radiusExp: 18, splinePts: 24,
      splineBiasPts: 46, splineBiasExp: 92, splineSteps: 370, splineArcs: 0, coreMult: 460,
      hue: 165, orbWedge: 155, orbSpin: 93, blend: 92, diffusion: 18, roll: 83
    }, { coreMult: [80, 450], splineBiasSpeed: [95, 530], orbLife: [4750, 970] }),
    make(plasma, 'Rose Nebula', {
      orbs: 83, radiusMax: 2230, radiusExp: 21, burstSpeed: 180, splinePts: 8,
      splineBiasPts: 5, splineSteps: 1330, splineArcs: 3, hue: 319, hueFrames: 23000,
      wedge: 40, maxWedge: 90, twist: 0, orbWedge: 65, blend: 98, diffusion: 86,
      ctrlFrames: 193, orbSpin: 40, brightness: 42, bloom: 87
    }, { orbSpeed: [300, 660], splineBiasSpeed: [8, 980], coreMult: [325, 1100] }),
    make(plasma, 'Spiral Clusters', {
      pattern: 'Mix All Patterns', orbs: 610, radiusMax: 430, radiusExp: 23,
      distType: 'Globe Arcs - 6', splinePts: 12, splineArcs: 7, orbSpin: 100,
      hue: 54, wedge: 245, maxWedge: 160, orbWedge: 92, ctrlFrames: 140, haloPercent: 4
    }, { orbSpeed: [5900, 690], roll: [145, 1150], haloPercent: [18, 960] }),
    make(plasma, 'Silken Lightning', {
      flyby: 0.5, orbs: 340, radiusMax: 940, splinePts: 78, splineArcs: 16,
      splineBiasPts: 13, splineBiasExp: 8900, splineSteps: 260, orbLife: 3820,
      hue: 193, wedge: 64, maxWedge: 140, orbWedge: 61, blend: 93, whiteFloor: 13,
      ctrlFrames: 161, brightness: 63, toneMode: 'Reinhard'
    }, { splineBiasSpeed: [89, 340], coreMult: [630, 720], blend: [98, 1100] }),

    // Axial fields
    make(axes, 'Emerald Express', {
      distType: 'Disk in Y-Z Plane', orbs: 670, radiusMax: 2450, radiusExp: 23,
      burstSpeed: 425, splineBiasPts: 1, orbSpeed: 8400, splineSteps: 1120,
      hue: 129, hueFrames: 18000, twist: 0, wedge: 20, maxWedge: 60, orbSpin: 0,
      roll: 15, ctrlFrames: 85, blend: 97
    }, { orbSpeed: [1900, 470], splineBiasSpeed: [23, 740], roll: [110, 1050] }),
    make(axes, 'Prismatic Faults', {
      orbs: 110, radiusMax: 3900, radiusExp: 16, splinePts: 7, splineBiasPts: 3,
      splineBiasExp: 38, orbSpin: 0, splineSteps: 460, orbLife: 4800, orbWedge: 165,
      wedge: 280, maxWedge: 60, hue: 294, coreMult: 190, blend: 94, brightness: 46
    }, { coreMult: [10, 340], orbSpeed: [9400, 630], roll: [160, 1160] }),
    make(axes, 'Copper Wire', {
      distType: 'Disks in All Planes', radiusMax: 1060, orbs: 460, radiusExp: 11,
      orbSpin: 0, splinePts: 15, splineBiasPts: 6, splineBiasExp: 5, splineSteps: 1820,
      hue: 19, wedge: 22, maxWedge: 62, twist: -8, hueFrames: 25000, ctrlFrames: 165,
      diffusion: 12, blend: 91, orbWedge: 16, orbSpeed: 930, brightness: 32
    }, { splineBiasSpeed: [32, 900], coreMult: [360, 1150], blend: [96, 830] }),
    make(axes, 'Polar Curtains', {
      distType: 'Disk in X-Z Plane', radiusMax: 3470, radiusExp: 26, orbs: 270,
      splineBiasPts: 2, splineBiasExp: 710, orbSpin: 3, hue: 170, wedge: 90,
      maxWedge: 145, orbSpeed: 6700, orbWedge: 75, blend: 98, diffusion: 71,
      splineSteps: 920, ctrlFrames: 145, brightness: 65
    }, { orbLife: [2450, 650], splineBiasSpeed: [19, 610], roll: [135, 1100] }),
    make(axes, 'Vanishing Points', {
      flyby: 0.33, radiusMax: 740, radiusExp: 15, orbs: 550, burstSpeed: 385,
      splineBiasPts: 5, splineSteps: 640, orbSpin: 0, orbSpeed: 5700, ctrlFrames: 122, brightness: 72,
      hue: 245, wedge: 84, maxWedge: 195, orbWedge: 80, blend: 95, diffusion: 25
    }, { orbSpeed: [950, 380], splineBiasSpeed: [45, 620], coreMult: [430, 970] }),
    make(axes, 'Radiant Lattice', {
      pattern: 'Star Lines - 8', distType: 'Star Lines - 8', orbs: 660, orbSpin: 0,
      radiusMax: 760, radiusExp: 21, burstBias: 17, burstSpeed: 365, hue: 37,
      wedge: 150, maxWedge: 300, orbSpeed: 4600, blend: 94, brightness: 42,
      ctrlFrames: 120, roll: 135
    }, { orbSpeed: [450, 680], coreMult: [390, 540], roll: [25, 1170] })
  ];
}
