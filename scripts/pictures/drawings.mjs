// Our own drawings, in the flat style and colours of the Fluent Emoji they sit beside. Each is the inside of an SVG on
// a 32 by 32 grid. `emoji(name, x, y, size, opacity)` puts a Fluent Emoji into a drawing.

const BLUE = "#00A6ED";
const RED = "#F8312F";
const GREEN = "#00A651";
const AMBER = "#FFB02E";
const WOOD = "#A56953";
const DARK_WOOD = "#6D4534";
const INK = "#321B41";
const PAPER = "#F4F4F4";
const LINE = "#D3D3D3";
const MUTED = "#B4ACBC";

const rect = (x, y, width, height, fill, r = 0, more = "") =>
  `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${r}" fill="${fill}" ${more}/>`;
const circle = (x, y, r, fill, more = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
const path = (d, fill, more = "") => `<path d="${d}" fill="${fill}" ${more}/>`;
const line = (d, colour, width = 2, more = "") =>
  `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const label = (text, x, y, size, fill = "#fff", more = "") =>
  `<text x="${x}" y="${(y + size * 0.355).toFixed(2)}" font-size="${size}" font-weight="700" text-anchor="middle" fill="${fill}" font-family="ui-rounded,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif" ${more}>${text}</text>`;
const tile = (text, size = 16, fill = BLUE) => rect(2, 2, 28, 28, fill, 7) + label(text, 16, 16, size);
const arrow = (from, to, y, colour = BLUE, width = 2.4) => {
  const step = to > from ? -3 : 3;
  return line(`M${from} ${y}H${to}M${to + step} ${y - 3}L${to} ${y}L${to + step} ${y + 3}`, colour, width);
};
const page = (inner, head = RED) =>
  rect(3, 4, 26, 25, PAPER, 4, `stroke="${LINE}" stroke-width=".6"`) +
  path("M3 8a4 4 0 0 1 4-4h18a4 4 0 0 1 4 4v3.2H3z", head) +
  circle(10, 7.6, 1.2, "#fff") +
  circle(22, 7.6, 1.2, "#fff") +
  inner;

/** A week as seven columns, Monday first, with some of them coloured. */
const week = (...on) =>
  page(
    Array.from({ length: 7 }, (_, i) =>
      on.includes(i + 1) ? rect(5 + i * 3.2, 13.4, 2.8, 13, BLUE, 1) : rect(5.3 + i * 3.2, 16, 2.2, 8, LINE, 0.8),
    ).join(""),
  );

/** Days in a row, from yesterday; the dot marks today. */
const days = (count, now, on) => {
  const width = (30 - (count - 1) * 1.5) / count;
  const x = (i) => 1 + i * (width + 1.5);
  const middle = (i) => x(i) + width / 2;
  const boxes = Array.from(
    { length: count },
    (_, i) =>
      rect(x(i), 13, width, 11, i === on ? BLUE : PAPER, 2, `stroke="${i === on ? BLUE : MUTED}" stroke-width=".8"`) +
      rect(x(i), 13, width, 3, i === on ? "#0074BA" : MUTED, 1.4),
  ).join("");
  const jump =
    on === now
      ? line(`M${middle(now)} 3.5v5.5m-2.4-2.4L${middle(now)} 9.2l2.4-2.6`, RED, 2)
      : line(
          `M${middle(now)} 10.5C${middle(now)} 3.5 ${middle(on)} 3.5 ${middle(on)} 9.6m-2.4-2.2l2.4 2.4 2.4-2.4`,
          RED,
          2,
        );
  return boxes + jump + circle(middle(now), 28, 1.7, INK);
};

const howOften = (n) =>
  Array.from({ length: 5 }, (_, i) =>
    rect(1.5 + i * 6, 9, 5, 14, i < n ? BLUE : PAPER, 1.6, `stroke="${i < n ? BLUE : MUTED}" stroke-width=".8"`),
  ).join("");

const crate = (x, y, size) =>
  rect(x, y, size, size, "#E19747", size * 0.08) +
  rect(x, y, size, size * 0.26, "#F3AD61", size * 0.08) +
  rect(x + size * 0.38, y, size * 0.24, size * 0.44, "#F9E5B4");
const ball = (x, y, r) => circle(x, y, r, RED) + circle(x - r * 0.35, y - r * 0.35, r * 0.24, "#FF8687");

const table = (y = 11) =>
  rect(6, y + 3, 2.6, 26 - y, DARK_WOOD, 0.8) +
  rect(23.4, y + 3, 2.6, 26 - y, DARK_WOOD, 0.8) +
  rect(3, y, 26, 4, WOOD, 1.4);

/** A block of flats; `floor` lights up one floor. */
const block = (lit = () => false) => {
  let windows = "";
  for (let row = 0; row < 5; row++)
    for (let column = 0; column < 3; column++)
      if (row < 4 || column !== 1)
        windows += rect(8.6 + column * 5.4, 5 + row * 5, 4, 3, lit(row, column) ? AMBER : "#83CBFF", 0.6);
  return rect(6, 2, 20, 28, MUTED, 2) + windows + rect(14, 25, 4, 5, INK, 0.6);
};

const steps =
  path("M2 30V25H8V20H14V15H20V10H30V30Z", MUTED) +
  path("M2 25H8V26.4H2zM8 20h6v1.4H8zM14 15h6v1.4h-6zM20 10h10v1.4H20z", "#8D85A0");

const doorway = (inner) => rect(2, 2, 28, 28, GREEN, 6) + path("M17 6h9v20h-9z", "#fff") + inner;

/** The human body, with one part coloured. */
const body = (part) => {
  const plain = "#CDC4D6";
  const on = (name) => (part === name || part === "all" ? RED : plain);
  return (
    circle(16, 6, 4.2, on("head")) +
    line("M11.2 14.2L8.6 21.4M20.8 14.2L23.4 21.4", on("arms"), 2.8) +
    line("M13.6 22V29.6M18.4 22V29.6", on("legs"), 3.4) +
    rect(10.4, 11.6, 11.2, 12, on("torso"), 3.6) +
    rect(14.4, 9.4, 3.2, 3.4, on("neck"), 0.8) +
    (part === "shoulder" ? circle(20.6, 13.4, 2.6, RED) : "") +
    (part === "stomach" ? circle(16, 18.6, 3.4, RED) : "") +
    (part === "knee" ? circle(13.6, 25.6, 2.5, RED) : "") +
    (part === "back" ? line("M16 12.6V22.6", RED, 2.4) : "")
  );
};

const shirtBody = "M11 4L4.4 7.4 1.6 15l5 2 1.9-3.6V28h15V13.4L25.4 17l5-2-2.8-7.6L21 4 16 7z";
const sleeves = "M11.5 4c1.6 2.4 7.4 2.4 9 0l6.3 3L31 22.4l-4.6 1.4-2.9-9V28h-15V14.8l-2.9 9L1 22.4 5.2 7z";
const trouserLegs = "M9 3h14l3 26.4h-7.2L16 12.6l-2.8 16.8H6z";
const bottle = (fill, cap, inner = "") =>
  path("M13 5.5h6v3c0 2 4 3.6 4 7.6V27a3 3 0 0 1-3 3h-8a3 3 0 0 1-3-3V16.1c0-4 4-5.6 4-7.6z", fill) +
  rect(12.4, 2, 7.2, 4, cap, 1) +
  inner;
const glass = (inner = "") =>
  path("M7 4h18l-2 24a2 2 0 0 1-2 2H11a2 2 0 0 1-2-2z", "#CDEBFF") + inner + path("M7 4h18l-.12 1.5H7.12z", "#83CBFF");
const clock = (inner) =>
  circle(16, 16, 14, "#636363") + circle(16, 16, 11.4, "#fff") + inner + circle(16, 16, 1.5, INK);
const bubble = (text, size, colour) =>
  path("M16 3C8 3 2 8 2 14.4c0 4 2.4 7.4 6 9.4L7 29.6l6.4-4c.9.1 1.7.2 2.6.2 8 0 14-5 14-11.4S24 3 16 3z", colour) +
  label(text, 16, 14.4, size);
const priceTag = (text, size, colour) =>
  path("M3 9.4L11 3h16a3 3 0 0 1 3 3v20a3 3 0 0 1-3 3H11L3 22.6z", colour) +
  circle(8, 16, 1.9, "#fff") +
  label(text, 20, 16, size);
const badge = (first, last) =>
  rect(2, 7, 28, 20, "#F70A5D", 3) +
  rect(4, 12, 24, 13, "#fff", 1.6) +
  rect(12, 3.6, 8, 5, "#B4ACBC", 1.6) +
  rect(6.4, 16.6, 8.6, 4, first, 1.2) +
  rect(17, 16.6, 8.6, 4, last, 1.2);
const road = (y, height) =>
  rect(0.6, y, 30.8, height, "#636363", 1) +
  line(`M3 ${y + height / 2}h4.6M13.7 ${y + height / 2}h4.6M24.4 ${y + height / 2}H29`, "#fff", 1.1);

/** Every drawing by name. */
export function drawings(emoji) {
  const pound = (x, y, r) =>
    circle(x, y, r, AMBER) + circle(x, y, r * 0.8, "#FCD53F") + label("£", x, y, r * 1.25, WOOD);
  const all = {
    pound: pound(16, 16, 14),
    change: pound(11, 11, 8.6) + pound(22, 14.5, 7.6) + pound(13, 23, 7.6),
    cheap: priceTag("£1", 11, GREEN),
    expensive: priceTag("£££", 8, RED),
    "sum-easy": tile("1+1", 12, GREEN),
    "sum-hard": tile("√x³", 12, RED),
    "sign-at": tile("@", 18),
    "sign-dot": rect(2, 2, 28, 28, BLUE, 7) + circle(16, 21, 3, "#fff"),
    "sign-double": tile("NN", 14),
    "size-m": tile("M", 18),
    "size-l": tile("L", 18),
    sizes: label("S", 5.4, 22, 10, BLUE) + label("M", 14, 19.8, 14, BLUE) + label("L", 25.4, 17, 20, BLUE),
    once: tile("1×", 15),
    twice: tile("2×", 15),
    degree: tile("25°", 12),
    summer: emoji("palm-tree", 0, 6, 25) + emoji("sun", 16, 1, 15),
    afternoon:
      rect(2, 2, 28, 28, "#83CBFF", 6) +
      circle(20.5, 10.5, 5, AMBER) +
      path("M2 21c5-4 10-4 14-1.6s9 3 14 0V24a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6z", "#00D26A"),
    "day-week": week(1, 2, 3, 4, 5, 6, 7),
    "day-weekend": week(6, 7),
    yesterday: days(3, 1, 0),
    today: days(3, 1, 1),
    tomorrow: days(3, 1, 2),
    "the-day-after-tomorrow": days(4, 1, 3),
    year: page(label("365", 16, 20, 11, INK), BLUE),
    timetable:
      rect(3, 3, 26, 26, INK, 3) +
      [8, 13.4, 18.8, 24.2]
        .map((y, i) => rect(6, y - 1.2, 7, 2.6, AMBER, 0.8) + rect(15, y - 1.2, 11 - (i % 2) * 3, 2.6, PAPER, 0.8))
        .join(""),
    quarter: clock(
      path("M16 16V5.6A10.4 10.4 0 0 1 26.4 16z", "#83CBFF") + line("M16 16h7.6", INK) + line("M16 16V8.6", RED, 1.6),
    ),
    half: clock(
      path("M16 16V5.6A10.4 10.4 0 0 1 16 26.4z", "#83CBFF") + line("M16 16v8", RED, 1.6) + line("M16 16l3.6 4.4", INK),
    ),
    midnight: emoji("twelve-oclock", 0, 5, 24) + emoji("crescent-moon", 18, 0, 13),
    late: emoji("person-running", 0, 7, 24) + emoji("alarm-clock", 18, 0, 14),
    "on-time": emoji("three-oclock", 0, 0, 25) + emoji("check-mark-button", 17, 17, 14),

    under: ball(16, 24.6, 4.6) + table(8),
    "next-to": crate(3, 13, 15) + ball(24.6, 23.4, 4.6),
    between: crate(1, 16, 11) + crate(20, 16, 11) + ball(16, 23.4, 3.6),
    behind: ball(19, 11, 7.6) + crate(6, 11, 18),
    "in-front-of": crate(8, 3, 20) + ball(12.6, 22.6, 7.4),
    opposite:
      emoji("house", 0, 0, 13) +
      emoji("bank", 19, 19, 13) +
      path("M0 25L25 0h7v5L5 32H0z", "#636363") +
      line("M4.5 27.5l4-4M13.5 18.5l4-4M22.5 9.5l4-4", "#fff", 1.2),
    far:
      emoji("person-standing", -5, 4, 24) + line("M13 25h.1M17 23h.1M20.6 21h.1", MUTED, 2) + emoji("house", 22, 11, 9),
    near: emoji("person-standing", -5, 4, 24) + emoji("house", 12, 9, 20),
    corner: rect(2, 2, 28, 28, "#83E0A8", 6) + path("M2 17h15V30h7V10H2z", "#fff") + emoji("round-pushpin", 14, 1, 18),
    river:
      rect(2, 2, 28, 28, "#00B85C", 6) +
      path("M20 2c-9 6 5 9-3 15-7 5-3 9-6 13h10c2-5-1-8 4-12 8-6-4-10 5-16z", "#26C9FC"),
    lake:
      rect(2, 2, 28, 28, "#83CBFF", 6) +
      path("M2 16L10 7l6 7 5-5 9 9v6H2z", "#8D85A0") +
      path("M2 18h28v6a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6z", "#00B85C") +
      `<ellipse cx="16" cy="24" rx="11" ry="3.8" fill="#0084CE"/>`,
    street: emoji("house", 0, 5, 16) + emoji("house", 16, 5, 16) + road(21, 8),
    village: emoji("church", 0, 1, 19) + emoji("house", 16, 9, 16) + emoji("deciduous-tree", 10, 17, 14),
    "traffic-lights":
      rect(9.5, 1, 13, 30, INK, 5) +
      circle(16, 7.4, 3.5, RED) +
      circle(16, 16, 3.5, AMBER) +
      circle(16, 24.6, 3.5, "#00D26A"),
    park:
      emoji("deciduous-tree", -2, 0, 22) +
      emoji("evergreen-tree", 14, 4, 18) +
      rect(3, 27.6, 26, 2.4, "#00B85C", 1.2) +
      rect(12, 21.4, 13, 1.8, WOOD, 0.8) +
      rect(12, 18, 13, 1.8, WOOD, 0.8) +
      line("M14 18v9.4M23 18v9.4", DARK_WOOD, 1.4),
    pharmacy: rect(2, 2, 28, 28, GREEN, 7) + path("M13 7h6v6h6v6h-6v6h-6v-6H7v-6h6z", "#fff"),
    market:
      rect(4, 11, 2, 19, DARK_WOOD) +
      rect(26, 11, 2, 19, DARK_WOOD) +
      rect(3, 21, 26, 8, WOOD, 1) +
      [6, 10.6, 15.2, 19.8, 24.4]
        .map((x, i) => circle(x + 0.6, 19.4, 2.3, [RED, "#FF822D", GREEN, AMBER, RED][i]))
        .join("") +
      [0, 1, 2, 3, 4, 5]
        .map((i) =>
          path(
            `M${2 + i * 4.667} 4h4.667v7a2.333 2.333 0 0 1-4.667 0z`,
            i % 2 ? "#fff" : RED,
            i % 2 ? `stroke="${LINE}" stroke-width=".3"` : "",
          ),
        )
        .join(""),
    entrance: doorway(line("M5 16H16", "#fff", 2.8) + line("M17 16H22M19 13l3 3-3 3", GREEN, 2.8)),
    exit: doorway(line("M22 16H17", GREEN, 2.8) + line("M17 16H6M9 13l-3 3 3 3", "#fff", 2.8)),
    stairs: steps,
    upstairs: steps + line("M8 16V4M4.5 7.5L8 4l3.5 3.5", BLUE, 2.8),
    downstairs: steps + line("M8 3V15M4.5 11.5L8 15l3.5-3.5", BLUE, 2.8),
    floor: block((row) => row === 2),
    flat: block((row, column) => row === 2 && column === 2),
    balcony:
      rect(3, 2, 26, 28, "#F3AD61", 2) +
      rect(9, 5, 14, 18, "#83CBFF", 1) +
      line("M16 5v18", "#fff", 1.2) +
      path("M5 17h22v2H5zM5 26h22v2.4H5z", INK) +
      line("M6.5 18v9M9.7 18v9M12.9 18v9M16.1 18v9M19.3 18v9M22.5 18v9M25.7 18v9", INK, 1),
    single: emoji("ticket", 3, -3, 26) + arrow(5, 27, 25.5),
    return: emoji("ticket", 3, -5, 26) + arrow(5, 27, 21.8) + arrow(27, 5, 28, RED),
    travelling: emoji("globe-showing-europe-africa", 0, 5, 26) + emoji("airplane", 16, 0, 16),
    flight: emoji("airplane", 6, 0, 26) + line("M2 21l4-2.5M4 27.5l5-3.3M12 29.5l3-2", MUTED, 1.8),
    leaving: emoji("door", 8, 0, 24) + emoji("person-walking", -4, 8, 24),
    "get-up": emoji("bed", 0, 9, 23) + emoji("sun-with-face", 17, 0, 14),
    "get-dressed": emoji("t-shirt", 5, -3, 22) + emoji("jeans", 6, 13, 19),

    board:
      rect(1, 4, 30, 21, WOOD, 2) +
      rect(3, 6, 26, 17, "#008463", 1) +
      label("ABC", 16, 14.5, 9.5) +
      rect(8, 25, 16, 2.4, DARK_WOOD, 1),
    table: table(),
    desk:
      rect(4, 16, 2.8, 14, DARK_WOOD, 0.6) +
      rect(18, 16, 10, 12.5, DARK_WOOD, 1) +
      rect(2, 13.5, 28, 3.6, WOOD, 1.3) +
      rect(19.4, 18.4, 7.2, 4, WOOD, 0.6) +
      rect(19.4, 23.3, 7.2, 4, WOOD, 0.6) +
      circle(23, 20.4, 0.8, AMBER) +
      circle(23, 25.3, 0.8, AMBER) +
      line("M8 13V6.5l5-2.5", INK, 1.5) +
      path("M11.2 5.6l3.5-3.2 3 5.2-4 .8z", RED) +
      rect(5.5, 12, 5, 1.6, INK, 0.8),
    wallet:
      path("M8 9l14-6 2.5 6z", "#00A651") +
      rect(3, 7.5, 26, 20, WOOD, 4) +
      rect(3, 11, 26, 2, DARK_WOOD) +
      rect(20, 15, 10, 6.5, DARK_WOOD, 3) +
      circle(24, 18.3, 1.4, AMBER),
    cup:
      line("M22 12.5c7-1.5 7 9.5 0 9", "#D67D00", 2.6) +
      path("M4.5 8h18v15a5 5 0 0 1-5 5h-8a5 5 0 0 1-5-5z", "#FF822D") +
      `<ellipse cx="13.5" cy="8" rx="9" ry="2.4" fill="#FFB02E"/>`,
    bottle: bottle(
      "#83CBFF",
      "#0074BA",
      rect(9, 17, 14, 7, "#fff") +
        path("M16 18.3c1.5 1.8 1.9 2.5 1.9 3.2a1.9 1.9 0 0 1-3.8 0c0-.7.4-1.4 1.9-3.2z", BLUE),
    ),
    oil: bottle(
      "#FCD53F",
      GREEN,
      rect(9, 17, 14, 7, "#fff") +
        `<ellipse cx="16" cy="20.5" rx="2.9" ry="2.3" fill="#44911B"/>` +
        circle(17, 20, 0.7, RED),
    ),
    medicine:
      rect(9, 3, 14, 5, PAPER, 1.5, `stroke="${LINE}" stroke-width=".6"`) +
      rect(7, 8, 18, 21, "#8B4A21", 3) +
      rect(7, 13, 18, 11, "#fff") +
      path("M14.7 14.5h2.6v2.7H20v2.6h-2.7v2.7h-2.6v-2.7H12v-2.6h2.7z", RED),
    water: glass(path("M7.7 11h16.6l-1.5 17a1.5 1.5 0 0 1-1.5 1.4H10.7A1.5 1.5 0 0 1 9.2 28z", BLUE)),
    glass: glass(path("M10 8h2.2l1 18H11.5z", "#fff")),
    litre:
      path("M9 10l3-6h8l3 6z", "#0074BA") +
      rect(11, 2, 10, 3, "#0084CE", 0.8) +
      rect(8, 9.5, 16, 20.5, BLUE, 1.5) +
      rect(8, 14, 16, 10, "#fff") +
      label("1 L", 16, 19, 7.5, "#0074BA"),
    kilo:
      line("M12.5 9V6.5a3.5 3.5 0 0 1 7 0V9", INK, 2.8) +
      path("M8.5 9h15a2 2 0 0 1 2 1.6L29 27a2 2 0 0 1-2 2.5H5A2 2 0 0 1 3 27l3.5-16.4a2 2 0 0 1 2-1.6z", "#533566") +
      label("1 kg", 16, 19.8, 8.5),
    packet:
      path("M7 3h18l1.5 2.8L25 8.6v15l1.5 2.8L25 29.2H7l-1.5-2.8L7 23.6v-15L5.5 5.8z", RED) +
      circle(16, 16, 6, "#FCD53F") +
      `<ellipse cx="16" cy="16" rx="4" ry="2.6" fill="${AMBER}" transform="rotate(-20 16 16)"/>`,
    sugar: [
      [4, 15],
      [17, 15],
      [10.5, 4],
    ]
      .map(
        ([x, y]) =>
          rect(x, y, 11, 11.5, "#fff", 1.6, `stroke="${MUTED}" stroke-width=".7"`) +
          rect(x + 0.3, y + 8.5, 10.4, 2.7, "#E6E6E6", 1),
      )
      .join(""),
    plate:
      circle(16, 16, 14, PAPER, `stroke="${LINE}" stroke-width=".8"`) +
      circle(16, 16, 9, "#E6E6E6") +
      circle(16, 16, 8, "#fff"),
    pan: line("M22 22l7 7", WOOD, 3.6) + circle(13.5, 13.5, 11.5, "#533566") + circle(13.5, 13.5, 8.8, INK),
    boil:
      emoji("pot-of-food", 0, 8, 24) +
      line("M8 8c-2-2 2-3 0-6M12.5 8c-2-2 2-3 0-6M17 8c-2-2 2-3 0-6", MUTED, 1.6) +
      emoji("fire", 20, 18, 13),
    soup:
      path("M2.5 15h27v3.6C29.5 25 24.5 30 18.5 30h-5c-6 0-11-5-11-11.4z", "#0074BA") +
      `<ellipse cx="16" cy="15" rx="13.5" ry="5" fill="#26A9E0"/><ellipse cx="16" cy="15.4" rx="11.3" ry="3.7" fill="#FF822D"/>` +
      circle(12, 14.6, 0.9, GREEN) +
      circle(18, 16.4, 0.9, GREEN) +
      circle(20.5, 14.2, 0.8, GREEN) +
      line("M11.5 8.5c-2-2 2-3 0-6M16 8.5c-2-2 2-3 0-6M20.5 8.5c-2-2 2-3 0-6", MUTED, 1.6),
    fruit: emoji("grapes", 13, 12, 19) + emoji("banana", 9, -1, 20) + emoji("red-apple", 0, 12, 19),
    vegetables: emoji("broccoli", 8, 0, 20) + emoji("tomato", 14, 14, 17) + emoji("carrot", 0, 13, 19),
    menu:
      rect(4, 2, 24, 28, "#C4183C", 2.5) +
      rect(6.5, 4.5, 19, 23, "#fff", 1) +
      emoji("fork-and-knife", 10, 5, 12) +
      line("M10 20h12M10 23.5h8", MUTED, 1.5),
    fridge:
      rect(6, 1.5, 20, 29, MUTED, 3) +
      rect(7.2, 2.7, 17.6, 9.3, PAPER, 2) +
      rect(7.2, 13.2, 17.6, 16.1, PAPER, 2) +
      rect(9.5, 5.5, 1.9, 4, "#8D85A0", 0.9) +
      rect(9.5, 15.5, 1.9, 6, "#8D85A0", 0.9),
    kitchen:
      rect(1, 14, 30, 16, PAPER, 1.5, `stroke="${LINE}" stroke-width=".6"`) +
      rect(1, 13, 30, 3, WOOD, 1) +
      rect(4, 19, 11, 8.5, INK, 1) +
      rect(5.5, 20.7, 8, 5, AMBER, 0.6) +
      line("M18 21h9M18 26h9", MUTED, 1.6) +
      emoji("pot-of-food", 1, -1, 16) +
      rect(20, 1, 10, 8, WOOD, 1),

    shirt:
      path(shirtBody, "#83CBFF") +
      path("M11 4l5 4.5L13 12 9.6 5zM21 4l-5 4.5 3 3.5 3.4-7z", "#26A9E0") +
      [12.5, 16.5, 20.5, 24.5].map((y) => circle(16, y, 0.85, "#fff")).join(""),
    jumper:
      path(sleeves, "#00A651") +
      path("M8.5 16h15v2.4h-15zM8.5 20h15v2.4h-15z", "#fff") +
      path("M8.5 26h15v2.6h-15z", "#008463"),
    jacket:
      path(sleeves, "#0062B8") +
      path("M11.5 4L16 9l4.5-5 2.5 1.2L16 12 9 5.2z", "#003F7A") +
      line("M16 11v16.5", AMBER, 1.3, `stroke-dasharray="1.5 1.6"`) +
      line("M11 20l2.3 2.2M21 20l-2.3 2.2", "#003F7A", 1.4),
    skirt:
      path("M10 4h12v4l6.5 19.5C21 31 11 31 3.5 27.5L10 8z", "#8D65C5") +
      rect(10, 3.5, 12, 3.6, "#533566", 0.8) +
      line("M12.5 9.5L10 26M16 9.5V27M19.5 9.5L22 26", "#6F47A8", 1.2),
    trousers:
      path(trouserLegs, "#8B6B4E") +
      rect(9, 2.6, 14, 3, "#5E4532", 0.6) +
      line("M16 5.6v7", "#5E4532", 1.2) +
      circle(16, 4.1, 0.8, AMBER),

    sofa:
      rect(4, 7, 24, 14, "#0074BA", 4) +
      rect(6, 15, 20, 8, BLUE, 2) +
      rect(1, 13, 6.5, 12.5, "#0062A0", 3) +
      rect(24.5, 13, 6.5, 12.5, "#0062A0", 3) +
      rect(4, 25, 3, 3, DARK_WOOD) +
      rect(25, 25, 3, 3, DARK_WOOD),
    armchair:
      rect(8, 5, 16, 16, "#E05A2B", 5) +
      rect(9, 15, 14, 8, "#FF822D", 2) +
      rect(4, 13, 6.5, 12.5, "#C44A1F", 3) +
      rect(21.5, 13, 6.5, 12.5, "#C44A1F", 3) +
      rect(7, 25, 3, 3.5, DARK_WOOD) +
      rect(22, 25, 3, 3.5, DARK_WOOD),
    lamp:
      rect(15, 13, 2, 14, MUTED) +
      rect(9.5, 26, 13, 3, INK, 1.5) +
      path("M11 3h10l5 11.5H6z", "#FCD53F") +
      path("M11 3h10l1 2.3H10z", AMBER),
    shelf:
      rect(1.5, 13.5, 29, 2.6, WOOD, 0.8) +
      rect(1.5, 27, 29, 2.6, WOOD, 0.8) +
      [
        [3, RED, 9.5],
        [6.8, BLUE, 11],
        [10.6, GREEN, 8.5],
        [14.4, AMBER, 10],
      ]
        .map(([x, colour, height]) => rect(x, 13.5 - height, 3.3, height, colour, 0.5))
        .join("") +
      emoji("potted-plant", 19, 3.5, 11) +
      [
        [17, "#8D65C5", 9.5],
        [20.8, RED, 8],
        [24.6, BLUE, 10],
      ]
        .map(([x, colour, height]) => rect(x, 27 - height, 3.3, height, colour, 0.5))
        .join("") +
      circle(8, 23.5, 3.5, "#F3AD61"),
    wardrobe:
      rect(5, 1.5, 22, 27, DARK_WOOD, 1.5) +
      rect(6.4, 3, 9, 20, WOOD, 0.8) +
      rect(16.6, 3, 9, 20, WOOD, 0.8) +
      rect(6.4, 24.2, 19.2, 3, WOOD, 0.6) +
      circle(14, 13.5, 0.9, AMBER) +
      circle(18, 13.5, 0.9, AMBER) +
      rect(6.5, 28.5, 3, 2, DARK_WOOD) +
      rect(22.5, 28.5, 3, 2, DARK_WOOD),
    cupboard:
      rect(2.5, 12, 27, 16, DARK_WOOD, 1.5) +
      rect(4, 14.5, 11.3, 12, WOOD, 0.8) +
      rect(16.7, 14.5, 11.3, 12, WOOD, 0.8) +
      circle(13.6, 20.5, 0.9, AMBER) +
      circle(18.4, 20.5, 0.9, AMBER) +
      rect(4.5, 28, 3, 2.5, DARK_WOOD) +
      rect(24.5, 28, 3, 2.5, DARK_WOOD) +
      emoji("teapot", 4, 0.5, 12) +
      emoji("jar", 18, 0.5, 12),
    dishes:
      circle(13, 14, 12, PAPER, `stroke="${LINE}" stroke-width=".8"`) +
      circle(13, 14, 7.5, "#E6E6E6") +
      emoji("sponge", 14, 13, 18),
    rent: emoji("house", 0, 0, 24) + pound(24, 24, 7.5),
    saving:
      emoji("jar", 0, 2, 28) +
      pound(14, 22, 4) +
      pound(18, 24.5, 3) +
      pound(26.5, 7, 5) +
      line("M20.5 6l-3.5 1", MUTED, 1.4),

    people:
      emoji("old-woman", 0, 0, 17) + emoji("man", 15, 0, 17) + emoji("woman", 0, 15, 17) + emoji("boy", 15, 15, 17),
    family: emoji("woman", -1, 0, 19) + emoji("man", 14, 0, 19) + emoji("girl", 2, 16, 15) + emoji("boy", 15, 16, 15),
    parents: emoji("woman", -1.5, 5, 20) + emoji("man", 13.5, 5, 20),
    grandparents: emoji("old-woman", -1.5, 5, 20) + emoji("old-man", 13.5, 5, 20),
    sister: emoji("boy", -1, 11, 17, 0.35) + emoji("girl", 9, 1, 24),
    brother: emoji("girl", -1, 11, 17, 0.35) + emoji("boy", 9, 1, 24),
    son: emoji("woman", -1, -1, 17, 0.35) + emoji("man", 16, -1, 17, 0.35) + emoji("boy", 6, 11, 21),
    daughter: emoji("woman", -1, -1, 17, 0.35) + emoji("man", 16, -1, 17, 0.35) + emoji("girl", 6, 11, 21),
    husband: emoji("woman", -1, 11, 17, 0.35) + emoji("man", 8, 0, 24) + emoji("ring", 20, 20, 12),
    wife: emoji("man", -1, 11, 17, 0.35) + emoji("woman", 8, 0, 24) + emoji("ring", 20, 20, 12),
    grandchildren:
      emoji("old-woman", -1, -1, 16, 0.35) +
      emoji("old-man", 17, -1, 16, 0.35) +
      emoji("girl", 0, 12, 18) +
      emoji("boy", 14, 12, 18),
    pupil: emoji("boy", 0, 0, 25) + emoji("backpack", 16, 15, 17),
    reading: emoji("person", 5, -1, 22) + emoji("open-book", 5, 13, 22),
    studying: emoji("person", 0, 0, 23) + emoji("books", 14, 13, 19),
    tall: emoji("person-standing", -5, 0, 32) + emoji("person-standing", 10, 14, 18, 0.35),
    short: emoji("person-standing", -5, 0, 32, 0.35) + emoji("person-standing", 10, 14, 18),
    big: emoji("elephant", 0, 0, 27) + emoji("mouse", 20, 20, 12, 0.35),
    small: emoji("elephant", 0, 0, 27, 0.3) + emoji("mouse", 17, 17, 15),
    pet: emoji("dog-face", -1, 4, 20) + emoji("cat-face", 13, 10, 20),
    dentist: emoji("health-worker", -2, 2, 27) + emoji("tooth", 17, 14, 16),
    different: emoji("red-apple", -1, 5, 20) + emoji("tangerine", 13.5, 7, 19),
    healthy: emoji("red-heart", 0, 0, 23) + emoji("leafy-green", 13, 13, 19),
    pay: emoji("palm-up-hand", 0, 11, 24) + emoji("pound-banknote", 9, 0, 19),
    give: emoji("palm-up-hand", 0, 11, 24) + emoji("wrapped-gift", 6, 0, 17),
    find: emoji("key", 2, 8, 18) + emoji("magnifying-glass-tilted-left", 2, 2, 29),
    pack: emoji("luggage", 0, 1, 27) + emoji("t-shirt", 15, 14, 18),
    chat: emoji("speech-balloon", -1, 0, 22) + emoji("speech-balloon", 12, 12, 20),
    listen: emoji("ear", -1, 3, 26) + emoji("musical-note", 19, 1, 13),
    hear: emoji("ear", 8, 3, 26) + emoji("speaker-high-volume", -1, 1, 15),
    appointment: emoji("spiral-calendar", 0, 0, 26) + emoji("three-oclock", 17, 17, 15),
    cancel: emoji("spiral-calendar", 0, 0, 27) + emoji("cross-mark", 15, 15, 17),
    "date-of-birth": emoji("calendar", 0, 0, 25) + emoji("birthday-cake", 13, 13, 19),
    diary:
      rect(5, 2, 22, 28, "#0074BA", 2.5) +
      rect(8, 2, 1.6, 28, "#005A94") +
      rect(12, 6, 12, 7, "#fff", 1) +
      label("2027", 18, 9.5, 4.8, "#0074BA") +
      rect(20, 26, 2.6, 6, RED),
    forecast:
      emoji("television", 0, 0, 32) +
      rect(5.3, 11, 14.5, 11.5, "#83CBFF", 1) +
      emoji("sun-behind-rain-cloud", 6.5, 10.7, 12),
    signature:
      rect(2, 6, 28, 20, "#fff", 2, `stroke="${LINE}" stroke-width=".8"`) +
      line("M6 19c3-9 6-9 5-3s1 4 3 0 4-1 4 0 2 1 4-1 3 0 4 1", "#0062B8", 1.5) +
      line("M6 22.8h20", MUTED, 1),
    before: rect(18, 3, 3, 26, MUTED, 1.5) + circle(8, 16, 4.4, BLUE) + circle(27.5, 16, 2.4, LINE),
    after: rect(11, 3, 3, 26, MUTED, 1.5) + circle(24, 16, 4.4, BLUE) + circle(4.5, 16, 2.4, LINE),
    who: emoji("bust-in-silhouette", -3, 4, 28) + emoji("red-question-mark", 16, 1, 19),
    where: emoji("round-pushpin", -5, 3, 28) + emoji("red-question-mark", 13, 3, 22),
    when: emoji("calendar", 0, 5, 26) + emoji("red-question-mark", 16, 0, 19),
    what: emoji("package", 0, 7, 25) + emoji("red-question-mark", 16, 0, 19),

    badge: badge(BLUE, BLUE),
    "badge-first": badge(BLUE, "#E6E6E6"),
    "badge-last": badge("#E6E6E6", BLUE),
    passport:
      rect(5, 1.5, 22, 29, "#0B3B75", 2.5) +
      circle(16, 13, 6, "none", `stroke="${AMBER}" stroke-width="1.2"`) +
      `<ellipse cx="16" cy="13" rx="2.7" ry="6" fill="none" stroke="${AMBER}" stroke-width="1"/>` +
      line("M10 13h12", AMBER, 1) +
      rect(10, 23, 12, 2.2, AMBER, 1.1),

    head: body("head"),
    neck: body("neck"),
    shoulder: body("shoulder"),
    stomach: body("stomach"),
    knee: body("knee"),
    back: body("back"),
    body: body("all"),
    toe:
      emoji("foot", 0, 0, 32) +
      `<ellipse cx="6.5" cy="23" rx="5.5" ry="5" fill="none" stroke="${RED}" stroke-width="2"/>`,
  };
  for (const n of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 20, 30, 40, 50, 100])
    all[`number-${n}`] = tile(n, n > 99 ? 13 : n > 9 ? 17 : 20);
  for (let n = 1; n <= 12; n++) all[`month-${n}`] = page(label(n, 16, 20, 14, INK));
  for (let n = 1; n <= 7; n++) all[`day-${n}`] = week(n);
  for (const n of [0, 2, 3, 4, 5]) all[`often-${n}`] = howOften(n);
  const colours = {
    red: RED,
    blue: "#0074FF",
    green: "#00B34A",
    yellow: "#FFD400",
    orange: "#FF822D",
    purple: "#8D41C5",
    pink: "#FF7EB6",
    brown: "#7B4A2D",
    black: "#1C1C1C",
    white: "#FFFFFF",
    grey: "#8F8F8F",
  };
  for (const [name, colour] of Object.entries(colours))
    all[`colour-${name}`] = path(
      "M15.5 2.6c5.2-1.4 7.9 2.5 10.4 6.1 2.7 3.9 5.3 8.9 2.2 13.2-2.7 3.8-6.2 2.5-9.1 4.9-2.9 2.3-6.6 4.3-10.6 1.6-4.5-3-2.6-6.9-5-10.7C1 14 2.5 8.5 6.6 7.2c3.8-1.2 4.8-3.5 8.9-4.6z",
      colour,
      name === "white" || name === "black" ? `stroke="${MUTED}" stroke-width=".8"` : "",
    );
  const greetings = {
    en: ["Hi!", 13, "#0062B8"],
    es: ["¡Hola!", 9, "#C4183C"],
    fr: ["Salut !", 8, "#0B3B75"],
    pt: ["Olá!", 11, "#00803E"],
    ar: ["مرحبا", 10, "#00695C"],
    zh: ["你好", 11, "#B3261E"],
    hi: ["नमस्ते", 10, "#C65B00"],
    bn: ["হ্যালো", 10, "#006A4E"],
  };
  for (const [name, [text, size, colour]] of Object.entries(greetings))
    all[`greeting-${name}`] = bubble(text, size, colour);
  return all;
}
