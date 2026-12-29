// Interior KANAYA (40/90) & JENAYA (38/72): rangka dari js/interior-montana.js, perabot mengikuti foto show unit masing-masing.
import * as THREE from "./vendor/three.module.js";
import * as K from "./interior-kit.js";
import { montana } from "./interior-montana.js";
import { T1 } from "./tahap1.js";
import * as F from "./tahap1-furniture.js";

const { Q } = F, XL = 3.06, H = 3.0, YC = 5.0, W0 = .08, ZF = -5;
function kanaya(g, S) {
  const E = S.W - W0, zs = -6.35; K.sofa(g, XL + .44, 0, zs, Q, 1.75, 0x9c9d9e); F.greyRug(g, XL + 1.35, zs, 1.4, 2.0); F.ovalTable(g, XL + 1.3, zs, Q); K.pouf(g, XL + 1.0, 0, zs + 1.0, 0x9c9d9e); F.discs(g, XL + .01, 2.15, zs, Q); K.wash(g, XL + .012, 3.5, zs, Q, 1.8, 1.8); K.vase(g, XL + .22, 0, ZF - .4, .3, 0x5a5650); K.leaves(g, XL + .24, .3, ZF - .42, .75, 0x3f7a34, 12);
  F.tvPanel(g, E, -6.5, -Q, YC - .02, 1.0); F.clock(g, E, 2.35, -7.55, -Q); F.curvedTable(g, E, -8.55, 1.3); F.pendants(g, E - .7, 2.55, -8.55, YC, "diamond");
  F.archBed(g, W0, S.zB + 1.4, Q, 1.45); F.ac(g, 1.3, H - .32, S.zC - .2, Math.PI); K.bx(g, .4, .5, .9, F.crm(), XL - .32, .25, S.zC - 1.6); K.tv(g, XL - .14, 1.35, S.zC - 1.6, -Q, .9); K.vase(g, XL - .32, .5, S.zC - 1.9, .16, 0x5a3a2a);
  K.bed(g, .74, 0, S.zA + 1.07, 0, 1.2, 1.88, { throw: 0x4a3a36, head: 0xc0a988 }); F.closet(g, XL - .13, S.zA + 1.75, -Q, 1.1, 2.4, .5); F.desk(g, 2.25, ZF - .11, Math.PI, 1.0); K.bx(g, .3, .42, .32, F.crm(), 1.56, .21, S.zA + .25); K.vase(g, 1.56, .42, S.zA + .25, .12, 0x4a3226); K.twigs(g, 1.56, .52, S.zA + .25, .2, 0xc9b58a, 7, .012); F.ac(g, .9, H - .32, S.zA + .2, 0);
}
function jenaya(g, S) {
  const E = S.W - W0, zs = -6.15, zt = S.zK + 1.0; K.sofa(g, XL + .44, 0, zs, Q, 1.6, 0xb9b5a8); F.stripeRug(g, XL + 1.25, zs, 1.5, 2.0); F.roundTables(g, XL + 1.3, zs); K.wash(g, XL + .012, 3.4, zs, Q, 1.7, 1.8); K.vase(g, XL + .22, 0, ZF - .32, .28, 0xf1efe9); K.leaves(g, XL + .24, .28, ZF - .34, .6, 0x3f7a34, 12);
  F.tvPanel(g, E, -6.35, -Q, YC - .02, 1.0, 1); F.barTable(g, E, zt, 1.15); F.wallShelf(g, E, zt, -Q); F.clock(g, E, 2.65, zt + .55, -Q); F.pendants(g, E - .6, 2.5, zt, YC, "globe");
  const zb = S.zB + 1.0; K.bed(g, 1.08, 0, zb, Q, 1.45, 1.88, { throw: 0x857b76, head: 0xb39c7c }); K.bx(g, .035, 1.05, 2.1, F.ash(), W0 + .018, .525, zb + .05); F.trio(g, W0 + .005, 1.72, zb, Q); F.closet(g, 1.0, S.zC - .06, Math.PI, 1.78, 2.65, .5, true); F.vanity(g, XL - .13, S.zC - 1.35, -Q); F.ac(g, XL - .2, H - .32, S.zB + 1.75, -Q);
  const L = -ZF * 0 + (ZF - S.zA) - .3; F.bunk(g, W0, S.zA + .12 + L / 2, Q, L); F.cloud(g, W0 + .005, 2.62, S.zA + 1.2, Q, 1.3); F.cloud(g, W0 + .005, 2.45, S.zA + 1.75, Q, 1); F.closet(g, 1.55, S.zA + .06, 0, .85, 2.45, .5); F.ac(g, 2.0, H - .32, ZF - .24, Math.PI);
}
T1.kanaya.fit = kanaya; T1.jenaya.fit = jenaya; [T1.kanaya, T1.jenaya].forEach((S) => { S.wall = F.CREAM; S.kids = "Kamar Anak"; S.wood = F.ash; S.door = F.blackDoor; }); T1.kanaya.view2 = [[2.05, 1.55, -7.72], [1.45, 1.0, -5.2]]; T1.jenaya.view2 = [[2.72, 1.55, -5.3], [.4, 1.15, -6.9]];
export const single = (k) => montana(T1[k]);
