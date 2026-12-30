// The paths follow each supplied 370 × 260 photo in its native coordinates.
// Clipping in the browser keeps the original JPEGs intact.
export const products = [
  {
    file: "p1.webp",
    name: "Spherical bronze bushes",
    description:
      "The rounded outer surface allows the bush to align with the shaft in a matching seat.",
    outline:
      "M188 30 C241 30 282 77 283 124 L283 155 C283 201 240 237 187 237 C132 237 89 201 89 155 L90 123 C90 72 137 30 188 30Z",
  },
  {
    file: "p2.webp",
    name: "Cylindrical bushes",
    description:
      "A straight outer wall fits a cylindrical housing. The central bore guides the rotating shaft.",
    outline:
      "M190 6 C234 6 266 39 266 77 L265 197 C265 227 232 252 194 252 C155 252 125 228 123 197 L110 77 C110 38 146 6 190 6Z",
  },
  {
    file: "p3.webp",
    name: "Thin-wall bushes",
    description:
      "A slim wall leaves room for the shaft when space inside the housing is limited.",
    outline:
      "M184 8 C220 8 248 33 248 62 L245 207 C245 235 218 253 187 253 C156 253 132 234 131 207 L119 63 C119 33 148 8 184 8Z",
  },
  {
    file: "p4.webp",
    name: "Thick-wall bushes",
    description:
      "This sleeve has a broad section of metal between its central bore and the outside of the bush.",
    outline:
      "M181 5 C223 5 258 38 258 73 L256 195 C256 225 223 249 183 249 C145 249 113 226 112 195 L103 74 C101 37 139 5 181 5Z",
  },
  {
    file: "p5.webp",
    name: "Tapered bushes",
    description:
      "The outside diameter increases towards the base to fit a corresponding tapered seat.",
    outline:
      "M194 14 C228 14 255 37 256 64 L263 196 C265 228 231 251 193 251 C153 251 122 227 124 195 L131 64 C132 34 158 14 194 14Z",
  },
  {
    file: "p6.webp",
    name: "Hydra crane bushes",
    description:
      "Sintered bushes for Hydra cranes. Include the bore, outside diameter and length when requesting a quote.",
    outline:
      "M189 10 C230 10 262 37 262 69 L258 196 C258 225 229 248 192 248 C155 248 126 225 125 196 L115 71 C114 37 148 10 189 10Z",
  },
  {
    file: "p7.webp",
    name: "Cylindrical iron bushes",
    description:
      "A sintered iron sleeve supports the shaft along the length of its bore and separates it from the housing.",
    outline:
      "M189 21 C226 21 253 48 253 81 L253 205 C253 233 224 254 192 254 C159 254 132 233 131 205 L122 82 C120 48 152 21 189 21Z",
  },
  {
    file: "p8.webp",
    name: "Sintered bronze bushes",
    description:
      "Porous sintered bronze retains oil within the bush to lubricate the moving shaft.",
    outline:
      "M195 32 C249 32 294 77 294 133 L295 154 C295 202 248 241 194 241 C139 241 95 201 95 154 L95 132 C95 76 143 32 195 32Z",
  },
] as const;
