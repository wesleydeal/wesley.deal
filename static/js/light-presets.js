import { classicVariations } from "./light-classics.js";
import { forms } from "./light-forms.js";
// Featured studies, original MBSS Light themes and Lab variations.
export const orbDistTypes = [
  "Spherical Shell",
  "Star Lines - 8",
  "Star Lines - 12",
  "Star Lines - 16",
  "Star Lines - 24",
  "Star Lines - 32",
  "Globe Arcs - 4",
  "Globe Arcs - 6",
  "Globe Arcs - 10",
  "Globe Arcs - 16",
  "Globe Arcs - 24",
  "Disk in X-Z Plane",
  "Disk in Y-Z Plane",
  "Disks in All Planes"
];

export const starPatterns = [
  "Spherical Shell",
  "Star Lines - 8",
  "Star Lines - 12",
  "Star Lines - 16",
  "Star Lines - 24",
  "Star Lines - 32",
  "Globe Arcs - 4",
  "Globe Arcs - 6",
  "Globe Arcs - 10",
  "Globe Arcs - 16",
  "Globe Arcs - 24",
  "Disk in X-Z Plane",
  "Disk in Y-Z Plane",
  "Disks in All Planes",
  "Mix Star Lines",
  "Mix Globe Arcs",
  "Mix Lines, Arcs",
  "Mix Lines, Arcs, Sphere",
  "Spline Patterns",
  "Mix All Patterns",
  "Galaxies",
  "Point Attractor",
  "Fractal IFS",
  "Pleated Silk",
  "Tidal Arms",
  "Coronal Loops",
  "Wound Torus",
  "Bell and Tendrils",
  ...Object.keys(forms)
];

export const colorSchemes = [
  "Orb Radius",
  "Orb Distance",
  "Orb Location"
];

