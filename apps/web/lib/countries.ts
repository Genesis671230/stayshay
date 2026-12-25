/** Every country's phone code, "ISO:code". Where countries share a code the first one listed is shown. */
const RAW = "AE:971 IN:91 PK:92 PH:63 EG:20 GB:44 US:1 SA:966 BD:880 LK:94 NP:977 JO:962 LB:961 SY:963 IR:98 NG:234 KE:254 ZA:27 RU:7 CN:86 FR:33 DE:49 " +
  "AF:93 AL:355 DZ:213 AS:1684 AD:376 AO:244 AI:1264 AG:1268 AR:54 AM:374 AW:297 AU:61 AT:43 AZ:994 BS:1242 BH:973 BB:1246 BY:375 BE:32 BZ:501 BJ:229 BM:1441 BT:975 BO:591 BA:387 BW:267 BR:55 IO:246 VG:1284 BN:673 BG:359 BF:226 BI:257 KH:855 CM:237 CA:1 CV:238 BQ:599 KY:1345 CF:236 TD:235 CL:56 CO:57 KM:269 CG:242 CD:243 CK:682 CR:506 CI:225 HR:385 CU:53 CW:599 CY:357 CZ:420 DK:45 DJ:253 DM:1767 DO:1809 EC:593 SV:503 GQ:240 ER:291 EE:372 SZ:268 ET:251 FK:500 FO:298 FJ:679 FI:358 GF:594 PF:689 GA:241 GM:220 GE:995 GH:233 GI:350 GR:30 GL:299 GD:1473 GP:590 GU:1671 GT:502 GG:44 GN:224 GW:245 GY:592 HT:509 HN:504 HK:852 HU:36 IS:354 ID:62 IQ:964 IE:353 IM:44 IL:972 IT:39 JM:1876 JP:81 JE:44 KZ:7 KI:686 XK:383 KW:965 KG:996 LA:856 LV:371 LS:266 LR:231 LY:218 LI:423 LT:370 LU:352 MO:853 MG:261 MW:265 MY:60 MV:960 ML:223 MT:356 MH:692 MQ:596 MR:222 MU:230 YT:262 MX:52 FM:691 MD:373 MC:377 MN:976 ME:382 MS:1664 MA:212 MZ:258 MM:95 NA:264 NR:674 NL:31 NC:687 NZ:64 NI:505 NE:227 NU:683 NF:672 KP:850 MK:389 MP:1670 NO:47 OM:968 PW:680 PS:970 PA:507 PG:675 PY:595 PE:51 PL:48 PT:351 PR:1787 QA:974 RE:262 RO:40 RW:250 BL:590 SH:290 KN:1869 LC:1758 MF:590 PM:508 VC:1784 WS:685 SM:378 ST:239 SN:221 RS:381 SC:248 SL:232 SG:65 SX:1721 SK:421 SI:386 SB:677 SO:252 KR:82 SS:211 ES:34 SD:249 SR:597 SE:46 CH:41 TW:886 TJ:992 TZ:255 TH:66 TL:670 TG:228 TK:690 TO:676 TT:1868 TN:216 TR:90 TM:993 TC:1649 TV:688 VI:1340 UG:256 UA:380 UY:598 UZ:998 VU:678 VA:379 VE:58 VN:84 WF:681 YE:967 ZM:260 ZW:263";

export interface Country {
  iso: string;
  dial: string;
}
export const COUNTRIES: Country[] = RAW.split(" ").map((x) => ({ iso: x.slice(0, 2), dial: x.slice(3) }));
/** The first 22 are the ones most visitors use: they sit at the top of the list. */
export const COMMON = 22;
const BY_ISO = new Map(COUNTRIES.map((c) => [c.iso, c]));
export const dialOf = (iso: string) => BY_ISO.get(iso)?.dial ?? "971";
export const flag = (iso: string) => String.fromCodePoint(...[...iso].map((c) => 127397 + c.charCodeAt(0)));

/** The country a full number belongs to: the longest code that fits. Keeps `keep` when it fits as well (US and Canada). */
export function countryOf(intl: string, keep?: string): string | null {
  const d = intl.replace(/\D/g, "");
  let best: Country | null = null;
  for (const c of COUNTRIES) if (d.startsWith(c.dial) && (!best || c.dial.length > best.dial.length || (c.dial === best.dial && c.iso === keep))) best = c;
  return best?.iso ?? null;
}

/** Countries that keep the 0 after the country code. Everywhere else it is only dialled inside the country. */
const KEEPS_ZERO = new Set(["39", "378", "379", "225", "241", "242"]);
export const cleanNational = (dial: string, digits: string) => (KEEPS_ZERO.has(dial) ? digits : digits.replace(/^0+/, "")).slice(0, 15 - dial.length);
