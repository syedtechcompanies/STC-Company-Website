import test from "node:test";
import assert from "node:assert/strict";
import {
  cleanValue,
  friendlyError,
  isHttpUrl,
  isLinkTarget,
  normalizeOrder,
  safeUrl,
  slugify,
  sortRows,
  thumbUrl,
  validateFields,
  videoPoster,
} from "../src/lib/utils.js";

test("normalizeOrder turns blanks into null and keeps 0", () => {
  assert.equal(normalizeOrder(""), null);
  assert.equal(normalizeOrder(undefined), null);
  assert.equal(normalizeOrder("abc"), null);
  assert.equal(normalizeOrder("3"), 3);
  assert.equal(normalizeOrder(0), 0);
});

test("sortRows puts blank order last (regression: '' used to sort first)", () => {
  const rows = [{ id: "blank", order: "" }, { id: "two", order: 2 }, { id: "none" }, { id: "one", order: 1 }];
  assert.deepEqual(rows.sort(sortRows).map((r) => r.id).slice(0, 2), ["one", "two"]);
  assert.ok(["blank", "none"].includes(rows[2].id));
});

test("sortRows breaks ties by newest createdAt", () => {
  const rows = [
    { id: "old", order: 1, createdAt: { seconds: 10 } },
    { id: "new", order: 1, createdAt: { seconds: 20 } },
  ];
  assert.deepEqual(rows.sort(sortRows).map((r) => r.id), ["new", "old"]);
});

test("slugify", () => {
  assert.equal(slugify("  Web Development & Design! "), "web-development-design");
  assert.equal(slugify("Café Menu"), "cafe-menu");
  assert.equal(slugify("!!!"), "");
});

test("url validators reject javascript: and protocol-relative links", () => {
  assert.equal(isHttpUrl("https://example.com/a"), true);
  assert.equal(isHttpUrl("javascript:alert(1)"), false);
  assert.equal(isHttpUrl("example.com"), false);
  assert.equal(isLinkTarget("/contact"), true);
  assert.equal(isLinkTarget("#team"), true);
  assert.equal(isLinkTarget("mailto:hi@x.com"), true);
  assert.equal(isLinkTarget("//evil.com"), false);
  assert.equal(isLinkTarget("javascript:alert(1)"), false);
  assert.equal(safeUrl("javascript:alert(1)"), "");
  assert.equal(safeUrl(" https://ok.com "), "https://ok.com");
});

test("cleanValue trims, drops empty repeater rows and keeps class instances", () => {
  class Stamp {}
  const stamp = new Stamp();
  const out = cleanValue({
    name: "  Ali  ",
    undef: undefined,
    rows: [{ a: " ", b: "" }, { a: " x " }],
    images: ["u1", "", "  "],
    createdAt: stamp,
  });
  assert.equal(out.name, "Ali");
  assert.equal("undef" in out, false);
  assert.deepEqual(out.rows, [{ a: "x" }]);
  assert.deepEqual(out.images, ["u1"]);
  assert.equal(out.createdAt, stamp);
});

const FIELDS = [
  { key: "name", label: "Name", required: true, maxLength: 5 },
  { key: "link", label: "Link", url: "http" },
  { key: "mail", label: "Email", email: true },
  { key: "photo", label: "Photo", type: "image" },
  { key: "faqs", label: "FAQ", type: "repeater", fields: [{ key: "q", label: "Question", required: true }] },
];

test("validateFields", () => {
  assert.match(validateFields(FIELDS, {}), /Name zaroori hai/);
  assert.match(validateFields(FIELDS, { name: "toolong" }), /5 characters/);
  assert.match(validateFields(FIELDS, { name: "ok", link: "ftp://x" }), /http/);
  assert.match(validateFields(FIELDS, { name: "ok", mail: "nope" }), /email/);
  assert.match(validateFields(FIELDS, { name: "ok", photo: "javascript:x" }), /http/);
  assert.match(validateFields(FIELDS, { name: "ok", faqs: [{ q: "", a: "x" }] }), /Question zaroori hai/);
  assert.match(validateFields(FIELDS, { name: "   " }), /Name zaroori hai/);
  assert.equal(validateFields(FIELDS, { name: "ok", link: "https://a.com", mail: "a@b.co", faqs: [{ q: "why" }] }), "");
});

test("validateFields reports the repeater row number", () => {
  const msg = validateFields(FIELDS, { name: "ok", faqs: [{ q: "a" }, { q: " " , x: "y" }] });
  assert.match(msg, /FAQ #2/);
});

test("validateFields enforces repeater maximum item count", () => {
  const fields = [{
    key: "groups",
    label: "Groups",
    type: "repeater",
    maxItems: 4,
    fields: [{ key: "keys", label: "Keys", type: "repeater", maxItems: 3, fields: [] }],
  }];
  assert.equal(validateFields(fields, { groups: [{ keys: [{}, {}, {}] }] }), "");
  assert.match(validateFields(fields, { groups: [{ keys: [{}, {}, {}, {}] }] }), /maximum 3 items/);
  assert.match(validateFields(fields, { groups: [{ keys: [] }, {}, {}, {}, {}] }), /maximum 4 items/);
});

test("thumbnail helpers only touch Cloudinary URLs", () => {
  const img = "https://res.cloudinary.com/demo/image/upload/f_auto,q_auto/v1/stc/a";
  assert.equal(thumbUrl(img, 100), "https://res.cloudinary.com/demo/image/upload/c_fill,w_100,h_100/f_auto,q_auto/v1/stc/a");
  assert.equal(thumbUrl("https://example.com/a.jpg"), "https://example.com/a.jpg");
  const vid = "https://res.cloudinary.com/demo/video/upload/q_auto/v1/stc/a.mp4";
  assert.equal(videoPoster(vid, 160), "https://res.cloudinary.com/demo/video/upload/so_0,c_fill,w_160,h_160/q_auto/v1/stc/a.jpg");
  assert.equal(videoPoster("https://example.com/a.mp4"), "");
});

test("friendlyError maps common Firebase codes", () => {
  assert.match(friendlyError({ code: "permission-denied" }), /Permission/);
  assert.match(friendlyError({ code: "unavailable" }), /connection/);
  assert.equal(friendlyError({ message: "boom" }), "boom");
});