export const presets = [
  {
    "name": "Aurora Ribbon",
    "group": "Featured",
    "blend": 96,
    "brightness": 23,
    "fade": 50,
    "bias": 85,
    "twist": -10,
    "wedge": 22,
    "maxWedge": 40,
    "wedgeFrames": 850,
    "hueFrames": 0,
    "hue": 142,
    "orbs": 1,
    "stars": 54000,
    "orbBias": 145,
    "orbLife": 3250,
    "orbWedge": 78,
    "orbSpeed": 130,
    "coreMult": 0,
    "radiusMax": 540,
    "radiusExp": 85,
    "pattern": "Pleated Silk",
    "burstFrames": 210,
    "burstSpeed": 102,
    "burstBias": 22,
    "visitOrbs": 3,
    "colorScheme": "Orb Radius",
    "distType": "Spherical Shell",
    "haloPercent": 0,
    "haloExp": 140,
    "haloBright": 30,
    "haloHueOff": 40,
    "haloMult": 180,
    "haloSpeed": 140,
    "splinePts": 14,
    "splineSteps": 320,
    "splineBiasPts": 18,
    "splineBiasExp": 6400,
    "splineBiasSpeed": 18,
    "splineArcs": 24,
    "ctrlVector": 2,
    "ctrlOrbs": 3,
    "ctrlFrames": 90,
    "roll": 32,
    "cycleProps": false,
    "cycles": [],
    "diffusion": 48,
    "swirl": 0,
    "drag": 12,
    "orbSpin": 0,
    "bloom": 76,
    "veil": 14,
    "grain": 8,
    "whiteFloor": 2,
    "depthFog": 44,
    "toneMode": "Reinhard",
    "blendMode": "Additive",
    "symmetry": "Single"
  },
  {
    "name": "Spiral Nursery",
    "group": "Featured",
    "blend": 94,
    "brightness": 30,
    "fade": 50,
    "bias": 85,
    "twist": -10,
    "wedge": 22,
    "maxWedge": 40,
    "wedgeFrames": 850,
    "hueFrames": 0,
    "hue": 216,
    "orbs": 1,
    "stars": 54000,
    "orbBias": 145,
    "orbLife": 3250,
    "orbWedge": 108,
    "orbSpeed": 185,
    "coreMult": 0,
    "radiusMax": 540,
    "radiusExp": 85,
    "pattern": "Tidal Arms",
    "burstFrames": 210,
    "burstSpeed": 102,
    "burstBias": 22,
    "visitOrbs": 3,
    "colorScheme": "Orb Radius",
    "distType": "Disk in X-Z Plane",
    "haloPercent": 0,
    "haloExp": 140,
    "haloBright": 30,
    "haloHueOff": 150,
    "haloMult": 180,
    "haloSpeed": 200,
    "splinePts": 16,
    "splineSteps": 400,
    "splineBiasPts": 12,
    "splineBiasExp": 8800,
    "splineBiasSpeed": 10,
    "splineArcs": 0,
    "ctrlVector": 2,
    "ctrlOrbs": 3,
    "ctrlFrames": 90,
    "roll": 32,
    "cycleProps": false,
    "cycles": [],
    "diffusion": 48,
    "swirl": 0,
    "drag": 12,
    "orbSpin": 0,
    "bloom": 76,
    "veil": 14,
    "grain": 8,
    "whiteFloor": 2,
    "depthFog": 44,
    "toneMode": "Reinhard",
    "blendMode": "Additive",
    "symmetry": "Single"
  },
  {
    "name": "Solar Corona",
    "group": "Featured",
    "blend": 95,
    "brightness": 23,
    "fade": 50,
    "bias": 85,
    "twist": -10,
    "wedge": 22,
    "maxWedge": 40,
    "wedgeFrames": 850,
    "hueFrames": 0,
    "hue": 346,
    "orbs": 1,
    "stars": 54000,
    "orbBias": 145,
    "orbLife": 3250,
    "orbWedge": 62,
    "orbSpeed": 260,
    "coreMult": 0,
    "radiusMax": 540,
    "radiusExp": 85,
    "pattern": "Coronal Loops",
    "burstFrames": 210,
    "burstSpeed": 102,
    "burstBias": 22,
    "visitOrbs": 3,
    "colorScheme": "Orb Radius",
    "distType": "Spherical Shell",
    "haloPercent": 0,
    "haloExp": 180,
    "haloBright": 45,
    "haloHueOff": 28,
    "haloMult": 260,
    "haloSpeed": 280,
    "splinePts": 8,
    "splineSteps": 1500,
    "splineBiasPts": 12,
    "splineBiasExp": 1000,
    "splineBiasSpeed": 15,
    "splineArcs": 0,
    "ctrlVector": 2,
    "ctrlOrbs": 3,
    "ctrlFrames": 90,
    "roll": 32,
    "cycleProps": false,
    "cycles": [],
    "diffusion": 48,
    "swirl": 0,
    "drag": 12,
    "orbSpin": 0,
    "bloom": 76,
    "veil": 14,
    "grain": 8,
    "whiteFloor": 2,
    "depthFog": 44,
    "toneMode": "Reinhard",
    "blendMode": "Additive",
    "symmetry": "Single"
  },
  {
    "name": "Laser Spirograph",
    "group": "Featured",
    "blend": 93,
    "brightness": 18,
    "fade": 50,
    "bias": 85,
    "twist": -10,
    "wedge": 22,
    "maxWedge": 40,
    "wedgeFrames": 850,
    "hueFrames": 0,
    "hue": 252,
    "orbs": 1,
    "stars": 54000,
    "orbBias": 145,
    "orbLife": 3250,
    "orbWedge": 78,
    "orbSpeed": 110,
    "coreMult": 0,
    "radiusMax": 540,
    "radiusExp": 85,
    "pattern": "Wound Torus",
    "burstFrames": 210,
    "burstSpeed": 102,
    "burstBias": 22,
    "visitOrbs": 3,
    "colorScheme": "Orb Radius",
    "distType": "Globe Arcs - 16",
    "haloPercent": 0,
    "haloExp": 140,
    "haloBright": 30,
    "haloHueOff": 30,
    "haloMult": 200,
    "haloSpeed": 300,
    "splinePts": 16,
    "splineSteps": 420,
    "splineBiasPts": 20,
    "splineBiasExp": 8200,
    "splineBiasSpeed": 14,
    "splineArcs": 18,
    "ctrlVector": 2,
    "ctrlOrbs": 3,
    "ctrlFrames": 90,
    "roll": 32,
    "cycleProps": false,
    "cycles": [],
    "diffusion": 48,
    "swirl": 0,
    "drag": 12,
    "orbSpin": 0,
    "symmetry": "Single",
    "bloom": 76,
    "veil": 14,
    "grain": 8,
    "whiteFloor": 2,
    "depthFog": 44,
    "toneMode": "Reinhard",
    "blendMode": "Additive"
  },
  {
    "name": "Velvet Bioluminescence",
    "group": "Featured",
    "blend": 97,
    "brightness": 27,
    "fade": 50,
    "bias": 85,
    "twist": -10,
    "wedge": 22,
    "maxWedge": 40,
    "wedgeFrames": 850,
    "hueFrames": 0,
    "hue": 162,
    "orbs": 1,
    "stars": 54000,
    "orbBias": 145,
    "orbLife": 3250,
    "orbWedge": 54,
    "orbSpeed": 160,
    "coreMult": 0,
    "radiusMax": 540,
    "radiusExp": 85,
    "pattern": "Bell and Tendrils",
    "burstFrames": 210,
    "burstSpeed": 102,
    "burstBias": 22,
    "visitOrbs": 3,
    "colorScheme": "Orb Radius",
    "distType": "Spherical Shell",
    "haloPercent": 0,
    "haloExp": 150,
    "haloBright": 30,
    "haloHueOff": 60,
    "haloMult": 240,
    "haloSpeed": 120,
    "splinePts": 8,
    "splineSteps": 1500,
    "splineBiasPts": 12,
    "splineBiasExp": 1000,
    "splineBiasSpeed": 15,
    "splineArcs": 0,
    "ctrlVector": 2,
    "ctrlOrbs": 3,
    "ctrlFrames": 90,
    "roll": 32,
    "cycleProps": false,
    "cycles": [],
    "diffusion": 48,
    "swirl": 0,
    "drag": 12,
    "orbSpin": 0,
    "bloom": 76,
    "veil": 14,
    "grain": 8,
    "whiteFloor": 2,
    "depthFog": 44,
    "toneMode": "Reinhard",
    "blendMode": "Additive",
    "symmetry": "Single"
  },
  {
    "name": "Light",
    "group": "Original MBSS Light",
    "blend": 96,
    "brightness": 100,
    "fade": 25,
    "bias": 200,
    "twist": 45,
    "wedge": 100,
    "maxWedge": 150,
    "wedgeFrames": 7200,
    "hueFrames": 30000,
    "hue": 235,
    "orbs": 750,
    "stars": 60000,
    "orbBias": 200,
    "orbLife": 3000,
    "orbWedge": 30,
    "orbSpeed": 750,
    "coreMult": 100,
    "radiusMax": 400,
    "radiusExp": 30,
    "pattern": "Mix All Patterns",
    "burstFrames": 400,
    "burstSpeed": 250,
    "burstBias": 50,
    "visitOrbs": 15,
    "colorScheme": "Orb Location",
    "distType": "Spherical Shell",
    "haloPercent": 3,
    "haloExp": 140,
    "haloBright": 30,
    "haloHueOff": 30,
    "haloMult": 150,
    "haloSpeed": 200,
    "splinePts": 16,
    "splineSteps": 400,
    "splineBiasPts": 12,
    "splineBiasExp": 8800,
    "splineBiasSpeed": 10,
    "splineArcs": 0,
    "ctrlVector": 3,
    "ctrlOrbs": 4,
    "ctrlFrames": 400,
    "roll": 15,
    "cycleProps": true,
    "cycles": [
      [
        3000,
        3000,
        6000
      ],
      [
        100,
        100,
        6000
      ],
      [
        400,
        1000,
        9600
      ],
      [
        200,
        25,
        17500
      ],
      [
        2,
        3,
        16000
      ],
      [
        30,
        30,
        6000
      ],
      [
        30,
        30,
        4200
      ],
      [
        250,
        150,
        9200
      ],
      [
        7000,
        9999,
        12500
      ],
      [
        15,
        5,
        13600
      ],
      [
        15,
        5,
        8500
      ],
      [
        96,
        96,
        6000
      ]
    ]
  },
  {
    "name": "Oscillating Halos",
    "group": "Original MBSS Light",
    "blend": 96,
    "brightness": 100,
    "fade": 20,
    "bias": 200,
    "twist": 30,
    "wedge": 150,
    "maxWedge": 240,
    "wedgeFrames": 5000,
    "hueFrames": 21000,
    "hue": 300,
    "orbs": 600,
    "stars": 50000,
    "orbBias": 240,
    "orbLife": 3000,
    "orbWedge": 45,
    "orbSpeed": 1000,
    "coreMult": 0,
    "radiusMax": 300,
    "radiusExp": 25,
    "pattern": "Mix Lines, Arcs, Sphere",
    "burstFrames": 300,
    "burstSpeed": 250,
    "burstBias": 25,
    "visitOrbs": 8,
    "colorScheme": "Orb Location",
    "distType": "Star Lines - 24",
    "haloPercent": 10,
    "haloExp": 140,
    "haloBright": 25,
    "haloHueOff": 30,
    "haloMult": 170,
    "haloSpeed": 500,
    "splinePts": 8,
    "splineSteps": 1500,
    "splineBiasPts": 12,
    "splineBiasExp": 1000,
    "splineBiasSpeed": 15,
    "splineArcs": 0,
    "ctrlVector": 3,
    "ctrlOrbs": 4,
    "ctrlFrames": 250,
    "roll": 15,
    "cycleProps": true,
    "cycles": [
      [
        3000,
        3000,
        4500
      ],
      [
        75,
        90,
        3600
      ],
      [
        900,
        1200,
        6000
      ],
      [
        0,
        0,
        6000
      ],
      [
        5,
        50,
        2410
      ],
      [
        40,
        15,
        4805
      ],
      [
        15,
        90,
        7200
      ],
      [
        75,
        2000,
        2400
      ],
      [
        2500,
        2500,
        6000
      ],
      [
        25,
        25,
        6000
      ],
      [
        15,
        75,
        7200
      ],
      [
        95,
        99,
        9600
      ]
    ]
  },
  {
    "name": "Fast Forward",
    "group": "Original MBSS Light",
    "blend": 95,
    "brightness": 100,
    "fade": 20,
    "bias": 220,
    "twist": 30,
    "wedge": 120,
    "maxWedge": 180,
    "wedgeFrames": 6000,
    "hueFrames": 7500,
    "hue": 270,
    "orbs": 500,
    "stars": 50000,
    "orbBias": 275,
    "orbLife": 3000,
    "orbWedge": 15,
    "orbSpeed": 1000,
    "coreMult": 0,
    "radiusMax": 400,
    "radiusExp": 25,
    "pattern": "Mix Lines, Arcs, Sphere",
    "burstFrames": 100,
    "burstSpeed": 500,
    "burstBias": 25,
    "visitOrbs": 20,
    "colorScheme": "Orb Location",
    "distType": "Spherical Shell",
    "haloPercent": 7,
    "haloExp": 140,
    "haloBright": 25,
    "haloHueOff": 30,
    "haloMult": 180,
    "haloSpeed": 500,
    "splinePts": 8,
    "splineSteps": 1500,
    "splineBiasPts": 12,
    "splineBiasExp": 1000,
    "splineBiasSpeed": 15,
    "splineArcs": 0,
    "ctrlVector": 3,
    "ctrlOrbs": 2,
    "ctrlFrames": 80,
    "roll": 100,
    "cycleProps": true,
    "cycles": [
      [
        3000,
        3000,
        6000
      ],
      [
        90,
        90,
        6000
      ],
      [
        1000,
        1000,
        6000
      ],
      [
        0,
        0,
        6000
      ],
      [
        7,
        7,
        6000
      ],
      [
        25,
        25,
        6000
      ],
      [
        30,
        30,
        6000
      ],
      [
        500,
        500,
        6000
      ],
      [
        2500,
        2500,
        6000
      ],
      [
        25,
        25,
        6000
      ],
      [
        100,
        500,
        6000
      ],
      [
        95,
        95,
        6000
      ]
    ]
  },
  {
    "name": "Serenity",
    "group": "Original MBSS Light",
    "blend": 98,
    "brightness": 100,
    "fade": 20,
    "bias": 225,
    "twist": 30,
    "wedge": 120,
    "maxWedge": 145,
    "wedgeFrames": 6000,
    "hueFrames": 25000,
    "hue": 270,
    "orbs": 400,
    "stars": 60000,
    "orbBias": 275,
    "orbLife": 3000,
    "orbWedge": 30,
    "orbSpeed": 200,
    "coreMult": 0,
    "radiusMax": 300,
    "radiusExp": 25,
    "pattern": "Mix Lines, Arcs, Sphere",
    "burstFrames": 800,
    "burstSpeed": 40,
    "burstBias": 50,
    "visitOrbs": 10,
    "colorScheme": "Orb Location",
    "distType": "Spherical Shell",
    "haloPercent": 10,
    "haloExp": 150,
    "haloBright": 30,
    "haloHueOff": 15,
    "haloMult": 160,
    "haloSpeed": 25,
    "splinePts": 8,
    "splineSteps": 1500,
    "splineBiasPts": 12,
    "splineBiasExp": 1000,
    "splineBiasSpeed": 15,
    "splineArcs": 0,
    "ctrlVector": 3,
    "ctrlOrbs": 4,
    "ctrlFrames": 850,
    "roll": 10,
    "cycleProps": true,
    "cycles": [
      [
        3000,
        3000,
        6000
      ],
      [
        100,
        100,
        6000
      ],
      [
        200,
        300,
        6000
      ],
      [
        0,
        0,
        6000
      ],
      [
        5,
        10,
        6000
      ],
      [
        45,
        30,
        6000
      ],
      [
        15,
        15,
        6000
      ],
      [
        50,
        25,
        6000
      ],
      [
        2500,
        2500,
        6000
      ],
      [
        25,
        25,
        6000
      ],
      [
        20,
        10,
        9000
      ],
      [
        98,
        98,
        6000
      ]
    ]
  },
  {
    "name": "Fire Burst",
    "group": "Original MBSS Light",
    "blend": 96,
    "brightness": 100,
    "fade": 20,
    "bias": 200,
    "twist": 30,
    "wedge": 200,
    "maxWedge": 200,
    "wedgeFrames": 1,
    "hueFrames": 32000,
    "hue": 345,
    "orbs": 999,
    "stars": 55000,
    "orbBias": 225,
    "orbLife": 2750,
    "orbWedge": 25,
    "orbSpeed": 100,
    "coreMult": 0,
    "radiusMax": 115,
    "radiusExp": 10,
    "pattern": "Mix Globe Arcs",
    "burstFrames": 350,
    "burstSpeed": 250,
    "burstBias": 100,
    "visitOrbs": 12,
    "colorScheme": "Orb Distance",
    "distType": "Spherical Shell",
    "haloPercent": 5,
    "haloExp": 150,
    "haloBright": 30,
    "haloHueOff": 20,
    "haloMult": 160,
    "haloSpeed": 10,
    "splinePts": 8,
    "splineSteps": 1500,
    "splineBiasPts": 12,
    "splineBiasExp": 1000,
    "splineBiasSpeed": 15,
    "splineArcs": 0,
    "ctrlVector": 3,
    "ctrlOrbs": 4,
    "ctrlFrames": 400,
    "roll": 30,
    "cycleProps": false,
    "cycles": [
      [
        3000,
        3000,
        6000
      ],
      [
        100,
        100,
        6000
      ],
      [
        200,
        300,
        6000
      ],
      [
        0,
        0,
        6000
      ],
      [
        5,
        10,
        6000
      ],
      [
        45,
        30,
        6000
      ],
      [
        15,
        15,
        6000
      ],
      [
        50,
        25,
        6000
      ],
      [
        2500,
        2500,
        6000
      ],
      [
        25,
        25,
        6000
      ],
      [
        20,
        10,
        9000
      ],
      [
        98,
        98,
        6000
      ]
    ]
  },
  {
    "name": "Sphere Worlds",
    "group": "Original MBSS Light",
    "blend": 94,
    "brightness": 90,
    "fade": 20,
    "bias": 120,
    "twist": 30,
    "wedge": 120,
    "maxWedge": 270,
    "wedgeFrames": 3000,
    "hueFrames": 5000,
    "hue": 270,
    "orbs": 150,
    "stars": 55000,
    "orbBias": 150,
    "orbLife": 2500,
    "orbWedge": 0,
    "orbSpeed": 750,
    "coreMult": 500,
    "radiusMax": 400,
    "radiusExp": 25,
    "pattern": "Mix Lines, Arcs, Sphere",
    "burstFrames": 300,
    "burstSpeed": 200,
    "burstBias": 25,
    "visitOrbs": 12,
    "colorScheme": "Orb Location",
    "distType": "Spherical Shell",
    "haloPercent": 0,
    "haloExp": 140,
    "haloBright": 25,
    "haloHueOff": 30,
    "haloMult": 180,
    "haloSpeed": 250,
    "splinePts": 8,
    "splineSteps": 1500,
    "splineBiasPts": 12,
    "splineBiasExp": 1000,
    "splineBiasSpeed": 15,
    "splineArcs": 0,
    "ctrlVector": 2,
    "ctrlOrbs": 4,
    "ctrlFrames": 450,
    "roll": 25,
    "cycleProps": true,
    "cycles": [
      [
        2500,
        3000,
        3050
      ],
      [
        75,
        75,
        6000
      ],
      [
        500,
        2500,
        6000
      ],
      [
        1500,
        500,
        6125
      ],
      [
        0,
        0,
        6000
      ],
      [
        25,
        25,
        6000
      ],
      [
        30,
        30,
        6000
      ],
      [
        250,
        250,
        6000
      ],
      [
        2500,
        2500,
        6000
      ],
      [
        25,
        25,
        6000
      ],
      [
        25,
        40,
        9000
      ],
      [
        94,
        97,
        7500
      ]
    ]
  },
  {
    "name": "Light Plane",
    "group": "Original MBSS Light",
    "blend": 96,
    "brightness": 100,
    "fade": 20,
    "bias": 275,
    "twist": 30,
    "wedge": 150,
    "maxWedge": 210,
    "wedgeFrames": 2700,
    "hueFrames": 7200,
    "hue": 290,
    "orbs": 500,
    "stars": 60000,
    "orbBias": 320,
    "orbLife": 2750,
    "orbWedge": 25,
    "orbSpeed": 250,
    "coreMult": 0,
    "radiusMax": 150,
    "radiusExp": 40,
    "pattern": "Mix Lines, Arcs, Sphere",
    "burstFrames": 300,
    "burstSpeed": 200,
    "burstBias": 25,
    "visitOrbs": 10,
    "colorScheme": "Orb Location",
    "distType": "Disk in X-Z Plane",
    "haloPercent": 6,
    "haloExp": 150,
    "haloBright": 25,
    "haloHueOff": 15,
    "haloMult": 170,
    "haloSpeed": 75,
    "splinePts": 8,
    "splineSteps": 1500,
    "splineBiasPts": 12,
    "splineBiasExp": 1000,
    "splineBiasSpeed": 15,
    "splineArcs": 0,
    "ctrlVector": 3,
    "ctrlOrbs": 3,
    "ctrlFrames": 450,
    "roll": 75,
    "cycleProps": true,
    "cycles": [
      [
        2750,
        3000,
        7200
      ],
      [
        100,
        100,
        6000
      ],
      [
        250,
        250,
        6000
      ],
      [
        0,
        0,
        6000
      ],
      [
        4,
        3,
        9000
      ],
      [
        25,
        25,
        6000
      ],
      [
        10,
        25,
        8500
      ],
      [
        75,
        75,
        6000
      ],
      [
        2500,
        2500,
        6000
      ],
      [
        25,
        25,
        6000
      ],
      [
        150,
        30,
        12500
      ],
      [
        96,
        96,
        6000
      ]
    ]
  },
  {
    "name": "Radial Structure",
    "group": "Original MBSS Light",
    "blend": 97,
    "brightness": 100,
    "fade": 20,
    "bias": 225,
    "twist": 30,
    "wedge": 120,
    "maxWedge": 240,
    "wedgeFrames": 10000,
    "hueFrames": 44000,
    "hue": 320,
    "orbs": 800,
    "stars": 60000,
    "orbBias": 240,
    "orbLife": 2850,
    "orbWedge": 30,
    "orbSpeed": 100,
    "coreMult": 0,
    "radiusMax": 200,
    "radiusExp": 10,
    "pattern": "Mix Lines, Arcs, Sphere",
    "burstFrames": 300,
    "burstSpeed": 200,
    "burstBias": 75,
    "visitOrbs": 12,
    "colorScheme": "Orb Location",
    "distType": "Star Lines - 8",
    "haloPercent": 8,
    "haloExp": 200,
    "haloBright": 20,
    "haloHueOff": 15,
    "haloMult": 180,
    "haloSpeed": 25,
    "splinePts": 8,
    "splineSteps": 1500,
    "splineBiasPts": 12,
    "splineBiasExp": 1000,
    "splineBiasSpeed": 15,
    "splineArcs": 0,
    "ctrlVector": 4,
    "ctrlOrbs": 9,
    "ctrlFrames": 180,
    "roll": 30,
    "cycleProps": true,
    "cycles": [
      [
        2850,
        2850,
        6000
      ],
      [
        100,
        100,
        6000
      ],
      [
        50,
        250,
        6000
      ],
      [
        0,
        0,
        6000
      ],
      [
        6,
        6,
        6000
      ],
      [
        20,
        20,
        6000
      ],
      [
        15,
        15,
        6000
      ],
      [
        125,
        25,
        6000
      ],
      [
        2500,
        2500,
        6000
      ],
      [
        25,
        25,
        6000
      ],
      [
        15,
        45,
        11500
      ],
      [
        97,
        97,
        6000
      ]
    ]
  },
  {
    "name": "Spherical Shell",
    "group": "Original MBSS Light",
    "blend": 95,
    "brightness": 100,
    "fade": 20,
    "bias": 220,
    "twist": 45,
    "wedge": 120,
    "maxWedge": 120,
    "wedgeFrames": 1,
    "hueFrames": 40000,
    "hue": 265,
    "orbs": 999,
    "stars": 60000,
    "orbBias": 300,
    "orbLife": 2800,
    "orbWedge": 45,
    "orbSpeed": 100,
    "coreMult": 0,
    "radiusMax": 100,
    "radiusExp": 20,
    "pattern": "Spherical Shell",
    "burstFrames": 125,
    "burstSpeed": 100,
    "burstBias": 0,
    "visitOrbs": 10,
    "colorScheme": "Orb Location",
    "distType": "Spherical Shell",
    "haloPercent": 6,
    "haloExp": 170,
    "haloBright": 35,
    "haloHueOff": 20,
    "haloMult": 130,
    "haloSpeed": 20,
    "splinePts": 8,
    "splineSteps": 1500,
    "splineBiasPts": 12,
    "splineBiasExp": 1000,
    "splineBiasSpeed": 15,
    "splineArcs": 0,
    "ctrlVector": 3,
    "ctrlOrbs": 3,
    "ctrlFrames": 600,
    "roll": 35,
    "cycleProps": true,
    "cycles": [
      [
        2800,
        2800,
        6000
      ],
      [
        100,
        90,
        4900
      ],
      [
        225,
        125,
        7300
      ],
      [
        0,
        0,
        6000
      ],
      [
        5,
        3,
        7500
      ],
      [
        40,
        20,
        4800
      ],
      [
        20,
        20,
        6000
      ],
      [
        20,
        40,
        7200
      ],
      [
        2500,
        2500,
        6000
      ],
      [
        25,
        25,
        6000
      ],
      [
        40,
        15,
        6000
      ],
      [
        95,
        95,
        6000
      ]
    ]
  },
  {
    "name": "Bright Celestial Light",
    "group": "Original MBSS Light",
    "blend": 98,
    "brightness": 100,
    "fade": 20,
    "bias": 250,
    "twist": 30,
    "wedge": 180,
    "maxWedge": 180,
    "wedgeFrames": 1,
    "hueFrames": 80000,
    "hue": 270,
    "orbs": 500,
    "stars": 67500,
    "orbBias": 250,
    "orbLife": 3750,
    "orbWedge": 15,
    "orbSpeed": 150,
    "coreMult": 0,
    "radiusMax": 250,
    "radiusExp": 30,
    "pattern": "Mix Lines, Arcs, Sphere",
    "burstFrames": 300,
    "burstSpeed": 100,
    "burstBias": 75,
    "visitOrbs": 12,
    "colorScheme": "Orb Location",
    "distType": "Spherical Shell",
    "haloPercent": 7,
    "haloExp": 140,
    "haloBright": 35,
    "haloHueOff": 20,
    "haloMult": 200,
    "haloSpeed": 100,
    "splinePts": 8,
    "splineSteps": 1500,
    "splineBiasPts": 12,
    "splineBiasExp": 1000,
    "splineBiasSpeed": 15,
    "splineArcs": 0,
    "ctrlVector": 3,
    "ctrlOrbs": 4,
    "ctrlFrames": 600,
    "roll": 25,
    "cycleProps": true,
    "cycles": [
      [
        3750,
        3750,
        6000
      ],
      [
        95,
        100,
        9000
      ],
      [
        150,
        360,
        4800
      ],
      [
        0,
        0,
        6000
      ],
      [
        3,
        5,
        6000
      ],
      [
        35,
        35,
        6000
      ],
      [
        20,
        20,
        6000
      ],
      [
        200,
        50,
        6000
      ],
      [
        2500,
        2500,
        6000
      ],
      [
        25,
        25,
        6000
      ],
      [
        10,
        40,
        12000
      ],
      [
        97,
        99,
        7200
      ]
    ]
  },
  {
    "name": "Spline Electric Filament",
    "group": "Original MBSS Light",
    "blend": 96,
    "brightness": 100,
    "fade": 20,
    "bias": 220,
    "twist": 30,
    "wedge": 120,
    "maxWedge": 180,
    "wedgeFrames": 6000,
    "hueFrames": 25000,
    "hue": 270,
    "orbs": 300,
    "stars": 60000,
    "orbBias": 200,
    "orbLife": 3000,
    "orbWedge": 30,
    "orbSpeed": 500,
    "coreMult": 360,
    "radiusMax": 250,
    "radiusExp": 25,
    "pattern": "Spline Patterns",
    "burstFrames": 300,
    "burstSpeed": 200,
    "burstBias": 30,
    "visitOrbs": 12,
    "colorScheme": "Orb Location",
    "distType": "Spherical Shell",
    "haloPercent": 0,
    "haloExp": 140,
    "haloBright": 35,
    "haloHueOff": 20,
    "haloMult": 150,
    "haloSpeed": 175,
    "splinePts": 20,
    "splineSteps": 300,
    "splineBiasPts": 10,
    "splineBiasExp": 8000,
    "splineBiasSpeed": 10,
    "splineArcs": 0,
    "ctrlVector": 3,
    "ctrlOrbs": 4,
    "ctrlFrames": 400,
    "roll": 15,
    "cycleProps": true,
    "cycles": [
      [
        3000,
        3000,
        5700
      ],
      [
        80,
        90,
        6700
      ],
      [
        300,
        1000,
        7700
      ],
      [
        125,
        500,
        4900
      ],
      [
        0,
        0,
        9000
      ],
      [
        35,
        35,
        6000
      ],
      [
        20,
        30,
        4200
      ],
      [
        250,
        150,
        9200
      ],
      [
        9999,
        9999,
        6000
      ],
      [
        10,
        10,
        6000
      ],
      [
        15,
        15,
        6000
      ],
      [
        96,
        96,
        6000
      ]
    ]
  },
  {
    "name": "Flying Bias Points",
    "group": "Original MBSS Light",
    "blend": 96,
    "brightness": 100,
    "fade": 20,
    "bias": 200,
    "twist": 30,
    "wedge": 100,
    "maxWedge": 150,
    "wedgeFrames": 6000,
    "hueFrames": 25000,
    "hue": 315,
    "orbs": 450,
    "stars": 60000,
    "orbBias": 200,
    "orbLife": 3000,
    "orbWedge": 45,
    "orbSpeed": 500,
    "coreMult": 150,
    "radiusMax": 320,
    "radiusExp": 30,
    "pattern": "Spline Patterns",
    "burstFrames": 300,
    "burstSpeed": 250,
    "burstBias": 30,
    "visitOrbs": 10,
    "colorScheme": "Orb Location",
    "distType": "Spherical Shell",
    "haloPercent": 2,
    "haloExp": 140,
    "haloBright": 35,
    "haloHueOff": 20,
    "haloMult": 175,
    "haloSpeed": 175,
    "splinePts": 16,
    "splineSteps": 1500,
    "splineBiasPts": 40,
    "splineBiasExp": 200,
    "splineBiasSpeed": 25,
    "splineArcs": 0,
    "ctrlVector": 3,
    "ctrlOrbs": 4,
    "ctrlFrames": 400,
    "roll": 15,
    "cycleProps": true,
    "cycles": [
      [
        3000,
        3000,
        5700
      ],
      [
        80,
        90,
        6700
      ],
      [
        300,
        1000,
        7700
      ],
      [
        75,
        225,
        4900
      ],
      [
        0,
        4,
        9000
      ],
      [
        35,
        35,
        6000
      ],
      [
        20,
        30,
        4200
      ],
      [
        250,
        150,
        9200
      ],
      [
        25,
        250,
        4400
      ],
      [
        60,
        15,
        4800
      ],
      [
        15,
        15,
        6000
      ],
      [
        96,
        96,
        6000
      ]
    ]
  },
  {
    "name": "Interlaced Spirals",
    "group": "Original MBSS Light",
    "blend": 94,
    "brightness": 100,
    "fade": 20,
    "bias": 200,
    "twist": 30,
    "wedge": 90,
    "maxWedge": 180,
    "wedgeFrames": 12500,
    "hueFrames": 25000,
    "hue": 270,
    "orbs": 300,
    "stars": 60000,
    "orbBias": 250,
    "orbLife": 3000,
    "orbWedge": 60,
    "orbSpeed": 5000,
    "coreMult": 250,
    "radiusMax": 300,
    "radiusExp": 25,
    "pattern": "Spline Patterns",
    "burstFrames": 250,
    "burstSpeed": 300,
    "burstBias": 25,
    "visitOrbs": 10,
    "colorScheme": "Orb Location",
    "distType": "Spherical Shell",
    "haloPercent": 0,
    "haloExp": 140,
    "haloBright": 30,
    "haloHueOff": 30,
    "haloMult": 200,
    "haloSpeed": 300,
    "splinePts": 12,
    "splineSteps": 3000,
    "splineBiasPts": 80,
    "splineBiasExp": 100,
    "splineBiasSpeed": 25,
    "splineArcs": 0,
    "ctrlVector": 3,
    "ctrlOrbs": 4,
    "ctrlFrames": 400,
    "roll": 15,
    "cycleProps": true,
    "cycles": [
      [
        3000,
        3000,
        6000
      ],
      [
        90,
        90,
        6000
      ],
      [
        5000,
        5000,
        6000
      ],
      [
        300,
        30,
        9000
      ],
      [
        0,
        4,
        7200
      ],
      [
        25,
        35,
        6000
      ],
      [
        30,
        30,
        6000
      ],
      [
        250,
        500,
        8000
      ],
      [
        75,
        300,
        1800
      ],
      [
        20,
        30,
        19200
      ],
      [
        15,
        30,
        25000
      ],
      [
        94,
        94,
        6000
      ]
    ]
  },
  {
    "name": "Starwave Filaments",
    "group": "Original MBSS Light",
    "blend": 96,
    "brightness": 100,
    "fade": 20,
    "bias": 200,
    "twist": 30,
    "wedge": 150,
    "maxWedge": 275,
    "wedgeFrames": 6000,
    "hueFrames": 25000,
    "hue": 180,
    "orbs": 500,
    "stars": 60000,
    "orbBias": 180,
    "orbLife": 3000,
    "orbWedge": 20,
    "orbSpeed": 500,
    "coreMult": 120,
    "radiusMax": 300,
    "radiusExp": 30,
    "pattern": "Spline Patterns",
    "burstFrames": 500,
    "burstSpeed": 200,
    "burstBias": 50,
    "visitOrbs": 12,
    "colorScheme": "Orb Distance",
    "distType": "Star Lines - 12",
    "haloPercent": 0,
    "haloExp": 140,
    "haloBright": 30,
    "haloHueOff": 30,
    "haloMult": 200,
    "haloSpeed": 300,
    "splinePts": 40,
    "splineSteps": 1000,
    "splineBiasPts": 50,
    "splineBiasExp": 5000,
    "splineBiasSpeed": 10,
    "splineArcs": 0,
    "ctrlVector": 3,
    "ctrlOrbs": 6,
    "ctrlFrames": 400,
    "roll": 35,
    "cycleProps": true,
    "cycles": [
      [
        3000,
        3000,
        6000
      ],
      [
        90,
        90,
        6000
      ],
      [
        5000,
        5000,
        6000
      ],
      [
        300,
        30,
        9000
      ],
      [
        0,
        4,
        7500
      ],
      [
        35,
        25,
        6000
      ],
      [
        30,
        30,
        6000
      ],
      [
        250,
        500,
        8000
      ],
      [
        75,
        300,
        1800
      ],
      [
        20,
        30,
        18000
      ],
      [
        15,
        30,
        21500
      ],
      [
        96,
        96,
        6000
      ]
    ]
  },
  {
    "name": "Splines in Disk Distribution",
    "group": "Original MBSS Light",
    "blend": 97,
    "brightness": 100,
    "fade": 20,
    "bias": 180,
    "twist": 30,
    "wedge": 75,
    "maxWedge": 160,
    "wedgeFrames": 7200,
    "hueFrames": 24000,
    "hue": 235,
    "orbs": 800,
    "stars": 50000,
    "orbBias": 160,
    "orbLife": 3000,
    "orbWedge": 30,
    "orbSpeed": 2000,
    "coreMult": 225,
    "radiusMax": 400,
    "radiusExp": 30,
    "pattern": "Spline Patterns",
    "burstFrames": 600,
    "burstSpeed": 250,
    "burstBias": 15,
    "visitOrbs": 12,
    "colorScheme": "Orb Location",
    "distType": "Disks in All Planes",
    "haloPercent": 5,
    "haloExp": 140,
    "haloBright": 25,
    "haloHueOff": 30,
    "haloMult": 225,
    "haloSpeed": 120,
    "splinePts": 16,
    "splineSteps": 1250,
    "splineBiasPts": 80,
    "splineBiasExp": 6000,
    "splineBiasSpeed": 15,
    "splineArcs": 0,
    "ctrlVector": 3,
    "ctrlOrbs": 4,
    "ctrlFrames": 300,
    "roll": 15,
    "cycleProps": true,
    "cycles": [
      [
        1360,
        2150,
        6000
      ],
      [
        85,
        90,
        7500
      ],
      [
        2400,
        1600,
        7200
      ],
      [
        75,
        25,
        5100
      ],
      [
        0,
        0,
        6000
      ],
      [
        30,
        30,
        6000
      ],
      [
        30,
        30,
        6000
      ],
      [
        120,
        120,
        6000
      ],
      [
        0,
        100,
        4800
      ],
      [
        16,
        4,
        6800
      ],
      [
        15,
        50,
        9600
      ],
      [
        97,
        97,
        6000
      ]
    ]
  },
  {
    "name": "Spline Patterns and Halos",
    "group": "Original MBSS Light",
    "blend": 96,
    "brightness": 100,
    "fade": 20,
    "bias": 225,
    "twist": 30,
    "wedge": 150,
    "maxWedge": 210,
    "wedgeFrames": 6000,
    "hueFrames": 12500,
    "hue": 330,
    "orbs": 400,
    "stars": 60000,
    "orbBias": 200,
    "orbLife": 3000,
    "orbWedge": 30,
    "orbSpeed": 2500,
    "coreMult": 125,
    "radiusMax": 330,
    "radiusExp": 30,
    "pattern": "Spline Patterns",
    "burstFrames": 400,
    "burstSpeed": 250,
    "burstBias": 35,
    "visitOrbs": 12,
    "colorScheme": "Orb Location",
    "distType": "Spherical Shell",
    "haloPercent": 5,
    "haloExp": 140,
    "haloBright": 30,
    "haloHueOff": 30,
    "haloMult": 200,
    "haloSpeed": 1000,
    "splinePts": 50,
    "splineSteps": 200,
    "splineBiasPts": 4,
    "splineBiasExp": 5000,
    "splineBiasSpeed": 10,
    "splineArcs": 0,
    "ctrlVector": 3,
    "ctrlOrbs": 5,
    "ctrlFrames": 400,
    "roll": 20,
    "cycleProps": false,
    "cycles": [
      [
        1360,
        2150,
        6000
      ],
      [
        85,
        90,
        7500
      ],
      [
        2400,
        1600,
        7200
      ],
      [
        75,
        25,
        5100
      ],
      [
        0,
        0,
        6000
      ],
      [
        30,
        30,
        6000
      ],
      [
        30,
        30,
        6000
      ],
      [
        120,
        120,
        6000
      ],
      [
        0,
        100,
        4800
      ],
      [
        16,
        4,
        6800
      ],
      [
        15,
        50,
        9600
      ],
      [
        97,
        97,
        6000
      ]
    ]
  },
  {
    "name": "Mixed All Patterns",
    "group": "Original MBSS Light",
    "blend": 97,
    "brightness": 100,
    "fade": 20,
    "bias": 180,
    "twist": 30,
    "wedge": 90,
    "maxWedge": 150,
    "wedgeFrames": 4200,
    "hueFrames": 13600,
    "hue": 240,
    "orbs": 700,
    "stars": 60000,
    "orbBias": 160,
    "orbLife": 3000,
    "orbWedge": 30,
    "orbSpeed": 2000,
    "coreMult": 225,
    "radiusMax": 600,
    "radiusExp": 40,
    "pattern": "Mix All Patterns",
    "burstFrames": 500,
    "burstSpeed": 360,
    "burstBias": 50,
    "visitOrbs": 15,
    "colorScheme": "Orb Location",
    "distType": "Spherical Shell",
    "haloPercent": 5,
    "haloExp": 140,
    "haloBright": 25,
    "haloHueOff": 30,
    "haloMult": 225,
    "haloSpeed": 120,
    "splinePts": 16,
    "splineSteps": 1250,
    "splineBiasPts": 10,
    "splineBiasExp": 6000,
    "splineBiasSpeed": 15,
    "splineArcs": 0,
    "ctrlVector": 3,
    "ctrlOrbs": 4,
    "ctrlFrames": 400,
    "roll": 20,
    "cycleProps": true,
    "cycles": [
      [
        3000,
        3000,
        6000
      ],
      [
        85,
        90,
        7500
      ],
      [
        3000,
        1000,
        6000
      ],
      [
        75,
        250,
        5100
      ],
      [
        0,
        4,
        6000
      ],
      [
        30,
        30,
        6000
      ],
      [
        30,
        30,
        6000
      ],
      [
        120,
        120,
        6000
      ],
      [
        4000,
        8000,
        6600
      ],
      [
        24,
        8,
        6800
      ],
      [
        8,
        32,
        9600
      ],
      [
        97,
        97,
        6000
      ]
    ]
  },
  {
    "name": "Nebula Waving Filaments",
    "group": "Original MBSS Light",
    "blend": 96,
    "brightness": 100,
    "fade": 20,
    "bias": 180,
    "twist": -30,
    "wedge": 120,
    "maxWedge": 180,
    "wedgeFrames": 6000,
    "hueFrames": 25000,
    "hue": 270,
    "orbs": 500,
    "stars": 60000,
    "orbBias": 200,
    "orbLife": 3000,
    "orbWedge": 40,
    "orbSpeed": 750,
    "coreMult": 0,
    "radiusMax": 300,
    "radiusExp": 30,
    "pattern": "Spline Patterns",
    "burstFrames": 300,
    "burstSpeed": 250,
    "burstBias": 30,
    "visitOrbs": 8,
    "colorScheme": "Orb Location",
    "distType": "Spherical Shell",
    "haloPercent": 5,
    "haloExp": 140,
    "haloBright": 30,
    "haloHueOff": 30,
    "haloMult": 180,
    "haloSpeed": 400,
    "splinePts": 16,
    "splineSteps": 500,
    "splineBiasPts": 8,
    "splineBiasExp": 5000,
    "splineBiasSpeed": 20,
    "splineArcs": 40,
    "ctrlVector": 3,
    "ctrlOrbs": 4,
    "ctrlFrames": 400,
    "roll": 15,
    "cycleProps": true,
    "cycles": [
      [
        3000,
        3000,
        6000
      ],
      [
        95,
        95,
        6000
      ],
      [
        750,
        750,
        6000
      ],
      [
        0,
        0,
        6000
      ],
      [
        5,
        5,
        6000
      ],
      [
        30,
        30,
        6000
      ],
      [
        30,
        30,
        6000
      ],
      [
        300,
        600,
        6000
      ],
      [
        6000,
        2500,
        6600
      ],
      [
        15,
        45,
        7200
      ],
      [
        15,
        15,
        6000
      ],
      [
        96,
        96,
        6000
      ]
    ]
  },
  {
    "name": "Nebula Plasma Arc Ribbons",
    "group": "Original MBSS Light",
    "blend": 96,
    "brightness": 100,
    "fade": 25,
    "bias": 120,
    "twist": 30,
    "wedge": 60,
    "maxWedge": 120,
    "wedgeFrames": 4800,
    "hueFrames": 4200,
    "hue": 15,
    "orbs": 400,
    "stars": 60000,
    "orbBias": 180,
    "orbLife": 3000,
    "orbWedge": 30,
    "orbSpeed": 1500,
    "coreMult": 50,
    "radiusMax": 800,
    "radiusExp": 50,
    "pattern": "Spline Patterns",
    "burstFrames": 400,
    "burstSpeed": 300,
    "burstBias": 30,
    "visitOrbs": 8,
    "colorScheme": "Orb Location",
    "distType": "Spherical Shell",
    "haloPercent": 0,
    "haloExp": 140,
    "haloBright": 30,
    "haloHueOff": 30,
    "haloMult": 180,
    "haloSpeed": 400,
    "splinePts": 50,
    "splineSteps": 800,
    "splineBiasPts": 6,
    "splineBiasExp": 6500,
    "splineBiasSpeed": 40,
    "splineArcs": 5,
    "ctrlVector": 2,
    "ctrlOrbs": 4,
    "ctrlFrames": 500,
    "roll": 10,
    "cycleProps": true,
    "cycles": [
      [
        3000,
        3000,
        6000
      ],
      [
        80,
        90,
        6000
      ],
      [
        750,
        1750,
        7500
      ],
      [
        80,
        40,
        9000
      ],
      [
        0,
        0,
        6000
      ],
      [
        30,
        30,
        6000
      ],
      [
        30,
        30,
        6000
      ],
      [
        400,
        400,
        6000
      ],
      [
        7200,
        6000,
        4800
      ],
      [
        25,
        40,
        5400
      ],
      [
        10,
        10,
        6000
      ],
      [
        96,
        96,
        6000
      ]
    ]
  },
  {
    "name": "Nebula Spiral Galaxies",
    "group": "Original MBSS Light",
    "blend": 97,
    "brightness": 100,
    "fade": 30,
    "bias": 200,
    "twist": 45,
    "wedge": 90,
    "maxWedge": 150,
    "wedgeFrames": 4800,
    "hueFrames": 16000,
    "hue": 225,
    "orbs": 300,
    "stars": 60000,
    "orbBias": 180,
    "orbLife": 3000,
    "orbWedge": 20,
    "orbSpeed": 750,
    "coreMult": 0,
    "radiusMax": 2500,
    "radiusExp": 60,
    "pattern": "Spline Patterns",
    "burstFrames": 1600,
    "burstSpeed": 250,
    "burstBias": 40,
    "visitOrbs": 10,
    "colorScheme": "Orb Location",
    "distType": "Spherical Shell",
    "haloPercent": 0,
    "haloExp": 140,
    "haloBright": 30,
    "haloHueOff": 30,
    "haloMult": 180,
    "haloSpeed": 400,
    "splinePts": 20,
    "splineSteps": 2000,
    "splineBiasPts": 4,
    "splineBiasExp": 5000,
    "splineBiasSpeed": 20,
    "splineArcs": 8,
    "ctrlVector": 3,
    "ctrlOrbs": 6,
    "ctrlFrames": 400,
    "roll": 20,
    "cycleProps": true,
    "cycles": [
      [
        3000,
        3000,
        6000
      ],
      [
        90,
        90,
        6000
      ],
      [
        160,
        360,
        8400
      ],
      [
        0,
        10,
        9600
      ],
      [
        0,
        0,
        6000
      ],
      [
        30,
        30,
        6000
      ],
      [
        30,
        30,
        6000
      ],
      [
        300,
        600,
        6000
      ],
      [
        3500,
        7000,
        6600
      ],
      [
        36,
        12,
        4500
      ],
      [
        30,
        10,
        12000
      ],
      [
        97,
        97,
        6000
      ]
    ]
  },
  {
    "name": "Nebula Bias Energy Fields",
    "group": "Original MBSS Light",
    "blend": 96,
    "brightness": 100,
    "fade": 20,
    "bias": 200,
    "twist": 60,
    "wedge": 60,
    "maxWedge": 100,
    "wedgeFrames": 4800,
    "hueFrames": 18000,
    "hue": 210,
    "orbs": 100,
    "stars": 60000,
    "orbBias": 180,
    "orbLife": 3000,
    "orbWedge": 30,
    "orbSpeed": 1500,
    "coreMult": 50,
    "radiusMax": 750,
    "radiusExp": 20,
    "pattern": "Spline Patterns",
    "burstFrames": 300,
    "burstSpeed": 400,
    "burstBias": 30,
    "visitOrbs": 10,
    "colorScheme": "Orb Location",
    "distType": "Spherical Shell",
    "haloPercent": 0,
    "haloExp": 140,
    "haloBright": 30,
    "haloHueOff": 30,
    "haloMult": 180,
    "haloSpeed": 400,
    "splinePts": 20,
    "splineSteps": 600,
    "splineBiasPts": 4,
    "splineBiasExp": 6500,
    "splineBiasSpeed": 10,
    "splineArcs": 2,
    "ctrlVector": 3,
    "ctrlOrbs": 5,
    "ctrlFrames": 400,
    "roll": 20,
    "cycleProps": true,
    "cycles": [
      [
        3000,
        3000,
        6000
      ],
      [
        90,
        90,
        6000
      ],
      [
        9999,
        9999,
        7500
      ],
      [
        75,
        25,
        9000
      ],
      [
        0,
        0,
        6000
      ],
      [
        30,
        30,
        6000
      ],
      [
        30,
        30,
        6000
      ],
      [
        400,
        400,
        6000
      ],
      [
        8800,
        7200,
        4800
      ],
      [
        5,
        15,
        5100
      ],
      [
        10,
        10,
        6000
      ],
      [
        96,
        96,
        6000
      ]
    ]
  },
  {
    "name": "Rainbow Prisms",
    "group": "Original MBSS Light",
    "blend": 98,
    "brightness": 100,
    "fade": 20,
    "bias": 200,
    "twist": 45,
    "wedge": 120,
    "maxWedge": 180,
    "wedgeFrames": 6000,
    "hueFrames": 2400,
    "hue": 150,
    "orbs": 50,
    "stars": 60000,
    "orbBias": 200,
    "orbLife": 3000,
    "orbWedge": 45,
    "orbSpeed": 750,
    "coreMult": 0,
    "radiusMax": 3000,
    "radiusExp": 30,
    "pattern": "Spline Patterns",
    "burstFrames": 500,
    "burstSpeed": 250,
    "burstBias": 30,
    "visitOrbs": 10,
    "colorScheme": "Orb Location",
    "distType": "Spherical Shell",
    "haloPercent": 0,
    "haloExp": 140,
    "haloBright": 30,
    "haloHueOff": 30,
    "haloMult": 180,
    "haloSpeed": 400,
    "splinePts": 18,
    "splineSteps": 500,
    "splineBiasPts": 2,
    "splineBiasExp": 5000,
    "splineBiasSpeed": 20,
    "splineArcs": 0,
    "ctrlVector": 3,
    "ctrlOrbs": 5,
    "ctrlFrames": 450,
    "roll": 12,
    "cycleProps": true,
    "cycles": [
      [
        3000,
        3000,
        6000
      ],
      [
        95,
        95,
        6000
      ],
      [
        750,
        750,
        6600
      ],
      [
        0,
        0,
        6000
      ],
      [
        0,
        0,
        6000
      ],
      [
        30,
        30,
        6000
      ],
      [
        30,
        30,
        6000
      ],
      [
        300,
        600,
        6000
      ],
      [
        3600,
        1800,
        6600
      ],
      [
        15,
        45,
        7200
      ],
      [
        15,
        15,
        6000
      ],
      [
        98,
        98,
        6000
      ]
    ],
    "diffusion": 8,
    "bloom": 28,
    "toneMode": "Chromatic",
    "blendMode": "Max \u00b7 Crisp",
    "whiteFloor": 2,
    "depthFog": 30
  },
  {
    "name": "Brilliant Pulsars",
    "group": "Original MBSS Light",
    "blend": 96,
    "pulsar": true,
    "brightness": 78,
    "whiteFloor": 12,
    "toneMode": "Filmic",
    "depthFog": 0,
    "bloom": 95,
    "diffusion": 68,
    "veil": 0,
    "fade": 50,
    "bias": 180,
    "twist": -20,
    "wedge": 30,
    "maxWedge": 30,
    "wedgeFrames": 1,
    "hueFrames": 99999,
    "hue": 6,
    "orbs": 500,
    "stars": 70000,
    "orbBias": 200,
    "orbLife": 3000,
    "orbWedge": 9,
    "orbSpeed": 4200,
    "coreMult": 150,
    "radiusMax": 700,
    "radiusExp": 40,
    "pattern": "Spline Patterns",
    "burstFrames": 300,
    "burstSpeed": 500,
    "burstBias": 50,
    "visitOrbs": 12,
    "colorScheme": "Orb Location",
    "distType": "Spherical Shell",
    "haloPercent": 2,
    "haloExp": 150,
    "haloBright": 40,
    "haloHueOff": 30,
    "haloMult": 225,
    "haloSpeed": 300,
    "splinePts": 16,
    "splineSteps": 1000,
    "splineBiasPts": 12,
    "splineBiasExp": 8000,
    "splineBiasSpeed": 10,
    "splineArcs": 0,
    "ctrlVector": 3,
    "ctrlOrbs": 5,
    "ctrlFrames": 400,
    "roll": 15,
    "cycleProps": true,
    "cycles": [
      [
        3000,
        3000,
        6000
      ],
      [
        100,
        100,
        6000
      ],
      [
        3600,
        7200,
        19200
      ],
      [
        100,
        200,
        4900
      ],
      [
        4,
        2,
        15000
      ],
      [
        30,
        30,
        6000
      ],
      [
        20,
        30,
        4200
      ],
      [
        400,
        600,
        9200
      ],
      [
        8000,
        9500,
        7500
      ],
      [
        24,
        8,
        7250
      ],
      [
        32,
        8,
        8500
      ],
      [
        96,
        96,
        6000
      ]
    ]
  },
  {
    "name": "Elements of Heaven",
    "group": "Original MBSS Light",
    "blend": 98,
    "brightness": 100,
    "fade": 30,
    "bias": 190,
    "twist": -75,
    "wedge": 80,
    "maxWedge": 120,
    "wedgeFrames": 7500,
    "hueFrames": 19600,
    "hue": 200,
    "orbs": 900,
    "stars": 75000,
    "orbBias": 175,
    "orbLife": 3000,
    "orbWedge": 45,
    "orbSpeed": 500,
    "coreMult": 360,
    "radiusMax": 600,
    "radiusExp": 80,
    "pattern": "Spline Patterns",
    "burstFrames": 1500,
    "burstSpeed": 125,
    "burstBias": 70,
    "visitOrbs": 16,
    "colorScheme": "Orb Distance",
    "distType": "Globe Arcs - 16",
    "haloPercent": 3,
    "haloExp": 500,
    "haloBright": 40,
    "haloHueOff": 30,
    "haloMult": 275,
    "haloSpeed": 2000,
    "splinePts": 12,
    "splineSteps": 200,
    "splineBiasPts": 16,
    "splineBiasExp": 8800,
    "splineBiasSpeed": 10,
    "splineArcs": 0,
    "ctrlVector": 3,
    "ctrlOrbs": 5,
    "ctrlFrames": 500,
    "roll": 15,
    "cycleProps": true,
    "cycles": [
      [
        3000,
        3000,
        6000
      ],
      [
        100,
        100,
        6000
      ],
      [
        4000,
        8000,
        8250
      ],
      [
        150,
        225,
        6600
      ],
      [
        3,
        3,
        6000
      ],
      [
        30,
        30,
        6000
      ],
      [
        40,
        30,
        5500
      ],
      [
        2400,
        1600,
        9200
      ],
      [
        9800,
        8800,
        8000
      ],
      [
        10,
        4,
        8800
      ],
      [
        18,
        6,
        18000
      ],
      [
        98,
        98,
        6000
      ]
    ]
  },
  {
    "name": "Electric Coiled Surface",
    "group": "Original MBSS Light",
    "blend": 95,
    "brightness": 90,
    "fade": 33,
    "bias": 180,
    "twist": 45,
    "wedge": 200,
    "maxWedge": 200,
    "wedgeFrames": 6000,
    "hueFrames": 32000,
    "hue": 130,
    "orbs": 400,
    "stars": 70000,
    "orbBias": 225,
    "orbLife": 2750,
    "orbWedge": 25,
    "orbSpeed": 750,
    "coreMult": 100,
    "radiusMax": 500,
    "radiusExp": 30,
    "pattern": "Spline Patterns",
    "burstFrames": 600,
    "burstSpeed": 250,
    "burstBias": 50,
    "visitOrbs": 10,
    "colorScheme": "Orb Radius",
    "distType": "Spherical Shell",
    "haloPercent": 0,
    "haloExp": 200,
    "haloBright": 30,
    "haloHueOff": 30,
    "haloMult": 180,
    "haloSpeed": 200,
    "splinePts": 32,
    "splineSteps": 1200,
    "splineBiasPts": 16,
    "splineBiasExp": 8800,
    "splineBiasSpeed": 10,
    "splineArcs": 0,
    "ctrlVector": 3,
    "ctrlOrbs": 5,
    "ctrlFrames": 400,
    "roll": 15,
    "cycleProps": true,
    "cycles": [
      [
        2750,
        2750,
        6000
      ],
      [
        100,
        100,
        6000
      ],
      [
        300,
        200,
        9600
      ],
      [
        500,
        500,
        8000
      ],
      [
        0,
        0,
        6000
      ],
      [
        30,
        30,
        6000
      ],
      [
        30,
        30,
        6000
      ],
      [
        50,
        50,
        9200
      ],
      [
        8400,
        9200,
        12500
      ],
      [
        16,
        8,
        13600
      ],
      [
        12,
        3,
        8500
      ],
      [
        95,
        95,
        6000
      ]
    ]
  },
  {
    "name": "Graceful Nebula Waves",
    "group": "Original MBSS Light",
    "blend": 95,
    "brightness": 100,
    "fade": 30,
    "bias": 175,
    "twist": 40,
    "wedge": 60,
    "maxWedge": 90,
    "wedgeFrames": 4800,
    "hueFrames": 7500,
    "hue": 180,
    "orbs": 300,
    "stars": 65000,
    "orbBias": 150,
    "orbLife": 4250,
    "orbWedge": 20,
    "orbSpeed": 1000,
    "coreMult": 10,
    "radiusMax": 750,
    "radiusExp": 40,
    "pattern": "Spline Patterns",
    "burstFrames": 1000,
    "burstSpeed": 100,
    "burstBias": 30,
    "visitOrbs": 12,
    "colorScheme": "Orb Location",
    "distType": "Spherical Shell",
    "haloPercent": 0,
    "haloExp": 180,
    "haloBright": 30,
    "haloHueOff": 30,
    "haloMult": 300,
    "haloSpeed": 400,
    "splinePts": 20,
    "splineSteps": 1200,
    "splineBiasPts": 2,
    "splineBiasExp": 6000,
    "splineBiasSpeed": 25,
    "splineArcs": 16,
    "ctrlVector": 3,
    "ctrlOrbs": 5,
    "ctrlFrames": 400,
    "roll": 20,
    "cycleProps": true,
    "cycles": [
      [
        4250,
        4250,
        6000
      ],
      [
        100,
        100,
        6000
      ],
      [
        1200,
        800,
        6000
      ],
      [
        8,
        16,
        6600
      ],
      [
        0,
        0,
        6000
      ],
      [
        30,
        30,
        6000
      ],
      [
        30,
        30,
        6000
      ],
      [
        400,
        400,
        6000
      ],
      [
        6000,
        6000,
        6000
      ],
      [
        40,
        24,
        8800
      ],
      [
        20,
        20,
        9200
      ],
      [
        95,
        95,
        6000
      ]
    ]
  },
  {
    "name": "Matrix Space:  2 Axes",
    "group": "Original MBSS Light",
    "blend": 95,
    "brightness": 100,
    "fade": 30,
    "bias": 225,
    "twist": 40,
    "wedge": 45,
    "maxWedge": 135,
    "wedgeFrames": 16000,
    "hueFrames": 4200,
    "hue": 210,
    "orbs": 800,
    "stars": 70000,
    "orbBias": 200,
    "orbLife": 4000,
    "orbWedge": 30,
    "orbSpeed": 3000,
    "coreMult": 0,
    "radiusMax": 6000,
    "radiusExp": 40,
    "pattern": "Spline Patterns",
    "burstFrames": 2000,
    "burstSpeed": 200,
    "burstBias": 60,
    "visitOrbs": 12,
    "colorScheme": "Orb Location",
    "distType": "Spherical Shell",
    "haloPercent": 0,
    "haloExp": 180,
    "haloBright": 30,
    "haloHueOff": 30,
    "haloMult": 300,
    "haloSpeed": 400,
    "splinePts": 10,
    "splineSteps": 1500,
    "splineBiasPts": 2,
    "splineBiasExp": 0,
    "splineBiasSpeed": 1,
    "splineArcs": 0,
    "ctrlVector": 2,
    "ctrlOrbs": 4,
    "ctrlFrames": 360,
    "roll": 45,
    "cycleProps": true,
    "cycles": [
      [
        4000,
        4000,
        6000
      ],
      [
        100,
        100,
        6000
      ],
      [
        3000,
        6000,
        6000
      ],
      [
        0,
        0,
        6600
      ],
      [
        0,
        0,
        6000
      ],
      [
        30,
        30,
        6000
      ],
      [
        30,
        30,
        6000
      ],
      [
        400,
        400,
        6000
      ],
      [
        0,
        0,
        6000
      ],
      [
        1,
        1,
        6000
      ],
      [
        30,
        60,
        9600
      ],
      [
        95,
        95,
        6000
      ]
    ]
  },
  {
    "name": "Matrix Space:  3 Axes",
    "group": "Original MBSS Light",
    "blend": 96,
    "brightness": 100,
    "fade": 25,
    "bias": 180,
    "twist": 45,
    "wedge": 45,
    "maxWedge": 135,
    "wedgeFrames": 9600,
    "hueFrames": 3000,
    "hue": 240,
    "orbs": 300,
    "stars": 65000,
    "orbBias": 150,
    "orbLife": 3000,
    "orbWedge": 45,
    "orbSpeed": 9999,
    "coreMult": 0,
    "radiusMax": 9999,
    "radiusExp": 40,
    "pattern": "Spline Patterns",
    "burstFrames": 300,
    "burstSpeed": 500,
    "burstBias": 30,
    "visitOrbs": 15,
    "colorScheme": "Orb Location",
    "distType": "Spherical Shell",
    "haloPercent": 0,
    "haloExp": 180,
    "haloBright": 30,
    "haloHueOff": 30,
    "haloMult": 300,
    "haloSpeed": 400,
    "splinePts": 10,
    "splineSteps": 1000,
    "splineBiasPts": 3,
    "splineBiasExp": 100,
    "splineBiasSpeed": 0,
    "splineArcs": 0,
    "ctrlVector": 2,
    "ctrlOrbs": 4,
    "ctrlFrames": 240,
    "roll": 75,
    "cycleProps": true,
    "cycles": [
      [
        3000,
        3000,
        6000
      ],
      [
        100,
        100,
        6000
      ],
      [
        9999,
        9999,
        6000
      ],
      [
        0,
        0,
        6600
      ],
      [
        0,
        0,
        6000
      ],
      [
        30,
        30,
        6000
      ],
      [
        30,
        30,
        6000
      ],
      [
        400,
        400,
        6000
      ],
      [
        50,
        150,
        8000
      ],
      [
        0,
        0,
        6000
      ],
      [
        40,
        100,
        9600
      ],
      [
        96,
        96,
        6000
      ]
    ]
  },
  {
    "name": "Lorenz Drift",
    "group": "Lab Variations",
    "blend": 95,
    "brightness": 100,
    "fade": 20,
    "bias": 220,
    "twist": -40,
    "wedge": 75,
    "maxWedge": 140,
    "wedgeFrames": 6000,
    "hueFrames": 25000,
    "hue": 275,
    "orbs": 200,
    "stars": 52000,
    "orbBias": 160,
    "orbLife": 3400,
    "orbWedge": 30,
    "orbSpeed": 580,
    "coreMult": 360,
    "radiusMax": 480,
    "radiusExp": 25,
    "pattern": "Point Attractor",
    "burstFrames": 300,
    "burstSpeed": 200,
    "burstBias": 30,
    "visitOrbs": 12,
    "colorScheme": "Orb Location",
    "distType": "Spherical Shell",
    "haloPercent": 2,
    "haloExp": 140,
    "haloBright": 35,
    "haloHueOff": 20,
    "haloMult": 150,
    "haloSpeed": 175,
    "splinePts": 20,
    "splineSteps": 300,
    "splineBiasPts": 10,
    "splineBiasExp": 8000,
    "splineBiasSpeed": 10,
    "splineArcs": 0,
    "ctrlVector": 3,
    "ctrlOrbs": 4,
    "ctrlFrames": 400,
    "roll": 22,
    "cycleProps": false,
    "cycles": [],
    "diffusion": 14,
    "swirl": -40,
    "drag": 10,
    "orbSpin": 55,
    "bloom": 34,
    "veil": 24,
    "grain": 18,
    "whiteFloor": 2,
    "depthFog": 40,
    "toneMode": "Chromatic",
    "blendMode": "Additive"
  },
  {
    "name": "Fern Cathedral",
    "group": "Lab Variations",
    "blend": 96,
    "brightness": 100,
    "fade": 20,
    "bias": 180,
    "twist": 25,
    "wedge": 60,
    "maxWedge": 125,
    "wedgeFrames": 7200,
    "hueFrames": 24000,
    "hue": 145,
    "orbs": 240,
    "stars": 55000,
    "orbBias": 185,
    "orbLife": 3200,
    "orbWedge": 30,
    "orbSpeed": 500,
    "coreMult": 225,
    "radiusMax": 550,
    "radiusExp": 35,
    "pattern": "Fractal IFS",
    "burstFrames": 600,
    "burstSpeed": 250,
    "burstBias": 15,
    "visitOrbs": 12,
    "colorScheme": "Orb Distance",
    "distType": "Disks in All Planes",
    "haloPercent": 3,
    "haloExp": 140,
    "haloBright": 25,
    "haloHueOff": 30,
    "haloMult": 225,
    "haloSpeed": 120,
    "splinePts": 16,
    "splineSteps": 1250,
    "splineBiasPts": 80,
    "splineBiasExp": 6000,
    "splineBiasSpeed": 15,
    "splineArcs": 0,
    "ctrlVector": 3,
    "ctrlOrbs": 4,
    "ctrlFrames": 300,
    "roll": 16,
    "cycleProps": false,
    "cycles": [],
    "diffusion": 12,
    "swirl": 16,
    "drag": 22,
    "orbSpin": 75,
    "bloom": 32,
    "veil": 18,
    "grain": 14,
    "whiteFloor": 3,
    "depthFog": 45,
    "toneMode": "Filmic",
    "blendMode": "Additive"
  },
  {
    "name": "Prism Lattice",
    "group": "Lab Variations",
    "blend": 95,
    "brightness": 100,
    "fade": 20,
    "bias": 225,
    "twist": 60,
    "wedge": 180,
    "maxWedge": 260,
    "wedgeFrames": 10000,
    "hueFrames": 44000,
    "hue": 215,
    "orbs": 320,
    "stars": 50000,
    "orbBias": 240,
    "orbLife": 2850,
    "orbWedge": 30,
    "orbSpeed": 700,
    "coreMult": 140,
    "radiusMax": 460,
    "radiusExp": 22,
    "pattern": "Globe Arcs - 24",
    "burstFrames": 300,
    "burstSpeed": 200,
    "burstBias": 75,
    "visitOrbs": 12,
    "colorScheme": "Orb Radius",
    "distType": "Globe Arcs - 10",
    "haloPercent": 2,
    "haloExp": 200,
    "haloBright": 20,
    "haloHueOff": 90,
    "haloMult": 180,
    "haloSpeed": 25,
    "splinePts": 8,
    "splineSteps": 1500,
    "splineBiasPts": 12,
    "splineBiasExp": 1000,
    "splineBiasSpeed": 15,
    "splineArcs": 0,
    "ctrlVector": 4,
    "ctrlOrbs": 9,
    "ctrlFrames": 180,
    "roll": 20,
    "cycleProps": false,
    "cycles": [],
    "diffusion": 4,
    "swirl": 0,
    "drag": 0,
    "orbSpin": 40,
    "bloom": 26,
    "veil": 10,
    "grain": 10,
    "whiteFloor": 1,
    "depthFog": 25,
    "toneMode": "Chromatic",
    "blendMode": "Max \u00b7 Crisp"
  },
  {
    "name": "Quiet Filaments",
    "group": "Lab Variations",
    "blend": 97,
    "brightness": 100,
    "fade": 30,
    "bias": 175,
    "twist": 12,
    "wedge": 36,
    "maxWedge": 78,
    "wedgeFrames": 4800,
    "hueFrames": 7500,
    "hue": 210,
    "orbs": 85,
    "stars": 35000,
    "orbBias": 150,
    "orbLife": 4250,
    "orbWedge": 20,
    "orbSpeed": 420,
    "coreMult": 10,
    "radiusMax": 750,
    "radiusExp": 40,
    "pattern": "Spline Patterns",
    "burstFrames": 1000,
    "burstSpeed": 100,
    "burstBias": 30,
    "visitOrbs": 10,
    "colorScheme": "Orb Location",
    "distType": "Spherical Shell",
    "haloPercent": 4,
    "haloExp": 180,
    "haloBright": 30,
    "haloHueOff": 30,
    "haloMult": 300,
    "haloSpeed": 400,
    "splinePts": 12,
    "splineSteps": 600,
    "splineBiasPts": 8,
    "splineBiasExp": 5200,
    "splineBiasSpeed": 8,
    "splineArcs": 10,
    "ctrlVector": 3,
    "ctrlOrbs": 5,
    "ctrlFrames": 480,
    "roll": 10,
    "cycleProps": false,
    "cycles": [],
    "diffusion": 10,
    "swirl": 18,
    "drag": 28,
    "orbSpin": 70,
    "bloom": 40,
    "veil": 35,
    "grain": 18,
    "whiteFloor": 2,
    "depthFog": 55,
    "toneMode": "Chromatic",
    "blendMode": "Additive"
  },
  {
    "name": "Kaleidoscope Mesh",
    "group": "Lab Variations",
    "blend": 95,
    "brightness": 100,
    "fade": 20,
    "bias": 180,
    "twist": 70,
    "wedge": 120,
    "maxWedge": 240,
    "wedgeFrames": 2800,
    "hueFrames": 8000,
    "hue": 310,
    "orbs": 420,
    "stars": 55000,
    "orbBias": 160,
    "orbLife": 3000,
    "orbWedge": 30,
    "orbSpeed": 820,
    "coreMult": 225,
    "radiusMax": 600,
    "radiusExp": 40,
    "pattern": "Mix All Patterns",
    "burstFrames": 500,
    "burstSpeed": 360,
    "burstBias": 50,
    "visitOrbs": 15,
    "colorScheme": "Orb Location",
    "distType": "Globe Arcs - 16",
    "haloPercent": 6,
    "haloExp": 140,
    "haloBright": 25,
    "haloHueOff": 110,
    "haloMult": 225,
    "haloSpeed": 120,
    "splinePts": 20,
    "splineSteps": 260,
    "splineBiasPts": 24,
    "splineBiasExp": 7500,
    "splineBiasSpeed": 26,
    "splineArcs": 14,
    "ctrlVector": 3,
    "ctrlOrbs": 4,
    "ctrlFrames": 400,
    "roll": 34,
    "cycleProps": false,
    "cycles": [],
    "diffusion": 8,
    "swirl": -52,
    "drag": 6,
    "orbSpin": 80,
    "symmetry": "Triad",
    "bloom": 34,
    "veil": 20,
    "grain": 12,
    "whiteFloor": 1,
    "depthFog": 30,
    "toneMode": "Chromatic",
    "blendMode": "Additive"
  }
];

