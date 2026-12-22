import type { CardId } from '../../shared/types';

/** Hand-crafted attack icons. */
export const ATTACK_ICON_ART: Partial<Record<CardId, string>> = {
  feint: "<svg viewBox=\"0 0 120 80\" width=\"100%\" height=\"100%\">\n    <defs>\n      <linearGradient id=\"feint-card\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#fff6e8\"/><stop offset=\"100%\" stop-color=\"#e8d4b8\"/></linearGradient>\n    </defs>\n    <circle cx=\"60\" cy=\"40\" r=\"34\" fill=\"rgba(255,170,130,0.22)\"/>\n    <ellipse cx=\"60\" cy=\"66\" rx=\"26\" ry=\"5\" fill=\"rgba(40,10,20,0.35)\"/>\n    <path d=\"M76,20 C90,26 98,38 94,52\" stroke=\"#ffe0cc\" stroke-width=\"1.8\" fill=\"none\" stroke-linecap=\"round\" stroke-dasharray=\"3 5\" opacity=\"0.6\"/>\n    <g transform=\"translate(60 58) rotate(16)\">\n      <polygon points=\"0,-38 4.5,-27 4,-8 -4,-8 -4.5,-27\" fill=\"#fff4ea\" stroke=\"#e0a090\" stroke-width=\"1.2\"/>\n      <polygon points=\"0,-38 4.5,-27 4,-8 0,-8\" fill=\"#e8c0ae\"/>\n      <path d=\"M0,-33 V-10\" stroke=\"#ffffff\" stroke-width=\"1\" opacity=\"0.7\"/>\n      <rect x=\"-10\" y=\"-8\" width=\"20\" height=\"4\" rx=\"2\" fill=\"#e5bf62\"/>\n      <rect x=\"-3\" y=\"-4\" width=\"6\" height=\"9\" rx=\"1.5\" fill=\"#634522\"/>\n      <circle cx=\"0\" cy=\"7\" r=\"2.6\" fill=\"#e5bf62\"/>\n    </g>\n    <g transform=\"translate(60 64)\">\n      <g transform=\"rotate(-36)\"><rect x=\"-9\" y=\"-27\" width=\"18\" height=\"28\" rx=\"2.5\" fill=\"#7d2b40\" stroke=\"#ffd9c2\" stroke-width=\"1.1\"/></g>\n      <g transform=\"rotate(36)\"><rect x=\"-9\" y=\"-27\" width=\"18\" height=\"28\" rx=\"2.5\" fill=\"#7d2b40\" stroke=\"#ffd9c2\" stroke-width=\"1.1\"/></g>\n      <g transform=\"rotate(-18)\"><rect x=\"-9\" y=\"-27\" width=\"18\" height=\"28\" rx=\"2.5\" fill=\"#a84358\" stroke=\"#ffd9c2\" stroke-width=\"1.1\"/></g>\n      <g transform=\"rotate(18)\"><rect x=\"-9\" y=\"-27\" width=\"18\" height=\"28\" rx=\"2.5\" fill=\"#a84358\" stroke=\"#ffd9c2\" stroke-width=\"1.1\"/></g>\n      <g transform=\"rotate(0)\">\n        <rect x=\"-9\" y=\"-27\" width=\"18\" height=\"28\" rx=\"2.5\" fill=\"url(#feint-card)\" stroke=\"#fff4e4\" stroke-width=\"1.4\"/>\n        <path d=\"M0,-19 L4.5,-13 L0,-7 L-4.5,-13 Z\" fill=\"#c94050\"/>\n        <path d=\"M0,-3 L2,-1 L0,1 L-2,-1 Z\" fill=\"#c94050\" opacity=\"0.6\"/>\n      </g>\n    </g>\n    <path d=\"M92,16 l1.8,4.6 4.6,1.8 -4.6,1.8 -1.8,4.6 -1.8,-4.6 -4.6,-1.8 4.6,-1.8 Z\" fill=\"#ffe9a8\"/>\n    <circle cx=\"32\" cy=\"24\" r=\"2\" fill=\"#ffd9c2\" opacity=\"0.7\"/>\n    <circle cx=\"26\" cy=\"34\" r=\"1.4\" fill=\"#ffd9c2\" opacity=\"0.5\"/>\n  </svg>",
  recklessswing: "<svg viewBox=\"0 0 120 80\" width=\"100%\" height=\"100%\">\n    <circle cx=\"60\" cy=\"40\" r=\"34\" fill=\"rgba(255,110,80,0.26)\"/>\n    <path d=\"M32,60 A26,26 0 1 1 88,58\" stroke=\"#ff9d7a\" stroke-width=\"5\" fill=\"none\" stroke-linecap=\"round\" opacity=\"0.28\"/>\n    <path d=\"M32,60 A26,26 0 1 1 88,58\" stroke=\"#ffd9a8\" stroke-width=\"2.2\" fill=\"none\" stroke-linecap=\"round\" opacity=\"0.85\"/>\n    <polygon points=\"88,64 83,53 94,54\" fill=\"#ffd9a8\"/>\n    <g transform=\"translate(89 56) rotate(118)\">\n      <polygon points=\"0,-20 4,-12 3.4,0 -3.4,0 -4,-12\" fill=\"#fff4ea\" stroke=\"#e0a090\" stroke-width=\"1.1\"/>\n      <polygon points=\"0,-20 4,-12 3.4,0 0,0\" fill=\"#e0a090\"/>\n      <rect x=\"-8\" y=\"0\" width=\"16\" height=\"3.6\" rx=\"1.8\" fill=\"#e5bf62\"/>\n      <rect x=\"-2.6\" y=\"3.6\" width=\"5.2\" height=\"7.5\" rx=\"1.4\" fill=\"#634522\"/>\n      <circle cx=\"0\" cy=\"13\" r=\"2.2\" fill=\"#e5bf62\"/>\n    </g>\n    <g transform=\"translate(60 42) scale(0.95)\">\n      <path d=\"M0,12 C-9,5 -16,-1 -16,-8 C-16,-13 -12,-17 -7,-17 C-3.5,-17 -1,-15 0,-12 C1,-15 3.5,-17 7,-17 C12,-17 16,-13 16,-8 C16,-1 9,5 0,12 Z\" fill=\"#e5384d\" stroke=\"#ffd9d2\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/>\n      <path d=\"M0,-12 L-4,-4 L1,0 L-3,6 L0,11\" fill=\"none\" stroke=\"#7d1a24\" stroke-width=\"2\" stroke-linejoin=\"round\"/>\n      <path d=\"M-9,-8 C-9,-11 -7,-13 -4,-14\" stroke=\"#ff9aa6\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\" opacity=\"0.8\"/>\n    </g>\n    <path d=\"M66,56 C69,60 70,62 70,64 a4,3.4 0 1 1 -8,0 C62,62 63,60 66,56 Z\" fill=\"#e5384d\" stroke=\"#ffd9d2\" stroke-width=\"1.2\"/>\n    <circle cx=\"90\" cy=\"22\" r=\"2.4\" fill=\"#e5384d\" stroke=\"#ffd9d2\" stroke-width=\"0.8\"/>\n    <circle cx=\"96\" cy=\"32\" r=\"1.6\" fill=\"#e5384d\" stroke=\"#ffd9d2\" stroke-width=\"0.7\"/>\n    <g stroke=\"#ffe3c4\" stroke-width=\"1.8\" stroke-linecap=\"round\" opacity=\"0.55\">\n      <path d=\"M18,34 L28,38\"/><path d=\"M16,44 L26,44\"/><path d=\"M20,54 L29,50\"/>\n    </g>\n  </svg>",
  knifetoss: "<svg viewBox=\"0 0 120 80\" width=\"100%\" height=\"100%\">\n    <circle cx=\"60\" cy=\"40\" r=\"34\" fill=\"rgba(255,185,110,0.24)\"/>\n    <path d=\"M12,64 Q44,14 104,18\" fill=\"none\" stroke=\"#ffe3c4\" stroke-width=\"1.8\" stroke-dasharray=\"2 5\" stroke-linecap=\"round\" opacity=\"0.55\"/>\n    <g transform=\"translate(58 42) rotate(36) scale(0.85)\" opacity=\"0.22\">\n      <polygon points=\"0,-22 5,-12 4,6 -4,6 -5,-12\" fill=\"#fff4ea\"/>\n      <rect x=\"-10\" y=\"6\" width=\"20\" height=\"4\" rx=\"2\" fill=\"#e5bf62\"/>\n    </g>\n    <g transform=\"translate(58 42) rotate(-64) scale(0.92)\" opacity=\"0.34\">\n      <polygon points=\"0,-22 5,-12 4,6 -4,6 -5,-12\" fill=\"#fff4ea\" stroke=\"#e0a090\" stroke-width=\"1\"/>\n      <rect x=\"-10\" y=\"6\" width=\"20\" height=\"4\" rx=\"2\" fill=\"#e5bf62\"/>\n      <rect x=\"-3\" y=\"10\" width=\"6\" height=\"9\" rx=\"1.5\" fill=\"#634522\"/>\n      <circle cx=\"0\" cy=\"21\" r=\"2.6\" fill=\"#e5bf62\"/>\n    </g>\n    <g transform=\"translate(58 42) rotate(-18) scale(1.05)\">\n      <polygon points=\"0,-22 5,-12 4,6 -4,6 -5,-12\" fill=\"#fff4ea\" stroke=\"#e0a090\" stroke-width=\"1.3\"/>\n      <polygon points=\"0,-22 5,-12 4,6 0,6\" fill=\"#e0a090\"/>\n      <path d=\"M0,-18 V4\" stroke=\"#ffffff\" stroke-width=\"1\" opacity=\"0.7\"/>\n      <rect x=\"-10\" y=\"6\" width=\"20\" height=\"4\" rx=\"2\" fill=\"#e5bf62\"/>\n      <rect x=\"-3\" y=\"10\" width=\"6\" height=\"9\" rx=\"1.5\" fill=\"#634522\"/>\n      <circle cx=\"0\" cy=\"21\" r=\"2.6\" fill=\"#e5bf62\"/>\n    </g>\n    <g stroke=\"#ffe3c4\" stroke-width=\"2\" stroke-linecap=\"round\" opacity=\"0.65\">\n      <path d=\"M22,60 L12,64\"/><path d=\"M30,66 L22,70\"/><path d=\"M18,50 L8,52\"/>\n    </g>\n    <g transform=\"translate(104 18)\" stroke=\"#ffe9a8\" stroke-width=\"1.8\" stroke-linecap=\"round\">\n      <path d=\"M0,0 L-8,-3\"/><path d=\"M0,0 L-2,-9\"/><path d=\"M0,0 L7,4\"/>\n    </g>\n    <circle cx=\"104\" cy=\"18\" r=\"2.2\" fill=\"#fff3c4\"/>\n  </svg>",
  serratededge: "<svg viewBox=\"0 0 120 80\" width=\"100%\" height=\"100%\">\n    <circle cx=\"60\" cy=\"40\" r=\"34\" fill=\"rgba(220,50,70,0.3)\"/>\n    <g transform=\"rotate(-38 60 40)\">\n      <rect x=\"12\" y=\"36\" width=\"16\" height=\"8\" rx=\"3\" fill=\"#5a2a1c\" stroke=\"#d6a86a\" stroke-width=\"1\"/>\n      <path d=\"M14,38 h12 M14,42 h12\" stroke=\"#d6a86a\" stroke-width=\"1\" opacity=\"0.7\"/>\n      <rect x=\"27\" y=\"29\" width=\"6\" height=\"22\" rx=\"2\" fill=\"#e5bf62\" stroke=\"#fff3cf\" stroke-width=\"1\"/>\n      <path d=\"M33,31 H98 L92,39 L86,33 L80,43 L74,36 L68,46 L62,39 L56,49 L50,42 L44,51 L38,44 L33,47 Z\" fill=\"#dfe7f2\" stroke=\"#ffffff\" stroke-width=\"1.4\" stroke-linejoin=\"round\"/>\n      <path d=\"M33,31 H98 L92,39 L86,33 L80,43 L74,36 L68,46 L62,39 L56,49 L50,42 L44,51 L38,44 L33,47 Z\" fill=\"none\" stroke=\"#8d9bb4\" stroke-width=\"2.6\" stroke-linejoin=\"round\" opacity=\"0.45\"/>\n      <path d=\"M36,33 H92\" stroke=\"#ffffff\" stroke-width=\"1.6\" stroke-linecap=\"round\" opacity=\"0.8\"/>\n      <path d=\"M36,35 H88\" stroke=\"#c94044\" stroke-width=\"1.1\" stroke-linecap=\"round\" opacity=\"0.55\"/>\n    </g>\n    <g fill=\"#e5384d\" stroke=\"#ffd9d2\" stroke-width=\"1\">\n      <path d=\"M55,54 C58,58 59,61 59,63 a4,3.4 0 1 1 -8,0 C51,61 52,58 55,54 Z\"/>\n      <path d=\"M69,46 C71,49 72,51 72,53 a3.2,2.8 0 1 1 -6.4,0 C65.6,51 67,49 69,46 Z\"/>\n      <circle cx=\"80\" cy=\"40\" r=\"2\"/>\n    </g>\n    <path d=\"M60,60 q-2,4 0,6\" stroke=\"#ff9aa6\" stroke-width=\"1.4\" fill=\"none\" stroke-linecap=\"round\"/>\n    <circle cx=\"34\" cy=\"22\" r=\"2\" fill=\"#ffd9d2\" opacity=\"0.6\"/>\n    <circle cx=\"88\" cy=\"64\" r=\"1.6\" fill=\"#ffd9d2\" opacity=\"0.5\"/>\n  </svg>",
  frostlance: "<svg viewBox=\"0 0 120 80\" width=\"100%\" height=\"100%\">\n    <circle cx=\"60\" cy=\"40\" r=\"34\" fill=\"rgba(110,180,255,0.26)\"/>\n    <g transform=\"translate(26 24) rotate(-12)\" stroke=\"#bfe4ff\" stroke-width=\"1.7\" stroke-linecap=\"round\" opacity=\"0.9\">\n      <path d=\"M0,-13 V13 M-11.3,-6.5 L11.3,6.5 M-11.3,6.5 L-1,0.6\"/>\n      <path d=\"M-3.5,-9.5 L0,-13 L3.5,-9.5 M-3.5,9.5 L0,13 L3.5,9.5\"/>\n      <path d=\"M-9.5,-3.5 L-13,0 L-9.5,3.5 M9.5,-3.5 L13,0 L9.5,3.5\"/>\n    </g>\n    <path d=\"M38,31 L42,34\" stroke=\"#bfe4ff\" stroke-width=\"1.7\" stroke-linecap=\"round\" opacity=\"0.8\"/>\n    <polygon points=\"43,35 48,36 45,40\" fill=\"#bfe4ff\" opacity=\"0.75\"/>\n    <circle cx=\"51\" cy=\"43\" r=\"1.3\" fill=\"#bfe4ff\" opacity=\"0.7\"/>\n    <path d=\"M14,44 L20,41\" stroke=\"#bfe4ff\" stroke-width=\"1.5\" stroke-linecap=\"round\" opacity=\"0.5\"/>\n    <g transform=\"rotate(-36 60 40)\">\n      <polygon points=\"18,40 74,37.5 74,42.5 18,40\" fill=\"#cfe8ff\" stroke=\"#eef7ff\" stroke-width=\"1\"/>\n      <polygon points=\"18,40 74,37.5 74,40 18,40\" fill=\"#eef7ff\" opacity=\"0.9\"/>\n      <polygon points=\"16,40 10,36 12,40 10,44\" fill=\"#d6ecff\" stroke=\"#eef7ff\" stroke-width=\"1\"/>\n      <polygon points=\"76,35 80,29 86,31 78,37\" fill=\"#d6ecff\" stroke=\"#eef7ff\" stroke-width=\"1\"/>\n      <polygon points=\"76,45 80,51 86,49 78,43\" fill=\"#d6ecff\" stroke=\"#eef7ff\" stroke-width=\"1\"/>\n      <polygon points=\"74,34 104,40 74,46 82,40\" fill=\"#bfe4ff\" stroke=\"#eef7ff\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/>\n      <polygon points=\"74,34 104,40 74,40\" fill=\"#7fb8e8\"/>\n      <polygon points=\"74,40 104,40 74,46\" fill=\"#5a8fd6\"/>\n      <path d=\"M80,38 L98,40\" stroke=\"#eef7ff\" stroke-width=\"1.4\" stroke-linecap=\"round\" opacity=\"0.8\"/>\n    </g>\n    <path d=\"M22,62 L32,58 M84,66 L94,62\" stroke=\"#bfe4ff\" stroke-width=\"1.5\" stroke-linecap=\"round\" opacity=\"0.5\"/>\n  </svg>",
  arcanebolt: "<svg viewBox=\"0 0 120 80\" width=\"100%\" height=\"100%\">\n    <defs>\n      <radialGradient id=\"arcanebolt-bg\" cx=\"50%\" cy=\"45%\" r=\"60%\"><stop offset=\"0%\" stop-color=\"#4a2a7a\"/><stop offset=\"100%\" stop-color=\"#1a0e30\"/></radialGradient>\n      <linearGradient id=\"arcanebolt-core\" x1=\"0\" y1=\"1\" x2=\"1\" y2=\"0\"><stop offset=\"0%\" stop-color=\"#d6bcff\"/><stop offset=\"55%\" stop-color=\"#ffffff\"/><stop offset=\"100%\" stop-color=\"#9fe8ff\"/></linearGradient>\n    </defs>\n    <circle cx=\"60\" cy=\"40\" r=\"35\" fill=\"url(#arcanebolt-bg)\"/>\n    <circle cx=\"64\" cy=\"36\" r=\"22\" fill=\"none\" stroke=\"#b48ef0\" stroke-width=\"1.5\" opacity=\"0.7\"/>\n    <circle cx=\"64\" cy=\"36\" r=\"16\" fill=\"none\" stroke=\"#b48ef0\" stroke-width=\"1\" stroke-dasharray=\"2 4\" opacity=\"0.8\"/>\n    <g fill=\"#d6bcff\" opacity=\"0.9\">\n      <path d=\"M64,8 l2,4.6 4.6,2 -4.6,2 -2,4.6 -2,-4.6 -4.6,-2 4.6,-2 Z\"/>\n      <path d=\"M64,50 l2,4.6 4.6,2 -4.6,2 -2,4.6 -2,-4.6 -4.6,-2 4.6,-2 Z\"/>\n      <path d=\"M36,30 l1.8,4 4,1.8 -4,1.8 -1.8,4 -1.8,-4 -4,-1.8 4,-1.8 Z\"/>\n      <path d=\"M92,30 l1.8,4 4,1.8 -4,1.8 -1.8,4 -1.8,-4 -4,-1.8 4,-1.8 Z\"/>\n    </g>\n    <path d=\"M22,66 L42,50 L34,46 L54,32 L46,28 L72,12 L62,32 L70,32 L52,46 L60,50 L38,64 Z\" fill=\"url(#arcanebolt-core)\" stroke=\"#f0e0ff\" stroke-width=\"1.4\" stroke-linejoin=\"round\"/>\n    <path d=\"M26,62 L44,48 L38,44 L56,32 L50,28 L66,18\" stroke=\"#ffffff\" stroke-width=\"1.3\" fill=\"none\" stroke-linecap=\"round\" opacity=\"0.8\"/>\n    <polygon points=\"20,60 26,63 26,71 20,74 14,71 14,63\" fill=\"rgba(120,220,255,0.28)\" stroke=\"#9fe8ff\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/>\n    <path d=\"M20,64 V70 M17,67 H23\" stroke=\"#d2fffb\" stroke-width=\"1.6\" stroke-linecap=\"round\"/>\n    <circle cx=\"88\" cy=\"58\" r=\"2.2\" fill=\"#9fe8ff\" opacity=\"0.8\"/>\n    <circle cx=\"96\" cy=\"48\" r=\"1.5\" fill=\"#d6bcff\" opacity=\"0.7\"/>\n  </svg>",
  wardbreaker: "<svg viewBox=\"0 0 120 80\" width=\"100%\" height=\"100%\">\n    <circle cx=\"60\" cy=\"40\" r=\"34\" fill=\"rgba(150,180,220,0.28)\"/>\n    <g>\n      <path d=\"M56,12 L82,21 L82,42 C82,57 70,66 56,71 C42,66 30,57 30,42 L30,21 Z\" fill=\"#8d9bb4\" stroke=\"#eef3fc\" stroke-width=\"2.4\" stroke-linejoin=\"round\"/>\n      <path d=\"M56,12 L82,21 L82,42 C82,57 70,66 56,71 Z\" fill=\"#6c7994\"/>\n      <path d=\"M56,20 L75,27 L75,42 C75,53 67,60 56,64 C45,60 37,53 37,42 L37,27 Z\" fill=\"none\" stroke=\"rgba(255,255,255,.4)\" stroke-width=\"1.4\"/>\n      <path d=\"M60,36 L53,44 L60,48 L52,56\" fill=\"none\" stroke=\"#241a2e\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/>\n      <path d=\"M58,34 L66,28 M62,46 L72,44 M54,54 L58,62\" stroke=\"#241a2e\" stroke-width=\"1.4\" stroke-linecap=\"round\" opacity=\"0.8\"/>\n      <path d=\"M82,25 L73,28 L79,32 L71,35 L82,39 Z\" fill=\"#1c2434\" stroke=\"#3a4a66\" stroke-width=\"1\" stroke-linejoin=\"round\"/>\n      <path d=\"M80,27 L75,29 M78,34 L74,34\" stroke=\"#8d9bb4\" stroke-width=\"1\" stroke-linecap=\"round\" opacity=\"0.7\"/>\n    </g>\n    <g transform=\"rotate(-30 60 40)\">\n      <polygon points=\"34,36 84,38 102,40 84,42 34,44\" fill=\"#dfe7f2\" stroke=\"#ffffff\" stroke-width=\"1.4\" stroke-linejoin=\"round\"/>\n      <polygon points=\"34,40 84,38 102,40 84,42\" fill=\"#8d9bb4\"/>\n      <path d=\"M38,38 H80\" stroke=\"#ffffff\" stroke-width=\"1.2\" stroke-linecap=\"round\" opacity=\"0.7\"/>\n      <rect x=\"24\" y=\"30\" width=\"6\" height=\"20\" rx=\"2.5\" fill=\"#e5bf62\" stroke=\"#fff3cf\" stroke-width=\"1\"/>\n      <rect x=\"8\" y=\"36\" width=\"17\" height=\"8\" rx=\"3.5\" fill=\"#5a3a24\" stroke=\"#d6a86a\" stroke-width=\"1\"/>\n      <path d=\"M12,38 h9 M12,41 h9\" stroke=\"#d6a86a\" stroke-width=\"1\" opacity=\"0.8\"/>\n      <circle cx=\"8\" cy=\"40\" r=\"4\" fill=\"#e5bf62\" stroke=\"#fff3cf\" stroke-width=\"1\"/>\n    </g>\n    <g fill=\"#a9b8d4\" stroke=\"#eef3fc\" stroke-width=\"1.2\" stroke-linejoin=\"round\">\n      <polygon points=\"88,16 96,20 90,28 84,22\"/>\n      <polygon points=\"98,32 106,36 99,42 94,36\"/>\n      <polygon points=\"88,52 95,55 90,62 84,57\"/>\n    </g>\n    <path d=\"M74,14 l2,4 4,2 -4,2 -2,4 -2,-4 -4,-2 4,-2 Z\" fill=\"#ffe9a8\" opacity=\"0.9\"/>\n  </svg>",
  chainstrike: "<svg viewBox=\"0 0 120 80\" width=\"100%\" height=\"100%\">\n    <defs>\n      <linearGradient id=\"chainstrike-steel\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"0\"><stop offset=\"0%\" stop-color=\"#ffffff\"/><stop offset=\"55%\" stop-color=\"#dfe7f2\"/><stop offset=\"100%\" stop-color=\"#8d9bb4\"/></linearGradient>\n    </defs>\n    <circle cx=\"60\" cy=\"40\" r=\"34\" fill=\"rgba(255,160,90,0.26)\"/>\n    <g transform=\"translate(36 54) rotate(-26) scale(0.58)\">\n      <path d=\"M-18,12 Q2,-16 20,-6 Q4,-5 -8,13 Z\" fill=\"url(#chainstrike-steel)\" stroke=\"#ffe9dc\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/>\n      <path d=\"M-18,12 Q2,-16 20,-6\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"1.7\" stroke-linecap=\"round\" opacity=\"0.9\"/>\n      <path d=\"M14,-5 L4,2\" stroke=\"#8d9bb4\" stroke-width=\"1.4\" stroke-linecap=\"round\" opacity=\"0.7\"/>\n    </g>\n    <g fill=\"none\" stroke-linecap=\"round\">\n      <rect x=\"43\" y=\"47\" width=\"15\" height=\"9\" rx=\"4.5\" transform=\"rotate(-26 50.5 51.5)\" stroke=\"#c7d2e8\" stroke-width=\"2.4\"/>\n      <rect x=\"52\" y=\"43\" width=\"9\" height=\"13\" rx=\"4.5\" transform=\"rotate(-26 56.5 49.5)\" stroke=\"#8fa0c0\" stroke-width=\"2.2\"/>\n    </g>\n    <g transform=\"translate(64 44) rotate(-26) scale(0.8)\">\n      <path d=\"M-18,12 Q2,-16 20,-6 Q4,-5 -8,13 Z\" fill=\"url(#chainstrike-steel)\" stroke=\"#ffe9dc\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/>\n      <path d=\"M-18,12 Q2,-16 20,-6\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"1.7\" stroke-linecap=\"round\" opacity=\"0.9\"/>\n      <path d=\"M14,-5 L4,2\" stroke=\"#8d9bb4\" stroke-width=\"1.4\" stroke-linecap=\"round\" opacity=\"0.7\"/>\n    </g>\n    <g fill=\"none\" stroke-linecap=\"round\">\n      <rect x=\"70\" y=\"35\" width=\"15\" height=\"9\" rx=\"4.5\" transform=\"rotate(-26 77.5 39.5)\" stroke=\"#c7d2e8\" stroke-width=\"2.4\"/>\n      <rect x=\"79\" y=\"31\" width=\"9\" height=\"13\" rx=\"4.5\" transform=\"rotate(-26 83.5 37.5)\" stroke=\"#8fa0c0\" stroke-width=\"2.2\"/>\n    </g>\n    <g transform=\"translate(96 27) rotate(-26) scale(1.08)\">\n      <path d=\"M-18,12 Q2,-16 20,-6 Q4,-5 -8,13 Z\" fill=\"url(#chainstrike-steel)\" stroke=\"#ffd9c2\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/>\n      <path d=\"M-18,12 Q2,-16 20,-6\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"1.7\" stroke-linecap=\"round\"/>\n      <path d=\"M14,-5 L4,2\" stroke=\"#c99a8a\" stroke-width=\"1.4\" stroke-linecap=\"round\" opacity=\"0.7\"/>\n    </g>\n    <g transform=\"translate(108 14)\" stroke=\"#ffe9a8\" stroke-width=\"1.8\" stroke-linecap=\"round\">\n      <path d=\"M0,0 L-7,-3\"/><path d=\"M0,0 L-1,-8\"/><path d=\"M0,0 L6,4\"/>\n    </g>\n    <g transform=\"translate(78 20)\" stroke=\"#ffe9a8\" stroke-width=\"1.6\" stroke-linecap=\"round\" opacity=\"0.8\">\n      <path d=\"M0,0 L-5,-2\"/><path d=\"M0,0 L0,-6\"/><path d=\"M0,0 L4,3\"/>\n    </g>\n    <circle cx=\"22\" cy=\"62\" r=\"2\" fill=\"#ffd9c2\" opacity=\"0.6\"/>\n    <circle cx=\"32\" cy=\"70\" r=\"1.4\" fill=\"#ffd9c2\" opacity=\"0.5\"/>\n  </svg>",
  pommelstrike: "<svg viewBox=\"0 0 120 80\" width=\"100%\" height=\"100%\">\n    <circle cx=\"60\" cy=\"40\" r=\"34\" fill=\"rgba(255,215,120,0.26)\"/>\n    <g stroke=\"#ffe9a8\" stroke-width=\"2.2\" stroke-linecap=\"round\">\n      <path d=\"M58,16 L44,10\"/><path d=\"M58,16 L42,20\"/><path d=\"M58,16 L50,29\"/>\n      <path d=\"M58,16 L72,10\"/><path d=\"M58,16 L76,20\"/><path d=\"M58,16 L68,29\"/>\n    </g>\n    <g>\n      <polygon points=\"53,32 63,32 61,56 58,66 55,56\" fill=\"#cfd9ea\" stroke=\"#ffffff\" stroke-width=\"1.4\" stroke-linejoin=\"round\"/>\n      <polygon points=\"58,32 63,32 61,56 58,66\" fill=\"#8d9bb4\"/>\n      <path d=\"M58,34 V58\" stroke=\"#ffffff\" stroke-width=\"1.1\" opacity=\"0.7\"/>\n      <rect x=\"42\" y=\"27\" width=\"32\" height=\"5.5\" rx=\"2.7\" fill=\"#e5bf62\" stroke=\"#fff3cf\" stroke-width=\"1\"/>\n      <rect x=\"54.5\" y=\"14\" width=\"7\" height=\"14\" rx=\"2\" fill=\"#5a3a24\" stroke=\"#d6a86a\" stroke-width=\"0.8\"/>\n      <path d=\"M55,18 h6 M55,22 h6 M55,26 h6\" stroke=\"#d6a86a\" stroke-width=\"1\" opacity=\"0.8\"/>\n      <circle cx=\"58\" cy=\"10\" r=\"6\" fill=\"#e5bf62\" stroke=\"#fff3cf\" stroke-width=\"1.4\"/>\n      <circle cx=\"56\" cy=\"8.5\" r=\"1.8\" fill=\"#fff7dc\" opacity=\"0.9\"/>\n      <path d=\"M52,10 L55,10\" stroke=\"#b07a26\" stroke-width=\"1.2\"/>\n    </g>\n    <polygon points=\"44,8 48,12 44,14\" fill=\"#ffe9a8\" opacity=\"0.8\"/>\n    <polygon points=\"74,8 70,12 74,14\" fill=\"#ffe9a8\" opacity=\"0.7\"/>\n    <path d=\"M64,62 Q74,68 82,62\" stroke=\"#ffe9a8\" stroke-width=\"1.6\" fill=\"none\" stroke-dasharray=\"2 4\" stroke-linecap=\"round\" opacity=\"0.7\"/>\n    <g transform=\"translate(88 58) rotate(14)\">\n      <rect x=\"-9\" y=\"-13\" width=\"18\" height=\"27\" rx=\"2.5\" fill=\"#f4e8d4\" stroke=\"#fff4e4\" stroke-width=\"1.4\"/>\n      <path d=\"M0,-5 L4,1 L0,7 L-4,1 Z\" fill=\"#c94050\"/>\n      <path d=\"M-4,-9 h8 M-5,-6 h4\" stroke=\"#c94050\" stroke-width=\"1\" opacity=\"0.6\"/>\n    </g>\n  </svg>",
  hexbolt: "<svg viewBox=\"0 0 120 80\" width=\"100%\" height=\"100%\">\n    <defs>\n      <radialGradient id=\"hexbolt-bg\" cx=\"50%\" cy=\"42%\" r=\"60%\"><stop offset=\"0%\" stop-color=\"#4a1a5e\"/><stop offset=\"100%\" stop-color=\"#180a24\"/></radialGradient>\n      <linearGradient id=\"hexbolt-bolt\" x1=\"0\" y1=\"1\" x2=\"1\" y2=\"0\"><stop offset=\"0%\" stop-color=\"#7a3df0\"/><stop offset=\"55%\" stop-color=\"#c86bff\"/><stop offset=\"100%\" stop-color=\"#ffe9ff\"/></linearGradient>\n    </defs>\n    <circle cx=\"60\" cy=\"40\" r=\"35\" fill=\"url(#hexbolt-bg)\"/>\n    <g stroke=\"#9fe8ff\" fill=\"none\" stroke-width=\"1.8\" stroke-linejoin=\"round\">\n      <path d=\"M30,12 L42,18 L42,32 L30,38 L18,32 L18,18 Z\" stroke-dasharray=\"4 5\" opacity=\"0.55\"/>\n      <path d=\"M30,12 L42,18 L42,22\" opacity=\"0.85\"/>\n      <path d=\"M30,12 L18,18 L18,24\" opacity=\"0.75\"/>\n    </g>\n    <path d=\"M40,22 L34,28 L38,31 L32,37\" stroke=\"#9fe8ff\" stroke-width=\"1.4\" fill=\"none\" opacity=\"0.6\"/>\n    <polygon points=\"14,26 18,20 22,26 18,32\" fill=\"#9fe8ff\" opacity=\"0.5\"/>\n    <path d=\"M20,70 L42,52 L34,48 L54,34 L46,30 L68,18 L60,36 L68,36 L50,50 L58,52 L36,68 Z\" fill=\"url(#hexbolt-bolt)\" stroke=\"#f0d8ff\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/>\n    <path d=\"M26,64 L44,50 L38,46 L54,36 L48,32 L64,22\" stroke=\"#ffffff\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\" opacity=\"0.8\"/>\n    <g transform=\"translate(74 20)\" stroke=\"#ffe9ff\" stroke-width=\"1.4\" fill=\"none\" stroke-linejoin=\"round\" opacity=\"0.95\">\n      <path d=\"M0,-9 L7.8,4.5 L-7.8,4.5 Z\"/>\n      <path d=\"M0,9 L7.8,-4.5 L-7.8,-4.5 Z\"/>\n      <circle cx=\"0\" cy=\"0\" r=\"2\" fill=\"#ffe9ff\" stroke=\"none\"/>\n    </g>\n    <path d=\"M86,50 q6,-8 0,-14 q-5,-6 2,-12\" stroke=\"#c86bff\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\" opacity=\"0.7\"/>\n    <path d=\"M96,62 q4,-6 0,-10\" stroke=\"#c86bff\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" opacity=\"0.5\"/>\n    <circle cx=\"90\" cy=\"64\" r=\"2\" fill=\"#c86bff\" opacity=\"0.8\"/>\n    <circle cx=\"100\" cy=\"42\" r=\"1.5\" fill=\"#ffe9ff\" opacity=\"0.7\"/>\n  </svg>",
  momentum: "<svg viewBox=\"0 0 120 80\" width=\"100%\" height=\"100%\">\n    <defs>\n      <linearGradient id=\"momentum-stone\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#e8eef8\"/><stop offset=\"45%\" stop-color=\"#9aa8c0\"/><stop offset=\"100%\" stop-color=\"#3e4862\"/></linearGradient>\n      <linearGradient id=\"momentum-trail\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"0\"><stop offset=\"0%\" stop-color=\"#ff8a3d\" stop-opacity=\"0\"/><stop offset=\"100%\" stop-color=\"#ffd166\"/></linearGradient>\n    </defs>\n    <circle cx=\"60\" cy=\"40\" r=\"34\" fill=\"rgba(255,150,80,0.26)\"/>\n    <path d=\"M10,34 Q36,26 60,28\" stroke=\"url(#momentum-trail)\" stroke-width=\"2.6\" fill=\"none\" stroke-linecap=\"round\" opacity=\"0.6\"/>\n    <path d=\"M8,44 Q34,36 58,36\" stroke=\"url(#momentum-trail)\" stroke-width=\"3.4\" fill=\"none\" stroke-linecap=\"round\" opacity=\"0.8\"/>\n    <path d=\"M12,54 Q36,46 58,44\" stroke=\"url(#momentum-trail)\" stroke-width=\"2.2\" fill=\"none\" stroke-linecap=\"round\" opacity=\"0.5\"/>\n    <g fill=\"#ffd9a8\">\n      <circle cx=\"20\" cy=\"62\" r=\"4\" opacity=\"0.3\"/>\n      <circle cx=\"12\" cy=\"58\" r=\"2.6\" opacity=\"0.22\"/>\n      <circle cx=\"30\" cy=\"66\" r=\"3\" opacity=\"0.26\"/>\n    </g>\n    <path d=\"M66,18 L84,24 L92,38 L86,54 L70,63 L54,57 L46,42 L54,25 Z\" fill=\"url(#momentum-stone)\" stroke=\"#f4f7fc\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/>\n    <path d=\"M66,18 L84,24 L92,38 L86,54 L70,63 L66,48 Z\" fill=\"#2e3850\" opacity=\"0.5\"/>\n    <path d=\"M66,18 L54,25 L46,42 L54,57 L66,48 Z\" fill=\"#ffffff\" opacity=\"0.28\"/>\n    <path d=\"M58,30 L64,38 L59,44 L67,49 L72,56\" stroke=\"#1e2638\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\" opacity=\"0.8\"/>\n    <path d=\"M76,26 L82,31\" stroke=\"#ffffff\" stroke-width=\"1.8\" stroke-linecap=\"round\" opacity=\"0.9\"/>\n    <path d=\"M57,40 L63,46 L58,52\" stroke=\"#ffb347\" stroke-width=\"1.8\" fill=\"none\" stroke-linecap=\"round\" opacity=\"0.95\"/>\n    <g fill=\"#9aa8c0\" stroke=\"#e8eef8\" stroke-width=\"0.6\">\n      <polygon points=\"40,68 45,66 42,71\"/>\n      <polygon points=\"94,60 99,58 97,63\"/>\n    </g>\n    <g stroke=\"#ffd9a8\" stroke-width=\"1.6\" stroke-linecap=\"round\" opacity=\"0.6\">\n      <path d=\"M36,64 L30,66\"/><path d=\"M100,66 L94,66\"/>\n    </g>\n  </svg>",
  twinfang: "<svg viewBox=\"0 0 120 80\" width=\"100%\" height=\"100%\">\n    <defs>\n      <linearGradient id=\"twinfang-fang\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#fffaf0\"/><stop offset=\"60%\" stop-color=\"#f0e2c8\"/><stop offset=\"100%\" stop-color=\"#c9a878\"/></linearGradient>\n    </defs>\n    <circle cx=\"60\" cy=\"40\" r=\"34\" fill=\"rgba(220,50,70,0.3)\"/>\n    <circle cx=\"60\" cy=\"38\" r=\"22\" fill=\"none\" stroke=\"#ff9aa6\" stroke-width=\"1\" opacity=\"0.25\" stroke-dasharray=\"2 5\"/>\n    <path d=\"M34,10 C42,24 54,40 72,58 C58,50 42,32 28,18 Z\" fill=\"url(#twinfang-fang)\" stroke=\"#fff6e8\" stroke-width=\"1.4\" stroke-linejoin=\"round\"/>\n    <path d=\"M34,10 C42,24 54,40 72,58 C52,44 38,28 28,18 Z\" fill=\"#c9a878\" opacity=\"0.35\"/>\n    <path d=\"M86,10 C78,24 66,40 48,58 C62,50 78,32 92,18 Z\" fill=\"url(#twinfang-fang)\" stroke=\"#fff6e8\" stroke-width=\"1.4\" stroke-linejoin=\"round\"/>\n    <path d=\"M86,10 C78,24 66,40 48,58 C68,44 82,28 92,18 Z\" fill=\"#c9a878\" opacity=\"0.35\"/>\n    <path d=\"M30,14 Q36,10 40,12 M90,14 Q84,10 80,12\" stroke=\"#a83250\" stroke-width=\"2\" fill=\"none\" opacity=\"0.6\"/>\n    <g fill=\"#e5384d\" stroke=\"#ffd9d2\" stroke-width=\"0.9\">\n      <path d=\"M72,60 C74.5,63.5 75.5,66 75.5,67.8 a3.6,3.1 0 1 1 -7.2,0 C68.3,66 69.5,63.5 72,60 Z\"/>\n      <path d=\"M48,60 C50.5,63.5 51.5,66 51.5,67.8 a3.6,3.1 0 1 1 -7.2,0 C44.3,66 45.5,63.5 48,60 Z\"/>\n    </g>\n    <circle cx=\"84\" cy=\"44\" r=\"2\" fill=\"#e5384d\" opacity=\"0.8\"/>\n    <circle cx=\"36\" cy=\"44\" r=\"1.6\" fill=\"#e5384d\" opacity=\"0.6\"/>\n    <path d=\"M20,50 l3,-5 3,5\" stroke=\"#ff9aa6\" stroke-width=\"1.4\" fill=\"none\" opacity=\"0.5\" stroke-linecap=\"round\"/>\n    <path d=\"M100,50 l-3,-5 -3,5\" stroke=\"#ff9aa6\" stroke-width=\"1.4\" fill=\"none\" opacity=\"0.5\" stroke-linecap=\"round\"/>\n  </svg>",
  glaciersmash: "<svg viewBox=\"0 0 120 80\" width=\"100%\" height=\"100%\">\n    <defs>\n      <linearGradient id=\"glaciersmash-ice\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#f2fbff\"/><stop offset=\"45%\" stop-color=\"#a8d8f5\"/><stop offset=\"100%\" stop-color=\"#4a7fc0\"/></linearGradient>\n      <linearGradient id=\"glaciersmash-deep\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#6aa8e0\"/><stop offset=\"100%\" stop-color=\"#2e5a8a\"/></linearGradient>\n    </defs>\n    <circle cx=\"60\" cy=\"40\" r=\"34\" fill=\"rgba(110,180,255,0.28)\"/>\n    <path d=\"M10,22 L28,8 L52,4 L68,12 L72,24 L60,28 L66,36 L54,38 L58,52 L44,42 L34,46 L30,34 L18,32 Z\" fill=\"url(#glaciersmash-ice)\" stroke=\"#eef7ff\" stroke-width=\"2\" stroke-linejoin=\"round\"/>\n    <path d=\"M52,4 L54,38 L58,52 L44,42 L34,46 L30,34 L18,32 L28,8 Z\" fill=\"url(#glaciersmash-deep)\" opacity=\"0.45\"/>\n    <path d=\"M10,22 L28,8 L52,4 L54,38 L34,46 L30,34 L18,32 Z\" fill=\"#ffffff\" opacity=\"0.3\"/>\n    <path d=\"M52,4 L48,16 L54,24 L46,32 M32,16 L38,22 L34,28\" stroke=\"#2e5a8a\" stroke-width=\"1.3\" fill=\"none\" stroke-linecap=\"round\" opacity=\"0.6\"/>\n    <path d=\"M62,26 L74,22 L78,32 L68,37 Z\" fill=\"url(#glaciersmash-ice)\" stroke=\"#eef7ff\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/>\n    <path d=\"M62,26 L68,37 L78,32 L74,22 Z\" fill=\"url(#glaciersmash-deep)\" opacity=\"0.5\"/>\n    <path d=\"M58,22 Q62,24 64,26\" stroke=\"#bfe4ff\" stroke-width=\"1.4\" fill=\"none\" stroke-dasharray=\"1 3\" stroke-linecap=\"round\" opacity=\"0.8\"/>\n    <circle cx=\"58\" cy=\"53\" r=\"4\" fill=\"#ffffff\" opacity=\"0.9\"/>\n    <g stroke=\"#cfeaff\" stroke-linecap=\"round\" fill=\"none\">\n      <g stroke-width=\"2.4\" opacity=\"0.9\">\n        <path d=\"M58,53 L46,67\"/><path d=\"M58,53 L60,71\"/><path d=\"M58,53 L74,66\"/><path d=\"M58,53 L84,58\"/>\n      </g>\n      <g stroke-width=\"1.2\" opacity=\"0.5\">\n        <path d=\"M46,67 L42,72\"/><path d=\"M60,71 L59,76\"/><path d=\"M74,66 L79,70\"/><path d=\"M84,58 L90,60\"/>\n      </g>\n    </g>\n    <ellipse cx=\"58\" cy=\"62\" rx=\"28\" ry=\"5\" fill=\"none\" stroke=\"#bfe4ff\" stroke-width=\"1.4\" opacity=\"0.4\"/>\n    <g stroke=\"#eef7ff\" stroke-width=\"1.4\" stroke-linejoin=\"round\">\n      <polygon points=\"36,58 43,55 41,63\" fill=\"#d6f0ff\" opacity=\"0.9\"/>\n      <polygon points=\"70,58 77,61 71,66\" fill=\"#bfe4ff\" opacity=\"0.8\"/>\n      <polygon points=\"88,40 95,36 94,45\" fill=\"#d6f0ff\" opacity=\"0.8\"/>\n      <polygon points=\"26,54 32,52 30,59\" fill=\"#bfe4ff\" opacity=\"0.8\"/>\n    </g>\n    <g fill=\"#eef7ff\" opacity=\"0.5\">\n      <circle cx=\"20\" cy=\"44\" r=\"2\"/><circle cx=\"98\" cy=\"28\" r=\"1.6\"/><circle cx=\"34\" cy=\"68\" r=\"1.4\"/>\n    </g>\n  </svg>",
  runicstrike: "<svg viewBox=\"0 0 120 80\" width=\"100%\" height=\"100%\">\n    <defs>\n      <linearGradient id=\"runicstrike-blade\" x1=\"0\" y1=\"1\" x2=\"1\" y2=\"0\"><stop offset=\"0%\" stop-color=\"#5a4a8a\"/><stop offset=\"60%\" stop-color=\"#b8a8e8\"/><stop offset=\"100%\" stop-color=\"#f0e8ff\"/></linearGradient>\n      <radialGradient id=\"runicstrike-halo\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#9fe8ff\" stop-opacity=\"0.5\"/><stop offset=\"100%\" stop-color=\"#9fe8ff\" stop-opacity=\"0\"/></radialGradient>\n    </defs>\n    <circle cx=\"60\" cy=\"40\" r=\"34\" fill=\"rgba(150,110,255,0.3)\"/>\n    <circle cx=\"52\" cy=\"36\" r=\"26\" fill=\"url(#runicstrike-halo)\"/>\n    <g transform=\"rotate(-16 50 36)\">\n      <ellipse cx=\"50\" cy=\"36\" rx=\"24\" ry=\"11\" fill=\"none\" stroke=\"#b48ef0\" stroke-width=\"1.6\" opacity=\"0.85\"/>\n      <ellipse cx=\"50\" cy=\"36\" rx=\"18\" ry=\"7.6\" fill=\"none\" stroke=\"#9fe8ff\" stroke-width=\"0.9\" opacity=\"0.6\" stroke-dasharray=\"2 3\"/>\n      <g stroke=\"#9fe8ff\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.95\">\n        <g transform=\"translate(74 36)\"><path d=\"M-2,-3 L2,-1 L-2,1 L2,3\"/></g>\n        <g transform=\"translate(62 45.5)\"><path d=\"M-2,-3 V3 M-2,0 L2,-2 M-2,0 L2,2\"/></g>\n        <g transform=\"translate(38 45.5)\"><path d=\"M0,-3 L2,0 L0,3 L-2,0 Z\"/></g>\n        <g transform=\"translate(26 36)\"><path d=\"M-2,3 L0,-3 L2,3 M-1,1 H1\"/></g>\n        <g transform=\"translate(38 26.5)\"><path d=\"M-2,-3 H2 M0,-3 V3\"/></g>\n        <g transform=\"translate(62 26.5)\"><path d=\"M2,-3 L-2,0 L2,3\"/></g>\n      </g>\n    </g>\n    <g transform=\"translate(60 40) rotate(-41)\">\n      <polygon points=\"0,-34 4.5,-24 4.5,8 -4.5,8 -4.5,-24\" fill=\"url(#runicstrike-blade)\" stroke=\"#f0e8ff\" stroke-width=\"1.4\" stroke-linejoin=\"round\"/>\n      <polygon points=\"0,-34 4.5,-24 4.5,8 0,8\" fill=\"#5a4a8a\" opacity=\"0.35\"/>\n      <path d=\"M0,-30 V6\" stroke=\"#9fe8ff\" stroke-width=\"1.1\" opacity=\"0.9\"/>\n      <path d=\"M-2,-22 L2,-18 L-2,-14 M-2,-9 L2,-5 L-2,-1\" stroke=\"#9fe8ff\" stroke-width=\"1.3\" fill=\"none\" opacity=\"0.9\"/>\n      <rect x=\"-11\" y=\"8\" width=\"22\" height=\"4.5\" rx=\"2.2\" fill=\"#8a6fd6\" stroke=\"#e0d0ff\" stroke-width=\"1\"/>\n      <rect x=\"-2.5\" y=\"12.5\" width=\"5\" height=\"11\" rx=\"1.2\" fill=\"#3a2c5a\"/>\n      <circle cx=\"0\" cy=\"25\" r=\"3\" fill=\"#b48ef0\" stroke=\"#e0d0ff\" stroke-width=\"1\"/>\n    </g>\n    <g stroke=\"#9fe8ff\" stroke-width=\"2.6\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n      <path d=\"M92,22 L98,16 L104,22\" opacity=\"0.95\"/>\n      <path d=\"M92,30 L98,24 L104,30\" opacity=\"0.5\"/>\n    </g>\n    <circle cx=\"94\" cy=\"38\" r=\"1.6\" fill=\"#9fe8ff\" opacity=\"0.8\"/>\n    <circle cx=\"20\" cy=\"52\" r=\"2\" fill=\"#d6bcff\" opacity=\"0.7\"/>\n    <circle cx=\"28\" cy=\"60\" r=\"1.3\" fill=\"#9fe8ff\" opacity=\"0.6\"/>\n  </svg>",
  backstab: "<svg viewBox=\"0 0 120 80\" width=\"100%\" height=\"100%\">\n    <circle cx=\"60\" cy=\"40\" r=\"34\" fill=\"rgba(150,90,180,0.24)\"/>\n    <path d=\"M46,16 Q60,11 74,16 L85,24 L84,40 L80,66 Q60,73 40,66 L36,40 L35,24 Z\" fill=\"#4a5570\" stroke=\"#eef3fc\" stroke-width=\"2.2\" stroke-linejoin=\"round\"/>\n    <path d=\"M60,14 V69\" stroke=\"#2e3850\" stroke-width=\"1.8\" opacity=\"0.9\"/>\n    <path d=\"M46,16 Q60,11 74,16 L85,24 Q60,36 35,24 Z\" fill=\"#7d8ba3\"/>\n    <path d=\"M40,30 Q47,36 45,48 Q39,54 36,44 Z\" fill=\"#8d9bb4\" stroke=\"#c7d2e8\" stroke-width=\"1.2\"/>\n    <path d=\"M80,30 Q73,36 75,48 Q81,54 84,44 Z\" fill=\"#8d9bb4\" stroke=\"#c7d2e8\" stroke-width=\"1.2\"/>\n    <path d=\"M60,30 V64\" stroke=\"#8d9bb4\" stroke-width=\"3\" stroke-linecap=\"round\" opacity=\"0.6\"/>\n    <path d=\"M56,32 h8 M56,38 h8 M56,44 h8 M56,50 h8 M57,56 h6\" stroke=\"#2e3850\" stroke-width=\"1.2\" opacity=\"0.7\"/>\n    <g fill=\"#dbe6ff\">\n      <circle cx=\"41\" cy=\"19\" r=\"1.3\"/><circle cx=\"79\" cy=\"19\" r=\"1.3\"/><circle cx=\"38\" cy=\"60\" r=\"1.3\"/><circle cx=\"82\" cy=\"60\" r=\"1.3\"/>\n    </g>\n    <g transform=\"translate(62 30) rotate(-38)\">\n      <polygon points=\"0,15 3.4,7 3,0 -3,0 -3.4,7\" fill=\"#dfe7f2\" stroke=\"#ffffff\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/>\n      <polygon points=\"0,15 3.4,7 3,0 0,0\" fill=\"#8d9bb4\"/>\n      <path d=\"M0,12 V2\" stroke=\"#ffffff\" stroke-width=\"0.9\" opacity=\"0.8\"/>\n      <rect x=\"-10\" y=\"-2.5\" width=\"20\" height=\"3.6\" rx=\"1.8\" fill=\"#e5bf62\" stroke=\"#fff3cf\" stroke-width=\"0.8\"/>\n      <rect x=\"-2.6\" y=\"-10\" width=\"5.2\" height=\"7.5\" rx=\"1.4\" fill=\"#4a2f1c\"/>\n      <path d=\"M-2,-8 h4 M-2,-5.5 h4\" stroke=\"#c99a3a\" stroke-width=\"0.8\"/>\n      <circle cx=\"0\" cy=\"-12\" r=\"2.6\" fill=\"#e5bf62\" stroke=\"#fff3cf\" stroke-width=\"0.8\"/>\n    </g>\n    <ellipse cx=\"52\" cy=\"42\" rx=\"4.6\" ry=\"2.4\" transform=\"rotate(-38 52 42)\" fill=\"#3a0a12\"/>\n    <path d=\"M54,44 C52,50 54,54 50,60\" stroke=\"#e5384d\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\"/>\n    <circle cx=\"50\" cy=\"62\" r=\"2.4\" fill=\"#e5384d\" stroke=\"#ffd9d2\" stroke-width=\"0.8\"/>\n    <circle cx=\"56\" cy=\"47\" r=\"1.4\" fill=\"#e5384d\" opacity=\"0.8\"/>\n    <path d=\"M28,34 l4,2 M30,42 l4,-1 M90,34 l-4,2 M88,42 l-4,-1\" stroke=\"#d6bcff\" stroke-width=\"1.4\" stroke-linecap=\"round\" opacity=\"0.5\"/>\n  </svg>",
  soulrend: "<svg viewBox=\"0 0 120 80\" width=\"100%\" height=\"100%\">\n    <defs>\n      <radialGradient id=\"soulrend-orb\" cx=\"50%\" cy=\"38%\" r=\"60%\"><stop offset=\"0%\" stop-color=\"#eafff4\"/><stop offset=\"55%\" stop-color=\"#8ff0c8\"/><stop offset=\"100%\" stop-color=\"#3f8f8a\"/></radialGradient>\n    </defs>\n    <circle cx=\"60\" cy=\"40\" r=\"34\" fill=\"rgba(120,220,190,0.22)\"/>\n    <path d=\"M56,50 C50,58 54,64 46,72 C58,68 62,60 62,52\" fill=\"none\" stroke=\"#8ff0c8\" stroke-width=\"3\" stroke-linecap=\"round\" opacity=\"0.5\"/>\n    <path d=\"M60,16 C67,25 73,32 69,41 C66,49 57,52 52,47 C46,42 48,33 53,28 C55,25 58,22 60,16 Z\" fill=\"url(#soulrend-orb)\" stroke=\"#eafff4\" stroke-width=\"1.4\" stroke-linejoin=\"round\"/>\n    <path d=\"M61,18 L55,26 L62,31 L54,37 L60,43 L56,50\" stroke=\"#16323a\" stroke-width=\"3\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\n    <path d=\"M61,18 L55,26 L62,31 L54,37 L60,43 L56,50\" stroke=\"#b8ffe0\" stroke-width=\"0.9\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.8\"/>\n    <g fill=\"none\" stroke-linecap=\"round\">\n      <path d=\"M18,10 C34,13 46,20 55,30\" stroke=\"#5a2a9a\" stroke-width=\"5.2\" opacity=\"0.8\"/>\n      <path d=\"M18,10 C34,13 46,20 55,30\" stroke=\"#d6bcff\" stroke-width=\"2.8\"/>\n      <path d=\"M14,26 C30,28 42,32 52,38\" stroke=\"#5a2a9a\" stroke-width=\"5.2\" opacity=\"0.8\"/>\n      <path d=\"M14,26 C30,28 42,32 52,38\" stroke=\"#d6bcff\" stroke-width=\"2.8\"/>\n      <path d=\"M16,44 C30,42 40,40 48,40\" stroke=\"#5a2a9a\" stroke-width=\"5.2\" opacity=\"0.8\"/>\n      <path d=\"M16,44 C30,42 40,40 48,40\" stroke=\"#d6bcff\" stroke-width=\"2.8\"/>\n    </g>\n    <g fill=\"#f0e8ff\">\n      <polygon points=\"55,30 51,28 52,33\"/>\n      <polygon points=\"52,38 48,36 49,41\"/>\n      <polygon points=\"48,40 45,39 45,43\"/>\n    </g>\n    <path d=\"M68,28 C73,24 76,19 78,14\" stroke=\"#8ff0c8\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\" stroke-dasharray=\"2 3\"/>\n    <g transform=\"translate(83 12)\" stroke=\"#8ff0c8\" stroke-width=\"2.6\" stroke-linecap=\"round\"><path d=\"M0,-6 V6 M-6,0 H6\"/></g>\n    <path d=\"M52,52 C48,58 44,60 39,62\" stroke=\"#aab4c8\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\" stroke-dasharray=\"2 3\"/>\n    <path d=\"M35,60 C37.5,63 38.5,65.5 38.5,67.3 a3.4,3 0 1 1 -6.8,0 C31.7,65.5 32.5,63 35,60 Z\" fill=\"#8a97b2\" stroke=\"#dbe6ff\" stroke-width=\"0.9\"/>\n    <path d=\"M28,72 L34,70 L40,72\" stroke=\"#8a97b2\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\n    <circle cx=\"72\" cy=\"56\" r=\"1.8\" fill=\"#b8ffe0\" opacity=\"0.8\"/>\n    <circle cx=\"88\" cy=\"46\" r=\"1.3\" fill=\"#d6bcff\" opacity=\"0.7\"/>\n  </svg>",
  pyrestrike: "<svg viewBox=\"0 0 120 80\" width=\"100%\" height=\"100%\">\n    <defs>\n      <linearGradient id=\"pyrestrike-flame\" x1=\"0\" y1=\"1\" x2=\"0\" y2=\"0\"><stop offset=\"0%\" stop-color=\"#ffe9a8\"/><stop offset=\"45%\" stop-color=\"#ff9a3d\"/><stop offset=\"100%\" stop-color=\"#d92a3e\"/></linearGradient>\n    </defs>\n    <circle cx=\"60\" cy=\"40\" r=\"34\" fill=\"rgba(255,140,60,0.32)\"/>\n    <ellipse cx=\"60\" cy=\"54\" rx=\"28\" ry=\"14\" fill=\"#ff8a3d\" opacity=\"0.18\"/>\n    <path d=\"M62,64 C67,56 64,48 71,41 C71,50 77,54 75,62 Z\" fill=\"#ff8a3d\" opacity=\"0.9\"/>\n    <path d=\"M36,63 C33,56 36,50 41,45 C39,52 45,56 45,63 Z\" fill=\"#ff8a3d\" opacity=\"0.85\"/>\n    <path d=\"M40,64 C30,54 34,42 42,36 C40,46 45,48 48,50 C44,40 50,28 58,20 C56,32 66,36 68,46 C70,56 62,64 54,64 Z\" fill=\"url(#pyrestrike-flame)\" stroke=\"#ffe3bd\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/>\n    <path d=\"M46,58 C42,52 44,46 48,42 C47,48 50,50 51,52 C50,46 54,40 58,36 C57,44 62,46 62,52 C62,58 58,60 54,60 Z\" fill=\"#ffe9a8\" opacity=\"0.75\"/>\n    <g transform=\"rotate(7 60 64)\"><rect x=\"24\" y=\"59\" width=\"72\" height=\"10\" rx=\"5\" fill=\"#5a3a24\" stroke=\"#d6a86a\" stroke-width=\"1.2\"/><path d=\"M32,64 h12 M50,64 h8 M64,64 h10\" stroke=\"#3a2012\" stroke-width=\"1.2\" opacity=\"0.7\"/></g>\n    <g transform=\"rotate(-9 60 67)\"><rect x=\"28\" y=\"62\" width=\"64\" height=\"9\" rx=\"4.5\" fill=\"#4a2a18\" stroke=\"#c08c4e\" stroke-width=\"1\"/><path d=\"M48,66 h6 M58,67 h9\" stroke=\"#ff8a3d\" stroke-width=\"1.4\" stroke-linecap=\"round\" opacity=\"0.9\"/></g>\n    <g>\n      <circle cx=\"60\" cy=\"7\" r=\"2.8\" fill=\"#ffd166\" stroke=\"#ffe9a8\" stroke-width=\"0.8\"/>\n      <rect x=\"57.6\" y=\"9\" width=\"4.8\" height=\"10\" rx=\"1.2\" fill=\"#5a3a24\"/>\n      <path d=\"M58,12 h4 M58,15 h4\" stroke=\"#c99a3a\" stroke-width=\"0.8\"/>\n      <rect x=\"50\" y=\"19\" width=\"20\" height=\"4\" rx=\"2\" fill=\"#8a5a2a\" stroke=\"#ffd9a8\" stroke-width=\"1\"/>\n      <polygon points=\"60,58 64.4,47 64.2,22 55.8,22 55.6,47\" fill=\"#2a1e2e\" stroke=\"#ffe3bd\" stroke-width=\"1.4\" stroke-linejoin=\"round\"/>\n      <polygon points=\"60,58 64.4,47 64.2,22 60,22\" fill=\"#4a3448\" opacity=\"0.8\"/>\n      <path d=\"M60,52 V24\" stroke=\"#ffb347\" stroke-width=\"1.4\" opacity=\"0.95\"/>\n      <path d=\"M56.2,40 L55.8,47 L60,56\" stroke=\"#ff8a3d\" stroke-width=\"1.4\" fill=\"none\" opacity=\"0.9\"/>\n      <circle cx=\"60\" cy=\"57\" r=\"3\" fill=\"#ff8a3d\" opacity=\"0.35\"/>\n    </g>\n    <g transform=\"translate(92 21)\">\n      <circle r=\"10\" fill=\"rgba(255,170,90,0.16)\"/>\n      <polygon points=\"0,-8 7.6,5.8 -7.6,5.8\" fill=\"rgba(255,170,90,0.12)\" stroke=\"#ffd166\" stroke-width=\"1.3\" stroke-linejoin=\"round\"/>\n      <path d=\"M0,3.4 C-3.5,0 -2.6,-3.4 0,-6 C0.9,-3.4 2.6,-1.8 1.8,0.8 C3.5,0 3.5,-1.8 2.6,-2.6 C5.2,-0.9 4.4,2.6 0,3.4 Z\" fill=\"#ffd166\"/>\n    </g>\n    <g fill=\"#ffd166\">\n      <path d=\"M30,34 l1.4,3.6 3.6,1.4 -3.6,1.4 -1.4,3.6 -1.4,-3.6 -3.6,-1.4 3.6,-1.4 Z\" opacity=\"0.9\"/>\n      <circle cx=\"78\" cy=\"44\" r=\"1.8\" opacity=\"0.8\"/>\n      <circle cx=\"82\" cy=\"30\" r=\"1.3\" opacity=\"0.6\"/>\n      <circle cx=\"36\" cy=\"20\" r=\"1.5\" opacity=\"0.7\"/>\n    </g>\n  </svg>",
  assassinsverdict: "<svg viewBox=\"0 0 120 80\" width=\"100%\" height=\"100%\">\n    <defs>\n      <radialGradient id=\"assassinsverdict-bg\" cx=\"50%\" cy=\"40%\" r=\"60%\"><stop offset=\"0%\" stop-color=\"#5a2038\"/><stop offset=\"100%\" stop-color=\"#1c0a14\"/></radialGradient>\n    </defs>\n    <circle cx=\"60\" cy=\"40\" r=\"34\" fill=\"url(#assassinsverdict-bg)\"/>\n    <circle cx=\"58\" cy=\"42\" r=\"28\" fill=\"none\" stroke=\"#ff8a9a\" stroke-width=\"1\" opacity=\"0.25\" stroke-dasharray=\"2 5\"/>\n    <path d=\"M58,16 V66\" stroke=\"#d6a86a\" stroke-width=\"4\" stroke-linecap=\"round\"/>\n    <path d=\"M44,66 H72\" stroke=\"#d6a86a\" stroke-width=\"4\" stroke-linecap=\"round\"/>\n    <circle cx=\"58\" cy=\"13\" r=\"3.6\" fill=\"#ffe9a8\" stroke=\"#d6a86a\" stroke-width=\"1\"/>\n    <path d=\"M20,24 L92,34\" stroke=\"#d6a86a\" stroke-width=\"4\" stroke-linecap=\"round\"/>\n    <path d=\"M22,25 L18,40 M22,25 L32,40\" stroke=\"#ffe9a8\" stroke-width=\"1.2\" opacity=\"0.85\"/>\n    <path d=\"M10,40 Q22,52 34,40\" fill=\"#7d5a2a\" stroke=\"#ffe9a8\" stroke-width=\"2\"/>\n    <path d=\"M22,33 C19.5,29 14,29.5 14,34 C14,37 18,39.5 22,42 C26,39.5 30,37 30,34 C30,29.5 24.5,29 22,33 Z\" fill=\"#e5384d\" stroke=\"#ffd9d2\" stroke-width=\"1\"/>\n    <path d=\"M22,31.5 L21,35 L23,36 L21,40\" stroke=\"#7d1a24\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/>\n    <path d=\"M90,34 L86,46 M90,34 L96,46\" stroke=\"#ffe9a8\" stroke-width=\"1.2\" opacity=\"0.85\"/>\n    <path d=\"M78,46 Q86,56 94,46\" fill=\"#7d5a2a\" stroke=\"#ffe9a8\" stroke-width=\"2\"/>\n    <g transform=\"translate(86 30)\">\n      <circle cx=\"0\" cy=\"0\" r=\"2.6\" fill=\"#e5bf62\" stroke=\"#fff3cf\" stroke-width=\"0.8\"/>\n      <rect x=\"-2\" y=\"2.5\" width=\"4\" height=\"7\" rx=\"1.1\" fill=\"#5a3a24\"/>\n      <rect x=\"-7.5\" y=\"9.5\" width=\"15\" height=\"3.2\" rx=\"1.6\" fill=\"#e5bf62\" stroke=\"#fff3cf\" stroke-width=\"0.7\"/>\n      <polygon points=\"0,28 3,17 2.8,12.7 -2.8,12.7 -3,17\" fill=\"#dfe7f2\" stroke=\"#ffffff\" stroke-width=\"1\" stroke-linejoin=\"round\"/>\n      <polygon points=\"0,28 3,17 2.8,12.7 0,12.7\" fill=\"#8d9bb4\"/>\n    </g>\n    <path d=\"M86,58 C88,61 89,63 89,64.6 a3.2,2.8 0 1 1 -6.4,0 C82.6,63 84,61 86,58 Z\" fill=\"#e5384d\" stroke=\"#ffd9d2\" stroke-width=\"0.8\"/>\n    <path d=\"M40,20 l2,-5 2,5\" stroke=\"#ff9aa6\" stroke-width=\"1.3\" fill=\"none\" opacity=\"0.5\" stroke-linecap=\"round\"/>\n    <circle cx=\"76\" cy=\"18\" r=\"1.5\" fill=\"#ff8a9a\" opacity=\"0.6\"/>\n    <circle cx=\"34\" cy=\"60\" r=\"1.8\" fill=\"#ff8a9a\" opacity=\"0.5\"/>\n  </svg>",
  bloodfrenzy: "<svg viewBox=\"0 0 120 80\" width=\"100%\" height=\"100%\">\n    <defs>\n      <clipPath id=\"bloodfrenzy-heart\"><path d=\"M0,14 C-10,6 -18,0 -18,-8 C-18,-14 -13,-18 -7,-18 C-3,-18 -1,-16 0,-13 C1,-16 3,-18 7,-18 C13,-18 18,-14 18,-8 C18,0 10,6 0,14 Z\"/></clipPath>\n    </defs>\n    <circle cx=\"60\" cy=\"40\" r=\"34\" fill=\"rgba(200,30,50,0.32)\"/>\n    <path d=\"M22,56 Q16,44 24,32\" stroke=\"#ff9aa6\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\" opacity=\"0.55\"/>\n    <path d=\"M98,48 Q104,36 96,24\" stroke=\"#ff9aa6\" stroke-width=\"2\" fill=\"none\" stroke-linecap=\"round\" opacity=\"0.55\"/>\n    <g transform=\"translate(54 40) rotate(-7) scale(1.15)\">\n      <path d=\"M0,14 C-10,6 -18,0 -18,-8 C-18,-14 -13,-18 -7,-18 C-3,-18 -1,-16 0,-13 C1,-16 3,-18 7,-18 C13,-18 18,-14 18,-8 C18,0 10,6 0,14 Z\" fill=\"#b3243a\" stroke=\"#ffd9d2\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/>\n      <path d=\"M0,-13 C-2,-8 -4,-4 -2,0 C0,4 -2,8 0,13\" stroke=\"#7d1a24\" stroke-width=\"1.6\" fill=\"none\" opacity=\"0.8\"/>\n      <g clip-path=\"url(#bloodfrenzy-heart)\" stroke-linecap=\"round\" fill=\"none\">\n        <path d=\"M-24,-16 Q-4,-4 18,2\" stroke=\"#5a0a14\" stroke-width=\"3.8\"/>\n        <path d=\"M-20,-8 Q2,2 20,8\" stroke=\"#5a0a14\" stroke-width=\"3.8\"/>\n        <path d=\"M-18,0 Q0,8 16,14\" stroke=\"#5a0a14\" stroke-width=\"3.4\"/>\n        <path d=\"M-24,-17.4 Q-4,-5.4 18,0.6\" stroke=\"#ff8a96\" stroke-width=\"1.1\"/>\n        <path d=\"M-20,-9.4 Q2,0.6 20,6.6\" stroke=\"#ff8a96\" stroke-width=\"1.1\"/>\n        <path d=\"M-18,-1.4 Q0,6.6 16,12.6\" stroke=\"#ff8a96\" stroke-width=\"1\"/>\n      </g>\n    </g>\n    <g fill=\"#e5384d\" stroke=\"#ffd9d2\" stroke-width=\"0.8\">\n      <path d=\"M74,38 C76.5,41 77.5,43.5 77.5,45.3 a3.4,3 0 1 1 -6.8,0 C70.7,43.5 71.5,41 74,38 Z\"/>\n      <path d=\"M78,46 C80,48.5 80.8,50.5 80.8,52 a3,2.6 0 1 1 -6,0 C74.8,50.5 76,48.5 78,46 Z\"/>\n      <path d=\"M70,52 C72,54.5 72.8,56.5 72.8,58 a3,2.6 0 1 1 -6,0 C66.8,56.5 68,54.5 70,52 Z\"/>\n    </g>\n    <circle cx=\"64\" cy=\"30\" r=\"2\" fill=\"#e5384d\"/>\n    <circle cx=\"36\" cy=\"24\" r=\"1.6\" fill=\"#ff9aa6\" opacity=\"0.8\"/>\n    <circle cx=\"30\" cy=\"48\" r=\"1.4\" fill=\"#ff9aa6\" opacity=\"0.6\"/>\n  </svg>",
  colossuscleave: "<svg viewBox=\"0 0 120 80\" width=\"100%\" height=\"100%\">\n    <defs>\n      <linearGradient id=\"colossuscleave-stone\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#e8dcc0\"/><stop offset=\"45%\" stop-color=\"#b8a888\"/><stop offset=\"100%\" stop-color=\"#6b5a44\"/></linearGradient>\n    </defs>\n    <circle cx=\"60\" cy=\"40\" r=\"34\" fill=\"rgba(255,170,90,0.28)\"/>\n    <g transform=\"translate(54 38) rotate(-42)\">\n      <rect x=\"-3.5\" y=\"-36\" width=\"7\" height=\"16\" rx=\"2\" fill=\"#5a3a24\" stroke=\"#d6a86a\" stroke-width=\"1\"/>\n      <path d=\"M-3,-33 h6 M-3,-29 h6\" stroke=\"#d6a86a\" stroke-width=\"1\" opacity=\"0.8\"/>\n      <rect x=\"-11\" y=\"-22\" width=\"22\" height=\"5\" rx=\"2\" fill=\"#8a7a5a\" stroke=\"#e8dcc0\" stroke-width=\"1\"/>\n      <path d=\"M-14,-17 L14,-17 L17,4 L12,18 L4,28 L-6,24 L-12,10 Z\" fill=\"url(#colossuscleave-stone)\" stroke=\"#f4ecd8\" stroke-width=\"2\" stroke-linejoin=\"round\"/>\n      <path d=\"M-14,-17 L-6,24 L4,28 L14,-17 Z\" fill=\"#6b5a44\" opacity=\"0.4\"/>\n      <path d=\"M-8,-10 L-2,-2 L-6,6 L0,14\" stroke=\"#4a3c2c\" stroke-width=\"1.4\" fill=\"none\" stroke-linecap=\"round\" opacity=\"0.8\"/>\n      <path d=\"M10,-12 L13,0\" stroke=\"#ffffff\" stroke-width=\"1.6\" stroke-linecap=\"round\" opacity=\"0.7\"/>\n      <path d=\"M12,12 L9,16\" stroke=\"#4a3c2c\" stroke-width=\"1.2\" opacity=\"0.7\"/>\n      <circle cx=\"-11\" cy=\"-6\" r=\"1.6\" fill=\"#7fae6a\" opacity=\"0.8\"/>\n      <circle cx=\"8\" cy=\"20\" r=\"1.4\" fill=\"#7fae6a\" opacity=\"0.7\"/>\n    </g>\n    <g>\n      <path d=\"M80,32 L65,39 L65,51 C65,60 72,66 79,70 L76,58 L80,49 L77,42 Z\" fill=\"#8d9bb4\" stroke=\"#eef3fc\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/>\n      <g transform=\"rotate(9 84 50)\">\n        <path d=\"M84,33 L99,40 L99,52 C99,61 92,67 85,71 L88,59 L84,50 L87,43 Z\" fill=\"#8d9bb4\" stroke=\"#eef3fc\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/>\n        <path d=\"M90,38 L99,41 L99,52 C99,60 94,66 88,69 L90,58 L87,50 Z\" fill=\"#55627d\" opacity=\"0.55\"/>\n      </g>\n      <path d=\"M81,34 L78,41 L81,46 L77,52 L80,58 L77,64\" stroke=\"#ffffff\" stroke-width=\"1.1\" fill=\"none\" stroke-linecap=\"round\" opacity=\"0.75\"/>\n      <path d=\"M80,42 L77,47 L80,51 L77,56\" stroke=\"#ffe5a0\" stroke-width=\"1.4\" fill=\"none\" stroke-linecap=\"round\" opacity=\"0.9\"/>\n      <path d=\"M84,44 L87,49 L84,53 L87,58\" stroke=\"#ffe5a0\" stroke-width=\"1.4\" fill=\"none\" stroke-linecap=\"round\" opacity=\"0.7\"/>\n      <polygon points=\"81,36 85,40 80,44 78,39\" fill=\"#ffffff\" opacity=\"0.85\"/>\n      <path d=\"M69,44 L74,48 M94,46 L90,50\" stroke=\"#c7d2e8\" stroke-width=\"1.1\" stroke-linecap=\"round\" opacity=\"0.7\"/>\n    </g>\n    <g fill=\"#a9b8d4\" stroke=\"#eef3fc\" stroke-width=\"1\" stroke-linejoin=\"round\">\n      <polygon points=\"62,28 68,31 63,37 60,32\"/>\n      <polygon points=\"100,64 106,67 101,72 97,68\"/>\n      <polygon points=\"72,72 77,75 73,79 69,75\"/>\n      <polygon points=\"104,26 109,29 105,34 101,30\"/>\n    </g>\n    <path d=\"M92,20 L98,16 M104,34 L110,32 M34,58 L28,62\" stroke=\"#ffe9a8\" stroke-width=\"1.8\" stroke-linecap=\"round\" opacity=\"0.7\"/>\n    <circle cx=\"30\" cy=\"24\" r=\"1.8\" fill=\"#ffe9a8\" opacity=\"0.6\"/>\n    <circle cx=\"100\" cy=\"50\" r=\"1.4\" fill=\"#ffe9a8\" opacity=\"0.5\"/>\n  </svg>",
  perfectstrike: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="perfectstrike-halo" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fff3c4" stop-opacity="0.6"/><stop offset="65%" stop-color="#ffcf6a" stop-opacity="0.18"/><stop offset="100%" stop-color="#ffcf6a" stop-opacity="0"/></radialGradient>
      <linearGradient id="perfectstrike-blade" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#fffaf0"/><stop offset="55%" stop-color="#e8eef8"/><stop offset="100%" stop-color="#9aa8c0"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,205,110,0.24)"/>
    <circle cx="60" cy="40" r="28" fill="url(#perfectstrike-halo)"/>
    <circle cx="60" cy="40" r="26" fill="none" stroke="#ffe9a8" stroke-width="1.1" stroke-dasharray="2 5" opacity="0.7"/>
    <circle cx="60" cy="40" r="17" fill="none" stroke="#ffe9a8" stroke-width="1.4" opacity="0.8"/>
    <g stroke="#ffe9a8" stroke-width="1.6" stroke-linecap="round" opacity="0.85">
      <path d="M60,5 V11"/><path d="M60,69 V75"/><path d="M25,40 H31"/><path d="M89,40 H95"/>
    </g>
    <circle cx="60" cy="40" r="9" fill="#ffd166" opacity="0.2"/>
    <g transform="translate(60 41)">
      <path d="M0,-9 L2,-2 L9,0 L2,2 L0,9 L-2,2 L-9,0 L-2,-2 Z" fill="#fff3c4" opacity="0.95"/>
      <g stroke="#ffd166" stroke-width="1.2" stroke-linecap="round" opacity="0.9">
        <path d="M8,6 L14,11"/><path d="M-8,6 L-14,11"/><path d="M7,-7 L12,-12"/><path d="M-7,-7 L-13,-11"/>
      </g>
    </g>
    <circle cx="60" cy="4" r="3.4" fill="#e5bf62" stroke="#fff3cf" stroke-width="1"/>
    <rect x="57" y="7" width="6" height="8" rx="1.6" fill="#5a3a24" stroke="#c99a3a" stroke-width="0.7"/>
    <path d="M58,9 h4 M58,12 h4" stroke="#c99a3a" stroke-width="0.7"/>
    <path d="M45,15 Q60,20 75,15 L72,19.4 Q60,23 48,19.4 Z" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.9"/>
    <polygon points="60,40 50,19 55.4,15 64.6,15 70,19" fill="url(#perfectstrike-blade)" stroke="#fffaf0" stroke-width="1.2" stroke-linejoin="round"/>
    <polygon points="60,40 64.6,15 70,19" fill="#8d9bb4" opacity="0.55"/>
    <path d="M60,18 V37" stroke="#ffffff" stroke-width="1" opacity="0.8"/>
    <g transform="translate(26 62) rotate(-12)">
      <path d="M0,-9 L8,-6 L8,1 C8,6 4,9 0,11 C-4,9 -8,6 -8,1 L-8,-6 Z" fill="#e0a090" stroke="#ffd9c2" stroke-width="1.3" stroke-linejoin="round" opacity="0.9"/>
      <path d="M-1,-6 L2,-1 L-1,2 L2,6" stroke="#7d2b24" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    </g>
    <g fill="#ffe9a8" opacity="0.7"><circle cx="90" cy="19" r="1.6"/><circle cx="96" cy="29" r="1.2"/><circle cx="30" cy="20" r="1.4"/></g>
  </svg>`,
  apocalypse: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="apocalypse-sky" cx="50%" cy="36%" r="62%"><stop offset="0%" stop-color="#6b1a1a"/><stop offset="100%" stop-color="#1c080e"/></radialGradient>
      <linearGradient id="apocalypse-rock" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#6a3a4a"/><stop offset="60%" stop-color="#2e1620"/><stop offset="100%" stop-color="#120810"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="url(#apocalypse-sky)"/>
    <path d="M108,2 C100,16 92,22 80,26 C88,29 92,34 88,40 C102,33 106,20 108,2 Z" fill="#d92a3e" opacity="0.8"/>
    <path d="M105,4 C97,18 90,23 79,27 C86,30 89,35 86,39 C98,33 103,20 105,4 Z" fill="#ff8a3d"/>
    <path d="M102,7 C95,19 90,23 81,27 C86,29 88,32 86,35 C94,30 99,20 102,7 Z" fill="#ffd166"/>
    <path d="M96,12 C92,20 87,23 82,26 C86,27 87,29 86,31 C90,27 94,20 96,12 Z" fill="#fff3c4" opacity="0.9"/>
    <path d="M90,2 C82,8 76,14 72,20" stroke="#3a1020" stroke-width="7" opacity="0.45" stroke-linecap="round" fill="none"/>
    <circle cx="66" cy="30" r="18" fill="none" stroke="#ff8a3d" stroke-width="1.2" stroke-dasharray="3 5" opacity="0.45"/>
    <g transform="translate(66 30) rotate(-24) scale(1.22)">
      <polygon points="-8,-6 1,-10 9,-6 11,2 6,9 -3,10 -10,4" fill="url(#apocalypse-rock)" stroke="#ff8a3d" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M-8,-4 L1,-10 L11,0" fill="none" stroke="#ffb27a" stroke-width="1.2" stroke-linecap="round" opacity="0.8"/>
      <path d="M-4,-5 L0,0 L-2,6 M4,-6 L3,0 L8,3" stroke="#ff9a3d" stroke-width="1.3" fill="none" stroke-linecap="round" opacity="0.95"/>
      <path d="M-6,-3 L-1,-6" stroke="#c86a5a" stroke-width="1.2" stroke-linecap="round" opacity="0.7"/>
    </g>
    <g fill="#ffd166">
      <circle cx="86" cy="16" r="1.8"/><circle cx="92" cy="26" r="1.2"/><circle cx="78" cy="10" r="1.3"/><circle cx="98" cy="36" r="1"/>
    </g>
    <g fill="#ff8a3d" opacity="0.8">
      <polygon points="52,20 55,24 50,25"/>
      <polygon points="44,30 48,31 45,35"/>
    </g>
    <ellipse cx="58" cy="64" rx="34" ry="6" fill="#ff8a3d" opacity="0.18"/>
    <path d="M8,68 L20,63 L30,66 L42,61 L54,65 L66,60 L78,64 L90,60 L102,65 L112,62 L112,78 L8,78 Z" fill="#200a12" stroke="#ff8a3d" stroke-width="1.4" stroke-linejoin="round"/>
    <g stroke="#ff9a3d" stroke-width="1.4" fill="none" stroke-linecap="round" opacity="0.9">
      <path d="M42,61 L40,68 L44,74"/><path d="M66,60 L68,68 L64,75"/><path d="M90,60 L88,67 L92,73"/>
    </g>
    <g fill="#3a1020" stroke="#c86a5a" stroke-width="1">
      <path d="M14,64 V48 h5 v4 h3 v-6 h5 v18 z"/>
      <path d="M30,64 V53 h4 v-3 h3 v14 z"/>
    </g>
    <g fill="#ff9a3d" opacity="0.9">
      <rect x="17" y="55" width="1.8" height="2.6"/>
      <rect x="33" y="57" width="1.6" height="2"/>
    </g>
    <g fill="#e5384d" stroke="#ffd9d2" stroke-width="0.9">
      <path d="M22,22 C24,25.5 25,28 25,29.8 a3.2,2.8 0 1 1 -6,0 C19,28 20,25.5 22,22 Z"/>
      <path d="M14,33 C16,36 16.8,38 16.8,39.6 a2.8,2.4 0 1 1 -5.6,0 C11.2,38 12,36 14,33 Z"/>
    </g>
    <path d="M28,20 Q34,16 40,18" stroke="#ffd9d2" stroke-width="1" fill="none" stroke-dasharray="2 3" opacity="0.5"/>
  </svg>`,
  unbrokenonslaught: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="unbrokenonslaught-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e8eef8"/><stop offset="50%" stop-color="#9aa8c0"/><stop offset="100%" stop-color="#55627d"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,150,80,0.26)"/>
    <g stroke="#ffd166" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-dasharray="2 3" opacity="0.8">
      <path d="M24,26 Q34,34 42,42"/>
      <path d="M18,44 Q30,46 40,48"/>
      <path d="M24,60 Q34,54 42,52"/>
    </g>
    <g transform="translate(20 24) scale(0.55)">
      <path d="M0,-14 L11,-9 L11,2 C11,8 5,11 0,13 C-5,11 -11,8 -11,2 L-11,-9 Z" fill="url(#unbrokenonslaught-steel)" stroke="#eef3fc" stroke-width="2"/>
      <path d="M0,-6 L4,0 L0,6 L-4,0 Z" fill="#ffe5a0"/>
    </g>
    <g transform="translate(14 42) scale(0.55)">
      <path d="M0,-14 L11,-9 L11,2 C11,8 5,11 0,13 C-5,11 -11,8 -11,2 L-11,-9 Z" fill="url(#unbrokenonslaught-steel)" stroke="#eef3fc" stroke-width="2"/>
      <path d="M0,-6 L4,0 L0,6 L-4,0 Z" fill="#ffe5a0"/>
    </g>
    <g transform="translate(22 60) scale(0.55)">
      <path d="M0,-14 L11,-9 L11,2 C11,8 5,11 0,13 C-5,11 -11,8 -11,2 L-11,-9 Z" fill="url(#unbrokenonslaught-steel)" stroke="#eef3fc" stroke-width="2"/>
      <path d="M0,-6 L4,0 L0,6 L-4,0 Z" fill="#ffe5a0"/>
    </g>
    <g transform="translate(54 44) rotate(-10)">
      <path d="M-32,-8 L-14,-11 L-12,11 L-32,8 Z" fill="#4a5570" stroke="#c7d2e8" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M-28,-4 L-16,-5 M-28,2 L-16,1" stroke="#8fa0c0" stroke-width="1"/>
      <path d="M-16,-12 L-8,-13 L-7,13 L-15,12 Z" fill="#e5bf62" stroke="#fff3cf" stroke-width="1"/>
      <path d="M-10,-13 C-3,-16 5,-15 10,-11 C15,-7 16,1 13,7 C10,13 3,16 -3,14 C-8,12 -10,8 -10,4 Z" fill="#6c7994" stroke="#eef3fc" stroke-width="1.8" stroke-linejoin="round"/>
      <g fill="#a9b8d4" stroke="#eef3fc" stroke-width="1.1">
        <rect x="-3" y="-13" width="16" height="6.6" rx="3.3"/>
        <rect x="-1" y="-6.6" width="17.5" height="6.6" rx="3.3"/>
        <rect x="-1" y="-0.2" width="17" height="6.6" rx="3.3"/>
        <rect x="-3" y="6.2" width="15" height="6.2" rx="3.1"/>
      </g>
      <g stroke="#4a5570" stroke-width="1" opacity="0.8">
        <path d="M-2,-6.7 H14"/><path d="M0,-0.3 H16"/><path d="M-2,6 H11"/>
      </g>
      <path d="M-9,7 C-4,13 2,15 8,12 C4,14 -2,12 -6,7 Z" fill="#8d9bb4" stroke="#eef3fc" stroke-width="1.1"/>
    </g>
    <g transform="translate(82 32)">
      <path d="M0,-12 L2.4,-3 L12,0 L2.4,3 L0,12 L-2.4,3 L-12,0 L-2.4,-3 Z" fill="#fff3c4" opacity="0.95"/>
      <circle cx="0" cy="0" r="16" fill="none" stroke="#ffd166" stroke-width="1.4" opacity="0.6" stroke-dasharray="3 4"/>
    </g>
    <g fill="#ffd166" opacity="0.85">
      <polygon points="96,14 99,18 94,19"/>
      <polygon points="100,40 104,42 100,45"/>
      <polygon points="92,52 96,55 91,57"/>
    </g>
    <g fill="#a9b8d4" stroke="#eef3fc" stroke-width="0.8">
      <polygon points="76,62 81,65 77,69 73,66"/>
      <polygon points="66,14 70,16 67,20 63,17"/>
    </g>
  </svg>`,
  drainingslash: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="drainingslash-blade" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#fffdf2"/><stop offset="55%" stop-color="#d6dde6"/><stop offset="100%" stop-color="#6a7a8a"/></linearGradient>
      <radialGradient id="drainingslash-gem" cx="45%" cy="40%" r="60%"><stop offset="0%" stop-color="#fff6c4"/><stop offset="60%" stop-color="#ffd166"/><stop offset="100%" stop-color="#b07a26"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(120,220,150,0.2)"/>
    <path d="M34,58 C48,42 66,30 92,20 C82,42 64,56 40,66 C35,67 31,63 34,58 Z" fill="url(#drainingslash-blade)" stroke="#fffdf2" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M88,24 C72,32 56,42 42,56" stroke="#ffffff" stroke-width="1.1" fill="none" stroke-linecap="round" opacity="0.85"/>
    <path d="M92,20 C82,42 64,56 40,66" stroke="#4a5a6a" stroke-width="1" fill="none" stroke-linecap="round" opacity="0.5"/>
    <path d="M90,22 C80,42 62,55 40,64" stroke="#7ed957" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.9"/>
    <path d="M90,22 C80,42 62,55 40,64" stroke="#eaffd9" stroke-width="1" fill="none" stroke-linecap="round" opacity="0.8"/>
    <path d="M70,40 L72,44 M58,50 L60,53" stroke="#4a6a5a" stroke-width="1" stroke-linecap="round" opacity="0.7"/>
    <g fill="#7ed957" stroke="#eaffd9" stroke-width="0.9">
      <path d="M66,44 C68.5,47 69.5,49 69.5,50.6 a3,2.6 0 1 1 -6,0 C63.5,49 64.5,47 66,44 Z"/>
      <path d="M52,54 C54,56.5 54.8,58 54.8,59.3 a2.6,2.2 0 1 1 -5.2,0 C49.6,58 50.4,56.5 52,54 Z"/>
    </g>
    <circle cx="76" cy="34" r="1.8" fill="#b6f79d"/>
    <circle cx="60" cy="48" r="1.4" fill="#b6f79d"/>
    <g transform="translate(37 61) rotate(52)">
      <rect x="-10" y="-2" width="20" height="4" rx="2" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.8"/>
      <rect x="-2.6" y="2" width="5.2" height="11" rx="1.4" fill="#3a2a12" stroke="#c99a3a" stroke-width="0.7"/>
      <path d="M-1,5 h2 M-1,8 h2 M-1,11 h2" stroke="#c99a3a" stroke-width="0.7"/>
    </g>
    <path d="M45,62 Q37,66 30,68" stroke="#ffe9a8" stroke-width="1.3" fill="none" stroke-dasharray="2 3" stroke-linecap="round" opacity="0.85"/>
    <circle cx="25" cy="71" r="5" fill="url(#drainingslash-gem)" stroke="#fff6c4" stroke-width="1.2"/>
    <path d="M25,64 V67 M19,71 H22 M28,71 H31 M25,75 V78" stroke="#ffe9a8" stroke-width="1.3" stroke-linecap="round" opacity="0.9"/>
  </svg>`,
  whirlofblades: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="whirlofblades-face" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff4e4"/><stop offset="100%" stop-color="#e8d4b8"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,190,90,0.26)"/>
    <g fill="none" stroke="#ffe9a8" stroke-linecap="round">
      <path d="M24,26 A38,38 0 0 1 70,8" stroke-width="2" opacity="0.5" stroke-dasharray="6 7"/>
      <path d="M96,54 A38,38 0 0 1 50,72" stroke-width="2" opacity="0.5" stroke-dasharray="6 7"/>
      <path d="M22,50 A34,34 0 0 0 42,70" stroke-width="1.4" opacity="0.35"/>
      <path d="M98,30 A34,34 0 0 0 78,10" stroke-width="1.4" opacity="0.35"/>
    </g>
    <g transform="translate(82 40) rotate(90)">
      <rect x="-6" y="-9" width="12" height="18" rx="2" fill="url(#whirlofblades-face)" stroke="#fff4e4" stroke-width="1"/>
      <path d="M0,-5 L2.6,0 L0,5 L-2.6,0 Z" fill="#c94050"/>
      <polygon points="0,-9 2.8,-17 0,-14.4 -2.8,-17" fill="#e8eef8" stroke="#ffffff" stroke-width="0.7"/>
    </g>
    <g transform="translate(71 59) rotate(150)">
      <rect x="-6" y="-9" width="12" height="18" rx="2" fill="#7d2b40" stroke="#ffd9c2" stroke-width="1"/>
      <rect x="-4" y="-6.6" width="8" height="13.2" rx="1" fill="none" stroke="#ffd9c2" stroke-width="0.7" opacity="0.7"/>
      <path d="M0,-3 L2,0 L0,3 L-2,0 Z" fill="#ffd9c2" opacity="0.8"/>
      <polygon points="0,-9 2.8,-17 0,-14.4 -2.8,-17" fill="#c7d2e8" stroke="#ffffff" stroke-width="0.6"/>
    </g>
    <g transform="translate(49 59) rotate(210)">
      <rect x="-6" y="-9" width="12" height="18" rx="2" fill="url(#whirlofblades-face)" stroke="#fff4e4" stroke-width="1"/>
      <path d="M0,-5 L2.6,0 L0,5 L-2.6,0 Z" fill="#c94050"/>
      <polygon points="0,-9 2.8,-17 0,-14.4 -2.8,-17" fill="#e8eef8" stroke="#ffffff" stroke-width="0.7"/>
    </g>
    <g transform="translate(38 40) rotate(270)">
      <rect x="-6" y="-9" width="12" height="18" rx="2" fill="#7d2b40" stroke="#ffd9c2" stroke-width="1"/>
      <rect x="-4" y="-6.6" width="8" height="13.2" rx="1" fill="none" stroke="#ffd9c2" stroke-width="0.7" opacity="0.7"/>
      <path d="M0,-3 L2,0 L0,3 L-2,0 Z" fill="#ffd9c2" opacity="0.8"/>
      <polygon points="0,-9 2.8,-17 0,-14.4 -2.8,-17" fill="#c7d2e8" stroke="#ffffff" stroke-width="0.6"/>
    </g>
    <g transform="translate(49 21) rotate(330)">
      <rect x="-6" y="-9" width="12" height="18" rx="2" fill="url(#whirlofblades-face)" stroke="#fff4e4" stroke-width="1"/>
      <path d="M0,-5 L2.6,0 L0,5 L-2.6,0 Z" fill="#c94050"/>
      <polygon points="0,-9 2.8,-17 0,-14.4 -2.8,-17" fill="#e8eef8" stroke="#ffffff" stroke-width="0.7"/>
    </g>
    <g transform="translate(71 21) rotate(30)">
      <rect x="-6" y="-9" width="12" height="18" rx="2" fill="#7d2b40" stroke="#ffd9c2" stroke-width="1"/>
      <rect x="-4" y="-6.6" width="8" height="13.2" rx="1" fill="none" stroke="#ffd9c2" stroke-width="0.7" opacity="0.7"/>
      <path d="M0,-3 L2,0 L0,3 L-2,0 Z" fill="#ffd9c2" opacity="0.8"/>
      <polygon points="0,-9 2.8,-17 0,-14.4 -2.8,-17" fill="#c7d2e8" stroke="#ffffff" stroke-width="0.6"/>
    </g>
    <circle cx="60" cy="40" r="7" fill="#3a1a24" stroke="#ffe9a8" stroke-width="1.4"/>
    <path d="M57,38 L63,42 M63,38 L57,42" stroke="#ffe9a8" stroke-width="1.2" stroke-linecap="round" opacity="0.9"/>
    <g fill="#ffe9a8" opacity="0.7">
      <circle cx="60" cy="8" r="1.5"/><circle cx="102" cy="58" r="1.4"/><circle cx="18" cy="18" r="1.2"/>
    </g>
  </svg>`,
  ironretort: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="ironretort-plate" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#c7d2e8"/><stop offset="50%" stop-color="#8d9bb4"/><stop offset="100%" stop-color="#4a5570"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(140,180,230,0.26)"/>
    <g stroke="#cfe8ff" stroke-width="2.4" stroke-linecap="round" opacity="0.6">
      <path d="M6,26 H20"/><path d="M2,40 H18"/><path d="M6,54 H20"/>
    </g>
    <g transform="translate(56 40) rotate(-12)">
      <path d="M0,-28 L22,-19 L22,3 C22,16 11,24 0,31 C-11,24 -22,16 -22,3 L-22,-19 Z" fill="url(#ironretort-plate)" stroke="#eef3fc" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M0,-28 L22,-19 L22,3 C22,16 11,24 0,31 Z" fill="#4a5570" opacity="0.55"/>
      <path d="M0,-20 L15,-14 L15,2 C15,11 8,16 0,21 C-8,16 -15,11 -15,2 L-15,-14 Z" fill="#6c7994" stroke="#c7d2e8" stroke-width="1.2"/>
      <path d="M-10,-14 L-6,8 M-3,-17 L0,12 M4,-18 L7,7 M10,-15 L12,2" stroke="#3a4560" stroke-width="1.4" opacity="0.7"/>
      <circle cx="0" cy="-2" r="6.5" fill="#e5bf62" stroke="#fff3cf" stroke-width="1.3"/>
      <circle cx="0" cy="-2" r="2.8" fill="#8a6a2a"/>
      <g>
        <rect x="-12" y="10" width="3.6" height="3.6" rx="1" fill="#ffd166"/>
        <rect x="-7" y="11.4" width="3.6" height="3.6" rx="1" fill="#ffd166"/>
        <rect x="-2" y="12" width="3.6" height="3.6" rx="1" fill="#ffd166"/>
        <rect x="3" y="11.4" width="3.6" height="3.6" rx="1" fill="#ffd166"/>
        <rect x="8" y="10" width="3.6" height="3.6" rx="1" fill="none" stroke="#ffd166" stroke-width="1"/>
        <path d="M13.6,10 V14.4" stroke="#ffd166" stroke-width="1.2" opacity="0.8"/>
      </g>
      <g fill="#dbe6ff">
        <circle cx="0" cy="-24" r="1.4"/><circle cx="14" cy="-18" r="1.4"/><circle cx="-14" cy="-18" r="1.4"/><circle cx="15" cy="-3" r="1.4"/><circle cx="-15" cy="-3" r="1.4"/><circle cx="0" cy="25" r="1.4"/>
      </g>
      <path d="M-16,-12 L-8,-18" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity="0.6"/>
    </g>
    <g transform="translate(88 36)">
      <path d="M0,-10 L2,-3 L10,0 L2,3 L0,10 L-2,3 L-10,0 L-2,-3 Z" fill="#fff3c4" opacity="0.95"/>
      <g stroke="#ffd166" stroke-width="1.4" stroke-linecap="round" opacity="0.9">
        <path d="M7,7 L13,13"/><path d="M-1,9 L-3,15"/><path d="M8,-3 L14,-7"/>
      </g>
    </g>
    <g fill="#a9b8d4" stroke="#eef3fc" stroke-width="0.9" stroke-linejoin="round">
      <polygon points="80,56 86,59 81,64 77,60"/>
      <polygon points="96,22 101,25 97,29 93,26"/>
      <polygon points="70,18 74,20 71,24 67,21"/>
    </g>
    <path d="M64,66 L70,62" stroke="#cfe8ff" stroke-width="1.6" stroke-linecap="round" opacity="0.6"/>
  </svg>`,
  crushingwall: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="crushingwall-stone" x1="0" y1="0" x2="0.6" y2="1"><stop offset="0%" stop-color="#d8c8a8"/><stop offset="45%" stop-color="#a89474"/><stop offset="100%" stop-color="#5a4a38"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,170,90,0.26)"/>
    <g stroke="#ffe9a8" stroke-width="1.8" stroke-linecap="round" opacity="0.5">
      <path d="M74,8 L86,4"/><path d="M88,14 L100,10"/><path d="M96,22 L104,19"/>
    </g>
    <ellipse cx="38" cy="70" rx="26" ry="6" fill="#2a1812"/>
    <path d="M16,72 L26,66 L36,70 L48,64 L60,69 L72,65 L84,70 L94,66" stroke="#ffd9a8" stroke-width="1.4" fill="none" stroke-linecap="round" opacity="0.6"/>
    <g transform="translate(0 -4) rotate(-16 92 32)">
      <path d="M24,52 V22 H30 V30 H38 V22 H44 V30 H52 V22 H58 V30 H66 V22 H72 V30 H80 V22 H86 V30 H92 V22 H96 V52 L80,52 L74,47 L66,52 L46,52 L40,47 L30,52 Z" fill="url(#crushingwall-stone)" stroke="#f0e4c8" stroke-width="2" stroke-linejoin="round"/>
      <g stroke="#4a3a28" stroke-width="1.1" opacity="0.55">
        <path d="M24,38 H96"/><path d="M24,46 H96"/>
        <path d="M34,30 V38"/><path d="M48,30 V38"/><path d="M62,30 V38"/><path d="M76,30 V38"/><path d="M90,30 V38"/>
        <path d="M28,38 V46"/><path d="M42,38 V46"/><path d="M56,38 V46"/><path d="M70,38 V46"/><path d="M84,38 V46"/>
        <path d="M34,46 V52"/><path d="M50,46 V52"/><path d="M64,46 V52"/><path d="M78,46 V52"/><path d="M90,46 V52"/>
      </g>
      <path d="M58,22 L54,30 L60,35 L56,42 L62,48" stroke="#3a2a1a" stroke-width="1.5" fill="none" stroke-linecap="round" opacity="0.8"/>
      <path d="M40,47 L36,52 M74,47 L78,52" stroke="#3a2a1a" stroke-width="1.2" stroke-linecap="round" opacity="0.7"/>
      <g>
        <path d="M44,36 L47,33.5 L50,36 L47,38.5 Z" fill="#9fe8ff" stroke="#eaffff" stroke-width="0.9"/>
        <path d="M60,42 L62.6,39.8 L65.2,42 L62.6,44.2 Z" fill="#9fe8ff" stroke="#eaffff" stroke-width="0.9"/>
        <path d="M74,32 L76.6,29.8 L79.2,32 L76.6,34.2 Z" fill="#9fe8ff" stroke="#eaffff" stroke-width="0.9"/>
      </g>
      <circle cx="47" cy="36" r="4" fill="#9fe8ff" opacity="0.18"/>
      <circle cx="62.6" cy="42" r="4" fill="#9fe8ff" opacity="0.18"/>
      <circle cx="76.6" cy="32" r="4" fill="#9fe8ff" opacity="0.18"/>
      <path d="M30,52 L40,47 L46,52 L66,52 L74,47 L80,52 L96,52" stroke="#2a1a12" stroke-width="2.6" fill="none" opacity="0.4"/>
    </g>
    <g transform="translate(30 64)">
      <path d="M0,-9 L2,-3 L9,0 L2,3 L0,9 L-2,3 L-9,0 L-2,-3 Z" fill="#fff3c4" opacity="0.9"/>
      <g stroke="#ffd166" stroke-width="1.3" stroke-linecap="round" opacity="0.8"><path d="M6,6 L11,11"/><path d="M-7,5 L-12,10"/><path d="M7,-5 L12,-9"/></g>
    </g>
    <g fill="#a89474" stroke="#f0e4c8" stroke-width="0.8" stroke-linejoin="round">
      <polygon points="20,60 26,57 28,63 22,66"/>
      <polygon points="34,66 39,64 40,69 35,71"/>
      <polygon points="12,52 16,50 18,54 13,56"/>
    </g>
    <g fill="#d8c8a8" opacity="0.35">
      <circle cx="30" cy="66" r="5"/><circle cx="40" cy="69" r="4"/><circle cx="22" cy="68" r="3.4"/>
    </g>
    <g fill="#ffe9a8" opacity="0.7">
      <circle cx="86" cy="60" r="1.5"/><circle cx="70" cy="72" r="1.2"/><circle cx="20" cy="38" r="1.3"/>
    </g>
  </svg>`,
  cutthroat: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="cutthroat-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="55%" stop-color="#cbd5e6"/><stop offset="100%" stop-color="#77839e"/></linearGradient>
      <linearGradient id="cutthroat-handle" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#8a5a72"/><stop offset="100%" stop-color="#3a2030"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(200,40,70,0.3)"/>
    <path d="M18,34 Q60,58 102,32" stroke="#ff6b7a" stroke-width="1.6" fill="none" stroke-dasharray="3 4" opacity="0.5"/>
    <g transform="translate(6 -6) rotate(8 60 40)" opacity="0.3">
      <path d="M44,50 L88,18 C92,15 97,18 96,23 L54,56 Z" fill="url(#cutthroat-steel)" stroke="#ffffff" stroke-width="1"/>
      <rect x="16" y="52" width="30" height="8" rx="4" transform="rotate(-32 31 56)" fill="url(#cutthroat-handle)"/>
    </g>
    <rect x="16" y="52" width="30" height="8" rx="4" transform="rotate(-32 31 56)" fill="url(#cutthroat-handle)" stroke="#d6a86a" stroke-width="1"/>
    <path d="M20,60 L40,46" stroke="#d6a86a" stroke-width="0.8" opacity="0.6"/>
    <circle cx="44" cy="48" r="2.6" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.8"/>
    <path d="M44,48 L90,14 C94,11 99,14 98,19 L54,55 Z" fill="url(#cutthroat-steel)" stroke="#ffffff" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M54,55 L98,19" stroke="#ff6b7a" stroke-width="1.6" stroke-linecap="round" opacity="0.9"/>
    <path d="M50,50 L86,22" stroke="#ffffff" stroke-width="1" opacity="0.7" stroke-linecap="round"/>
    <g fill="#e5384d" stroke="#ffd9d2" stroke-width="0.9">
      <path d="M74,36 C76,39 77,41 77,42.6 a2.8,2.4 0 1 1 -5.6,0 C71.4,41 72,39 74,36 Z"/>
      <path d="M62,46 C63.6,48.4 64.4,50 64.4,51.2 a2.4,2 0 1 1 -4.8,0 C59.6,50 60.4,48.4 62,46 Z"/>
      <circle cx="84" cy="30" r="1.6"/>
    </g>
    <path d="M84,44 Q90,52 86,58" stroke="#ff6b7a" stroke-width="1.4" fill="none" stroke-linecap="round" opacity="0.7"/>
    <path d="M26,26 l2,5 5,2 -5,2 -2,5 -2,-5 -5,-2 5,-2 Z" fill="#ffe9a8" opacity="0.7"/>
  </svg>`,
  exsanguinate: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="exsanguinate-blade" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#fff0f4"/><stop offset="55%" stop-color="#e0b8c0"/><stop offset="100%" stop-color="#8a4a5a"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(140,20,40,0.42)"/>
    <g fill="none" stroke-linecap="round">
      <path d="M96,46 A30,26 0 1 1 42,20" stroke="#7d1a24" stroke-width="7" opacity="0.7"/>
      <path d="M96,46 A30,26 0 1 1 42,20" stroke="#e5384d" stroke-width="4"/>
      <path d="M96,46 A30,26 0 1 1 42,20" stroke="#ff9aa6" stroke-width="1.2" opacity="0.8"/>
      <path d="M88,48 A22,19 0 1 1 50,32" stroke="#7d1a24" stroke-width="5.5" opacity="0.7"/>
      <path d="M88,48 A22,19 0 1 1 50,32" stroke="#e5384d" stroke-width="3"/>
      <path d="M88,48 A22,19 0 1 1 50,32" stroke="#ff9aa6" stroke-width="1" opacity="0.8"/>
      <path d="M80,44 A12,10 0 1 1 58,40" stroke="#e5384d" stroke-width="2.4"/>
    </g>
    <circle cx="66" cy="44" r="8" fill="#24060e" stroke="#ff9aa6" stroke-width="1.4"/>
    <circle cx="66" cy="44" r="2.8" fill="#ff9aa6" opacity="0.8"/>
    <g transform="translate(74 43) rotate(-20)">
      <polygon points="0,0 14,-3.4 18,-2.6 18,2.6 14,3.4" fill="url(#exsanguinate-blade)" stroke="#fff0f4" stroke-width="1.1" stroke-linejoin="round"/>
      <polygon points="0,0 14,3.4 18,2.6 18,-2.6 14,-3.4" fill="#8a4a5a" opacity="0.5"/>
      <path d="M2,0 H16" stroke="#ffffff" stroke-width="0.8" opacity="0.8"/>
      <rect x="18" y="-7" width="3.4" height="14" rx="1.7" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.8"/>
      <rect x="21.4" y="-2" width="9" height="4" rx="1.2" fill="#4a2230" stroke="#d6a86a" stroke-width="0.7"/>
      <circle cx="32" cy="0" r="2.4" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.8"/>
    </g>
    <g fill="#e5384d" stroke="#ffd9d2" stroke-width="0.8">
      <g transform="translate(88 34)"><path d="M0,0 C2,3 3,5 3,6.6 a3,2.6 0 1 1 -6,0 C-3,5 -2,3 0,0 Z"/></g>
      <g transform="translate(46 60)"><path d="M0,0 C2,3 3,5 3,6.6 a3,2.6 0 1 1 -6,0 C-3,5 -2,3 0,0 Z"/></g>
      <g transform="translate(78 60)"><path d="M0,0 C2.4,3.6 3.6,6 3.6,7.9 a3.6,3 0 1 1 -7.2,0 C-3.6,6 -2.4,3.6 0,0 Z"/></g>
    </g>
    <g fill="none" stroke="#ff9aa6" stroke-width="1.2" opacity="0.75">
      <g transform="translate(96 58)"><path d="M0,0 C2,2.6 2.8,4.2 2.8,5.6 a2.8,2.4 0 1 1 -5.6,0 C-2.8,4.2 -2,2.6 0,0 Z"/></g>
      <g transform="translate(102 44)"><path d="M0,0 C1.6,2.2 2.4,3.6 2.4,4.8 a2.4,2 0 1 1 -4.8,0 C-2.4,3.6 -1.6,2.2 0,0 Z"/></g>
      <g transform="translate(90 70)"><path d="M0,0 C1.6,2.2 2.4,3.6 2.4,4.8 a2.4,2 0 1 1 -4.8,0 C-2.4,3.6 -1.6,2.2 0,0 Z"/></g>
    </g>
    <path d="M94,52 Q98,48 100,44" stroke="#ff9aa6" stroke-width="1" fill="none" stroke-dasharray="2 3" opacity="0.6"/>
    <circle cx="38" cy="58" r="1.8" fill="#ff9aa6" opacity="0.7"/>
    <circle cx="88" cy="24" r="1.4" fill="#ff9aa6" opacity="0.6"/>
  </svg>`,
  thousandcuts: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(200,40,70,0.28)"/>
    <circle cx="60" cy="40" r="21" fill="rgba(255,200,210,0.12)"/>
    <g stroke="#e5384d" stroke-linecap="round">
      <g stroke-width="2.6" opacity="0.85">
        <path d="M18,24 L58,44"/>
        <path d="M26,14 L64,36"/>
        <path d="M96,22 L58,42"/>
        <path d="M92,10 L62,34"/>
        <path d="M100,48 L64,50"/>
        <path d="M94,60 L58,52"/>
        <path d="M22,60 L56,50"/>
        <path d="M16,46 L54,48"/>
        <path d="M34,70 L60,46"/>
        <path d="M86,70 L64,48"/>
        <path d="M40,18 L44,28"/>
        <path d="M80,66 L74,56"/>
        <path d="M104,36 L96,39"/>
        <path d="M14,34 L22,38"/>
      </g>
      <g stroke-width="1" opacity="0.9" stroke="#ff9aa6">
        <path d="M20,27 L58,45.4"/>
        <path d="M28,17 L64,37.4"/>
        <path d="M94,25 L58,43.4"/>
        <path d="M90,13 L62,35.4"/>
        <path d="M98,50 L64,51.4"/>
        <path d="M92,62 L58,53.4"/>
        <path d="M24,62 L56,51.4"/>
        <path d="M18,48 L54,49.4"/>
        <path d="M36,68 L60,47.4"/>
        <path d="M84,68 L64,49.4"/>
      </g>
    </g>
    <g transform="translate(60 46) rotate(-40) scale(0.7)">
      <polygon points="0,-18 4,-9 3.6,8 -3.6,8 -4,-9" fill="#fff4ea" stroke="#e0a090" stroke-width="1.1"/>
      <polygon points="0,-18 4,-9 3.6,8 0,8" fill="#e0a090"/>
      <rect x="-8" y="8" width="16" height="3.6" rx="1.8" fill="#e5bf62"/>
      <rect x="-2.6" y="11.6" width="5.2" height="8" rx="1.4" fill="#634522"/>
      <circle cx="0" cy="21" r="2.4" fill="#e5bf62"/>
    </g>
    <g fill="#e5384d" stroke="#ffd9d2" stroke-width="0.7">
      <circle cx="30" cy="32" r="1.8"/>
      <circle cx="88" cy="40" r="1.5"/>
      <circle cx="72" cy="64" r="1.6"/>
      <circle cx="44" cy="66" r="1.3"/>
      <path d="M78,26 C79.6,28.4 80.4,30 80.4,31.2 a2.4,2 0 1 1 -4.8,0 C75.6,30 76.4,28.4 78,26 Z"/>
    </g>
    <g stroke="#ffffff" stroke-width="0.8" stroke-linecap="round" opacity="0.55">
      <path d="M24,20 L34,25"/><path d="M90,18 L82,24"/><path d="M26,56 L34,53"/><path d="M92,56 L84,52"/>
    </g>
  </svg>`,
  recklesscharge: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="recklesscharge-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e8eef8"/><stop offset="55%" stop-color="#9aa8c0"/><stop offset="100%" stop-color="#55627d"/></linearGradient>
      <linearGradient id="recklesscharge-brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffe9a8"/><stop offset="100%" stop-color="#b07a26"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,110,80,0.28)"/>
    <g stroke="#ffd9a8" stroke-width="2.2" stroke-linecap="round" opacity="0.55">
      <path d="M6,26 L22,31"/><path d="M2,40 L18,40"/><path d="M6,54 L22,49"/>
    </g>
    <g transform="translate(52 42) rotate(-16)">
      <rect x="-52" y="-8" width="38" height="16" rx="7" fill="#5a2a20" stroke="#d6a86a" stroke-width="1.2"/>
      <rect x="-46" y="-8" width="5" height="16" fill="#e5bf62" opacity="0.75"/>
      <rect x="-36" y="-8" width="4" height="16" fill="#e5bf62" opacity="0.6"/>
      <path d="M-52,-2 H-18" stroke="#d6a86a" stroke-width="1" opacity="0.5"/>
      <rect x="-18" y="-11" width="8" height="22" rx="2.5" fill="url(#recklesscharge-brass)" stroke="#fff3cf" stroke-width="1"/>
      <path d="M-13,-13 Q2,-16 13,-12 Q18,-6 18,0 Q18,7 13,12 Q2,16 -13,13 Z" fill="url(#recklesscharge-steel)" stroke="#eef3fc" stroke-width="1.6" stroke-linejoin="round"/>
      <g fill="#a9b8d4" stroke="#eef3fc" stroke-width="0.9">
        <rect x="-2" y="-11" width="17" height="5.6" rx="2.8"/>
        <rect x="0" y="-5" width="17" height="5.6" rx="2.8"/>
        <rect x="0" y="1" width="17" height="5.6" rx="2.8"/>
        <rect x="-2" y="7" width="17" height="5.6" rx="2.8"/>
      </g>
      <g stroke="#55627d" stroke-width="0.8" opacity="0.8">
        <path d="M2,-8.2 H14"/><path d="M4,-2.2 H16"/><path d="M4,3.8 H16"/><path d="M2,9.8 H14"/>
      </g>
      <path d="M-8,10 Q-1,17 8,14 Q11,10 7,8 Q0,10 -3,6 Z" fill="#7d8ba3" stroke="#eef3fc" stroke-width="1.1" stroke-linejoin="round"/>
      <g fill="#e5bf62" stroke="#fff3cf" stroke-width="0.8" stroke-linejoin="round">
        <polygon points="16,-11 30,-7 16,-3"/>
        <polygon points="17,-1 31,2 17,5"/>
        <polygon points="16,9 30,13 16,15"/>
      </g>
      <path d="M6,-9 L2,-5 L6,-1" stroke="#55627d" stroke-width="1" fill="none" stroke-linejoin="round" opacity="0.8"/>
      <circle cx="-6" cy="-2" r="1.4" fill="#55627d"/>
      <circle cx="-6" cy="4" r="1.4" fill="#55627d"/>
      <path d="M-30,-6 L-22,4 M-26,6 L-20,-2" stroke="#c7d2e8" stroke-width="1" stroke-linecap="round" opacity="0.5"/>
    </g>
    <g transform="translate(90 31)">
      <path d="M0,-14 L3,-5 L13,0 L3,5 L0,14 L-3,5 L-13,0 L-3,-5 Z" fill="#fff3c4" opacity="0.95"/>
      <g stroke="#ffd166" stroke-width="1.4" stroke-linecap="round" opacity="0.85">
        <path d="M8,8 L15,15"/><path d="M-9,7 L-15,13"/><path d="M9,-7 L15,-12"/>
      </g>
    </g>
    <g fill="#e5384d" stroke="#ffd9d2" stroke-width="0.8">
      <path d="M36,60 C38,63 39,65 39,66.6 a3,2.6 0 1 1 -6,0 C33,65 34,63 36,60 Z"/>
      <path d="M28,67 C29.6,69.4 30.4,71 30.4,72.2 a2.4,2 0 1 1 -4.8,0 C25.6,71 26.4,69.4 28,67 Z"/>
    </g>
    <path d="M24,68 Q17,64 11,66" stroke="#ff9aa6" stroke-width="1.2" fill="none" stroke-dasharray="2 3" stroke-linecap="round" opacity="0.7"/>
    <circle cx="86" cy="60" r="1.6" fill="#ffd9a8" opacity="0.7"/>
    <circle cx="22" cy="18" r="1.4" fill="#ffd9a8" opacity="0.6"/>
  </svg>`,
  lastgasp: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="lastgasp-wax" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff2dc"/><stop offset="60%" stop-color="#f0d8b0"/><stop offset="100%" stop-color="#c9a878"/></linearGradient>
      <linearGradient id="lastgasp-flame" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#ffd166"/><stop offset="45%" stop-color="#ff8a3d"/><stop offset="100%" stop-color="#d92a3e"/></linearGradient>
      <linearGradient id="lastgasp-brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffe9a8"/><stop offset="100%" stop-color="#8a5a2a"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,120,90,0.3)"/>
    <ellipse cx="56" cy="70" rx="22" ry="4.5" fill="rgba(40,10,20,0.4)"/>
    <path d="M40,64 Q56,70 72,64 L68,58 H44 Z" fill="url(#lastgasp-brass)" stroke="#ffd9a8" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M70,61 Q80,60 80,68 Q80,72 74,72" fill="none" stroke="#d6a86a" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M48,44 C46,52 46,58 48,64 H64 C66,58 66,52 64,44 Z" fill="url(#lastgasp-wax)" stroke="#fff2dc" stroke-width="1.2"/>
    <path d="M60,44 V64" stroke="#d8c0a0" stroke-width="2" opacity="0.6"/>
    <path d="M48,50 C45,54 45,60 47,64 L51,64 C49,58 49,54 51,48 Z" fill="#fff2dc" opacity="0.8"/>
    <path d="M64,48 C67,52 67,58 65,63 L62,63 C64,58 64,53 62,47 Z" fill="#d8c0a0" opacity="0.7"/>
    <ellipse cx="56" cy="44" rx="8.5" ry="3" fill="#ffe8c4" stroke="#fff2dc" stroke-width="1"/>
    <ellipse cx="56" cy="44" rx="5" ry="1.6" fill="#e8b84a" opacity="0.8"/>
    <path d="M56,44 Q55,39 58,36" fill="none" stroke="#3a2a1a" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M58,38 C50,32 48,22 54,14 C52,22 58,24 58,28 C56,18 62,8 70,4 C66,14 72,18 74,26 C76,34 68,40 58,38 Z" fill="url(#lastgasp-flame)" stroke="#ffe3bd" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M57,37 C52,33 52,26 55,22 C55,27 58,29 58,33 Z" fill="#ff8a3d" opacity="0.8"/>
    <path d="M60,37 C56,31 58,24 62,19 C61,26 66,28 66,32 C66,35 63,37 60,37 Z" fill="#fff3c4" opacity="0.9"/>
    <path d="M64,9 C72,5 78,9 76,15 C74,21 84,21 86,15" stroke="#e0d0c8" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.5"/>
    <path d="M66,16 C73,13 77,16 75,20 C73,25 80,25 82,21" stroke="#e0d0c8" stroke-width="1.2" fill="none" stroke-linecap="round" opacity="0.35"/>
    <g fill="#ffd166">
      <circle cx="86" cy="30" r="1.8" opacity="0.9"/>
      <circle cx="92" cy="22" r="1.2" opacity="0.7"/>
      <circle cx="80" cy="8" r="1.4" opacity="0.8"/>
      <path d="M44,18 l1.4,3.6 3.6,1.4 -3.6,1.4 -1.4,3.6 -1.4,-3.6 -3.6,-1.4 3.6,-1.4 Z" opacity="0.7"/>
    </g>
    <path d="M10,24 H18 L21,17 L25,31 L28,23 H36" stroke="#ff6b7a" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.8"/>
    <circle cx="36" cy="23" r="1.6" fill="#ff6b7a" opacity="0.9"/>
    <path d="M18,60 Q12,56 8,58" stroke="#ff9aa6" stroke-width="1.2" fill="none" stroke-dasharray="2 3" stroke-linecap="round" opacity="0.6"/>
  </svg>`,
  arcanemissile: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="arcanemissile-body" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#7a3df0"/><stop offset="55%" stop-color="#c86bff"/><stop offset="100%" stop-color="#9fe8ff"/></linearGradient>
      <radialGradient id="arcanemissile-glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#d6bcff" stop-opacity="0.55"/><stop offset="100%" stop-color="#d6bcff" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(120,100,255,0.3)"/>
    <circle cx="64" cy="38" r="30" fill="url(#arcanemissile-glow)"/>
    <circle cx="64" cy="38" r="22" fill="none" stroke="#b48ef0" stroke-width="1" stroke-dasharray="2 5" opacity="0.5"/>
    <g transform="translate(42 50) rotate(-20) scale(0.55)" opacity="0.3">
      <polygon points="22,0 4,-8 -4,-6 -18,-8 -11,0 -18,8 -4,6 4,8" fill="#c86bff" stroke="#eaffff" stroke-width="2"/>
    </g>
    <g transform="translate(53 44) rotate(-20) scale(0.75)" opacity="0.45">
      <polygon points="22,0 4,-8 -4,-6 -18,-8 -11,0 -18,8 -4,6 4,8" fill="#9f7bff" stroke="#eaffff" stroke-width="1.6"/>
    </g>
    <path d="M10,58 C28,56 38,52 48,46" stroke="#9fe8ff" stroke-width="1.6" fill="none" stroke-dasharray="3 4" opacity="0.6" stroke-linecap="round"/>
    <g fill="#d6bcff">
      <path d="M22,58 l2,4 -2,4 -2,-4 Z" opacity="0.5"/>
      <path d="M33,54 l2.4,4.8 -2.4,4.8 -2.4,-4.8 Z" opacity="0.7"/>
      <path d="M44,49 l2.8,5.6 -2.8,5.6 -2.8,-5.6 Z" opacity="0.9"/>
    </g>
    <g transform="translate(72 36) rotate(-20)">
      <path d="M-26,-6 C-18,-12 -10,-10 -4,-7" stroke="#9fe8ff" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.7"/>
      <path d="M-24,2 C-14,4 -8,3 -3,0" stroke="#c86bff" stroke-width="2.6" fill="none" stroke-linecap="round" opacity="0.8"/>
      <path d="M-22,8 C-16,10 -10,9 -5,6" stroke="#7a3df0" stroke-width="1.8" fill="none" stroke-linecap="round" opacity="0.6"/>
      <polygon points="22,0 4,-8 -4,-6 -18,-8 -11,0 -18,8 -4,6 4,8" fill="url(#arcanemissile-body)" stroke="#eaffff" stroke-width="1.4" stroke-linejoin="round"/>
      <polygon points="22,0 4,-8 0,-2 4,8" fill="#ffffff" opacity="0.35"/>
      <polygon points="18,0 4,-4 -2,0 4,4" fill="#eaffff" opacity="0.9"/>
      <circle cx="8" cy="0" r="2" fill="#ffffff"/>
    </g>
    <g fill="#d6bcff">
      <path d="M96,18 l2,4.6 4.6,2 -4.6,2 -2,4.6 -2,-4.6 -4.6,-2 4.6,-2 Z" opacity="0.9"/>
      <circle cx="88" cy="60" r="1.8" opacity="0.7"/>
      <circle cx="102" cy="42" r="1.4" opacity="0.6"/>
    </g>
  </svg>`,
  manaburn: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="manaburn-crystal" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f0e8ff"/><stop offset="45%" stop-color="#b48ef0"/><stop offset="100%" stop-color="#5a2a9a"/></linearGradient>
      <linearGradient id="manaburn-flame" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#2a5af0"/><stop offset="55%" stop-color="#6ac8ff"/><stop offset="100%" stop-color="#d6bcff"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(110,140,255,0.3)"/>
    <path d="M60,70 C42,66 33,50 42,32 C42,46 50,48 52,50 C46,34 58,16 72,6 C64,24 76,30 77,44 C78,56 70,68 60,70 Z" fill="url(#manaburn-flame)" opacity="0.9" stroke="#b8e8ff" stroke-width="1.2"/>
    <path d="M60,68 C48,64 43,52 48,40 C50,50 58,50 58,44 C60,32 65,24 71,18 C67,32 74,38 72,48 C71,59 66,66 60,68 Z" fill="#9fe8ff" opacity="0.6"/>
    <g transform="translate(58 44) scale(0.92) rotate(6)">
      <polygon points="0,-22 13,-6 8,14 0,22 -8,14 -13,-6" fill="url(#manaburn-crystal)" stroke="#f0e8ff" stroke-width="1.6" stroke-linejoin="round"/>
      <polygon points="0,-22 13,-6 8,14 0,22" fill="#5a2a9a" opacity="0.4"/>
      <polygon points="0,-22 -13,-6 -8,14 0,22" fill="#ffffff" opacity="0.25"/>
      <path d="M0,-18 V16 M-9,-4 L9,2" stroke="#f0e8ff" stroke-width="1" opacity="0.7"/>
      <path d="M-3,-8 L2,0 L-2,6 L3,12" stroke="#2a1a4a" stroke-width="1.3" fill="none" stroke-linecap="round" opacity="0.75"/>
      <circle cx="0" cy="0" r="2.2" fill="#ffffff" opacity="0.9"/>
    </g>
    <path d="M38,64 C32,54 38,44 46,40 C42,50 48,54 48,62 C48,69 42,70 38,64 Z" fill="#6ac8ff" opacity="0.8"/>
    <path d="M78,62 C84,52 80,42 72,38 C76,48 70,52 70,60 C70,67 74,68 78,62 Z" fill="#b48ef0" opacity="0.7"/>
    <path d="M56,66 C52,58 56,50 60,46 C60,54 65,56 63,62 C62,66 59,68 56,66 Z" fill="#eaffff" opacity="0.7"/>
    <path d="M43,48 C39,42 43,36 47,34 C45,40 48,44 47,48 C46,51 44,51 43,48 Z" fill="#9fe8ff" opacity="0.55"/>
    <g transform="translate(92 24)" opacity="0.9">
      <polygon points="0,-8 7,5 -7,5" fill="none" stroke="#ffe9a8" stroke-width="1.6" stroke-dasharray="3 2"/>
      <circle cx="0" cy="0" r="1.6" fill="#ffe9a8"/>
    </g>
    <path d="M88,32 C84,36 82,40 82,44" stroke="#ffe9a8" stroke-width="1.4" fill="none" stroke-dasharray="2 3" stroke-linecap="round" opacity="0.7"/>
    <g fill="#9fe8ff">
      <circle cx="36" cy="26" r="1.6" opacity="0.8"/>
      <circle cx="30" cy="36" r="1.2" opacity="0.6"/>
      <circle cx="86" cy="58" r="1.8" opacity="0.7"/>
      <circle cx="94" cy="46" r="1.2" opacity="0.6"/>
    </g>
    <g fill="#d6bcff">
      <circle cx="70" cy="10" r="1.4" opacity="0.7"/>
      <circle cx="48" cy="14" r="1.2" opacity="0.6"/>
      <circle cx="26" cy="52" r="1.5" opacity="0.5"/>
    </g>
  </svg>`,
  hexweaver: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <circle cx="60" cy="40" r="34" fill="rgba(160,90,220,0.3)"/>
    <circle cx="60" cy="40" r="24" fill="none" stroke="#c86bff" stroke-width="1" stroke-dasharray="2 5" opacity="0.4"/>
    <path d="M74,61 C90,60 96,46 86,38 C76,30 64,38 68,48 C72,58 88,54 90,40 C92,26 82,16 70,16" stroke="#4a1a7a" stroke-width="4.6" fill="none" stroke-linecap="round" opacity="0.85"/>
    <path d="M74,61 C90,60 96,46 86,38 C76,30 64,38 68,48 C72,58 88,54 90,40 C92,26 82,16 70,16" stroke="#b48ef0" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M74,61 C90,60 96,46 86,38 C76,30 64,38 68,48 C72,58 88,54 90,40 C92,26 82,16 70,16" stroke="#f0e8ff" stroke-width="0.9" fill="none" stroke-linecap="round" opacity="0.8"/>
    <g transform="translate(40 42) rotate(-6)">
      <path d="M-4,8 L-8,20 M4,8 L8,20" stroke="#d8c8a0" stroke-width="4" stroke-linecap="round"/>
      <path d="M-8,20 L-10,23 M8,20 L10,23" stroke="#b8a878" stroke-width="2" stroke-linecap="round"/>
      <path d="M-7,-6 L-17,2 M7,-6 L17,3" stroke="#d8c8a0" stroke-width="4" stroke-linecap="round"/>
      <circle cx="-18" cy="3" r="2.2" fill="#d8c8a0" stroke="#8a7a58" stroke-width="0.8"/>
      <circle cx="18" cy="4" r="2.2" fill="#d8c8a0" stroke="#8a7a58" stroke-width="0.8"/>
      <rect x="-8" y="-8" width="16" height="20" rx="6" fill="#e0d0a8" stroke="#8a7a58" stroke-width="1.3"/>
      <circle cx="0" cy="-15" r="7" fill="#e8d8b0" stroke="#8a7a58" stroke-width="1.3"/>
      <path d="M-3.6,-17 l2.2,2.2 M-1.4,-17 l-2.2,2.2" stroke="#5a4a30" stroke-width="1" stroke-linecap="round"/>
      <circle cx="3" cy="-16" r="1.2" fill="#5a4a30"/>
      <path d="M-2,-12 Q0,-11 2,-12" stroke="#5a4a30" stroke-width="0.9" fill="none"/>
      <path d="M-4,-2 l8,8 M4,-2 l-8,8" stroke="#8a7a58" stroke-width="1"/>
      <path d="M-8,0 h-5 M8,2 h5" stroke="#8a7a58" stroke-width="0.9" stroke-dasharray="1.5 2"/>
    </g>
    <path d="M78,64 L48,40" stroke="#8d9bb4" stroke-width="4" stroke-linecap="round"/>
    <path d="M77,63 L49,40" stroke="#e8eef8" stroke-width="1.6" stroke-linecap="round" opacity="0.9"/>
    <polygon points="48,40 43,36 49,37 51,39" fill="#e8eef8" stroke="#8d9bb4" stroke-width="0.6" stroke-linejoin="round"/>
    <ellipse cx="74" cy="61" rx="3.2" ry="1.2" transform="rotate(39 74 61)" fill="#2a1a3a"/>
    <path d="M50,52 L58,58" stroke="#e8eef8" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="58" cy="58" r="2" fill="#e5384d" stroke="#ffd9d2" stroke-width="0.7"/>
    <path d="M70,18 C64,14 56,16 54,22 C52,28 58,32 62,28" stroke="#c86bff" stroke-width="1.4" fill="none" stroke-linecap="round" opacity="0.7" stroke-dasharray="2 3"/>
    <path d="M62,28 L58,26 M62,28 L61,32" stroke="#c86bff" stroke-width="1.4" stroke-linecap="round" opacity="0.7"/>
    <g fill="#c86bff">
      <circle cx="94" cy="18" r="1.6" opacity="0.8"/>
      <circle cx="100" cy="30" r="1.2" opacity="0.6"/>
      <circle cx="20" cy="58" r="1.5" opacity="0.6"/>
      <path d="M86,10 l1.6,4.2 4.2,1.6 -4.2,1.6 -1.6,4.2 -1.6,-4.2 -4.2,-1.6 4.2,-1.6 Z" opacity="0.7"/>
    </g>
    <path d="M18,24 q4,6 0,12" stroke="#b48ef0" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.5"/>
  </svg>`,
  doomsight: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <radialGradient id="doomsight-orb" cx="42%" cy="36%" r="65%"><stop offset="0%" stop-color="#5a3a8a"/><stop offset="55%" stop-color="#2a1646"/><stop offset="100%" stop-color="#0e0618"/></radialGradient>
      <radialGradient id="doomsight-corona" cx="50%" cy="50%" r="50%"><stop offset="30%" stop-color="#fff3c4" stop-opacity="0.95"/><stop offset="60%" stop-color="#ffd166" stop-opacity="0.55"/><stop offset="100%" stop-color="#c86bff" stop-opacity="0"/></radialGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(140,80,200,0.32)"/>
    <ellipse cx="60" cy="40" rx="33" ry="19" fill="none" stroke="#d6bcff" stroke-width="1" stroke-dasharray="2 5" opacity="0.35" transform="rotate(-12 60 40)"/>
    <g transform="translate(24 26) rotate(-22)">
      <rect x="-6.5" y="-9" width="13" height="18" rx="2" fill="#2a1646" stroke="#d6bcff" stroke-width="1"/>
      <path d="M0,-4 L3,0 L0,4 L-3,0 Z" fill="#c86bff" opacity="0.9"/>
    </g>
    <g transform="translate(96 32) rotate(14)">
      <rect x="-6.5" y="-9" width="13" height="18" rx="2" fill="#2a1646" stroke="#d6bcff" stroke-width="1"/>
      <path d="M0,-4 L3,0 L0,4 L-3,0 Z" fill="#c86bff" opacity="0.9"/>
    </g>
    <g transform="translate(86 60) rotate(38)">
      <rect x="-6" y="-8" width="12" height="16" rx="2" fill="#2a1646" stroke="#d6bcff" stroke-width="0.9" opacity="0.85"/>
      <path d="M0,-3.4 L2.6,0 L0,3.4 L-2.6,0 Z" fill="#c86bff" opacity="0.8"/>
    </g>
    <ellipse cx="60" cy="73" rx="20" ry="4.5" fill="#1c1024" stroke="#d6bcff" stroke-width="0.9" opacity="0.9"/>
    <ellipse cx="60" cy="71.5" rx="12" ry="2.6" fill="#3a2450" stroke="#c99a3a" stroke-width="0.8"/>
    <path d="M60,71 V61" stroke="#c99a3a" stroke-width="3.4"/>
    <ellipse cx="60" cy="60.5" rx="13" ry="3.6" fill="#e5bf62" stroke="#fff3cf" stroke-width="1"/>
    <path d="M50,60 C44,60 39,56 37,50 M70,60 C76,60 81,56 83,50 M60,60 C57,55 58,50 59,47" stroke="#e5bf62" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="60" cy="38" r="22" fill="url(#doomsight-orb)" stroke="#d6bcff" stroke-width="1.8"/>
    <circle cx="60" cy="38" r="18.5" fill="none" stroke="#f0e8ff" stroke-width="0.8" opacity="0.35"/>
    <circle cx="60" cy="38" r="17" fill="url(#doomsight-corona)"/>
    <circle cx="60" cy="38" r="10" fill="#0e0618" stroke="#ffd166" stroke-width="1.6"/>
    <path d="M50.5,32 A11,11 0 0 1 68,30" fill="none" stroke="#fff3c4" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M51,35 A10,10 0 0 0 55,46" fill="none" stroke="#ffd166" stroke-width="1.6" stroke-linecap="round" opacity="0.85"/>
    <g stroke="#ffd166" stroke-width="1.3" stroke-linecap="round" opacity="0.85">
      <path d="M60,23 V18"/><path d="M72,29 L76,25"/><path d="M48,29 L44,25"/>
      <path d="M75,39 L80,40"/><path d="M45,39 L40,40"/><path d="M63,50 L65,55"/>
    </g>
    <g stroke="#c86bff" stroke-width="1.1" stroke-linecap="round" opacity="0.7">
      <path d="M67,26 L70,23"/><path d="M53,26 L50,23"/><path d="M70,46 L73,49"/><path d="M50,46 L47,49"/>
    </g>
    <path d="M52,30 l1.6,3.6 3.6,1.6 -3.6,1.6 -1.6,3.6 -1.6,-3.6 -3.6,-1.6 3.6,-1.6 Z" fill="#fff3c4" opacity="0.95"/>
    <circle cx="66" cy="33" r="1.2" fill="#ffd166"/>
    <path d="M46,30 A19,19 0 0 1 55,20" stroke="#ffffff" stroke-width="2.4" fill="none" opacity="0.45" stroke-linecap="round"/>
    <g fill="#c86bff">
      <circle cx="36" cy="16" r="1.5" opacity="0.8"/>
      <circle cx="102" cy="50" r="1.3" opacity="0.6"/>
      <circle cx="18" cy="48" r="1.4" opacity="0.6"/>
    </g>
    <g fill="#ffd166" opacity="0.8">
      <path d="M100,16 l1.4,3.6 3.6,1.4 -3.6,1.4 -1.4,3.6 -1.4,-3.6 -3.6,-1.4 3.6,-1.4 Z"/>
      <circle cx="14" cy="34" r="1.3"/>
    </g>
    <path d="M40,64 q-6,2 -8,6 M80,64 q6,2 8,6" stroke="#d6bcff" stroke-width="1.2" fill="none" stroke-linecap="round" opacity="0.4"/>
  </svg>`,
  fatesealer: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="fatesealer-brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffe9a8"/><stop offset="100%" stop-color="#8a5a2a"/></linearGradient>
      <linearGradient id="fatesealer-glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#bfe4ff" stop-opacity="0.35"/><stop offset="50%" stop-color="#eaffff" stop-opacity="0.12"/><stop offset="100%" stop-color="#bfe4ff" stop-opacity="0.3"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(230,180,110,0.26)"/>
    <rect x="31" y="9" width="38" height="5" rx="2" fill="url(#fatesealer-brass)" stroke="#fff3cf" stroke-width="0.9"/>
    <rect x="31" y="66" width="38" height="5" rx="2" fill="url(#fatesealer-brass)" stroke="#fff3cf" stroke-width="0.9"/>
    <path d="M36,14 H64 C64,25 52,32 52,40 C52,48 64,55 64,66 H36 C36,55 48,48 48,40 C48,32 36,25 36,14 Z" fill="url(#fatesealer-glass)" stroke="#eaffff" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M40,20 Q50,25 60,20 L59,30 Q50,36 41,30 Z" fill="#e8b84a" stroke="#ffe9a8" stroke-width="0.8"/>
    <path d="M49.6,34 q0.4,4 0,8" stroke="#e8b84a" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M42,62 Q50,54 58,62 Z" fill="#d6a13a" stroke="#ffe9a8" stroke-width="0.8"/>
    <g fill="#ffe9a8">
      <circle cx="46" cy="36" r="0.9"/><circle cx="54" cy="38" r="0.8"/><circle cx="52" cy="43" r="0.7"/><circle cx="47" cy="45" r="0.6"/>
    </g>
    <path d="M40,18 C40,24 45,29 47,34" stroke="#ffffff" stroke-width="0.9" fill="none" opacity="0.5" stroke-linecap="round"/>
    <path d="M58,22 L55,28 L59,32" stroke="#ffffff" stroke-width="0.8" fill="none" opacity="0.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M66,40 Q72,44 74,50 L68,54 L64,46 Z" fill="#7d1a24"/>
    <path d="M70,46 L64,58 L69,57 L66,64" stroke="#8a1e2e" stroke-width="2.2" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="72" cy="40" r="10" fill="#a8243c" stroke="#ff9aa6" stroke-width="1.4"/>
    <circle cx="72" cy="40" r="6.8" fill="none" stroke="#7d1a24" stroke-width="1.2"/>
    <path d="M72,34.5 C68.5,38 68.5,42 72,45.5 C75.5,42 75.5,38 72,34.5 Z" fill="#ffd9d2" opacity="0.9"/>
    <circle cx="72" cy="40" r="1.4" fill="#7d1a24"/>
    <path d="M65,46 q-1.5,4 0.5,5.5 q2,-1 1,-5" fill="#a8243c"/>
    <path d="M78,47 q1,3.5 -0.5,5 q-1.6,-1 -0.8,-4.6" fill="#8a1e2e"/>
    <g transform="translate(92 58) rotate(16)">
      <rect x="-8" y="-11" width="16" height="22" rx="2" fill="#f4e8d4" stroke="#ffe9a8" stroke-width="1.2"/>
      <path d="M0,-5 L3.4,0 L0,5 L-3.4,0 Z" fill="#c94050"/>
      <path d="M-4,-8 h8 M-5,-3 h3" stroke="#c94050" stroke-width="0.9" opacity="0.6"/>
    </g>
    <circle cx="92" cy="58" r="14" fill="#ffe9a8" opacity="0.1"/>
    <path d="M80,50 Q86,52 88,56" stroke="#ffe9a8" stroke-width="1.2" fill="none" stroke-dasharray="2 3" stroke-linecap="round" opacity="0.7"/>
    <g fill="#ffe9a8">
      <circle cx="22" cy="30" r="1.5" opacity="0.7"/>
      <circle cx="18" cy="46" r="1.2" opacity="0.6"/>
      <path d="M96,16 l1.6,4.2 4.2,1.6 -4.2,1.6 -1.6,4.2 -1.6,-4.2 -4.2,-1.6 4.2,-1.6 Z" opacity="0.8"/>
      <circle cx="30" cy="60" r="1.3" opacity="0.6"/>
    </g>
    <path d="M20,62 q4,-6 10,-6" stroke="#d6bcff" stroke-width="1.4" fill="none" stroke-linecap="round" opacity="0.4"/>
  </svg>`,
  bladedance: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="bladedance-steel" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#8d9bb4"/><stop offset="55%" stop-color="#e8eef8"/><stop offset="100%" stop-color="#ffffff"/></linearGradient>
      <linearGradient id="bladedance-ribbon" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#5fe0d0"/><stop offset="100%" stop-color="#2f78c9"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(120,200,255,0.24)"/>
    <g stroke="#8ff0e4" fill="none" stroke-linecap="round" opacity="0.4">
      <path d="M16,18 A36,36 0 0 1 44,6" stroke-width="1.6" stroke-dasharray="4 6"/>
      <path d="M104,62 A36,36 0 0 1 76,74" stroke-width="1.6" stroke-dasharray="4 6"/>
    </g>
    <g transform="rotate(-13 60 40)" opacity="0.22">
      <path d="M28,52 C48,50 70,32 94,10 C72,30 48,48 30,60 Z" fill="#bfe4ff"/>
    </g>
    <g transform="rotate(13 60 40)" opacity="0.34">
      <path d="M28,52 C48,50 70,32 94,10 C72,30 48,48 30,60 Z" fill="#bfe4ff"/>
    </g>
    <path d="M28,52 C48,50 70,32 94,10 C72,30 48,48 30,60 Z" fill="url(#bladedance-steel)" stroke="#ffffff" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M32,54 C50,50 72,32 92,12" stroke="#ffffff" stroke-width="1.1" fill="none" stroke-linecap="round" opacity="0.85"/>
    <path d="M34,57 C52,52 72,34 90,16" stroke="#55627d" stroke-width="0.9" fill="none" stroke-linecap="round" opacity="0.5"/>
    <path d="M18,58 Q24,48 32,54 Q34,60 26,66 Q19,64 18,58 Z" fill="#e5bf62" stroke="#fff3cf" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M21,58 Q25,53 29,56" stroke="#fff3cf" stroke-width="0.9" fill="none" opacity="0.8"/>
    <g transform="rotate(33 20 64)">
      <rect x="8" y="61.5" width="18" height="5" rx="2.5" fill="#5a3a24" stroke="#d6a86a" stroke-width="0.8"/>
      <path d="M12,62.5 h4 M18,62.5 h4" stroke="#d6a86a" stroke-width="0.7"/>
      <circle cx="7" cy="64" r="2.6" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.8"/>
    </g>
    <path d="M16,42 C28,28 42,34 38,44 C34,54 52,58 64,48 C76,38 74,24 62,18" stroke="#1f5a66" stroke-width="5.5" fill="none" stroke-linecap="round"/>
    <path d="M16,42 C28,28 42,34 38,44 C34,54 52,58 64,48 C76,38 74,24 62,18" stroke="url(#bladedance-ribbon)" stroke-width="2.8" fill="none" stroke-linecap="round"/>
    <path d="M16,42 C28,28 42,34 38,44 C34,54 52,58 64,48 C76,38 74,24 62,18" stroke="#eafffd" stroke-width="0.9" fill="none" stroke-linecap="round" opacity="0.8"/>
    <path d="M62,18 l7,-1 -3,5 6,1 -9,3" fill="#5fe0d0" opacity="0.9"/>
    <path d="M16,42 l-6,-2 2,5 -5,2 8,1" fill="#2f78c9" opacity="0.9"/>
    <g transform="translate(86 56)">
      <circle r="8" fill="#8ff0e4" opacity="0.15"/>
      <path d="M0,-6 L4.5,0 L0,6 L-4.5,0 Z" fill="#8ff0e4" stroke="#eafffd" stroke-width="0.8"/>
      <path d="M0,-9 V-7 M0,7 V9 M-9,0 H-7 M7,0 H9" stroke="#eafffd" stroke-width="1" opacity="0.7"/>
    </g>
    <g transform="translate(78 22) scale(0.75)">
      <circle r="8" fill="#8ff0e4" opacity="0.15"/>
      <path d="M0,-6 L4.5,0 L0,6 L-4.5,0 Z" fill="#8ff0e4" stroke="#eafffd" stroke-width="0.8"/>
      <path d="M0,-9 V-7 M0,7 V9 M-9,0 H-7 M7,0 H9" stroke="#eafffd" stroke-width="1" opacity="0.7"/>
    </g>
    <path d="M100,30 l2,4.6 4.6,2 -4.6,2 -2,4.6 -2,-4.6 -4.6,-2 4.6,-2 Z" fill="#eafffd" opacity="0.9"/>
    <g fill="#8ff0e4" opacity="0.7">
      <circle cx="20" cy="52" r="1.4"/><circle cx="100" cy="48" r="1.2"/><circle cx="48" cy="16" r="1.3"/>
    </g>
  </svg>`,
  ripostecut: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="ripostecut-enemy" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#2e3850"/><stop offset="60%" stop-color="#55627d"/><stop offset="100%" stop-color="#8d9bb4"/></linearGradient>
      <linearGradient id="ripostecut-mine" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#8d9bb4"/><stop offset="55%" stop-color="#e8eef8"/><stop offset="100%" stop-color="#ffffff"/></linearGradient>
      <linearGradient id="ripostecut-slash" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#e5384d" stop-opacity="0.2"/><stop offset="45%" stop-color="#e5384d" stop-opacity="0.9"/><stop offset="100%" stop-color="#ff8a70" stop-opacity="0.5"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,120,90,0.26)"/>
    <path d="M44,52 C70,58 90,40 100,14 C86,32 64,48 48,46 Z" fill="url(#ripostecut-slash)"/>
    <path d="M48,46 C64,48 86,32 100,14" stroke="#ffe9dc" stroke-width="1.4" fill="none" stroke-linecap="round" opacity="0.9"/>
    <g transform="translate(50 36) rotate(-139)">
      <path d="M10,-9 H30 M4,-5 H24 M12,10 H30" stroke="#c7d2e8" stroke-width="1.5" stroke-linecap="round" opacity="0.4"/>
      <polygon points="0,0 24,-3 30,-4 30,4 24,3" fill="url(#ripostecut-enemy)" stroke="#c7d2e8" stroke-width="1.1" stroke-linejoin="round"/>
      <path d="M3,0 H27" stroke="#eef3fc" stroke-width="0.8" stroke-linecap="round" opacity="0.55"/>
      <path d="M5,-1 L3.2,2 L7,2.6 L8.6,0.4" fill="none" stroke="#141821" stroke-width="1.1" stroke-linejoin="round"/>
      <rect x="29" y="-8" width="4" height="16" rx="1.5" fill="#55627d" stroke="#c7d2e8" stroke-width="0.8"/>
      <rect x="33" y="-2.5" width="8" height="5" rx="2" fill="#2e2420" stroke="#8d7a5a" stroke-width="0.7"/>
      <circle cx="42" cy="0" r="2.6" fill="#55627d" stroke="#c7d2e8" stroke-width="0.8"/>
    </g>
    <g transform="translate(50 36) rotate(126)">
      <polygon points="0,0 18,-3 24,-3.5 24,3.5 18,3" fill="url(#ripostecut-mine)" stroke="#ffffff" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M3,0 H20" stroke="#ffffff" stroke-width="0.9" stroke-linecap="round" opacity="0.85"/>
      <path d="M24,-9 Q29,0 24,9" stroke="#e5bf62" stroke-width="3" fill="none" stroke-linecap="round"/>
      <rect x="26" y="-2.6" width="8" height="5.2" rx="2" fill="#4a2f1c" stroke="#d6a86a" stroke-width="0.7"/>
      <circle cx="35" cy="0" r="2.6" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.8"/>
    </g>
    <g transform="translate(50 36)">
      <circle r="6" fill="#fff3c4" opacity="0.25"/>
      <path d="M0,-11 L2.4,-3.4 L10,0 L2.4,3.4 L0,11 L-2.4,3.4 L-10,0 L-2.4,-3.4 Z" fill="#fff3c4" stroke="#ffd166" stroke-width="0.8"/>
      <g stroke="#ffd166" stroke-width="1.4" stroke-linecap="round" opacity="0.9">
        <path d="M8,8 L14,14"/><path d="M-8,8 L-13,13"/><path d="M10,-6 L15,-10"/>
      </g>
    </g>
    <polygon points="40,26 46,24 43,30" fill="#c7d2e8" stroke="#eef3fc" stroke-width="0.7"/>
    <g fill="#e5384d" stroke="#ffd9d2" stroke-width="0.8">
      <path d="M102,22 C104,25 105,27 105,28.6 a3,2.6 0 1 1 -6,0 C99,27 100,25 102,22 Z"/>
      <circle cx="96" cy="34" r="1.6"/>
    </g>
    <circle cx="60" cy="40" r="28" fill="none" stroke="#ff9aa6" stroke-width="0.9" stroke-dasharray="2 6" opacity="0.25"/>
    <g fill="#ffd9a8" opacity="0.6">
      <circle cx="22" cy="20" r="1.4"/><circle cx="30" cy="30" r="1"/><circle cx="90" cy="58" r="1.3"/>
    </g>
  </svg>`,
  finalflourish: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="finalflourish-steel" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#8d9bb4"/><stop offset="55%" stop-color="#e8eef8"/><stop offset="100%" stop-color="#ffffff"/></linearGradient>
      <linearGradient id="finalflourish-gold" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#8a5a2a"/><stop offset="50%" stop-color="#ffe9a8"/><stop offset="100%" stop-color="#d6a13a"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(220,50,90,0.32)"/>
    <circle cx="54" cy="38" r="26" fill="rgba(255,160,180,0.08)"/>
    <path d="M104,10 L28,62 L20,70 L32,66 Z" fill="url(#finalflourish-steel)" stroke="#ffffff" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M100,14 L30,62" stroke="#ffffff" stroke-width="1.1" stroke-linecap="round" opacity="0.8"/>
    <path d="M20,68 Q26,62 34,66 Q34,72 26,75 Q20,73 20,68 Z" fill="#e5bf62" stroke="#fff3cf" stroke-width="1.2" stroke-linejoin="round"/>
    <g transform="rotate(-36 20 72)">
      <rect x="4" y="69.5" width="16" height="5" rx="2.5" fill="#4a2f1c" stroke="#d6a86a" stroke-width="0.8"/>
      <circle cx="3" cy="72" r="2.6" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.8"/>
    </g>
    <path d="M10,56 C22,64 40,64 50,56 C60,48 60,34 50,30 C40,26 34,36 40,42 C46,48 58,44 62,34 C66,24 60,14 50,12" stroke="#8a5a2a" stroke-width="3.4" fill="none" stroke-linecap="round" opacity="0.8"/>
    <path d="M10,56 C22,64 40,64 50,56 C60,48 60,34 50,30 C40,26 34,36 40,42 C46,48 58,44 62,34 C66,24 60,14 50,12" stroke="url(#finalflourish-gold)" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <g fill="#e54862" stroke="#ff9aa6" stroke-width="0.8">
      <path d="M36,50 C30,50 26,45 28,39 C32,40 36,44 36,50 Z" opacity="0.9"/>
      <path d="M66,52 C72,52 76,47 74,41 C70,42 66,46 66,52 Z" opacity="0.85"/>
      <path d="M64,20 C70,20 74,15 72,9 C68,10 64,14 64,20 Z" opacity="0.8"/>
    </g>
    <path d="M32,54 Q28,58 26,64" stroke="#7fae6a" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <path d="M28,58 C24,56 22,58 21,61 C24,62 27,61 28,58 Z" fill="#7fae6a" stroke="#d2ffd9" stroke-width="0.7"/>
    <g transform="translate(52 36) scale(0.62) translate(-52 -36)">
      <path d="M52,22 C44,23 39,29 41,36 C35,38 33,45 38,50 C41,54 48,54 52,50 C56,55 64,54 67,49 C72,51 76,45 74,39 C79,34 75,26 68,25 C67,20 60,18 56,21 C55,19 53,20 52,22 Z" fill="#7d1a24" stroke="#ff9aa6" stroke-width="1.4"/>
      <path d="M52,27 C46,28 43,33 45,38 C41,40 40,46 44,49 C47,52 53,51 55,48 C58,52 64,50 66,46 C69,47 72,42 70,38 C73,34 70,28 65,27 C64,24 58,23 56,26 C55,25 53,25 52,27 Z" fill="#b3243a"/>
      <path d="M52,32 C48,33 46,37 48,40 C45,42 45,46 48,48 C51,50 55,48 56,46 C58,49 62,47 63,44 C65,44 67,40 65,37 C67,34 64,31 61,31 C60,29 55,29 54,31 C53,30 52,31 52,32 Z" fill="#e54862"/>
      <path d="M52,36 C49,37 48,40 50,42 C52,44 56,43 57,40 C58,37 55,35 53,36 C51,37 52,39 54,39" stroke="#ffd0d8" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <path d="M49,31 C46,32 45,36 47,38 C49,40 52,39 53,36 C54,33 51,30 49,31 Z" fill="#ff9aa6" opacity="0.5"/>
      <circle cx="54" cy="40" r="1.6" fill="#4a0a12"/>
    </g>
    <path d="M62,44 C70,46 76,40 74,32" stroke="#8a5a2a" stroke-width="2.8" fill="none" stroke-linecap="round" opacity="0.8"/>
    <path d="M62,44 C70,46 76,40 74,32" stroke="#ffe9a8" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <g fill="#e54862" stroke="#ff9aa6" stroke-width="0.7">
      <path d="M74,24 C70,22 69,17 72,14 C76,16 77,21 74,24 Z"/>
      <path d="M84,32 C80,30 79,25 82,22 C86,24 87,29 84,32 Z" opacity="0.85"/>
      <path d="M68,12 C65,9 66,5 70,4 C72,7 72,10 68,12 Z" opacity="0.9"/>
      <path d="M92,20 C89,17 90,13 94,12 C96,15 96,18 92,20 Z" opacity="0.8"/>
      <path d="M78,40 C74,39 72,34 75,31 C79,33 81,37 78,40 Z" opacity="0.75"/>
    </g>
    <g fill="#8ff0e4" stroke="#eafffd" stroke-width="0.7">
      <path d="M40,18 L43.5,22 L40,26 L36.5,22 Z"/>
      <path d="M70,54 L72.6,57 L70,60 L67.4,57 Z" opacity="0.9"/>
      <path d="M86,48 L88,50.6 L86,53.2 L84,50.6 Z" opacity="0.75"/>
    </g>
    <g fill="#8ff0e4" opacity="0.18">
      <circle cx="40" cy="22" r="5"/><circle cx="70" cy="57" r="4"/><circle cx="86" cy="50.6" r="3.4"/>
    </g>
    <g transform="translate(106 8)">
      <path d="M0,-9 L1.8,-1.8 L9,0 L1.8,1.8 L0,9 L-1.8,1.8 L-9,0 L-1.8,-1.8 Z" fill="#fff3c4"/>
      <g stroke="#ffd166" stroke-width="1.2" stroke-linecap="round" opacity="0.85">
        <path d="M-6,6 L-11,11"/><path d="M6,6 L11,11"/><path d="M-7,-5 L-11,-8"/>
      </g>
    </g>
    <g fill="#ffe9a8" opacity="0.7">
      <circle cx="24" cy="24" r="1.4"/><circle cx="96" cy="34" r="1.2"/><circle cx="34" cy="66" r="1.3"/>
    </g>
  </svg>`,
  overwhelm: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="overwhelm-fist" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0%" stop-color="#e0a878"/><stop offset="60%" stop-color="#b8784e"/><stop offset="100%" stop-color="#7a4028"/></linearGradient>
      <linearGradient id="overwhelm-brace" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#8a5a2a"/><stop offset="50%" stop-color="#ffe9a8"/><stop offset="100%" stop-color="#8a5a2a"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,120,60,0.3)"/>
    <g stroke="#ffd9a8" stroke-width="2" stroke-linecap="round" opacity="0.55">
      <path d="M14,18 L26,22"/>
      <path d="M10,30 L24,30"/>
      <path d="M16,42 L26,38"/>
    </g>
    <g stroke="#ffd9a8" stroke-width="2" stroke-linecap="round" opacity="0.4">
      <path d="M94,6 L106,0"/>
      <path d="M98,14 L110,9"/>
    </g>
    <g stroke="#ffb27a" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.9">
      <path d="M50,62 L42,68 L36,66"/>
      <path d="M74,60 L82,66 L88,64"/>
      <path d="M62,68 L60,74"/>
    </g>
    <g transform="translate(30 66) rotate(-14)">
      <rect x="-8" y="-10" width="16" height="20" rx="2" fill="#3a2450" stroke="#c86bff" stroke-width="1.2"/>
      <path d="M0,-4 C3,0 4,2 4,3.4 a4,3.4 0 1 1 -8,0 C-4,2 -3,0 0,-4 Z" fill="#c86bff" opacity="0.9"/>
    </g>
    <g transform="translate(50 70) rotate(8)">
      <rect x="-8" y="-10" width="16" height="20" rx="2" fill="#243a2a" stroke="#7ed957" stroke-width="1.2"/>
      <path d="M0,-5 L4,0 L0,5 L-4,0 Z" fill="#7ed957" opacity="0.9"/>
      <path d="M-8,-2 L-2,1" stroke="#141821" stroke-width="1.2" opacity="0.5"/>
    </g>
    <g transform="translate(76 68) rotate(16)">
      <rect x="-8" y="-10" width="16" height="20" rx="2" fill="#3a2430" stroke="#ff8a9a" stroke-width="1.2"/>
      <path d="M-3,-4 L3,-4 L1,0 L3,4 L-3,4 L-1,0 Z" fill="#ff8a9a" opacity="0.9"/>
    </g>
    <g transform="translate(60 24) rotate(16)">
      <rect x="-16" y="-28" width="32" height="34" rx="10" fill="#5a3a2a" stroke="#ffd9b8" stroke-width="1.6"/>
      <path d="M-16,-20 h32 M-16,-10 h32" stroke="#2e1a12" stroke-width="1.3" opacity="0.6"/>
      <rect x="-20" y="-2" width="40" height="9" rx="4" fill="url(#overwhelm-brace)" stroke="#fff3cf" stroke-width="1.1"/>
      <circle cx="0" cy="2.5" r="2.8" fill="#8a5a2a" stroke="#fff3cf" stroke-width="0.8"/>
      <path d="M-21,6 C-27,16 -24,28 -13,32 C-3,36 9,35 17,29 C25,23 27,12 22,4 Z" fill="url(#overwhelm-fist)" stroke="#ffe3c4" stroke-width="1.8" stroke-linejoin="round"/>
      <g fill="#e8b48a" stroke="#ffe3c4" stroke-width="1.2">
        <circle cx="-13" cy="28" r="5.4"/>
        <circle cx="-1" cy="32" r="5.6"/>
        <circle cx="11" cy="30" r="5.4"/>
        <circle cx="21" cy="23" r="4.8"/>
      </g>
      <path d="M-20,18 Q-8,25 3,22 M-19,25 Q-7,32 5,28" stroke="#7a3a20" stroke-width="1.3" fill="none" opacity="0.7"/>
      <path d="M-21,7 C-29,10 -32,19 -26,25 C-21,30 -13,28 -12,21 C-11,15 -15,8 -21,7 Z" fill="#d99a6a" stroke="#ffe3c4" stroke-width="1.4"/>
      <path d="M-23,12 Q-25,18 -21,22" stroke="#7a3a20" stroke-width="1.2" fill="none" opacity="0.7"/>
    </g>
    <g>
      <ellipse cx="52" cy="58" rx="25" ry="7.5" fill="none" stroke="#ffe9a8" stroke-width="2" opacity="0.8"/>
      <ellipse cx="52" cy="58" rx="31" ry="10" fill="none" stroke="#ffb27a" stroke-width="1.2" opacity="0.5"/>
      <g stroke="#fff3c4" stroke-width="2" stroke-linecap="round" opacity="0.9">
        <path d="M22,55 L12,51"/>
        <path d="M28,65 L18,68"/>
        <path d="M82,55 L93,51"/>
        <path d="M78,65 L88,68"/>
      </g>
      <path d="M52,62 L55,57 L60,60 L57,64 Z" fill="#fff7dc" opacity="0.9"/>
    </g>
    <g fill="#ffd166">
      <circle cx="96" cy="14" r="1.8"/>
      <circle cx="102" cy="26" r="1.2"/>
      <circle cx="20" cy="54" r="1.4"/>
    </g>
  </svg>`,
  bloodhound: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="bloodhound-coat" x1="0" y1="0" x2="0.8" y2="1"><stop offset="0%" stop-color="#6a4a4a"/><stop offset="55%" stop-color="#46303a"/><stop offset="100%" stop-color="#241620"/></linearGradient>
      <linearGradient id="bloodhound-snout" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#8a5a52"/><stop offset="100%" stop-color="#5a3634"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(200,50,70,0.3)"/>
    <circle cx="62" cy="38" r="24" fill="none" stroke="#ff9aa6" stroke-width="1" stroke-dasharray="2 5" opacity="0.25"/>
    <path d="M25,45 Q13,51 13,59 Q13,68 20,70" stroke="#ff9aa6" stroke-width="1.6" fill="none" stroke-dasharray="2 4" stroke-linecap="round" opacity="0.75"/>
    <g transform="translate(26 67) rotate(-10)">
      <rect x="-7" y="-9" width="14" height="18" rx="2" fill="#f4e8d4" stroke="#fff4e4" stroke-width="1.2"/>
      <path d="M0,-4 L3,0 L0,4 L-3,0 Z" fill="#c94050"/>
      <path d="M-4,-6 h8" stroke="#c94050" stroke-width="0.8" opacity="0.6"/>
    </g>
    <path d="M64,38 C72,42 76,50 76,64 L56,64 C54,52 56,44 64,38 Z" fill="url(#bloodhound-coat)" stroke="#c9a8a0" stroke-width="1.3"/>
    <path d="M23,39 L40,31 L49,29 L55,21 L59,16 L74,5 L81,17 L80,29 C84,35 85,43 81,50 L76,57 L64,61 L52,57 L42,52 L34,49 L26,44 Z" fill="url(#bloodhound-coat)" stroke="#e8c8c0" stroke-width="1.7" stroke-linejoin="round"/>
    <path d="M23,39 L40,31 L49,33 L47,43 L34,48 L26,44 Z" fill="url(#bloodhound-snout)" stroke="#e8c8c0" stroke-width="1.2" stroke-linejoin="round"/>
    <ellipse cx="23" cy="39" rx="3.6" ry="3" fill="#1c1014" stroke="#c9a8a0" stroke-width="0.8"/>
    <path d="M70,10 L77,9 L79,22 L72,20 Z" fill="#7d4a4a" opacity="0.9"/>
    <path d="M54,30 Q58,26 63,30 Q58,33 54,30 Z" fill="#ffd166" stroke="#fff3c4" stroke-width="0.6"/>
    <path d="M57,30 Q59,28.4 61,30 Q59,31.4 57,30 Z" fill="#d92a3e"/>
    <circle cx="58.6" cy="29.4" r="0.9" fill="#fff3c4"/>
    <path d="M50,26 Q56,24 62,28" stroke="#241620" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0.8"/>
    <path d="M27,45 L44,49" stroke="#241620" stroke-width="1.4" stroke-linecap="round" opacity="0.85"/>
    <g fill="#fff4e4" stroke="#c9a8a0" stroke-width="0.5">
      <polygon points="32,46 35,45 34,49"/>
      <polygon points="39,47.4 42,47 41,50.4"/>
    </g>
    <path d="M60,52 L82,45 L84,51 L62,58 Z" fill="#3a2430" stroke="#d6a86a" stroke-width="1.1"/>
    <g fill="#e5bf62">
      <circle cx="66" cy="53.4" r="1.1"/><circle cx="72" cy="51.6" r="1.1"/><circle cx="78" cy="49.8" r="1.1"/>
    </g>
    <path d="M72,57 L72,62" stroke="#d6a86a" stroke-width="1.2"/>
    <circle cx="72" cy="64" r="2.8" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.8"/>
    <path d="M72,62.6 C73.4,64.6 74,65.8 74,66.8 a2,1.8 0 1 1 -4,0 C70,65.8 70.6,64.6 72,62.6 Z" fill="#e5384d"/>
    <g fill="#e5384d" stroke="#ffd9d2" stroke-width="0.7">
      <path d="M30,49 C31.6,51.4 32.4,53 32.4,54.2 a2.4,2 0 1 1 -4.8,0 C27.6,53 28.4,51.4 30,49 Z"/>
      <path d="M37,54 C38.2,55.8 38.8,57 38.8,57.9 a1.9,1.6 0 1 1 -3.8,0 C35,57 35.6,55.8 37,54 Z" opacity="0.85"/>
    </g>
    <path d="M24,52 Q20,56 20,60" stroke="#ff9aa6" stroke-width="1.1" fill="none" stroke-dasharray="2 3" stroke-linecap="round" opacity="0.6"/>
    <g fill="#ff9aa6" opacity="0.6">
      <circle cx="94" cy="26" r="1.4"/><circle cx="88" cy="60" r="1.2"/><circle cx="42" cy="20" r="1.1"/>
    </g>
  </svg>`,
  wardingblade: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="wardingblade-steel" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#77839e"/><stop offset="55%" stop-color="#dfe7f2"/><stop offset="100%" stop-color="#ffffff"/></linearGradient>
      <linearGradient id="wardingblade-ward" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#bfe4ff" stop-opacity="0.6"/><stop offset="100%" stop-color="#5a9fd6" stop-opacity="0.22"/></linearGradient>
      <linearGradient id="wardingblade-gold" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#8a5a2a"/><stop offset="50%" stop-color="#ffe9a8"/><stop offset="100%" stop-color="#8a5a2a"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(110,180,255,0.26)"/>
    <circle cx="60" cy="40" r="26" fill="none" stroke="#9fe8ff" stroke-width="1" stroke-dasharray="2 6" opacity="0.35"/>
    <g transform="translate(86 30)">
      <path d="M0,-17 L13,-11 L13,1 C13,10 7,16 0,19 C-7,16 -13,10 -13,1 L-13,-11 Z" fill="url(#wardingblade-ward)" stroke="#bfe4ff" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M0,-17 L13,-11 L13,1 C13,10 7,16 0,19 Z" fill="#7fb8e8" opacity="0.22"/>
      <path d="M0,-9 L5.4,-2 L0,8 L-5.4,-2 Z" fill="#eaffff" opacity="0.92"/>
      <path d="M0,-12.6 L9.4,-8 L9.4,1 C9.4,7.6 5,12.4 0,14.6 C-5,12.4 -9.4,7.6 -9.4,1 L-9.4,-8 Z" fill="none" stroke="#eaffff" stroke-width="0.9" opacity="0.55"/>
      <path d="M-13,1 C-19,5 -19,13 -13,17" stroke="#9fe8ff" stroke-width="1.3" fill="none" stroke-dasharray="2 3" opacity="0.6"/>
    </g>
    <g transform="translate(44 56) rotate(40)">
      <polygon points="0,-46 5.5,-35 5.5,2 -5.5,2 -5.5,-35" fill="url(#wardingblade-steel)" stroke="#ffffff" stroke-width="1.3" stroke-linejoin="round"/>
      <polygon points="0,-46 5.5,-35 5.5,2 0,2" fill="#77839e" opacity="0.45"/>
      <path d="M0,-40 V-2" stroke="#ffffff" stroke-width="1" opacity="0.85"/>
      <path d="M-3.6,-30 L0,-25 L-3.6,-20" stroke="#bfe4ff" stroke-width="1.1" fill="none" opacity="0.7"/>
      <rect x="-13" y="2" width="26" height="5" rx="2.5" fill="url(#wardingblade-gold)" stroke="#fff3cf" stroke-width="0.9"/>
      <rect x="-2.8" y="7" width="5.6" height="10" rx="1.3" fill="#5a3a24" stroke="#d6a86a" stroke-width="0.6"/>
      <path d="M-1.8,9.5 h3.6 M-1.8,12.5 h3.6" stroke="#d6a86a" stroke-width="0.7"/>
      <circle cx="0" cy="19.5" r="3" fill="#e5bf62" stroke="#fff3cf" stroke-width="0.9"/>
      <circle cx="0" cy="19.5" r="1.1" fill="#8a5a2a"/>
    </g>
    <g transform="translate(28 22)">
      <path d="M0,-9 L7.6,-6 L7.6,1 C7.6,6.6 4,10 0,12 C-4,10 -7.6,6.6 -7.6,1 L-7.6,-6 Z" fill="rgba(150,220,255,0.28)" stroke="#bfe4ff" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M0,-4.4 L2.8,0 L0,4.4 L-2.8,0 Z" fill="#eaffff" opacity="0.9"/>
    </g>
    <g transform="translate(18 36) rotate(-18)">
      <path d="M0,-7 L2,-1.8 L7,0 L2,1.8 L0,7 L-2,1.8 L-7,0 L-2,-1.8 Z" fill="#cfe8ff" opacity="0.85"/>
      <circle cx="0" cy="0" r="1.2" fill="#ffffff"/>
    </g>
    <g fill="#cfe8ff">
      <circle cx="70" cy="12" r="1.6" opacity="0.8"/>
      <circle cx="30" cy="60" r="1.4" opacity="0.6"/>
      <path d="M104,52 l1.8,4.2 4.2,1.8 -4.2,1.8 -1.8,4.2 -1.8,-4.2 -4.2,-1.8 4.2,-1.8 Z" opacity="0.8"/>
      <path d="M62,66 l1.4,3.2 3.2,1.4 -3.2,1.4 -1.4,3.2 -1.4,-3.2 -3.2,-1.4 3.2,-1.4 Z" opacity="0.6"/>
    </g>
  </svg>`,
  firearrow: `<svg viewBox="0 0 120 80" width="100%" height="100%">
    <defs>
      <linearGradient id="firearrow-flame" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#d92a3e"/><stop offset="55%" stop-color="#ff8a3d"/><stop offset="100%" stop-color="#ffe9a8"/></linearGradient>
      <linearGradient id="firearrow-tip" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#77839e"/><stop offset="100%" stop-color="#eef3fc"/></linearGradient>
      <linearGradient id="firearrow-shaft" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#8a5a2a"/><stop offset="100%" stop-color="#d6a86a"/></linearGradient>
    </defs>
    <circle cx="60" cy="40" r="34" fill="rgba(255,120,50,0.32)"/>
    <g stroke="#ffd9a8" stroke-linecap="round" opacity="0.5">
      <path d="M8,56 L26,48" stroke-width="1.6"/>
      <path d="M4,44 L20,40" stroke-width="1.2"/>
      <path d="M14,68 L30,61" stroke-width="1"/>
    </g>
    <g transform="translate(90 20) rotate(-33)">
      <path d="M-2,6 C-12,11 -24,11 -32,6 C-38,3 -44,-3 -48,-10 C-41,-6 -36,-7 -34,-11 C-32,-5 -26,-3 -21,-5 C-23,0 -16,4 -9,3 C-12,6 -5,7 -2,6 Z" fill="#d92a3e" opacity="0.85"/>
      <path d="M-46,-7 C-50,-11 -52,-15 -50,-19 C-48,-15 -45,-13 -42,-14 C-44,-11 -43,-8 -40,-6 Z" fill="#ff8a3d" opacity="0.8"/>
      <path d="M-2,4 C-10,8 -19,8 -26,4 C-30,2 -34,-2 -36,-7 C-30,-4 -27,-5 -24,-8 C-23,-3 -17,0 -12,-2 C-14,2 -7,5 -2,4 Z" fill="url(#firearrow-flame)" stroke="#ffe3bd" stroke-width="1" stroke-linejoin="round"/>
      <path d="M-2,2 C-7,4 -13,4 -17,1 C-19,0 -21,-2 -22,-5 C-17,-3 -15,-3 -13,-5 C-12,-1 -8,1 -5,0 C-6,2 -4,2 -2,2 Z" fill="#ffe9a8" opacity="0.95"/>
    </g>
    <path d="M20,64 L84,24" stroke="#5a3a24" stroke-width="4" stroke-linecap="round"/>
    <path d="M20,64 L84,24" stroke="url(#firearrow-shaft)" stroke-width="1.6" stroke-linecap="round" opacity="0.9"/>
    <g transform="translate(21 63) rotate(-33)">
      <path d="M0,0 L-14,-8 L-9,-1 L-16,3 L-3,8 Z" fill="#e8d4b8" stroke="#fff4e4" stroke-width="1" stroke-linejoin="round"/>
      <path d="M0,0 L-12,8 L-7,1 L-14,-4 L-2,-7 Z" fill="#c9a878" stroke="#fff4e4" stroke-width="1" stroke-linejoin="round"/>
      <path d="M-2,-1 L-10,-5 M-2,1 L-9,5" stroke="#8a5a2a" stroke-width="0.8" opacity="0.6"/>
      <rect x="-3" y="-2" width="6" height="4" rx="1.6" fill="#e5bf62"/>
    </g>
    <g transform="translate(90 20) rotate(-33)">
      <path d="M-1,-3 C3,-8 8,-9 11,-7 C8,-7 6,-4 8,-1 C4,-2 1,-1 -1,-3 Z" fill="#ff8a3d" opacity="0.9"/>
      <path d="M-3,3 C0,8 4,10 7,8 C4,7 3,4 4,2 C1,3 -2,2 -3,3 Z" fill="#ff8a3d" opacity="0.75"/>
      <path d="M-1,-2 C2,-5 6,-5 8,-3 C6,-3 4,-2 5,0 C2,-1 0,-1 -1,-2 Z" fill="#ffe9a8" opacity="0.9"/>
    </g>
    <g transform="translate(90 20) rotate(-33)">
      <polygon points="9,0 -7,-6 -2.5,0 -7,6" fill="url(#firearrow-tip)" stroke="#ffffff" stroke-width="1" stroke-linejoin="round"/>
      <polygon points="9,0 -7,-6 -2.5,0" fill="#77839e" opacity="0.55"/>
      <path d="M8,0 L-2,0" stroke="#ffffff" stroke-width="0.9" opacity="0.85"/>
    </g>
    <g fill="#ffd166">
      <circle cx="100" cy="10" r="1.8"/>
      <circle cx="106" cy="20" r="1.2"/>
      <circle cx="40" cy="52" r="1.4" opacity="0.8"/>
      <circle cx="30" cy="42" r="1" opacity="0.6"/>
    </g>
    <g fill="#ff8a3d" opacity="0.85">
      <circle cx="50" cy="44" r="1.6"/>
      <circle cx="62" cy="34" r="1.1"/>
    </g>
    <path d="M42,60 Q36,64 32,70" stroke="#ffb27a" stroke-width="1.2" fill="none" stroke-dasharray="2 3" stroke-linecap="round" opacity="0.55"/>
  </svg>`,
};
