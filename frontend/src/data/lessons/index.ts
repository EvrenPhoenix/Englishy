// Every lesson in course order, for checks and scripts. The app loads lessons one unit at a time
// (lib/unit-content.ts) and never imports this file.
import { lessons as unit1 } from "./pa1-u1.ts";
import { lessons as unit2 } from "./pa1-u2.ts";
import { lessons as unit3 } from "./pa1-u3.ts";
import { lessons as unit4 } from "./a1-u4.ts";
import { lessons as unit5 } from "./a1-u5.ts";
import { lessons as unit6 } from "./a1-u6.ts";
import { lessons as unit7 } from "./a1-u7.ts";
import { lessons as unit8 } from "./a1-u8.ts";
import { lessons as unit9 } from "./a1-u9.ts";
import { lessons as unit10 } from "./a1-u10.ts";
import { lessons as unit11 } from "./a1-u11.ts";
import { lessons as unit12 } from "./a1-u12.ts";
import { lessons as unit13 } from "./a1-u13.ts";

export const lessons = [
  ...unit1,
  ...unit2,
  ...unit3,
  ...unit4,
  ...unit5,
  ...unit6,
  ...unit7,
  ...unit8,
  ...unit9,
  ...unit10,
  ...unit11,
  ...unit12,
  ...unit13,
];