// Start with the two traversal families so their full set of editable
// parameters stays available in the dialog.
function flight(baseName, name, params) {
  const base = presets.find(p => p.name === baseName);
  return {
    ...base, name, group: 'Deep Space', flight: true, cycleProps: false, cycles: [],
    ctrlFrames: 78, ctrlVector: 2, ctrlOrbs: 3, visitOrbs: 6,
    burstFrames: 240, blend: 96, diffusion: 32, grain: 0, depthFog: 3,
    bloom: 56, whiteFloor: 4, brightness: 68, stars: 72000, ...params
  };
}
const fire = 'Fire Burst';
const matrix = 'Matrix Space:  3 Axes';
presets.splice(5, 0,
  flight(fire, 'Island Universes', {
    ctrlFrames: 168, blend: 92, pattern: 'Galaxies', radiusMax: 195, radiusExp: 15, burstSpeed: 350,
    burstBias: 58, orbSpin: 100, haloPercent: 2, orbLife: 3950,
    hue: 228, wedge: 285, maxWedge: 330, orbWedge: 62, orbBias: 113
  }),
  flight(fire, 'Ember Archipelago', {
    ctrlFrames: 128, blend: 94, pattern: 'Mix Lines, Arcs, Sphere', radiusMax: 225, radiusExp: 12,
    burstSpeed: 290, orbs: 780, hue: 16, wedge: 106, maxWedge: 175,
    wedgeFrames: 740, haloPercent: 12, orbWedge: 44, orbSpeed: 1500,
    orbLife: 4030, orbSpin: 82, colorScheme: 'Orb Location'
  }),
  flight(fire, 'Glass Meridian', {
    ctrlFrames: 145, brightness: 40, blend: 93, pattern: 'Globe Arcs - 6', distType: 'Disks in All Planes', orbs: 490,
    radiusMax: 310, radiusExp: 18, coreMult: 540, orbBias: 320,
    burstSpeed: 410, hue: 186, wedge: 120, maxWedge: 210, wedgeFrames: 900,
    haloPercent: 0, orbLife: 3450, orbSpin: 45, roll: 120
  }),
  flight(matrix, 'Crossing Signals', {
    orbs: 630, radiusMax: 1150, radiusExp: 19, burstSpeed: 310,
    splineBiasPts: 2, splineBiasExp: 0, splineSteps: 680, orbSpin: 0,
    hue: 178, orbSpeed: 6400, orbLife: 3850, hueFrames: 6200, roll: 80
  }),
  flight(matrix, 'Vanishing Grid', {
    distType: 'Disk in X-Z Plane', radiusMax: 1800, radiusExp: 17,
    orbs: 420, burstSpeed: 440, splineBiasPts: 4, splineBiasExp: 26,
    splineSteps: 1300, orbSpeed: 8700, orbSpin: 0, hue: 280,
    wedge: 105, maxWedge: 180, orbWedge: 95, blend: 97, haloPercent: 0
  }),
  flight(matrix, 'Spectral Transit', {
    radiusMax: 870, radiusExp: 12, orbs: 860, burstSpeed: 400,
    splineBiasPts: 3, splineBiasExp: 155, splineBiasSpeed: 16, splineSteps: 480,
    orbSpeed: 4700, orbLife: 4200, orbSpin: 12, hue: 95, wedge: 260,
    maxWedge: 330, orbWedge: 55, blend: 98, roll: 160
  })
);

// One formation per scene except for the three flights through populated fields.
function study(name, pattern, hue, orbWedge, params) {
  return {
    ...presets[0], name, pattern, group: 'Explorations', hue, orbWedge,
    grain: 0, stars: 62000, roll: 0, orbSpeed: 65, ...params
  };
}
presets.splice(11, 0,
  study('Singularity Tunnel', 'Throat of Light', 252, 103, {
    brightness: 54, orbLife: 3550, blend: 94, roll: 180, toneMode: 'Chromatic'
  }),
  study('Moonlit Sound', 'Wave Basin', 176, 64, {
    brightness: 62, orbBias: 100, orbLife: 2850, blend: 97, whiteFloor: 7, diffusion: 65
  }),
  study('Mechanical Iris', 'Nested Cubes', 29, 165, {
    brightness: 13, orbLife: 2250, diffusion: 14, blend: 90, bloom: 38, roll: 175
  }),
  study('Night Bloom', 'Petal Whorls', 321, 76, {
    brightness: 22, orbBias: 110, blend: 94, diffusion: 37, whiteFloor: 5
  }),
  study('Blue Shift', 'Double Helix', 159, 148, {
    brightness: 18, blend: 94, orbBias: 115, roll: 85
  }),
  study('Saturnalia', 'Dust Rings', 8, 47, {
    brightness: 32, orbBias: 170, roll: 65, whiteFloor: 9, blend: 95
  }),
  study('Silk Knot', 'Möbius Strip', 92, 102, {
    brightness: 23, orbBias: 80, symmetry: 'Triad', blend: 96, roll: 130
  }),
  flight(fire, 'Möbius Lanterns', {
    group: 'Explorations',
    pattern: 'Möbius Strip', orbs: 68, radiusMax: 340, radiusExp: 14,
    burstSpeed: 150, orbSpin: 100, orbSpeed: 220, haloPercent: 0,
    hue: 13, wedge: 55, maxWedge: 80, orbWedge: 45, brightness: 34,
    ctrlFrames: 145, blend: 94, bloom: 84, diffusion: 38, symmetry: 'Single'
  }),
  flight(matrix, 'Neon Tesserae', {
    group: 'Explorations',
    orbs: 520, splinePts: 6, splineBiasPts: 4, splineBiasExp: 40, splineSteps: 420,
    radiusMax: 1400, orbSpeed: 9200, orbSpin: 0, symmetry: 'Single',
    blendMode: 'Max · Crisp', blend: 93, diffusion: 4, bloom: 62, brightness: 26,
    hue: 148, wedge: 160, twist: 90, roll: 95
  }),
  { ...presets.find(p => p.name === 'Brilliant Pulsars'),
    name: 'Cherenkov Abyss', group: 'Explorations', pattern: 'Star Lines - 12',
    cycleProps: false, cycles: [], orbs: 480, radiusMax: 310, burstSpeed: 380,
    burstBias: 85, orbSpeed: 1800, haloPercent: 8, haloMult: 210, haloSpeed: 650,
    hue: 194, wedge: 75, orbWedge: 40, hueFrames: 18000, ctrlFrames: 165,
    bloom: 72, brightness: 35, whiteFloor: 4, toneMode: 'Filmic'
  }
);

presets.splice(21, 0, ...classicVariations(presets));
