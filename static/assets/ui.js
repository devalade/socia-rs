var Co = (e, t) => e === "horizontal" || e === "vertical" ? e : t;
function ea(e, t, n) {
  if (t === "both")
    return ta(e, n) ?? (e === "Home" ? "first" : e === "End" ? "last" : void 0);
  const o = t === "vertical" ? "ArrowDown" : n ? "ArrowLeft" : "ArrowRight", r = t === "vertical" ? "ArrowUp" : n ? "ArrowRight" : "ArrowLeft";
  if (e === o)
    return 1;
  if (e === r)
    return -1;
  if (e === "Home")
    return "first";
  if (e === "End")
    return "last";
}
function ta(e, t) {
  if (e === "ArrowDown" || e === (t ? "ArrowLeft" : "ArrowRight"))
    return 1;
  if (e === "ArrowUp" || e === (t ? "ArrowRight" : "ArrowLeft"))
    return -1;
}
function na(e, t = null) {
  const n = e.filter((r) => r.focusable);
  if (t !== null && n.some((r) => r.key === t))
    return t;
  const o = n.filter((r) => !r.disabled);
  return (o.find((r) => r.preferred) ?? o[0] ?? n[0])?.key ?? null;
}
function oa(e, t, n, o) {
  if (t === "first")
    return 0;
  if (t === "last")
    return n - 1;
  const r = e + t;
  return o ? (r % n + n) % n : Math.max(0, Math.min(n - 1, r));
}
function Do(e, t, n, o, r = 0, i = 0) {
  return n - r < e ? Math.max(0, n - r) : n + o + i > e + t ? Math.max(0, n + o + i - t) : e;
}
var Fo = !1;
function ra(e) {
  e();
}
function at(e, t, n) {
  const o = e.style.getPropertyValue(t), r = e.style.getPropertyPriority(t);
  e.style.setProperty(t, n);
  const i = e.style.getPropertyValue(t);
  return () => {
    e.style.getPropertyValue(t) === i && (o ? e.style.setProperty(t, o, r) : e.style.removeProperty(t));
  };
}
var Lo = () => globalThis[/* @__PURE__ */ Symbol.for("ui-sdk.styles@1")] ??= /* @__PURE__ */ new WeakMap(), sn = /* @__PURE__ */ new WeakMap();
function oi(e) {
  if (sn.has(e))
    return sn.get(e);
  let t;
  for (let o = e; o && !t; o = o.defaultView?.frameElement?.ownerDocument)
    t = o.head?.querySelector('meta[property="csp-nonce"]');
  const n = t ? t.nonce || t.getAttribute("nonce") || "" : null;
  return sn.set(e, n), n;
}
function Pe(e, t, n) {
  if (!e.head)
    return;
  const o = e.defaultView;
  oi(e) === "" && o && "adoptedStyleSheets" in e ? sa(e, o, t, n) : ia(e, t, n);
}
var an = /* @__PURE__ */ new WeakMap();
function ia(e, t, n) {
  const o = e.getElementById(t);
  if (o) {
    if (an.get(o) === n)
      return;
    o.textContent !== n && (o.textContent = n), an.set(o, n);
    return;
  }
  const r = e.createElement("style");
  r.id = t;
  const i = oi(e);
  i && (r.nonce = i), r.textContent = n, an.set(r, n);
  const a = e.head.querySelectorAll(':scope > style[id^="ui-sdk-"]');
  a.length ? a[a.length - 1].after(r) : e.head.prepend(r);
}
function sa(e, t, n, o) {
  let r = Lo().get(e);
  r || Lo().set(e, r = /* @__PURE__ */ new Map());
  let i = r.get(n);
  i || r.set(n, i = { sheet: new t.CSSStyleSheet(), css: "" }), i.css !== o && (i.sheet.replaceSync(o), i.css = o), e.adoptedStyleSheets.includes(i.sheet) || (e.adoptedStyleSheets = [...e.adoptedStyleSheets, i.sheet]);
}
function ri(e) {
  Pe(
    e,
    "ui-sdk-hidden",
    '@layer ui-sdk { :where([data-slot][hidden]:not([hidden="until-found"])) { display: none !important } }'
  );
}
var tt;
function ii(e) {
  typeof window > "u" || (performance.getEntriesByType("paint").length ? tt ? tt.push(e) : (tt = [e], (window.requestIdleCallback ?? setTimeout)(() => {
    const t = tt;
    tt = void 0, t.forEach((n) => n());
  })) : e());
}
function aa(e) {
  let t;
  const n = requestAnimationFrame(() => {
    t = setTimeout(e);
  });
  return () => {
    cancelAnimationFrame(n), clearTimeout(t);
  };
}
function G(e, t, n, o) {
  return e.addEventListener(t, n, o), () => e.removeEventListener(t, n, o);
}
function so(e) {
  const t = "nativeEvent" in e ? e.nativeEvent : e;
  return t.isComposing === !0 || t.keyCode === 229;
}
var $o = /* @__PURE__ */ new WeakSet();
function _e(e, t) {
  return Object.is(e, t) ? !0 : !Array.isArray(e) || !Array.isArray(t) || e.length !== t.length || $o.has(e) || $o.has(t) ? !1 : e.every((n, o) => Object.is(n, t[o]));
}
function ca(e, t) {
  let n = e, o = 0, r = 0, i, a, s = !1, c;
  const l = /* @__PURE__ */ new Set(), u = /* @__PURE__ */ new Map();
  let p;
  const f = {
    get() {
      return c ?? b();
    },
    // `delivered` marks keys `follow` already delivers, which parts that read
    // them through the framework skip.
    set(h, v = !1) {
      if (i && !v && !s) {
        const R = b();
        if (R !== n) {
          const V = { ...R };
          for (const I in h)
            delete V[I];
          f.set(V, !0);
        }
      }
      const g = [];
      for (const R in h)
        _e(n[R], h[R]) || g.push(R);
      if (!g.length)
        return;
      const M = n;
      n = { ...n, ...h };
      const C = g.every((R) => t.includes(R));
      S(g, M, C, v);
    },
    subscribe(h) {
      return l.add(h), () => {
        l.delete(h);
      };
    },
    // The listeners of parts that select values, which `kernel/selects.ts` installs once.
    setFanout(h) {
      p = h;
    },
    // Keys `get()` reads from `read` from now on, ahead of `set`, like a
    // framework's props it hands over from an effect. `read` gets the state
    // the store holds.
    follow(h) {
      i = h;
    },
    // Runs `read` with `get()` returning `next`, for state derived from state
    // the store doesn't hold yet, like what the framework is rendering.
    view(h, v) {
      const g = c;
      c = h;
      try {
        return v();
      } finally {
        c = g;
      }
    }
  };
  function b() {
    if (!i || s)
      return n;
    s = !0;
    let h;
    try {
      h = i(n);
    } finally {
      s = !1;
    }
    if (!h)
      return n;
    if (a?.state === n && a.over === h)
      return a.result;
    let v = n;
    for (const g in h)
      if (!_e(n[g], h[g])) {
        v = { ...n, ...h };
        break;
      }
    return a = { state: n, over: h, result: v }, v;
  }
  function S(h, v, g, M) {
    g || o++, M || r++;
    const C = (R) => R(g, M, h);
    l.forEach(C);
    for (const [R, V] of u)
      (!h.length || h.some((I) => !Object.hasOwn(R, I))) && V.forEach(C);
    p?.(h, v, C);
  }
  return Ve.set(f, {
    state: () => n,
    renders: () => o,
    writes: () => r,
    touch: () => S([], n, !1, !1),
    skipping: u
  }), f;
}
var Ve = /* @__PURE__ */ new WeakMap();
function si(e, t, n) {
  return ao(Ve.get(e).skipping, t, n);
}
function ao(e, t, n) {
  let o = e.get(t);
  return o || e.set(t, o = /* @__PURE__ */ new Set()), o.add(n), () => {
    o.delete(n), !o.size && e.get(t) === o && e.delete(t);
  };
}
var yt = (e) => Ve.get(e).state(), ai = (e) => Ve.get(e).renders(), la = (e, t) => {
  Ve.set(e, Ve.get(t));
}, ua = (e) => Ve.get(e).touch(), vt = (e) => typeof e == "object" && e !== null && !Array.isArray(e), Io = /* @__PURE__ */ new WeakMap();
function ci(e) {
  const t = Io.get(e);
  if (t)
    return t;
  const n = {
    selectors: /* @__PURE__ */ new Map(),
    selecting: /* @__PURE__ */ new Map()
  };
  return Io.set(e, n), e.setFanout((o, r, i) => {
    const a = e.get();
    for (const s of o) {
      const c = n.selecting.get(s);
      if (!c)
        continue;
      const l = (p) => n.selectors.get(`${String(s)}:${p}`)?.forEach(i), u = r[s];
      for (const [p, f] of c)
        p(u, a[s], l) === !0 && f.forEach(i);
    }
  }), n;
}
function Wo(e) {
  const t = Object.entries(e).filter(
    ([, r]) => vt(r) || typeof r == "function" || r.length > 0
  ), n = (r, i) => vt(r) ? r.values(i) : typeof r == "function" ? r(i) : r, o = (r, i) => {
    const a = Be(r, i);
    return t.map(
      ([s, c]) => [s, n(c, a)]
    );
  };
  return {
    /**
     * The values a part reads each key it lists by, an empty list for a key it
     * never reads. A key it doesn't list, it reads whole.
     */
    reading(r, i) {
      const a = Be(r, i);
      return new Map(
        Object.entries(e).flatMap(
          ([s, c]) => vt(c) ? [] : [[s, n(c, a)]]
        )
      );
    },
    /** The values a part selects on, which it subscribes again for when they change. */
    selection(r, i) {
      const a = o(r, i);
      return a.length ? JSON.stringify(a) : "";
    },
    /**
     * Runs `listener` when a change can affect the part: a key it selects on
     * took or left one of its values, or any other key changed. Every part of
     * the slot skips the listed keys as one group.
     */
    subscribe(r, i, a) {
      const s = [si(r.store, e, i)];
      for (const [c, l] of o(r, a)) {
        const u = e[c], p = vt(u) ? u.moved : On;
        s.push(
          ...l.map(
            (f) => da(r.store, c, f, i, p)
          )
        ), p !== On && s.push(li(r.store, c, p, i));
      }
      return () => s.forEach((c) => c());
    }
  };
}
function da(e, t, n, o, r = On) {
  const i = li(e, t, r, () => {
  }), a = ao(
    ci(e).selectors,
    `${String(t)}:${n}`,
    o
  );
  return () => {
    a(), i();
  };
}
function li(e, t, n, o) {
  const { selecting: r } = ci(e);
  let i = r.get(t);
  i || r.set(t, i = /* @__PURE__ */ new Map());
  const a = ao(i, n, o);
  return () => {
    a(), !i.size && r.get(t) === i && r.delete(t);
  };
}
function On(e, t, n) {
  if (e == null ? e = Ro(t, e) : t == null && (t = Ro(e, t)), Tn(e) && Tn(t)) {
    for (const i in e)
      (!Object.hasOwn(t, i) || !Object.is(e[i], t[i])) && n(i);
    for (const i in t)
      Object.hasOwn(e, i) || n(i);
    return;
  }
  if (!Array.isArray(e) || !Array.isArray(t))
    return [e, t].forEach(n);
  let o = 0, r = 0;
  for (; o < e.length && e[o] === t[o]; )
    o++;
  for (; r < e.length - o && r < t.length - o && e[e.length - 1 - r] === t[t.length - 1 - r]; )
    r++;
  for (const i of [e, t])
    for (let a = o; a < i.length - r; a++)
      n(i[a]);
}
var Tn = (e) => !!e && Object.getPrototypeOf(e) === Object.prototype, fa = [], pa = {}, Ro = (e, t) => Array.isArray(e) ? fa : Tn(e) ? pa : t, jt = (e) => e.owner, be = (e) => jt(e).slots[e.slot], Be = (e, t) => ({
  id: e.id,
  key: e.key,
  props: t,
  api: e.api
}), jo = (e, t = e.props) => ({
  el: e.el,
  id: e.id,
  key: e.key,
  props: t,
  store: e.store,
  api: e.api
});
function ui(e) {
  const { parts: t } = e.owner, n = `${e.slot}:${e.key}`;
  t.has(n) || t.set(n, e), e.leases++;
  let o = !0;
  return () => {
    if (!o || (o = !1, --e.leases))
      return;
    const { owner: r } = e;
    r.released.length || queueMicrotask(() => di(r)), r.released.push(e);
  };
}
function ha(e) {
  const { owner: t } = e;
  t.released.length || queueMicrotask(() => di(t)), t.released.push(e);
}
function di(e) {
  for (const t of e.released) {
    const n = `${t.slot}:${t.key}`;
    !t.leases && e.parts.get(n) === t && e.parts.delete(n);
  }
  e.released = [];
}
function Re(e, t = e.props, n = e.store.get()) {
  const o = be(e), r = Be(e, t), i = o.attrs?.(n, r), a = o.role, s = typeof a == "function" ? a(n, r) : a, { name: c } = jt(e), l = {
    "data-slot": e.slot === "root" ? c : `${c}-${e.slot}`,
    ...a === void 0 ? void 0 : { role: s },
    ...i
  };
  return a !== void 0 && (l.role = s), hi(e, l);
}
var fi = /* @__PURE__ */ new Set([
  "aria-label",
  "aria-labelledby",
  "aria-description",
  "title",
  "autocomplete",
  "autocapitalize",
  "autocorrect",
  "spellcheck",
  "inputmode",
  "enterkeyhint"
]), ma = (e) => typeof e == "string" && e.split(/\s+/).every((t) => t.startsWith("ui-sdk-"));
function No(e, t = e.props, n = e.store.get()) {
  return be(e).present?.(n, Be(e, t)) ?? !0;
}
function ga(e) {
  return be(e).present !== void 0;
}
function ba(e, t = e.props) {
  return hi(
    e,
    be(e).live?.read(e.store.get(), Be(e, t)) ?? {}
  );
}
var Vo = (e, t = e.props) => be(e).selects?.selection(e, t) ?? "", ya = {};
function ct(e, t, n = e.props) {
  const o = be(e).selects, r = [
    ui(e),
    o ? o.subscribe(e, t, n) : si(e.store, ya, t)
  ];
  return () => r.forEach((i) => i());
}
function va(e) {
  const { on: t, press: n } = be(e), o = {};
  for (const r in t) {
    const i = t[r];
    o[r] = (a) => {
      a.defaultPrevented || Ta(a) || (jt(e).sleeping?.wake(), i(a, jo(e)));
    };
  }
  return typeof n == "function" && !o.click && (o.click = (r) => {
    r.defaultPrevented || (jt(e).sleeping?.wake(), n(jo(e), r));
  }), o;
}
function wa(e) {
  e.propsListeners?.forEach((t) => t());
}
function Zt(e, t) {
  const n = e.propsListeners ??= /* @__PURE__ */ new Set();
  return n.add(t), () => {
    n.delete(t);
  };
}
var Bo = /* @__PURE__ */ new WeakMap();
function ka(e) {
  const t = be(e);
  let n = Bo.get(t);
  return n === void 0 && (n = !!t.attrs && "hidden" in t.attrs(e.store.get(), Be(e, e.props)), Bo.set(t, n)), n;
}
function xa(e, t, n = { by: "core" }) {
  const o = e, { parts: r } = o.owner, i = `${e.slot}:${e.key}`;
  !e.el && (r.get(i) ?? o) === o && (r.delete(i), r.set(i, o));
  const a = {};
  e.el = t, o.binding = a;
  const s = [ui(o)];
  ka(e) && ri(t.ownerDocument);
  for (const [f, b] of Object.entries(va(e)))
    (n.by === "core" || n.attaches !== "all" && !n.attaches.includes(f)) && s.push(G(t, f, b));
  const c = be(e);
  c.live && s.push(c.live.attach(e, t)), n.by === "framework" && c.direct && s.push(c.direct.attach(e, t));
  const l = c.asleep?.(t, e);
  l && s.push(l);
  const u = () => {
    const f = c.bind?.(t, e);
    f && s.push(f);
  }, { sleeping: p } = o.owner;
  return p && c.bind ? (p.binds.add(u), s.push(() => p.binds.delete(u))) : u(), c.attrs && typeof MutationObserver < "u" && s.push(Ea(o, t)), () => {
    s.forEach((f) => f()), o.binding === a && (e.el = o.binding = void 0, o.own !== void 0 && Dn(o));
  };
}
var Sa = (e, t) => be(e).connect?.(t) ?? (() => {
}), Cn = [
  "aria-activedescendant",
  "aria-controls",
  "aria-describedby",
  "aria-details",
  "aria-errormessage",
  "aria-flowto",
  "aria-labelledby",
  "aria-owns",
  "for",
  "headers"
], pi = (e) => be(e).attrs?.(
  e.store.get(),
  Be(e, { ...e.props, id: void 0 })
).id;
function hi(e, t) {
  const { owner: n } = e;
  if (!n.named?.size || !Cn.some((i) => t[i]))
    return t;
  const o = Aa(n, e.store);
  if (!o.size)
    return t;
  const r = { ...t };
  for (const i of Cn) {
    const a = r[i];
    a && (r[i] = a.split(" ").map((s) => o.get(s) ?? s).join(" "));
  }
  return r;
}
function Aa(e, t) {
  const n = ai(t);
  if (e.aliases?.version === n)
    return e.aliases.map;
  const o = /* @__PURE__ */ new Map();
  for (const r of e.named) {
    const i = pi(r);
    i !== void 0 && i !== r.own && o.set(i, r.own);
  }
  return e.aliases = { version: n, map: o }, o;
}
function Ea(e, t) {
  (t.hasAttribute("id") || e.own !== void 0) && Dn(e);
  const n = new MutationObserver(() => Dn(e));
  return n.observe(t, { attributeFilter: ["id"] }), () => n.disconnect();
}
function Dn(e) {
  const { owner: t } = e;
  t.unread || (t.unread = /* @__PURE__ */ new Set(), queueMicrotask(() => Ma(t, e.store))), t.unread.add(e);
}
function Ma(e, t) {
  const n = e.unread;
  e.unread = void 0;
  let o = e.renamed === !0;
  e.renamed = void 0;
  for (const r of n)
    o = Oa(r, r.el && Pa(r.el)) || o;
  o && ua(t);
}
var Pa = (e) => e.localName === "form" ? e.getAttribute("id") : e.id;
function Oa(e, t) {
  const n = pi(e), o = t && t !== n ? t : void 0;
  if (o === e.own)
    return !1;
  const { owner: r } = e;
  return e.own = o, r.named ??= /* @__PURE__ */ new Set(), o === void 0 ? r.named.delete(e) : r.named.add(e), r.aliases = void 0, n !== void 0;
}
function Ta(e) {
  return (e.type === "keydown" || e.type === "keyup") && so(e);
}
var At = /* @__PURE__ */ new WeakMap();
function je(e, t) {
  At.get(e)?.();
  const n = e.getAnimations?.({ subtree: !0 }).filter(qo), o = n?.every((s) => Fn(s) !== e);
  if (e.setAttribute("data-starting-style", ""), n && o)
    for (const s of e.getAnimations({ subtree: !0 }))
      qo(s) && !n.some((c) => Ca(s, c)) && s.finish();
  let r, i;
  const a = requestAnimationFrame(
    () => i = setTimeout(() => {
      e.removeAttribute("data-starting-style"), t && (r = mi(e, t));
    })
  );
  return () => {
    cancelAnimationFrame(a), clearTimeout(i), r?.(), e.removeAttribute("data-starting-style");
  };
}
var qo = (e) => "transitionProperty" in e, Fn = (e) => e.effect?.target, Ca = (e, t) => Fn(e) === Fn(t) && e.transitionProperty === t.transitionProperty;
function zo(e) {
  return e.split(",").map((t) => {
    const n = parseFloat(t) || 0;
    return t.trim().endsWith("ms") ? n / 1e3 : n;
  });
}
function Da(e) {
  return Math.max(
    Ho(getComputedStyle(e)),
    Ho(getComputedStyle(e, "::backdrop"))
  );
}
function Ho(e) {
  const t = (n, o, r = "1") => {
    const i = zo(n), a = zo(o), s = r.split(",").map((c) => c.trim() === "infinite" ? 1 : parseFloat(c) || 1);
    return i.map(
      (c, l) => (c * (s[l % s.length] ?? 1) + (a[l % a.length] ?? 0)) * 1e3
    );
  };
  return Math.max(
    0,
    ...t(e.transitionDuration, e.transitionDelay),
    ...t(
      e.animationDuration,
      e.animationDelay,
      e.animationIterationCount
    )
  );
}
function Fa(e) {
  let t = 0;
  for (const n of e) {
    const o = n.effect?.getComputedTiming(), r = Number(o?.endTime);
    !o || !Number.isFinite(r) || (t = Math.max(t, r - (Number(o.localTime) || 0)));
  }
  return t;
}
function mi(e, t) {
  let n = !1;
  const o = e.getAnimations({ subtree: !0 }), r = () => {
    n || (n = !0, clearTimeout(i), t());
  }, i = o.length ? setTimeout(r, Math.max(Da(e), Fa(o)) + 50) : void 0;
  return o.length ? Promise.allSettled(o.map((a) => a.finished)).then(
    r
  ) : ra(r), () => {
    n = !0, clearTimeout(i);
  };
}
function Yo(e, t) {
  e.toggleAttribute("data-open", t), e.toggleAttribute("data-closed", !t);
}
function Gt(e, t) {
  At.get(e)?.(), e.removeAttribute("data-starting-style"), e.setAttribute("data-ending-style", "");
  const n = e.hasAttribute("inert");
  e.setAttribute("inert", "");
  const o = e.ownerDocument?.defaultView?.MutationObserver;
  let r = !1;
  const i = o && new o(() => r = !0);
  i?.observe(e, { attributeFilter: ["inert"] });
  let a = 0;
  const s = () => {
    cancelAnimationFrame(a), At.delete(e), e.removeAttribute("data-ending-style"), r ||= !!i?.takeRecords().length, i?.disconnect(), r || e.toggleAttribute("inert", n);
  };
  let c = !1;
  const l = mi(e, () => {
    if (!c)
      return s(), t();
    At.set(e, s), a = requestAnimationFrame(() => {
      a = requestAnimationFrame(s);
    }), t();
  });
  return c = !0, () => {
    l(), s();
  };
}
function gi(e, t) {
  return { hidden: e ? void 0 : t ? "until-found" : "" };
}
function bi(e, t) {
  const n = () => {
    if (t.shown())
      return;
    const r = e.getAttribute("hidden");
    t.findable() ? r !== "until-found" && e.setAttribute("hidden", "until-found") : r === "until-found" && e.setAttribute("hidden", "");
  };
  n();
  const o = typeof MutationObserver > "u" ? void 0 : new MutationObserver(n);
  return o?.observe(e, { attributes: !0, attributeFilter: ["hidden"] }), e.addEventListener("beforematch", t.reveal), Object.assign(
    () => {
      o?.disconnect(), e.removeEventListener("beforematch", t.reveal);
    },
    // Call when the panel's state changes.
    { check: n }
  );
}
function La(e, t) {
  const n = [], o = (p, f = p) => t.size(e, p, f), i = bi(e, {
    shown: () => t.isOpen() || t.isExiting(),
    findable: t.isFindable,
    reveal: t.reveal
  });
  n.push(i);
  let a;
  const s = () => {
    a?.(), a = void 0;
  }, c = () => {
    s();
    const p = t.opening();
    if (p !== "animate") {
      const f = () => {
        for (const b of e.getAnimations())
          b.finish();
      };
      if (p === "mount") {
        const b = requestAnimationFrame(f);
        a = () => cancelAnimationFrame(b);
      } else
        f();
      o("auto"), p === "instant" && t.settled(!0);
      return;
    }
    e.removeAttribute("hidden"), e.removeAttribute("data-closed"), e.setAttribute("data-open", ""), a = je(e, () => {
      a = void 0, o("auto"), t.settled(!0);
    }), o(`${e.scrollHeight}px`, `${e.scrollWidth}px`);
  }, l = () => {
    if (s(), e.contains(document.activeElement) && t.trigger()?.focus({ preventScroll: !0 }), !t.isExiting()) {
      o("0px"), t.settled(!1);
      return;
    }
    e.removeAttribute("data-open"), e.setAttribute("data-closed", "");
    const p = getComputedStyle(e);
    o(p.height, p.width), e.offsetHeight, a = Gt(e, () => {
      o("0px"), t.exited(), t.settled(!1);
    });
  };
  let u = t.isOpen();
  return u ? c() : o("0px"), n.push(
    t.subscribe(() => {
      i.check(), t.isOpen() !== u && (u = !u, u ? c() : l());
    })
  ), n.push(s), () => n.forEach((p) => p());
}
function $a(e, t) {
  return (n) => {
    const o = e.subscribe(n), r = Zt(t, n);
    return () => {
      o(), r();
    };
  };
}
function Ze(e) {
  return {
    "data-open": e ? "" : void 0,
    "data-closed": e ? void 0 : ""
  };
}
function Le(e) {
  return e.replace(/[\s%]/g, encodeURIComponent);
}
function Ia(e) {
  let t = e, n = 0;
  return {
    set(o) {
      t = o, n = Date.now();
    },
    // The reason for the value that just arrived, once.
    take() {
      const o = Date.now() - n < 100 ? t : e;
      return t = e, o;
    }
  };
}
function Wa(e) {
  e.tagName !== "BUTTON" && (e.hasAttribute("role") || e.setAttribute("role", "button"), !e.matches("a[href]") && !e.hasAttribute("tabindex") && e.setAttribute("tabindex", "0"));
}
function Ra(e, t) {
  !t || t.tagName === "BUTTON" || e.target !== t || t.matches("a[href]") && (e.key !== " " || t.getAttribute("role") !== "button") || e.key !== "Enter" && e.key !== " " || (e.preventDefault(), t.click());
}
function ja(e) {
  e && typeof document < "u" && document.activeElement !== e && e.focus({ preventScroll: !0 });
}
var Na = [
  "escape-key",
  "outside-press",
  "focus-out",
  "window-blur",
  "back",
  "swipe"
];
function yi(e) {
  return Na.includes(e);
}
var Va = /* @__PURE__ */ new Set([
  "image-load",
  "image-error",
  "imperative",
  "item-removed",
  "unmount",
  "reset",
  "restore",
  "timeout",
  "resize",
  "page-hide"
]), xe;
function vi(e, t) {
  if (xe === "agent")
    return xe;
  if (Va.has(e))
    return "programmatic";
  if (t) {
    const n = t();
    return n === "programmatic" && xe ? xe : n;
  }
  return xe ?? "programmatic";
}
function co(e, t) {
  const n = xe;
  xe = e;
  try {
    return t();
  } finally {
    xe = n;
  }
}
function wi(e, t, n = !0) {
  if (!n)
    return { ...e, source: t };
  let o = !1;
  return {
    ...e,
    source: t,
    cancel: () => {
      o = !0;
    },
    get canceled() {
      return o;
    }
  };
}
var Ba = (e) => e.isTrusted;
function qa(e) {
  return e.tagName === "BUTTON" ? "button" : e.matches("a[href]") ? "link" : "other";
}
function za(e, t) {
  if (!e || !t || !(e instanceof MouseEvent) || !t.matches("a[href]"))
    return !1;
  const n = t.getAttribute("target");
  return e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0 || t.hasAttribute("download") || !!n && n !== "_self";
}
var Ha = (e) => e.transform !== "none" || e.translate !== "none" || e.scale !== "none" || e.rotate !== "none";
function Ya(e, t) {
  for (let n = e; n && n !== t; ) {
    if (n !== e && (n.scrollLeft || n.scrollTop) || Ha(getComputedStyle(n)))
      return !0;
    n = n.parentElement;
  }
  return !1;
}
function Ka(e, t) {
  const n = {
    x: e.offsetLeft + t.clientLeft,
    y: e.offsetTop + t.clientTop
  };
  if (t === e.ownerDocument.body || Ya(e, t))
    return n;
  const o = e.getBoundingClientRect(), r = t.getBoundingClientRect(), i = ki(t), a = (o.left - r.left) * i.width / r.width + t.scrollLeft, s = (o.top - r.top) * i.height / r.height + t.scrollTop;
  return {
    x: Math.abs(a - n.x) < 1 ? a : n.x,
    y: Math.abs(s - n.y) < 1 ? s : n.y
  };
}
function Ko(e) {
  let t = 0, n = 0;
  for (let o = e; o; o = o.offsetParent) {
    const r = o.offsetParent;
    if (!r) {
      t += o.offsetLeft, n += o.offsetTop;
      continue;
    }
    const i = Ka(o, r);
    t += i.x, n += i.y;
  }
  return { x: t, y: n };
}
function ki(e) {
  const t = getComputedStyle(e), n = (...a) => a.reduce(
    (s, c) => s + (parseFloat(t.getPropertyValue(c)) || 0),
    0
  ), o = t.boxSizing !== "border-box", r = parseFloat(t.width) + (o ? n(
    "padding-left",
    "padding-right",
    "border-left-width",
    "border-right-width"
  ) : 0), i = parseFloat(t.height) + (o ? n(
    "padding-top",
    "padding-bottom",
    "border-top-width",
    "border-bottom-width"
  ) : 0);
  return {
    width: Number.isFinite(r) ? r : e.offsetWidth,
    height: Number.isFinite(i) ? i : e.offsetHeight
  };
}
function xi(e, t) {
  const n = Ko(e), o = Ko(t), r = n.x - o.x - t.clientLeft, i = n.y - o.y - t.clientTop, { width: a, height: s } = ki(e), c = { width: t.scrollWidth, height: t.scrollHeight };
  return {
    left: r,
    top: i,
    width: a,
    height: s,
    right: c.width - (r + a),
    bottom: c.height - (i + s)
  };
}
function Ua(e) {
  const t = () => {
    const a = e.list(), s = e.active();
    e.write(s && a ? xi(s, a) : void 0);
  }, n = typeof ResizeObserver > "u" ? void 0 : new ResizeObserver(t), o = /* @__PURE__ */ new Set(), r = () => {
    const a = e.list(), s = new Set(
      a ? [a, ...a.querySelectorAll(e.itemSelector)] : []
    );
    for (const c of o)
      s.has(c) || (o.delete(c), n?.unobserve(c));
    for (const c of s)
      o.has(c) || (o.add(c), n?.observe(c));
    t();
  }, i = e.subscribe(r);
  return queueMicrotask(r), () => {
    i(), n?.disconnect();
  };
}
function Xa(e, t, n) {
  if (!e || !t)
    return "none";
  const [o, r] = n === "vertical" ? [e.top, t.top] : [e.left, t.left];
  return r === o ? "none" : n === "vertical" ? r > o ? "down" : "up" : r > o ? "right" : "left";
}
var Uo = /* @__PURE__ */ new WeakMap();
function Xo(e, t) {
  let n = Uo.get(e);
  return n || Uo.set(e, n = {}), n[t] = (n[t] ?? 0) + 1, n[t] === 1 && e.setAttribute(t, ""), () => {
    n[t]--, n[t] === 0 && e.removeAttribute(t);
  };
}
function _a(e) {
  Pe(
    e,
    "ui-sdk-mirror",
    "@layer ui-sdk{:where([data-mirror][aria-hidden]){display:inline-block}:where([data-mirror][aria-hidden]:dir(rtl)){scale:-1 1}}"
  );
}
function Za(e, t, n, o) {
  let r, i, a, s = !0;
  const c = () => {
    const u = e.parentElement?.closest(t.item);
    if (!u)
      return !1;
    if (r || (r = Xo(u, "data-has-icon")), !t.list)
      return !0;
    const p = u.parentElement?.closest(t.list);
    return p && (i = Xo(p, "data-has-icons")), !!p;
  }, l = () => {
    c() && (a?.(), a = void 0);
  };
  return c() || queueMicrotask(() => {
    s && !c() && (a = n(l));
  }), () => {
    s = !1, a?.(), r?.(), i?.();
  };
}
function Ga(e) {
  return {
    // An icon's id is made for it, and its item is the one it's inside.
    props: {
      mirror: "boolean",
      id: "id",
      item: { kind: "string", from: "item.value" }
    },
    state: (t, { props: n }) => ({ mirror: !!n.mirror }),
    attrs: (t, { props: n }) => ({
      "aria-hidden": "true",
      "data-mirror": n.mirror ? "" : void 0
    }),
    bind(t, { api: n, props: o, id: r, store: i }) {
      _a(t.ownerDocument);
      const a = Za(t, e, i.subscribe), s = e.register?.(t, { api: n, props: o });
      return () => {
        a(), s?.();
      };
    }
  };
}
var ce = typeof window < "u" && typeof document < "u";
function Si() {
  return ce && (/iP(hone|ad|od)/.test(navigator.platform) || navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}
function mt(e) {
  return !!e && ce && getComputedStyle(e).direction === "rtl";
}
var Ja = 4, $e = (e, t) => !!(e.compareDocumentPosition(t) & Ja), Ai = (e, t) => $e(e, t) ? -1 : 1, Qa = 16, ec = 32;
function Nt(e) {
  let t = e.length < Qa ? null : e[0].el.parentNode;
  for (; t && !e.every(({ el: n }) => t.contains(n)); )
    t = t.parentNode;
  if (t) {
    const n = new Map(
      e.map((a) => [a.el, a])
    ), o = [], r = e[0].el.ownerDocument.createTreeWalker(t, 1);
    let i = e.length * ec;
    for (let a = t; a && i--; a = r.nextNode()) {
      const s = n.get(a);
      if (s && o.push(s) === e.length)
        return o;
    }
  }
  return e.sort((n, o) => Ai(n.el, o.el));
}
function tc() {
  const e = /* @__PURE__ */ new Map();
  let t, n = [], o = !1, r;
  const i = /* @__PURE__ */ new Set(), a = (u) => e.get(u.key) === u;
  function s(u, p) {
    r ??= new MutationObserver(() => t = void 0);
    const f = p[p.length - 1]?.el;
    for (const { el: b } of u)
      for (let S = b.parentNode; S && !i.has(S) && (i.add(S), r.observe(S, { childList: !0 }), !S.contains(f)); S = S.parentNode)
        ;
  }
  function c() {
    const u = [...e.values()], p = Nt(u.filter((f) => f.el.isConnected));
    return p.length < u.length ? p : (typeof MutationObserver < "u" && (r?.disconnect(), i.clear(), s(p, p)), t = p);
  }
  function l(u) {
    const p = n.filter(a);
    if (p.some((b) => !b.el.isConnected))
      return;
    const f = u.filter(a);
    if (!(p.length * Math.log2(f.length + 2) > f.length)) {
      for (const b of p) {
        let S = 0, h = f.length;
        for (; S < h; ) {
          const v = S + h >> 1;
          $e(f[v].el, b.el) ? S = v + 1 : h = v;
        }
        f.splice(S, 0, b);
      }
      return r && s(p, f), f;
    }
  }
  return {
    /** The entries in the page, in document order. Shared until one is added, removed or moved. */
    list() {
      return r?.takeRecords().length && (t = void 0), t && (n.length || o) && (t = l(t)), n = [], o = !1, t ?? c();
    },
    /** Adds an entry, or replaces the one with its key. Returns its removal. */
    add(u) {
      return t && e.has(u.key) && (o = !0), e.set(u.key, u), t && n.push(u), () => {
        a(u) && (e.delete(u.key), o = !0, e.size || (r?.disconnect(), i.clear(), t = void 0));
      };
    },
    get: (u) => e.get(u),
    size: () => e.size
  };
}
function nc() {
  let e;
  return (t, n) => (e === void 0 && n && (e = t), e === t);
}
function oc(e, t) {
  const { store: n } = e, o = t.key, r = t.remember ?? !0, i = tc(), a = nc();
  let s = null, c = !1;
  const l = (w) => {
    c = !0, n.set({ [o]: w }), c = !1;
  };
  let u = null, p = null;
  const f = () => t.orientation?.() ?? "vertical", b = (w) => t.disabled?.(w) ?? !1, S = (w) => t.focusable?.(w) ?? !0, h = (w) => t.preferred?.(w) ?? !1;
  function v(w = h) {
    const E = i.list();
    if (!E.length || u && !E.some(({ part: N }) => N.key === u.key && S(N)))
      return;
    const L = E.map(({ part: N }) => ({
      key: N.key,
      disabled: b(N),
      focusable: S(N),
      preferred: w(N)
    }));
    return na(L, s);
  }
  function g() {
    const w = v();
    w !== void 0 && l(w);
  }
  let M = !1, C = !1;
  function R(w) {
    C ||= w, !M && (M = !0, queueMicrotask(() => {
      M = !1, g(), _(), C && t.onItemsChange?.(), C = !1;
    }));
  }
  function V(w, E) {
    const L = u = { key: w, from: E }, N = s;
    r && (s = w), l(w), setTimeout(() => {
      _(), u === L && (u = null, s === w && (s = N), R(!1));
    });
  }
  const I = (w) => (w.focus(), w.ownerDocument.activeElement === w);
  function _() {
    if (!u)
      return;
    const w = i.list().find(({ part: N }) => N.key === u.key);
    if (!w || !S(w.part))
      return;
    const E = w.el.ownerDocument.activeElement;
    (!(E === u.from || E === null || E === w.el.ownerDocument.body) || I(w.el)) && (u = null);
  }
  let T = n.get()[o];
  e.onDestroy(
    n.subscribe(() => {
      const w = T;
      T = n.get()[o], T === null && w !== null && !c && (s = null), T === w && i.size() && R(!1);
    })
  );
  function j() {
    return i.list().filter(({ part: w }) => S(w)).map(({ part: w, el: E }) => ({ key: w.key, props: w.props, el: E }));
  }
  const x = {
    /** Joins a bound part to the group. Call it from the item slot's `bind` and return its cleanup. */
    bind(w, E) {
      const L = i.add({ key: E.key, el: w, part: E });
      if (u?.left && u.from === w) {
        const ee = u.key;
        u.key = E.key, s === ee && (s = E.key), n.get()[o] === ee && l(E.key), w.ownerDocument.activeElement === w && (p = w);
      }
      const N = () => {
        p = w, r && x.remember(E.key);
      }, U = () => {
        p === w && (p = null);
      };
      w.addEventListener("focus", N), w.addEventListener("blur", U);
      let J = b(E), W = h(E);
      const X = Zt(E, () => {
        b(E) === J && h(E) === W || (J = b(E), W = h(E), R(!1));
      });
      return R(!0), () => {
        X(), w.removeEventListener("focus", N), w.removeEventListener("blur", U);
        const ee = w.ownerDocument, re = !!ee && (ee.activeElement === w || p === w && ee.activeElement === ee.body);
        if (p === w && (p = null), L(), re && !u && n.get()[o] === E.key) {
          const ne = u = { key: E.key, from: w, left: !0 };
          setTimeout(() => {
            u === ne && (u = null, R(!1));
          });
        }
        R(!0);
      };
    },
    /** The item's `tabindex`: `"0"` for the item with the stop, `"-1"` for the rest. Pure, so `attrs` can call it. */
    tabIndex(w, E) {
      const L = w[o] ?? null;
      if (L !== null)
        return L === E.key ? "0" : "-1";
      const N = t.claims ? t.claims(w, E) : !b(E) && S(E);
      return a(E.key, N) ? "0" : "-1";
    },
    /**
     * Moves focus for a key pressed on an item's element. Returns the key it
     * moved to, the key it moved from and whether Shift was held, so the
     * caller can extend a selection, or `undefined` when the key isn't the
     * group's. At either end without `loop`, `key` is `from`.
     */
    keydown(w, E) {
      if (w.defaultPrevented || w.altKey)
        return;
      const L = j(), N = L.find((X) => X.el === E);
      if (!N)
        return;
      const U = mt(E);
      let J;
      if (t.move)
        J = t.move(w, { from: N, items: L, rtl: U });
      else if (!w.ctrlKey && !w.metaKey) {
        const X = ea(w.key, f(), U);
        X !== void 0 && (J = L[oa(
          L.indexOf(N),
          X,
          L.length,
          t.loop?.() ?? !1
        )]?.key);
      }
      if (J === void 0)
        return;
      w.preventDefault();
      const W = L.find((X) => X.key === J);
      return (!W || W !== N && !I(W.el)) && V(J, E), { key: J, from: N.key, shift: w.shiftKey };
    },
    /** The items that can take focus now, in document order, with their elements. */
    items: j,
    /**
     * Focuses an item, or the one with the stop, or the first. An item that
     * isn't rendered or focusable yet takes the stop now and focus once it can.
     */
    focus(w) {
      if (w !== void 0) {
        const L = i.list().find(({ part: N }) => N.key === w);
        if (L && S(L.part) && I(L.el))
          return;
        V(
          w,
          typeof document > "u" ? null : document.activeElement
        );
        return;
      }
      const E = i.list();
      (E.find((L) => L.key === T) ?? E[0])?.el.focus();
    },
    /**
     * Moves the stop to an item as if focus had landed on it, for an item
     * whose focus went elsewhere, like a menubar trigger whose menu took it.
     * A group that doesn't `remember` ignores it, since its stop follows the
     * preferred item.
     */
    remember(w) {
      r && (s = w, l(w));
    },
    /** Moves the stop to where the group's rules put it now. It also runs on its own after items join or leave and after state changes. */
    check: g,
    /**
     * Where the group's rules would put the stop if `preferred` said which
     * items are preferred, like the tab a value from options selects, without
     * moving it. Undefined while the bound items can't decide it, like when
     * none is preferred yet: the item may be about to bind, as when its value
     * changed, and the group decides once it has.
     */
    stopFor: (w) => i.list().some(({ part: E }) => w(E)) ? v(w) : void 0
  };
  return x;
}
var Ei = [
  "a[href]",
  "area[href]",
  "button",
  "input:not([type='hidden'])",
  "select",
  "textarea",
  "iframe",
  "summary",
  "audio[controls]",
  "video[controls]",
  "[contenteditable]:not([contenteditable='false'])",
  "[tabindex]"
].join(",");
function lt(e) {
  return !(e instanceof HTMLElement) || e.tabIndex < 0 || e.matches(":disabled") || e.closest("[inert]") || (e.checked ? [] : Mi(e)).some((n) => n.checked && lt(n)) ? !1 : typeof e.checkVisibility == "function" ? e.checkVisibility({ visibilityProperty: !0 }) : e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden";
}
function Mi(e) {
  return !(e instanceof HTMLInputElement) || e.type !== "radio" || !e.name ? [] : (e.form ? Array.from(e.form.elements) : Array.from(
    e.getRootNode().querySelectorAll(
      `input[name="${CSS.escape(e.name)}"]`
    )
  )).filter(
    (n) => n instanceof HTMLInputElement && n.type === "radio" && n.name === e.name && n.form === e.form
  );
}
function Ie(e) {
  return Array.from(e.querySelectorAll(Ei)).filter(lt);
}
function Ln(e) {
  const t = (r) => [
    ...r.filter((i) => i.index > 0).sort((i, a) => i.index - a.index),
    ...r.filter((i) => i.index <= 0)
  ].flatMap((i) => i.stops), n = (r, i) => {
    for (const a of r) {
      const s = a.hasAttribute("tabindex") ? a.tabIndex : 0;
      if (a.hasAttribute("inert") || a.shadowRoot && s < 0)
        continue;
      const c = a.matches(Ei) && !a.shadowRoot?.delegatesFocus && lt(a) ? [a] : [], l = a instanceof HTMLSlotElement ? a.assignedElements() : [];
      if (a.shadowRoot || l.length) {
        const u = [];
        n(a.shadowRoot?.children ?? l, u), i.push({ index: s, stops: [...c, ...t(u)] });
      } else
        i.push({ index: s, stops: c }), n(a.children, i);
    }
  }, o = [];
  return n(e.children, o), o.flatMap((r) => r.stops);
}
function rc(e, t) {
  const n = (o) => {
    for (let r = o; r && r !== t; r = r.parentElement)
      if (r.assignedSlot)
        return !0;
    return !1;
  };
  return e.filter((o) => o.tabIndex > 0 && !n(o)).sort((o, r) => o.tabIndex - r.tabIndex);
}
function ic(e, t) {
  const n = e.ownerDocument ?? document;
  return Ie(n.body).find(
    (o) => !o.contains(e) && !t?.contains(o) && $e(e, o)
  );
}
var Pi = 'a[href],button,input:not([type="hidden"]),select,textarea,iframe,summary,[contenteditable]:not([contenteditable="false"]),[tabindex]', cn = /* @__PURE__ */ new WeakSet();
function Oi(e, t) {
  const n = e.closest("[inert]");
  return e.tabIndex >= 0 && !e.matches(":disabled") && !(n !== t && t.contains(n));
}
function sc(e, t) {
  return e instanceof Element ? e.matches(Pi) && Oi(e, t) || $n(e, t) : !1;
}
function $n(e, t = e) {
  return Array.from(e.querySelectorAll(Pi)).some(
    (n) => Oi(n, t)
  );
}
function ac(e, t, {
  skipWhenHolding: n = !1
} = {}) {
  const o = e.hasAttribute("tabindex") && !cn.has(e);
  let r = $n(e);
  const i = () => {
    if (o)
      return;
    const s = t() && !r ? "0" : n ? "-1" : null;
    e.getAttribute("tabindex") !== s && (s === null ? (e.removeAttribute("tabindex"), cn.delete(e)) : (e.setAttribute("tabindex", s), cn.add(e)));
  };
  if (i(), typeof MutationObserver > "u")
    return { check: i, stop: () => {
    } };
  const a = new MutationObserver((s) => {
    for (const c of s)
      if (!(c.target === e && c.type === "attributes")) {
        if (c.type === "attributes" || r && c.removedNodes.length) {
          r = $n(e);
          break;
        }
        r || (r = Array.from(c.addedNodes).some(
          (l) => sc(l, e)
        ));
      }
    i();
  });
  return a.observe(e, {
    childList: !0,
    subtree: !0,
    attributes: !0,
    attributeFilter: [
      "tabindex",
      "disabled",
      "href",
      "contenteditable",
      "inert"
    ]
  }), { check: i, stop: () => a.disconnect() };
}
var gt = /* @__PURE__ */ new WeakMap(), Se;
function cc(e) {
  e();
}
function lc(e) {
  const t = Se, n = { starts: [] };
  Se = n;
  let o;
  try {
    o = e();
  } finally {
    Se = t;
  }
  return gt.set(o, n), t ? t.starts.push(() => (_o(o), () => Ti(o))) : typeof document < "u" && _o(o), o;
}
function lo(e) {
  Se && Se.starts.push(e);
}
function uc(e, t) {
  const n = Se, o = { starts: [] };
  Se = o;
  try {
    t();
  } finally {
    Se = n;
  }
  const r = gt.get(e);
  if (r) {
    r.starts.push(...o.starts);
    for (const i of r.stops ? o.starts : []) {
      const a = i();
      a && r.stops.push(a);
    }
  }
}
function _o(e) {
  const t = gt.get(e);
  if (!t || t.stops)
    return;
  const n = t.stops = [];
  for (const o of t.starts) {
    const r = o();
    r && n.push(r);
  }
}
function Ti(e) {
  const t = gt.get(e), n = t?.stops;
  n && (t.stops = void 0, n.forEach((o) => o()));
}
function dc(e) {
  Ti(e), gt.delete(e);
}
var fc = /* @__PURE__ */ Symbol.for("ui-sdk.controller.attach"), pc = /* @__PURE__ */ Symbol.for("ui-sdk.controller.detach");
function Zo(e, t) {
  e?.[fc]?.(t);
}
function Go(e, t) {
  e?.[pc]?.(t);
}
function hc(e, t) {
  let n = e.options().controller, o = !1;
  lo(() => (o = !0, Zo(n, t), () => {
    o = !1, Go(n, t);
  })), e.onOptions(({ controller: r }) => {
    r !== n && (Go(n, t), n = r, o && Zo(r, t));
  });
}
var In = /* @__PURE__ */ new WeakMap();
function mc(e, t) {
  let n = In.get(e);
  n || In.set(e, n = []), n.push(t);
}
function Jt(e, t, n) {
  mc(e.store, {
    from: "options",
    keys: t,
    derive: n
  });
}
function gc(e, t, n, o) {
  const r = In.get(e);
  if (!r)
    return n;
  let i = n ?? {};
  for (const a of r) {
    if (!n && a.from === "state")
      continue;
    const s = { ...o, ...i }, c = a.from === "state" ? e.view(s, () => a.derive(s)) : a.derive(i, o, t);
    i = { ...i };
    for (const l of a.keys)
      c && l in c ? i[l] = c[l] : a.from === "state" && (i[l] = s[l]);
  }
  return n || Object.keys(i).length ? i : void 0;
}
var Et = {}, nt = /* @__PURE__ */ new Set(), bc = /* @__PURE__ */ new WeakMap();
function yc(e, t, n) {
  let o, r;
  const i = () => {
    o?.(), o = void 0, r && nt.delete(r), r = void 0;
  };
  lo(() => {
    if (Et.add)
      o = Et.add(e, t, n);
    else if (typeof document < "u" && (nt.add(r = new WeakRef(e)), bc.set(
      e,
      () => o = Et.add?.(e, t, n)
    ), nt.size % 1e3 === 0))
      for (const a of nt)
        a.deref() || nt.delete(a);
    return i;
  });
}
function Qt(e) {
  const t = e.slots((a) => a), n = e.name, o = e.label ?? n, r = (a) => {
    let s = a;
    const c = a.id, l = ca(
      { ...e.state(s), ...e.sync?.(s) },
      e.live ?? []
    ), u = [], p = [], f = Object.create(
      t
    ), b = /* @__PURE__ */ new Set();
    function S(E) {
      b.has(E) || (b.add(E), Object.assign(f, E.slots), T(), E.extend?.(I));
    }
    const h = {
      name: n,
      label: o,
      slots: f,
      parts: /* @__PURE__ */ new Map(),
      released: []
    }, { parts: v } = h;
    function g(E = {}) {
      return E.id ?? (E.value == null ? "" : String(E.value));
    }
    let M;
    function C(E, L = {}, N = !1) {
      const U = g(L), J = `${E}:${U}`;
      let W = v.get(J);
      if (!W)
        v.set(
          J,
          W = {
            slot: E,
            key: U,
            id: c,
            // Read when used, since an asleep instance builds its api later.
            get api() {
              return I;
            },
            store: l,
            props: L,
            el: void 0,
            owner: h,
            leases: 0
          }
        ), N && ha(W);
      else if (N)
        return W;
      return W.props = L, wa(W), W;
    }
    function R(E, L) {
      if (L === void 0) {
        for (const U of v.values())
          if (U.slot === E && U.el?.isConnected)
            return U.el;
        return;
      }
      const N = v.get(`${E}:${L}`)?.el;
      return N?.isConnected ? N : void 0;
    }
    const V = {
      id: c,
      label: o,
      store: l,
      options: () => s,
      onOptions: (E) => p.push(E),
      onDestroy: (E) => u.push(E),
      parts: () => v.values(),
      element: R,
      props: (E, L = "") => {
        const N = M?.[E];
        return N && g(N) === L ? N : v.get(`${E}:${L}`)?.props;
      }
    };
    let I;
    function _() {
      I = e.api(V), hc(V, I);
    }
    function T() {
      const { sleeping: E } = h;
      if (E) {
        h.sleeping = void 0, uc(w, _);
        for (const L of [...E.binds])
          L();
      }
    }
    e.asleep?.(s) ? h.sleeping = { wake: T, binds: /* @__PURE__ */ new Set() } : _();
    let j = !1;
    const x = (E, L) => gc(l, E, e.sync?.(E), L), w = {
      // Type-only. Lets adapters read slot props, state and api types.
      types: void 0,
      name: n,
      id: c,
      get: l.get,
      subscribe: l.subscribe,
      get api() {
        return T(), I;
      },
      part: C,
      use: S,
      // The state `next` would make, or undefined when it makes none new, so
      // a framework can render a controlled value before it commits it.
      preview(E) {
        const L = x({ ...E, id: c }, l.get()), N = l.get();
        for (const U in L)
          if (!_e(N[U], L[U]))
            return { ...N, ...L };
      },
      // Runs `read` with `get()` returning `state`, and the api reading the
      // parts in `around` with the props given there, so a framework that
      // renders a preview reads the api, like a list's items or a radio
      // group's value, from it too.
      view(E, L, N) {
        const U = M;
        M = N;
        try {
          return l.view(E, L);
        } finally {
          M = U;
        }
      },
      setOptions(E) {
        const L = yt(l);
        s = E.id === c ? E : { ...E, id: c }, h.sleeping && !e.asleep(s) && T();
        const U = x(s, L);
        let J;
        {
          for (const X of p)
            J = X(s, U) ?? J;
          const W = yt(l) === L ? U : x(s, yt(l));
          W && co(J, () => l.set(W, !0));
        }
      },
      // The state a new instance with `next` would start at. The web adapter
      // reads a form reset's defaults from it when properties set before
      // connecting started an element elsewhere.
      startState: (E) => e.state({ ...E, id: c }),
      // Reads the keys `sync` makes from `current`, a framework's props, from
      // now on: state has them the moment the props change, before
      // `setOptions` hands them over from an effect, and parts the framework
      // renders read them through it rather than hear the store. Pass the same
      // object while the props stay the same. Returns a read of what `sync`
      // makes of them. Given the options an earlier read had as `before`, it
      // reads what those make of the same state, so a framework tells what
      // the props changed from what state did.
      follow(E) {
        let L, N;
        const U = (J = yt(l), W) => {
          if (W)
            return x({ ...W, id: c }, J);
          if (j)
            return N;
          const X = E();
          return (L?.options !== X || L.state !== J) && (L = { options: X, state: J }, N = x({ ...X, id: c }, J)), N;
        };
        return l.follow(U), U;
      },
      // The instance left the page. Stops what it started outside itself for
      // good, then runs its `onDestroy` callbacks, which settle what waits on
      // it, like a popup's pending `open()`. Adapters call it once the
      // component unmounts, and a second call does nothing.
      destroy() {
        j || (j = !0, dc(w), cc(() => u.forEach((E) => E())));
      }
    };
    return la(w, l), yc(w, v, e), w;
  }, i = (a) => lc(() => r(a));
  return Object.defineProperty(i, "name", { value: n }), Object.assign(i, {
    options: e.options,
    slots: t
  });
}
var Jo = /* @__PURE__ */ new WeakMap();
function vc(e) {
  let t = Jo.get(e);
  if (!t) {
    const { options: n, slots: o = {} } = e;
    t = {
      options: { debug: "boolean", ...n },
      slots: Object.fromEntries(
        Object.entries(o).map(([r, i]) => [
          r,
          i.props ?? {}
        ])
      )
    }, Jo.set(e, t);
  }
  return t;
}
var ln = (e) => ai(e);
function wc(e) {
  return {
    read: e,
    /**
     * Writes the attributes to `el` now and on every change the part hears.
     * Returns the cleanup, which removes them again.
     */
    attach(t, n) {
      const o = `live:${t.id}`, r = () => Vt(n, ba(t), o);
      r();
      const i = ct(t, r);
      return () => {
        i(), Vt(n, {}, o);
      };
    }
  };
}
function kc(e) {
  const t = /* @__PURE__ */ new WeakMap();
  return {
    names: e,
    /** Keeps the attributes current on `el` on every change the part hears. Returns the cleanup. */
    attach: (n, o) => {
      let r = Re(n);
      const i = t.get(o) ?? /* @__PURE__ */ new Map();
      t.set(o, i);
      for (const [s, c] of i)
        r[s] === void 0 && o.getAttribute(s) === c && o.removeAttribute(s);
      i.clear();
      const a = () => {
        const s = Re(n);
        for (const c of e) {
          const l = s[c];
          if (l === void 0) {
            r[c] !== void 0 && o.getAttribute(c) === r[c] && o.removeAttribute(c);
            continue;
          }
          const u = o.getAttribute(c);
          u !== l && (fi.has(c) && u !== null && u !== r[c] || (o.setAttribute(c, l), i.set(c, l)));
        }
        r = s;
      };
      return a(), ct(n, a);
    }
  };
}
var Wn = /* @__PURE__ */ new WeakMap(), Ge = /* @__PURE__ */ new WeakMap(), Mt;
function Vt(e, t, n = "render") {
  Ci(e, t, n, !1);
}
function xc(e, t) {
  Ci(e, {}, t, !0);
}
function uo(e, t) {
  if (e !== Mt) {
    for (const n of Object.values(Wn.get(e) ?? {}))
      n.delete(t);
    for (const n of Object.values(Ge.get(e) ?? {}))
      n.delete(t);
  }
}
function Ci(e, t, n, o) {
  const r = Mt;
  Mt = e;
  try {
    Sc(e, t, n, o);
  } finally {
    Mt = r;
  }
}
function Sc(e, t, n, o) {
  const r = Wn.get(e) ?? {}, i = r[n] ?? /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), s = t.style === void 0 ? [] : Pc(t.style);
  for (const [f, b] of s)
    a.set(`style:${f}`, b);
  for (const [f, b] of Object.entries(t))
    b !== void 0 && f !== "style" && a.set(f, b);
  const c = a.has("id") || i.has("id") ? e.getAttribute("id") : null, l = Ec(c, r, n);
  l && a.delete("id");
  const u = /* @__PURE__ */ new Set(), p = /* @__PURE__ */ new Map();
  for (const f of /* @__PURE__ */ new Set([...a.keys(), ...i.keys()])) {
    if (!fi.has(f))
      continue;
    const b = e.getAttribute(f);
    p.set(f, b), !(b === null || b === a.get(f) || f === "aria-labelledby" && ma(b)) && (Object.values(r).some((S) => S.get(f) === b) || u.add(f));
  }
  for (const f of u)
    a.delete(f);
  for (const f of i.keys()) {
    if (a.has(f) || u.has(f) || f === "id" && l)
      continue;
    if (f.startsWith("style:")) {
      e.style.removeProperty(f.slice(6));
      continue;
    }
    if (!o) {
      e.removeAttribute(f), Qo(e, n, f, null);
      continue;
    }
    const b = e.getAttribute(f);
    if (b !== i.get(f))
      continue;
    const S = Ge.get(e)?.[n]?.get(f);
    S === void 0 ? e.removeAttribute(f) : b !== S && e.setAttribute(f, S);
  }
  for (const [f, b] of s)
    e.style.getPropertyValue(f) !== b && e.style.setProperty(f, b);
  for (const [f, b] of Object.entries(t)) {
    if (b === void 0 || !a.has(f))
      continue;
    const S = f === "id" ? c : p.has(f) ? p.get(f) : e.getAttribute(f);
    S !== (i.get(f) ?? null) && Qo(e, n, f, S), S !== b && (f === "value" && Mc(e) && e.value !== b && (e.value = b), e.setAttribute(f, b));
  }
  r[n] = a, Wn.set(e, r), o && delete Ge.get(e)?.[n];
}
function Qo(e, t, n, o) {
  const r = o == null || n === "id" ? void 0 : Cn.includes(n) ? Ac(o) : o;
  if (r === void 0)
    return void Ge.get(e)?.[t]?.delete(n);
  let i = Ge.get(e);
  i || Ge.set(e, i = {}), (i[t] ??= /* @__PURE__ */ new Map()).set(n, r);
}
var Ac = (e) => e.split(/\s+/).filter((t) => t && !t.startsWith("ui-sdk-")).join(" ") || void 0;
function Ec(e, t, n) {
  return e === null || e === t[n]?.get("id") ? !1 : !e.startsWith("ui-sdk-") || Object.values(t).some((o) => o.get("id") === e);
}
var Mc = (e) => e.localName === "textarea" || e.localName === "input" && e.type !== "file";
function Pc(e) {
  const t = [];
  for (const n of e.split(";")) {
    const o = n.indexOf(":");
    o > 0 && t.push([
      n.slice(0, o).trim(),
      n.slice(o + 1).trim()
    ]);
  }
  return t;
}
var fo = "pointer", Rn = !1, er = !1, ut = "mouse", jn = !1, Oc = () => jn = !1, Bt = null, Tc = () => Bt = null;
function Di(e) {
  e.key !== "Enter" && e.key !== " " || (Bt = e.target, setTimeout(Tc));
}
function Cc(e) {
  Di(e);
  const t = e.metaKey || e.ctrlKey || e.altKey || /^(Meta|Control|Alt|Shift)$/.test(e.key);
  (e.key === "Tab" || !t) && (fo = "keyboard");
}
function tr(e) {
  if (fo = "pointer", !("pointerType" in e)) {
    jn || (ut = "touch");
    return;
  }
  jn = !0, setTimeout(Oc);
  const t = e.pointerType;
  ut = Li(e) ? "virtual" : t === "touch" || t === "pen" ? t : "mouse";
}
function en() {
  Rn || typeof document > "u" || (Rn = !0, document.addEventListener("keydown", Cc, !0), document.addEventListener("keyup", Di, !0), document.addEventListener("pointerdown", tr, !0), document.addEventListener("touchstart", tr, {
    capture: !0,
    passive: !0
  }), window.addEventListener("blur", (e) => {
    e.target;
  }));
}
function Fi() {
  Rn || er || (er = !0, queueMicrotask(en));
}
function Li(e) {
  return e.type === "pointermove" ? !1 : e.width === 0 && e.height === 0 && e.pressure === 0 ? !0 : e.pointerType === "mouse" && e.width === 1 && e.height === 1 && e.pressure === 0 && e.detail === 0;
}
function Dc(e) {
  return e.detail > 0 ? ut : !!Bt && Bt.contains(e.target) ? "keyboard" : "virtual";
}
var nr = () => fo === "keyboard" ? "keyboard" : ut;
function $i(e) {
  if (en(), !e)
    return nr();
  if (!Ba(e))
    return "programmatic";
  if (e.type.startsWith("key"))
    return "keyboard";
  if (e.type.startsWith("touch"))
    return "touch";
  if (e.type === "click")
    return Dc(e);
  const t = e.pointerType;
  return t === "mouse" || t === "touch" || t === "pen" ? Li(e) ? "virtual" : t : "button" in e ? ut : nr();
}
function Fc(e) {
  en(), e.focus({ preventScroll: !0 });
}
function Lc(e) {
  en(), e.focus({ preventScroll: !0 });
}
var $c = (e) => `${e[0].toUpperCase()}${e.slice(1)}`, Ic = (e, t) => `on${$c(e)}${t}`;
function Wc(e, t) {
  const { store: n, options: o } = e, r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map();
  return e.onOptions((s, c) => {
    if (!c)
      return;
    let l;
    for (const [u, p] of r)
      u in c && (_e(c[u], p.value) && (l = p.source), r.delete(u));
    return l;
  }), (s, c, l) => {
    if (a.has(s) && _e(a.get(s), c))
      return !1;
    const u = (i.get(s) ?? 0) + 1;
    i.set(s, u);
    const p = n.get()[s];
    if (_e(p, c))
      return !1;
    const { reason: f, event: b } = l, S = wi(
      l,
      l.source ?? t(f, b)
    );
    S.source;
    const h = o(), v = h[s] !== void 0, g = a.has(s), M = a.get(s);
    a.set(s, c);
    try {
      co(S.source, () => {
        const C = Ic(s, "Change"), R = h[C];
        if (typeof R == "function") {
          const I = Fo && !!b?.defaultPrevented;
          R(c, S);
        }
        const V = i.get(s) !== u;
        !S.canceled && !v && !V && n.set({ [s]: c });
      });
    } finally {
      g ? a.set(s, M) : a.delete(s);
    }
    return S.canceled ? !1 : (Et.change?.(e.id, s, c, S, p), v && r.set(s, { value: c, source: S.source }), !0);
  };
}
function qt(e, t, n, o) {
  o.source ?? vi(o.reason), o.reason;
}
var bt = (e, t) => vi(e, t && (() => $i(t)));
function Ii() {
  return Fi(), bt;
}
function po(e, t = Ii()) {
  return Wc(e, t);
}
var Rc = [
  "left",
  "right",
  "top",
  "bottom",
  "width",
  "height"
];
function jc(e, t) {
  for (const n of Rc)
    t ? e.style.setProperty(`--active-tab-${n}`, `${t[n]}px`) : e.style.removeProperty(`--active-tab-${n}`);
}
function Nc(e) {
  const { id: t, store: n, options: o, element: r, props: i } = e, a = po(e), s = /* @__PURE__ */ new Set();
  let c = !1, l = !1, u = o().defaultValue ?? null, p = null;
  const f = /* @__PURE__ */ new Set(), b = () => n.get().orientation, S = () => o().value !== void 0, h = (x) => !x.props?.disabled, v = oc(e, {
    slot: "tab",
    key: "stop",
    orientation: b,
    loop: () => o().loop ?? !0,
    remember: !1,
    disabled: (x) => !h(x),
    preferred: (x) => n.get().value === x.key,
    claims: (x, w) => x.value === null ? h(w) : x.value === w.key,
    onItemsChange: C
  });
  let g;
  const M = v.items;
  function C() {
    const x = M();
    if (x.length) {
      const w = !l;
      l = !0;
      const E = (U) => x.some((J) => J.key === U);
      let { value: L } = n.get();
      if (S() && (u = null), u !== null && E(u)) {
        const U = L;
        L = u, u = p = null, U !== L && n.set({ value: L });
      }
      const N = u !== null && L === u && !!x[0].el.ownerDocument.getElementById(
        `${t}-tab-${Le(u)}`
      );
      if (!S() && !E(L) && !N) {
        const U = x.find(h);
        U && w ? (p = u === null ? null : U.key, n.set({ value: U.key })) : U && a("value", U.key, { reason: "item-removed" });
      }
    }
    for (const w of f)
      w();
  }
  function R(x, w) {
    if (l || x.value !== null || S())
      return x.value === w;
    const E = i("tab", w);
    return !!E && v.tabIndex(x, { key: w, props: E }) === "0";
  }
  function V(x) {
    const w = r("list"), E = x === null ? void 0 : r("tab", x);
    if (!w || !E || E.contains(document.activeElement) || w.scrollWidth <= w.clientWidth && w.scrollHeight <= w.clientHeight)
      return;
    const L = xi(E, w);
    w.scrollLeft = Do(
      w.scrollLeft,
      w.clientWidth,
      L.left,
      L.width
    ), w.scrollTop = Do(
      w.scrollTop,
      w.clientHeight,
      L.top,
      L.height
    );
  }
  function I(x, w) {
    const E = x.value, L = (N) => N === null ? void 0 : r("tab", N)?.getBoundingClientRect();
    return {
      direction: Xa(
        L(E),
        L(w),
        x.orientation
      ),
      exiting: [
        ...x.exiting.filter((N) => N !== w),
        ...E !== null && s.has(E) && !x.exiting.includes(E) ? [E] : []
      ]
    };
  }
  Jt(
    e,
    ["direction", "exiting", "stop"],
    (x, w) => {
      if (!("value" in x) || x.value === w.value)
        return;
      const E = x.value ?? null, L = v.stopFor((N) => N.key === E);
      return { ...I(w, E), ...L !== void 0 && { stop: L } };
    }
  );
  let _ = n.get().value;
  n.subscribe(() => {
    const x = n.get();
    if (x.value === _)
      return;
    const w = _;
    _ = x.value, x.value !== p && (u = null), c = !0, n.set(I({ ...x, value: w }, x.value)), v.check(), V(x.value);
  });
  function T(x, { reason: w = "imperative", event: E } = {}) {
    return x !== null && i("tab", x)?.disabled ? !1 : a("value", x, { reason: w, event: E });
  }
  return {
    getValue: () => n.get().value,
    setValue: T,
    select: T,
    // Moves focus to the tab that holds the tab stop, the selected one unless it left.
    focus: () => v.focus(),
    internal: {
      id: t,
      options: o,
      orientation: b,
      shows: R,
      isChanged: () => c,
      listElement: () => r("list"),
      tabElement: (x) => r("tab", x),
      onTabsChange(x) {
        return f.add(x), () => f.delete(x);
      },
      roving: v,
      registerPanel(x) {
        return s.add(x), n.set({ panels: [...s] }), () => {
          s.delete(x);
          const { exiting: w } = n.get();
          n.set({
            panels: [...s],
            exiting: w.filter((E) => E !== x)
          });
        };
      },
      setElement(x, w) {
        const E = qa(w), { elements: L } = n.get();
        (L[x] ?? "button") !== E && n.set({ elements: { ...L, [x]: E } });
      },
      finishExit(x) {
        n.set({
          exiting: n.get().exiting.filter((w) => w !== x)
        });
      },
      // How a press selects: as a press, or as the arrow key that clicked a link tab.
      pressDetails: (x) => g ? { reason: "list-navigation", event: g } : { reason: "item-press", event: x },
      onKeyDown(x) {
        if (x.defaultPrevented || x.altKey || x.ctrlKey || x.metaKey || x.shiftKey)
          return;
        const w = M().find((U) => U.el === x.target);
        if (!w)
          return;
        const E = w.el;
        if (x.key === "Enter" || x.key === " ") {
          if (E.tagName === "BUTTON" || x.key === "Enter" && E.matches("a[href]"))
            return;
          x.preventDefault(), E.matches("a[href]") ? E.click() : h(w) && T(w.key, { reason: "item-press", event: x });
          return;
        }
        const L = v.keydown(x, E), N = L && L.key !== L.from ? M().find((U) => U.key === L.key) : void 0;
        if (!(!N || o().activation === "manual" || !h(N)))
          if (N.el.matches("a[href]")) {
            g = x;
            try {
              N.el.click();
            } finally {
              g = void 0;
            }
          } else
            T(N.key, { reason: "list-navigation", event: x });
      }
    }
  };
}
var Vc = Nc, un = (e, t) => t.hiddenUntilFound ?? e.hiddenUntilFound, Bc = /* @__PURE__ */ Qt({
  name: "tabs",
  options: {
    value: "string",
    defaultValue: "string",
    onValueChange: "callback",
    orientation: "string",
    activation: "string",
    loop: "boolean",
    hiddenUntilFound: "boolean",
    controller: "value"
  },
  state: (e) => ({
    value: e.defaultValue ?? null,
    orientation: Co(e.orientation, "horizontal"),
    hiddenUntilFound: e.hiddenUntilFound ?? !1,
    direction: "none",
    exiting: [],
    stop: null,
    panels: [],
    elements: {}
  }),
  live: ["panels"],
  sync: (e) => ({
    orientation: Co(e.orientation, "horizontal"),
    hiddenUntilFound: e.hiddenUntilFound ?? !1,
    ...e.value === void 0 ? {} : { value: e.value }
  }),
  api: Vc,
  slots: (e) => ({
    root: e({
      state: (t, { api: n }) => ({
        value: t.value,
        orientation: n.internal.orientation(),
        direction: t.direction
      }),
      attrs: (t, { api: n }) => ({
        "data-orientation": n.internal.orientation(),
        "data-activation-direction": t.direction
      })
    }),
    list: e({
      role: "tablist",
      keys: (t) => [
        ...t.orientation === "vertical" ? ["ArrowUp", "ArrowDown"] : ["ArrowLeft", "ArrowRight"],
        "Home",
        "End",
        "Enter",
        " "
      ],
      state: (t, { api: n }) => ({ orientation: n.internal.orientation() }),
      attrs: (t, { api: n }) => ({
        "aria-orientation": n.internal.orientation() === "vertical" ? "vertical" : void 0,
        "data-orientation": n.internal.orientation(),
        "data-activation-direction": t.direction
      }),
      on: {
        keydown: (t, { api: n }) => n.internal.onKeyDown(t)
      }
    }),
    tab: e({
      role: "tab",
      focus: "roving",
      props: { value: "string", disabled: "boolean" },
      // Until there's a stop, the selected tab holds it, or with nothing
      // selected, the first enabled one claims it: those hear a change to null.
      // Tabs never read which panels are exiting, which changes on every
      // switch, and point only at their own panel.
      selects: Wo({
        value: ({ key: t }) => [t, null],
        stop: ({ key: t }) => [t, null],
        exiting: [],
        panels: ({ key: t }) => [t],
        elements: ({ key: t }) => [t]
      }),
      state: (t, { key: n, props: o, api: r }) => ({
        selected: r.internal.shows(t, n),
        disabled: !!o.disabled
      }),
      attrs: (t, { id: n, key: o, props: r, api: i }) => {
        const a = i.internal.shows(t, o);
        return {
          id: `${n}-tab-${Le(o)}`,
          // On a link, `type` names the linked file's kind, so only a button gets one.
          type: (t.elements[o] ?? "button") === "button" ? "button" : void 0,
          tabindex: i.internal.roving.tabIndex(t, { key: o, props: r }),
          "aria-selected": String(a),
          "aria-disabled": r.disabled ? "true" : void 0,
          "data-selected": a ? "" : void 0,
          "data-disabled": r.disabled ? "" : void 0,
          "data-orientation": i.internal.orientation(),
          "data-activation-direction": t.direction
        };
      },
      // Only panels in the page can be pointed at.
      live: wc((t, { id: n, key: o }) => ({
        "aria-controls": t.panels.includes(o) ? `${n}-panel-${Le(o)}` : void 0
      })),
      press({ api: t, el: n, key: o, props: r }, i) {
        if (r.disabled) {
          i?.preventDefault();
          return;
        }
        za(i, n) || (n && document.activeElement !== n && n.focus({ preventScroll: !0 }), t.select(o, t.internal.pressDetails(i)));
      },
      bind(t, n) {
        return n.api.internal.setElement(n.key, t), n.api.internal.roving.bind(t, n);
      }
    }),
    "tab-icon": e(
      Ga({
        component: "tabs",
        item: '[role="tab"]',
        list: '[role="tablist"]'
      })
    ),
    indicator: e({
      role: "presentation",
      state: (t, { api: n }) => ({
        orientation: n.internal.orientation(),
        direction: t.direction
      }),
      attrs: (t, { api: n }) => ({
        "data-orientation": n.internal.orientation(),
        "data-activation-direction": t.direction
      }),
      bind(t, { api: n, store: o }) {
        let r = o.get().value;
        return Ua({
          list: () => n.internal.listElement() ?? t.parentElement,
          active: () => {
            const { value: i } = o.get();
            return i === null ? void 0 : n.internal.tabElement(i);
          },
          itemSelector: '[role="tab"]',
          subscribe(i) {
            const a = o.subscribe(() => {
              o.get().value !== r && (r = o.get().value, t.setAttribute(
                "data-activation-direction",
                o.get().direction
              ), i());
            }), s = n.internal.onTabsChange(i);
            return () => {
              a(), s();
            };
          },
          write: (i) => jc(t, i)
        });
      }
    }),
    panel: e({
      role: "tabpanel",
      props: {
        value: "string",
        keepMounted: "boolean",
        hiddenUntilFound: "boolean"
      },
      // Panels never read the tab stop, which moves with every arrow key, or
      // which panels are in the page, and only ask whether they're exiting.
      // The one showing through the claim hears a change to or from null.
      selects: Wo({
        value: ({ key: t }) => [t, null],
        stop: [],
        exiting: ({ key: t }) => [t],
        panels: [],
        elements: []
      }),
      present: (t, { key: n, props: o, api: r }) => !!o.keepMounted || un(t, o) || r.internal.shows(t, n) || t.exiting.includes(n),
      state: (t, { key: n, api: o }) => ({
        selected: o.internal.shows(t, n)
      }),
      attrs: (t, { id: n, key: o, props: r, api: i }) => ({
        id: `${n}-panel-${Le(o)}`,
        "aria-labelledby": `${n}-tab-${Le(o)}`,
        ...gi(
          i.internal.shows(t, o) || t.exiting.includes(o),
          un(t, r)
        ),
        "data-selected": i.internal.shows(t, o) ? "" : void 0,
        "data-orientation": i.internal.orientation(),
        "data-activation-direction": t.direction
      }),
      bind(t, n) {
        const { api: o, key: r, store: i } = n, a = [o.internal.registerPanel(r)], s = bi(t, {
          shown: () => o.internal.shows(i.get(), r) || i.get().exiting.includes(r),
          findable: () => un(i.get(), n.props),
          reveal: (p) => o.select(r, { reason: "find-in-page", event: p })
        });
        a.push(
          s,
          ct(n, s.check),
          Zt(n, s.check)
        );
        const c = ac(t, () => !0);
        a.push(c.stop);
        let l, u = o.internal.shows(i.get(), r);
        return u && o.internal.isChanged() && (l = je(t)), a.push(
          ct(n, () => {
            const { exiting: p } = i.get();
            o.internal.shows(i.get(), r) !== u && (u = !u, l?.(), l = void 0, t.toggleAttribute("data-selected", u), u ? l = je(t) : p.includes(r) && (l = Gt(t, () => {
              l = void 0, o.internal.finishExit(r);
            })));
          })
        ), a.push(() => l?.()), () => a.forEach((p) => p());
      }
    })
  }),
  agent: { actions: ["setValue"], closed: !0, reveals: !0 }
}), qc = Bc;
function zt() {
  return ce && typeof HTMLElement.prototype.showPopover == "function";
}
function Wi(e) {
  return e || (ce && !zt() ? document.body : null);
}
function ae(e = document) {
  let t = e.activeElement;
  for (; t?.shadowRoot?.activeElement; )
    t = t.shadowRoot.activeElement;
  return t;
}
function ho(e) {
  const t = [e];
  let n = e;
  for (; n; ) {
    const o = n.assignedSlot ?? n.parentNode ?? n.host;
    o && o !== n.parentNode && t.push(o), n = o;
  }
  return t;
}
function De(e, t) {
  return ho(t).some((n) => e.contains(n));
}
var zc, Hc;
function qe() {
  return Hc ??= ce && /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);
}
function Yc() {
  return zc === "apple";
}
var or = {
  alt: "Alt",
  option: "Alt",
  opt: "Alt",
  shift: "Shift",
  ctrl: "Control",
  control: "Control",
  cmd: "Meta",
  command: "Meta",
  meta: "Meta",
  backspace: "Backspace",
  delete: "Delete",
  del: "Delete",
  enter: "Enter",
  return: "Enter",
  escape: "Escape",
  esc: "Escape",
  tab: "Tab",
  space: "Space",
  up: "ArrowUp",
  down: "ArrowDown",
  left: "ArrowLeft",
  right: "ArrowRight",
  arrowup: "ArrowUp",
  arrowdown: "ArrowDown",
  arrowleft: "ArrowLeft",
  arrowright: "ArrowRight",
  home: "Home",
  end: "End",
  pageup: "PageUp",
  pagedown: "PageDown"
};
function ze(e, t = qe()) {
  return e.split("+").map((n) => {
    const o = n.toLowerCase();
    return o === "mod" ? t ? "Meta" : "Control" : or[o] ? or[o] : n.length === 1 ? n.toUpperCase() : n[0].toUpperCase() + n.slice(1);
  }).join("+");
}
var Kc = {
  Meta: "⌘",
  Control: "⌃",
  Alt: "⌥",
  Shift: "⇧",
  Backspace: "⌫",
  Delete: "⌦",
  Enter: "↩",
  Escape: "⎋",
  Tab: "⇥",
  Space: "␣",
  ArrowUp: "↑",
  ArrowDown: "↓",
  ArrowLeft: "←",
  ArrowRight: "→",
  PageUp: "⇞",
  PageDown: "⇟",
  Home: "↖",
  End: "↘"
}, Uc = {
  Control: "Ctrl",
  Delete: "Del",
  Escape: "Esc",
  ArrowUp: "Up",
  ArrowDown: "Down",
  ArrowLeft: "Left",
  ArrowRight: "Right"
};
function Ri(e, t = qe()) {
  const n = ze(e, t).split("+");
  return `⁦${t ? n.map((r) => Kc[r] ?? r).join("") : n.map((r) => Uc[r] ?? r).join("+")}⁩`;
}
function Xc(e, t) {
  const n = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  return t === "Space" ? n === " " : /^[A-Z0-9]$/.test(t) ? n === t.toLowerCase() ? !0 : /^[a-z0-9]$/.test(n) ? !1 : e.code === (/\d/.test(t) ? `Digit${t}` : `Key${t}`) : n.toLowerCase() === t.toLowerCase();
}
var _c = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()];
function Zc(e, t, n = qe()) {
  const o = _c[+n];
  let r = o.get(t);
  return r || o.set(t, r = ze(t, n).split("+")), Xc(e, r.at(-1)) && e.metaKey === r.includes("Meta") && e.ctrlKey === r.includes("Control") && e.altKey === r.includes("Alt") && e.shiftKey === r.includes("Shift");
}
function Gc(e) {
  return /(^|\+)(Meta|Control|Alt)(\+|$)/.test(ze(e, !0));
}
function rr(e) {
  let t = "";
  const n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (; n.nextNode(); ) {
    const o = n.currentNode, r = o.parentElement?.closest('[aria-hidden="true"], [hidden]');
    r && e.contains(r) && (r !== e || r.getAttribute("aria-hidden") === "true") || (t += o.textContent);
  }
  return t;
}
function Jc(e, t) {
  const { x: n, y: o } = e, { borders: r } = t, i = n >= r.left && n < t.width - r.right && o >= r.top && o < t.height - r.bottom, a = n >= t.clientLeft && n < t.clientLeft + t.clientWidth && o >= t.clientTop && o < t.clientTop + t.clientHeight;
  return i && !a;
}
function Qc(e, t) {
  if (!(t instanceof Element))
    return !1;
  const n = t.ownerDocument;
  if (t === n.documentElement)
    return e.clientX >= t.clientWidth || e.clientY >= t.clientHeight;
  if (t.clientWidth === 0 && t.clientHeight === 0)
    return !1;
  const o = t.getBoundingClientRect(), r = getComputedStyle(t);
  return Jc(
    { x: e.clientX - o.left, y: e.clientY - o.top },
    {
      width: o.width,
      height: o.height,
      clientLeft: t.clientLeft,
      clientTop: t.clientTop,
      clientWidth: t.clientWidth,
      clientHeight: t.clientHeight,
      borders: {
        top: parseFloat(r.borderTopWidth) || 0,
        right: parseFloat(r.borderRightWidth) || 0,
        bottom: parseFloat(r.borderBottomWidth) || 0,
        left: parseFloat(r.borderLeftWidth) || 0
      }
    }
  );
}
var se = globalThis[/* @__PURE__ */ Symbol.for("ui-sdk.layers@2")] ??= {
  stack: [],
  listening: /* @__PURE__ */ new Map()
};
function Ht() {
  return se.persistent ??= /* @__PURE__ */ new Set();
}
function el(e) {
  Ht().add(e);
  const t = He().flatMap(
    (o) => o.keep && e instanceof HTMLElement ? [o.keep(e)] : []
  ), n = tl(e.ownerDocument);
  return () => {
    Ht().delete(e), t.forEach((o) => o()), n();
  };
}
function mo(e) {
  for (const t of Ht())
    if (De(t, e))
      return !0;
  return !1;
}
var dn = /* @__PURE__ */ new WeakMap();
function tl(e) {
  let t = dn.get(e);
  if (!t) {
    const r = (i) => {
      const a = i.target;
      if (!(i.newState !== "open" || !(a instanceof Element)) && !mo(a))
        for (const s of ji())
          s instanceof HTMLElement && nl(s);
    };
    e.addEventListener("toggle", r, !0), t = {
      count: 0,
      off: () => e.removeEventListener("toggle", r, !0)
    }, dn.set(e, t);
  }
  const n = t;
  n.count++;
  let o = !1;
  return () => {
    o || (o = !0, !(--n.count > 0) && (n.off(), dn.delete(e)));
  };
}
function nl(e) {
  if (!e.isConnected || !e.matches(":popover-open"))
    return;
  const t = e.ownerDocument.activeElement;
  try {
    e.hidePopover(), e.showPopover();
  } catch {
  }
  t && t !== e.ownerDocument.activeElement && t.focus({ preventScroll: !0 });
}
function ji() {
  return [...Ht()].filter((e) => e.isConnected);
}
function ol() {
  return se.pushed ?? 0;
}
function ir(e) {
  return He().some((t) => (t.order ?? 0) > e);
}
function He() {
  return se.stack.filter((e) => e.active());
}
function Pt() {
  return He();
}
function rl() {
  return se.escapeAt ?? -1 / 0;
}
function Ot(e, t, n) {
  return Ni(e, ho(t), n);
}
function Ni(e, t, n) {
  return t.some((o) => e.contains(o, n)) ? !0 : He().some(
    (o) => o.parent === e && Ni(o, t, n)
  );
}
function il(e, t) {
  let n = !1, o, r;
  function i(f, b, S) {
    const h = [];
    let v = !1;
    if (mo(b))
      return { dismissed: h, consume: v };
    for (const g of [...se.stack].reverse())
      if (g.active()) {
        if (Ot(g, b, f) || (g.modal !== !1 && (v = !0), h.push(g), g.shield))
          break;
      } else if (g.exiting?.()) {
        if (Ot(g, b, f))
          break;
        if (g.modal === !1)
          continue;
        g.overBackdrop?.(S.x, S.y) && (v = !0);
        break;
      }
    return { dismissed: h, consume: v };
  }
  function a(f, b, S) {
    const { dismissed: h, consume: v } = i(f, b, S);
    for (const g of h)
      g.onOutsidePress?.(f);
    return v;
  }
  const s = G(
    t,
    "pointerdown",
    (f) => {
      n = !1;
      const b = f.composedPath()[0];
      if (f.pointerType === "touch") {
        o = { x: f.clientX, y: f.clientY, target: b };
        return;
      }
      if (o = void 0, r = void 0, Qc(f, b))
        return;
      const S = { x: f.clientX, y: f.clientY }, { dismissed: h, consume: v } = i(f, b, S);
      if (h[0]?.outsidePress === "click") {
        if (f.button !== 0)
          return;
        r = { layer: h[0], target: b, point: S }, v && (f.preventDefault(), n = !0);
        return;
      }
      v && (f.preventDefault(), n = !0);
      for (const g of h)
        g.onOutsidePress?.(f);
    },
    { capture: !0 }
  ), c = G(
    t,
    "pointerup",
    (f) => {
      const b = r;
      r = void 0, !(!b || !b.layer.active()) && (Ot(b.layer, f.composedPath()[0], f) || a(f, b.target, b.point));
    },
    { capture: !0 }
  ), l = G(
    t,
    "click",
    (f) => {
      if (n && f.detail) {
        n = !1, f.preventDefault(), f.stopPropagation();
        return;
      }
      if (n = !1, !o)
        return;
      const b = o;
      o = void 0, !(Math.hypot(f.clientX - b.x, f.clientY - b.y) > 10) && a(f, b.target, { x: b.x, y: b.y }) && (f.preventDefault(), f.stopPropagation());
    },
    { capture: !0 }
  ), u = G(e, "keydown", (f) => Vi(e, f)), p = G(t, "blur", (f) => {
    for (const b of He().reverse())
      b.onBlur?.(f);
  });
  return () => {
    if (s(), c(), u(), p(), !n)
      return l();
    const f = () => (l(), b(), S()), b = G(t, "pointerdown", f, { capture: !0 }), S = G(t, "click", f, { capture: !0 });
  };
}
function sr(e, t) {
  return Ot(e, t);
}
function st(e) {
  const t = ho(e);
  return He().reverse().find((n) => t.some((o) => n.contains(o)));
}
function sl(e) {
  se.closed = e, setTimeout(() => {
    se.closed === e && (se.closed = void 0);
  });
}
function ar() {
  return se.closed;
}
function al(e) {
  const t = e.defaultView;
  if (!t)
    return () => {
    };
  let n = se.listening.get(e);
  n || se.listening.set(e, n = { layers: 0, stop: il(e, t) });
  const o = n;
  return o.layers++, () => {
    --o.layers > 0 || (se.listening.delete(e), o.stop());
  };
}
function go(e) {
  return e.el?.ownerDocument ?? document;
}
function Vi(e, t, n) {
  if (t.key !== "Escape" || t.defaultPrevented || so(t))
    return;
  const o = He().filter((r) => go(r) === e).at(-1);
  !o?.onEscape || n && o !== n || (se.escapeAt = performance.now(), o.onEscape(t));
}
function cl(e, t) {
  Vi(go(e), t, e);
}
function ll(e) {
  se.pushed = (se.pushed ?? 0) + 1, e.order = se.pushed, se.stack.push(e);
  const t = al(go(e));
  let n = !1;
  return () => {
    if (n)
      return;
    n = !0;
    const o = se.stack.indexOf(e);
    o !== -1 && se.stack.splice(o, 1), t();
  };
}
var ye = globalThis[/* @__PURE__ */ Symbol.for("ui-sdk.modal@2")] ??= {
  holders: /* @__PURE__ */ new WeakMap(),
  thaw: /* @__PURE__ */ new WeakMap(),
  inert: /* @__PURE__ */ new WeakMap()
};
function ul(e = document, t) {
  const n = {};
  let o = ye.holders.get(e);
  o || ye.holders.set(e, o = /* @__PURE__ */ new Set()), o.size || ye.thaw.set(e, fl(e)), o.add(n);
  const r = t && Si() ? wl(t) : void 0;
  return () => {
    o.delete(n) && (r?.(), !o.size && (ye.thaw.get(e)?.(), ye.thaw.delete(e)));
  };
}
function dl({
  scrollbar: e,
  gutter: t,
  padding: n
}) {
  const o = {
    overflow: "hidden",
    // Smooth scrolling would animate when the lock lifts.
    "scroll-behavior": "auto"
  };
  return e > 0 && (t ? o["scrollbar-gutter"] = "stable" : o["padding-right"] = `${n + e}px`), o;
}
function fl(e) {
  const { scroller: t, gutter: n, padding: o } = Tt.get(e) ?? Bi(e), r = dl({
    scrollbar: n,
    gutter: typeof CSS < "u" && CSS.supports("scrollbar-gutter", "stable"),
    padding: o
  }), i = Object.entries(r).map(
    ([a, s]) => at(t, a, s)
  );
  return n > 0 && i.push(
    at(e.documentElement, "--scrollbar-width", `${n}px`)
  ), () => i.forEach((a) => a());
}
var Tt = /* @__PURE__ */ new WeakMap();
function pl(e) {
  Tt.has(e) || (Tt.set(e, Bi(e)), setTimeout(() => Tt.delete(e)));
}
function Bi(e) {
  const t = e.defaultView ?? window, n = hl(e, t), o = t.getComputedStyle(n);
  return {
    scroller: n,
    gutter: ml(n, e, t, o),
    padding: parseFloat(o.paddingRight) || 0
  };
}
function hl(e, t) {
  const { body: n, documentElement: o } = e;
  return !n || t.getComputedStyle(o).overflowY === "visible" ? o : /auto|scroll/.test(t.getComputedStyle(n).overflowY) ? n : o;
}
function ml(e, t, n, o) {
  if (e === t.documentElement)
    return n.innerWidth - e.clientWidth;
  const r = (parseFloat(o.borderLeftWidth) || 0) + (parseFloat(o.borderRightWidth) || 0);
  return e.offsetWidth - e.clientWidth - r;
}
function gl(e, t) {
  const n = t.getComputedStyle(e), o = /auto|scroll/.test(n.overflowY) && e.scrollHeight > e.clientHeight, r = /auto|scroll/.test(n.overflowX) && e.scrollWidth > e.clientWidth;
  return o || r;
}
function bl(e, t) {
  const { body: n, documentElement: o } = e.ownerDocument;
  for (let r = e; r && r !== n && r !== o; r = r.parentElement)
    if (gl(r, t))
      return !0;
  return !1;
}
function yl(e) {
  return e.fingers > 1 || e.zoomed ? "browser" : e.scroller || e.slider || e.selecting ? "element" : "page";
}
var vl = "@layer ui-sdk { [data-scroll-guard], [data-scroll-guard] * { overscroll-behavior: contain } }";
function wl(e) {
  const t = e.ownerDocument, n = t.defaultView ?? window;
  Pe(t, "ui-sdk-scroll-guard", vl);
  const o = !e.hasAttribute("data-scroll-guard");
  o && e.setAttribute("data-scroll-guard", "");
  let r = "browser";
  const i = G(
    t,
    "touchstart",
    (s) => {
      const c = s.target instanceof Element ? s.target : null;
      r = yl({
        fingers: s.touches.length,
        zoomed: (n.visualViewport?.scale ?? 1) !== 1,
        scroller: !!c && bl(c, n),
        slider: !!c?.closest('input[type="range"]'),
        selecting: t.getSelection()?.type === "Range"
      });
    },
    { capture: !0, passive: !0 }
  ), a = G(
    t,
    "touchmove",
    (s) => {
      r === "page" && s.cancelable && s.preventDefault();
    },
    { passive: !1 }
  );
  return () => {
    i(), a(), o && e.removeAttribute("data-scroll-guard");
  };
}
var kl = '[aria-live]:not([aria-live="off"]),[role="status"],[role="alert"],[role="log"],output';
function cr(e) {
  const t = e.parentNode;
  return t instanceof ShadowRoot ? t.host : t;
}
function lr(e) {
  const t = e[0]?.ownerDocument ?? document, n = [
    ...e,
    ...Array.from(t.querySelectorAll(kl)),
    ...ji()
  ], o = n.filter(
    (a) => !n.some((s) => s !== a && s.contains(a))
  ), r = /* @__PURE__ */ new Set();
  for (const a of o)
    for (let s = a; s; s = cr(s))
      r.add(s);
  const i = [];
  for (const a of o)
    for (let s = a; s && s !== t.body; s = cr(s))
      for (const c of Array.from(
        s.parentNode?.children ?? []
      )) {
        if (r.has(c) || !(c instanceof HTMLElement))
          continue;
        const l = ye.inert.get(c) ?? (c.inert ? 1 / 0 : 0);
        l === 0 && (c.inert = !0), l !== 1 / 0 && ye.inert.set(c, l + 1), i.push(c);
      }
  return () => {
    for (const a of i) {
      const s = ye.inert.get(a);
      s !== void 0 && (s <= 1 ? (a.inert = !1, ye.inert.delete(a)) : ye.inert.set(a, s - 1));
    }
  };
}
function xl(e) {
  let t = e, n = lr(t), o = !1;
  const r = (i) => {
    const a = n;
    t = i, n = lr(i), a();
  };
  return Object.assign(
    () => {
      o || (o = !0, n());
    },
    {
      keep(i) {
        return o ? () => {
        } : (r([...t, i]), () => {
          o || r(t.filter((a) => a !== i));
        });
      }
    }
  );
}
var ve = {
  tab: "close",
  blur: "always",
  outsidePress: "pointerdown",
  shield: !1,
  keepTrigger: !0,
  focusOnMount: !1,
  dismissOnFocusLoss: !0,
  closeWatcher: !1,
  blocking: !1,
  movesFocus: !0
}, ur = (e) => e.trapFocus ? "trap" : "flow", Sl = {
  // Tab closes it, like a native menu, and so does the window losing focus.
  menu: ve,
  // Like a native select: Tab closes it and focus moves on from the trigger.
  select: ve,
  // Focus stays in the input while the list is open, so Tab is the browser's.
  // The combobox closes the list itself when focus leaves its input.
  combobox: { ...ve, tab: "native" },
  // Part of the page's Tab order unless modal, and it stays open while you
  // switch windows, so work in it can continue.
  popover: { ...ve, tab: ur, blur: "iframe" },
  // Waits for the user whatever has focus. A modal one shields the layers
  // beneath, holds focus from the start, keeps its trigger inert, pauses the
  // page's shortcuts and closes on Android's back. Outside presses count once
  // released, so a text selection dragged out of a field doesn't close it.
  dialog: {
    ...ve,
    tab: ur,
    blur: "never",
    outsidePress: "click",
    shield: !0,
    keepTrigger: !1,
    focusOnMount: !0,
    dismissOnFocusLoss: !1,
    closeWatcher: !0,
    blocking: (e) => e.inertAndLock
  },
  // Never takes focus and has nothing to Tab to, so the browser moves focus
  // past it. Escape and an outside press close it, and so does leaving the window.
  tooltip: { ...ve, tab: "native", movesFocus: !1 },
  // Part of the page's Tab order after its trigger, like a non-modal popover,
  // and focus leaving closes it. It's a passing preview, so leaving the window does too.
  hoverCard: { ...ve, tab: "flow" },
  // Site navigation: Tab flows from a trigger into its panel and on to the
  // next item, focus leaving the navigation closes it, and switching windows
  // leaves it as it was.
  navigationMenu: { ...ve, tab: "flow", blur: "never" }
};
function Al(e, t) {
  const n = { ...Sl[e] };
  for (const o of Object.keys(ve)) {
    const r = t[o];
    r !== void 0 && Object.assign(n, { [o]: r });
  }
  return n;
}
var qi = () => globalThis[/* @__PURE__ */ Symbol.for("ui-sdk.popup-elements@1")] ??= /* @__PURE__ */ new WeakMap();
function bo(e) {
  const t = qi();
  t.set(e, (t.get(e) ?? 0) + 1);
  let n = !1;
  return () => {
    if (n)
      return;
    n = !0;
    const o = (t.get(e) ?? 1) - 1;
    o > 0 ? t.set(e, o) : t.delete(e);
  };
}
function El(e) {
  const t = qi();
  for (let n = e; n; n = n.parentNode ?? n.host ?? null)
    if (t.has(n))
      return !0;
  return !1;
}
function Ml(e, t, n = `[data-slot="${e.getAttribute("data-slot")}"]`) {
  return t.target.closest(n) === e;
}
var Pl = "position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;outline:none";
function Ol(e, t) {
  const n = e.ownerDocument;
  let o, r = [];
  const i = () => {
    r.forEach((f) => f.remove()), r = [], o = void 0;
  }, a = () => {
    const f = n.createElement("span");
    return f.tabIndex = 0, f.setAttribute("aria-hidden", "true"), f.style.cssText = Pl, f;
  }, s = () => {
    const f = n.activeElement;
    r.length || !t() || !(f instanceof HTMLIFrameElement) || !e.contains(f) || (o = f, r = [a(), a()], f.before(r[0]), f.after(r[1]));
  }, c = () => {
    s(), setTimeout(s);
  }, l = G(n.defaultView ?? window, "blur", c), u = G(n, "focusout", c), p = G(n, "focusin", (f) => {
    const b = r.indexOf(f.target), S = o;
    if (i(), b < 0 || !S)
      return;
    const h = Ie(e), v = b === 0 ? -1 : 1;
    (h.at((h.indexOf(S) + v) % h.length) ?? e).focus({ preventScroll: !0 });
  });
  return () => {
    l(), u(), p(), i();
  };
}
function Tl(e) {
  return {
    consumeOutsidePress: e === !0 || e === "pointer",
    trapFocus: e === !0 || e === "trap-focus",
    inertAndLock: e === !0
  };
}
var Cl = {
  mouse: "pointer",
  pen: "pointer",
  touch: "touch",
  keyboard: "keyboard",
  virtual: "keyboard",
  programmatic: "imperative",
  agent: "imperative"
}, Dl = (e) => e ? Cl[$i(e)] : "imperative";
function Fl(e) {
  return e === "initial" || e === "hover" ? "none" : e === "touch" ? "popup" : "auto";
}
function Ll(e) {
  return e.focusable && !e.consumed ? !1 : e.type === "pointerdown" ? "later" : !0;
}
var $l = /* @__PURE__ */ new Set([
  "text",
  "search",
  "url",
  "tel",
  "email",
  "password"
]);
function Il(e) {
  e.localName === "input" && $l.has(e.type) && e.value && e.getAttribute("aria-expanded") !== "true" && e.select();
}
function dr(e, t) {
  for (const n of e) {
    const o = n();
    if (o && t(o))
      return o;
  }
}
function Wl(e, t, n) {
  Jt(
    e,
    t,
    (o, r) => "open" in o && o.open !== r.open ? n(!!o.open, r) : void 0
  );
}
function Rl(e, t, n, o = "") {
  const r = e.trigger == null || e.trigger === o, i = e.open && r;
  return {
    id: r ? `${t}-trigger` : void 0,
    "aria-haspopup": n,
    "aria-expanded": String(i),
    "aria-controls": r && e.mounted ? `${t}-content` : void 0,
    ...Ze(i)
  };
}
function jl(e) {
  const t = e.disabled && e.focusableWhenDisabled;
  return {
    disabled: e.disabled && !t ? "" : void 0,
    "aria-disabled": t ? "true" : void 0,
    "data-disabled": e.disabled ? "" : void 0
  };
}
function Nl(e, t) {
  return {
    id: `${t}-content`,
    tabindex: "-1",
    hidden: e.mounted ? void 0 : "",
    ...Ze(e.open)
  };
}
var Vl = "a[href],button,input,select,textarea,summary,[tabindex],[contenteditable]";
function Bl(e, t) {
  return typeof e == "function" ? e() ?? void 0 : typeof e == "string" ? t.querySelector(e) ?? void 0 : e;
}
function Ct(e) {
  return e.isConnected && !e.closest("[inert]");
}
function fr(e) {
  const t = e.getRangeAt(0).cloneRange(), n = !t.collapsed && e.anchorNode === t.endContainer && e.anchorOffset === t.endOffset;
  return { range: t, backward: n };
}
function fn() {
  const e = ae();
  return !e || e === e.ownerDocument.body || !Ct(e) || e.checkVisibility?.() === !1;
}
function pn(e, t) {
  return e.x < t.left || e.x > t.right || e.y < t.top || e.y > t.bottom;
}
function pr(e) {
  return e.getRootNode().activeElement;
}
var hr = () => globalThis[/* @__PURE__ */ Symbol.for("ui-sdk.popover-reset@2")] ??= /* @__PURE__ */ new WeakMap();
function yo(e, t) {
  let n = hr().get(e);
  n || hr().set(e, n = { selectors: /* @__PURE__ */ new Set(), css: "" });
  const o = n.selectors;
  t.every((r) => o.has(r)) || (t.forEach((r) => o.add(r)), n.css = `@layer ui-sdk { :where(${[...o].map((r) => `${r}[popover]`).join(", ")}) { inset: auto; width: auto; height: auto; max-width: none; max-height: none; margin: 0; padding: 0; border: 0; overflow: visible; color: inherit; background: none } }`), n.css && Pe(e, "ui-sdk-popover-reset", n.css);
}
var mr = /* @__PURE__ */ new WeakSet();
function ql(e) {
  !ce || mr.has(e) || (mr.add(e), ii(() => {
    yo(document, e), ri(document);
  }));
}
function zl(e) {
  const t = globalThis.CloseWatcher;
  if (!t || !/Android/.test(navigator.userAgent))
    return;
  let n;
  try {
    n = new t();
  } catch {
    return;
  }
  return n.addEventListener("close", (o) => {
    performance.now() - rl() < 100 || e(o);
  }), () => n?.destroy();
}
var gr = /* @__PURE__ */ new WeakMap(), Dt = /* @__PURE__ */ new WeakSet(), br = /* @__PURE__ */ new WeakMap();
function yr(e, t) {
  for (let n = e; n; n = n.parent)
    if (n === t || Dt.has(n) && (n.order ?? 0) > (t.order ?? 0))
      return !0;
  return !1;
}
function Hl(e) {
  const t = Al(e.preset, e), n = () => typeof t.tab == "function" ? t.tab(e.modal()) : t.tab, { store: o } = e;
  let r, i, a, s, c, l, u = o.get().open ? "initial" : "imperative", p = t.focusOnMount && o.get().open, f = !1, b = !1, S = !1, h = !0, v, g, M = o.get().open, C = () => {
  }, R = [];
  const V = e.returnTrigger ?? e.trigger;
  let I, _, T, j;
  const x = (m, k) => e.onOpenChangeComplete?.(m, k), w = (m) => m || !!i?.el && ce;
  Wl(
    { store: o },
    ["mounted"],
    (m) => w(m) === m ? { mounted: m } : void 0
  );
  function E(m) {
    v = m;
    const k = m?.isContentEditable ? m.ownerDocument.getSelection() : null;
    g = k?.rangeCount && m.contains(k.anchorNode) ? fr(k) : void 0;
    const O = v && st(v), F = O ? void 0 : ar();
    C = O?.returnTarget ?? (() => F);
  }
  let L = o.get().open;
  o.subscribe(() => {
    const { open: m } = o.get();
    if (m === L)
      return;
    if (L = m, m) {
      if (j?.(!0), e.onOpenChange?.(!0), s?.(), s = void 0, i)
        for (const D of [i.el, i.backdrop])
          D && Yo(D, !0);
      p = !0, f = !0, h = !0;
      const Q = ce ? ae() : null;
      E(
        Q && Q !== Q.ownerDocument.body ? Q : void 0
      );
      const oe = V();
      M = u === "imperative" || S && !!v && !st(v) && !ar() && !(oe && De(oe, v));
      const ue = !!i;
      o.set({ mounted: !0 }), r ? (ue && ie(), ne()) : ce || (f = !1, x(!0));
      return;
    }
    const k = t.movesFocus && h;
    h = !0, p = !1, f = !1, u = "imperative", S = !1;
    const O = j?.(!1), F = i?.el;
    a && sl(J());
    const Y = C, q = g;
    if (g = void 0, !F || !ce) {
      e.onOpenChange?.(!1, O), o.set({ mounted: !1 }), x(!1, O);
      return;
    }
    const d = ae(), y = e.trigger(), A = !d || d === F.ownerDocument.body || De(F, d) || !!a && sr(a, d) && !(y && De(y, d));
    e.onOpenChange?.(!1, O), r?.config.onClose?.();
    const P = ol(), B = [F, ...i?.backdrop ? [i.backdrop] : []];
    let $ = B.length;
    const z = B.map((Q) => (Yo(Q, !1), Gt(Q, () => {
      --$ > 0 || (s = void 0, o.set({ mounted: !1 }), ie(), x(!1, O));
    })));
    if ($ > 0 && (s = () => z.forEach((Q) => Q())), c?.(), c = void 0, l?.(), l = void 0, !k || !A)
      return;
    if (k === !0) {
      X(F, Y, !1, q);
      const Q = ae();
      setTimeout(() => {
        Q && !Q.isConnected && fn() && !ir(P) && X(F, Y);
      });
      return;
    }
    if (k === "unless-moved") {
      queueMicrotask(() => {
        const Q = ae();
        !(Q && Q !== F.ownerDocument.body && !De(F, Q)) && !ir(P) && X(F, Y, !1, q);
      });
      return;
    }
    const H = () => {
      K(), clearTimeout(te), setTimeout(() => {
        const Q = ae();
        (!Q || Q === F.ownerDocument.body) && X(F, Y, !1, q);
      });
    }, K = G(window, "pointerup", H, { capture: !0 }), te = setTimeout(H, 1e3);
  });
  function N(m, k, O = C, F = !1) {
    const Y = () => O(k, F), q = () => W(m, F);
    return M ? [() => v, Y, V, q, e.trigger] : [V, () => v, Y, q, e.trigger];
  }
  let U = !1;
  function J(m = Ct, k = !1) {
    if (!U) {
      U = !0;
      try {
        return dr(N(i?.el, m, C, k), m);
      } finally {
        U = !1;
      }
    }
  }
  function W(m, k = !1) {
    const O = R[0]?.node;
    if (O?.isConnected && !m?.contains(O)) {
      for (const $ of [
        ...R.slice(1).map((z) => z.node),
        O.ownerDocument.body
      ]) {
        const z = Ie($).filter(
          (K) => !m?.contains(K)
        ), H = z.find(
          (K) => $e(O, K) && !O.contains(K)
        ) ?? z.filter((K) => $e(K, O)).pop();
        if (H)
          return H;
      }
      return;
    }
    const F = R.findIndex(
      ($, z) => !$.node.isConnected && R[z + 1]?.node.isConnected
    );
    if (F === -1)
      return;
    const { next: Y, previous: q } = R[F], d = R[F + 1].node, y = ($) => !!$?.isConnected && $.parentNode === d, A = y(Y) ? Y.previousElementSibling === q : !Y && (q ? y(q) && !q.nextElementSibling : !d.firstElementChild);
    if (k && !A)
      return;
    const P = ($, z) => $.contains(z) || $e($, z), B = y(Y) ? ($) => P(Y, $) : y(q) ? ($) => $e(q, $) && !q.contains($) : ($) => P(d, $);
    for (const { node: $ } of R.slice(F + 1)) {
      const z = Ie($).filter(
        (te) => !m?.contains(te)
      ), H = y(q) ? z.filter(
        (te) => !P(q, te) || q.contains(te)
      ).pop() : void 0, K = z.find(B) ?? H ?? z[0];
      if (K)
        return K;
    }
  }
  function X(m, k, O = !1, F, Y = e.finalFocus?.() ?? "trigger") {
    if (Y === "none")
      return;
    const q = (y) => {
      if (!Ct(y) || m.contains(y))
        return !1;
      const A = y.ownerDocument.getSelection(), P = F && y === v ? A?.rangeCount && y.contains(A.anchorNode) ? fr(A) : F : void 0;
      if (Fc(y), ae() !== y)
        return !1;
      if (P && y.contains(P.range.startContainer)) {
        const { startContainer: B, startOffset: $, endContainer: z, endOffset: H } = P.range;
        P.backward ? A?.setBaseAndExtent(
          z,
          H,
          B,
          $
        ) : A?.setBaseAndExtent(
          B,
          $,
          z,
          H
        );
      }
      return !0;
    }, d = N(m, q, k, O);
    Y !== "trigger" && d.unshift(() => Bl(Y, m.ownerDocument)), dr(d, q);
  }
  function ee(m) {
    if (!p || !i || !o.get().open || !t.movesFocus)
      return;
    p = !1;
    const k = u === "initial" && t.focusOnMount ? "auto" : Fl(u);
    if (k === "none")
      return;
    const O = () => {
      if (!i || !o.get().open)
        return;
      const F = k === "popup" ? i.el : m?.();
      F && (Lc(F), Il(F));
    };
    b ? requestAnimationFrame(O) : O();
  }
  function re(m, k) {
    const O = [], F = e.trigger(), Y = k.host?.() ?? m;
    if (u === "initial" && !v) {
      const D = ae();
      E(
        D && D !== D.ownerDocument.body && !De(m, D) ? D : void 0
      );
    }
    m.removeAttribute("hidden"), Y.removeAttribute("hidden");
    const q = i?.backdrop;
    if (q) {
      const D = le(q, k.inline);
      O.push(() => {
        D(), de(q);
      });
    }
    if (!k.inline) {
      Y.setAttribute("popover", "manual");
      try {
        Y.showPopover();
      } catch {
      }
    }
    if (k.position && e.position) {
      const D = e.position(
        () => k.anchor?.() ?? e.trigger(),
        m,
        k.position
      );
      I = D.place, _ = D.follow, O.push(D, () => I = _ = void 0), k.rendered && O.push(k.rendered(D.follow));
    }
    !k.inline && !zt() && !Y.style.zIndex && (Y.style.zIndex = "2147483000"), O.push(
      je(
        m,
        f ? () => {
          f = !1, x(!0);
        } : void 0
      )
    ), Fi();
    let d = e.modal();
    const y = t.blur, A = e.persistent?.() ?? [], P = (D, Z) => D === m && !!Z && "clientX" in Z && pn(
      { x: Z.clientX, y: Z.clientY },
      m.getBoundingClientRect()
    ), B = V() ?? (!F && v?.isConnected ? v : void 0);
    (B || !F) && (R = []);
    for (let D = B ?? null; D && D !== m.ownerDocument.body; D = D.parentElement)
      R.push({
        node: D,
        next: D.nextElementSibling,
        previous: D.previousElementSibling
      });
    const $ = {
      parent: e.parent?.() ?? (F && st(F)),
      active: () => o.get().open,
      exiting: () => !o.get().open && o.get().mounted,
      modal: d.consumeOutsidePress,
      blocking: typeof t.blocking == "function" ? t.blocking(d) : t.blocking,
      outsidePress: t.outsidePress,
      shield: t.shield,
      component: e.owner?.component,
      id: e.owner?.id,
      el: m,
      contains: (D, Z) => m.contains(D) && !P(D, Z) || A.some((fe) => fe.contains(D)) || (e.contains ? e.contains(D, Z) : !!e.trigger()?.contains(D)),
      overBackdrop: (D, Z) => !!i?.backdrop && !pn({ x: D, y: Z }, i.backdrop.getBoundingClientRect()) && pn({ x: D, y: Z }, m.getBoundingClientRect()),
      returnTarget: J,
      onOutsidePress: (D) => {
        const Z = D.composedPath()[0];
        e.close("outside-press", {
          event: D,
          focus: Ll({
            type: D.type,
            focusable: !!Z?.closest?.(Vl),
            consumed: d.consumeOutsidePress
          })
        });
      },
      onEscape: (D) => {
        D.preventDefault(), e.onEscape ? e.onEscape(D) : e.close("escape-key", { event: D, focus: !0 });
      },
      onBlur: y === "never" ? void 0 : y === "always" ? (D) => e.close("window-blur", { event: D, focus: !1 }) : (
        // A click into an iframe never reaches the page.
        ((D) => setTimeout(() => {
          const Z = pr(m) ?? m.ownerDocument.activeElement;
          Z?.tagName === "IFRAME" && !m.contains(Z) && e.close("focus-out", { event: D, focus: !1 });
        }))
      )
    };
    a = $, gr.set($, [m, ...q ? [q] : []]), O.push(ll($)), br.set($, {
      inside: (D) => D.contains(m) || !!F && D.contains(F),
      again: () => {
        const D = ae();
        ie();
        for (const Z of [Y, q])
          try {
            Z?.hidePopover();
          } catch {
          }
        ne(), D && D !== ae() && D.focus({ preventScroll: !0 });
      }
    }), d.inertAndLock && Dt.add($);
    for (const D of [e.onShow, k.onShow]) {
      const Z = D?.($);
      Z && O.push(Z);
    }
    let z, H, K;
    const te = () => {
      const D = [
        m,
        ...i?.backdrop ? [i.backdrop] : [],
        ...A
      ];
      F && t.keepTrigger && D.push(F);
      for (const fe of Pt())
        fe !== $ && yr(fe, $) && D.push(...gr.get(fe) ?? []);
      z = ul(m.ownerDocument, m);
      const Z = xl(D);
      $.keep = Z.keep, c = H = Z;
    }, Q = () => {
      K?.(), H?.(), z?.(), c === H && (c = void 0), H = z = $.keep = void 0;
    };
    d.inertAndLock && (K = aa(() => {
      if (K = void 0, !o.get().open)
        return;
      const D = ae();
      te(), n() === "trap" && D && !Ct(D) && (p = !0, ee(k.initialFocus));
    })), T = () => {
      const D = e.modal();
      $.modal = D.consumeOutsidePress, $.blocking = typeof t.blocking == "function" ? t.blocking(D) : t.blocking, D.inertAndLock ? Dt.add($) : Dt.delete($), D.inertAndLock && !d.inertAndLock && o.get().open ? te() : !D.inertAndLock && d.inertAndLock && Q(), d = D;
    }, O.push(Q, () => T = void 0);
    const oe = new Set(Pt());
    for (let D = $.parent; D; D = D.parent)
      oe.add(D);
    oe.delete($);
    for (const D of oe)
      if (D.keep && yr($, D))
        for (const Z of [m, ...q ? [q] : []])
          O.push(D.keep(Z));
    if (n() === "flow" && t.dismissOnFocusLoss) {
      let D;
      O.push(
        G(
          m.ownerDocument,
          "mousedown",
          (Z) => {
            D = Z, setTimeout(() => {
              D === Z && (D = void 0);
            });
          },
          { capture: !0 }
        ),
        G(m.ownerDocument, "focusin", (Z) => {
          const fe = pr(m) ?? Z.target;
          !o.get().open || sr($, fe) || D && $.contains(fe, D) || e.close("focus-out", { event: Z, focus: !1 });
        })
      );
    }
    if (O.push(Ol(m, () => n() === "trap")), t.closeWatcher) {
      const D = zl(
        (Z) => e.close("back", { event: Z, focus: !0 })
      );
      D && (l = D, O.push(() => {
        D(), l === D && (l = void 0);
      }));
    }
    const ue = (D) => {
      const Z = D.target, fe = D.submitter;
      (fe?.getAttribute("formmethod") ?? Z.getAttribute("method"))?.toLowerCase() !== "dialog" || st(Z) !== $ || (D.preventDefault(), e.close("close-press", {
        event: D,
        focus: !0,
        returnValue: fe?.value || void 0
      }));
    };
    m.addEventListener("submit", ue), O.push(() => m.removeEventListener("submit", ue)), o.get().open && !p && n() === "trap" && fn() && (p = !0);
    for (const D of Pt()) {
      const Z = br.get(D);
      D !== $ && Z?.inside(m) && Z.again();
    }
    return queueMicrotask(() => ee(k.initialFocus)), () => {
      if (O.forEach((D) => D()), a === $ && (a = void 0), !o.get().mounted && !k.inline)
        try {
          Y.hidePopover();
        } catch {
        }
    };
  }
  function ne() {
    if (!r || i)
      return;
    const { el: m, config: k } = r;
    i = { el: m, cleanup: () => {
    }, backdrop: k.backdrop?.() }, i.cleanup = re(m, k);
  }
  function le(m, k = !1) {
    if (m.removeAttribute("hidden"), k)
      return je(m);
    m.setAttribute("popover", "manual");
    try {
      m.showPopover();
    } catch {
    }
    return !zt() && !m.style.zIndex && (m.style.zIndex = "2147483000"), je(m);
  }
  function de(m) {
    if (!o.get().mounted)
      try {
        m.hidePopover();
      } catch {
      }
  }
  function ie() {
    if (!i)
      return;
    const { cleanup: m } = i;
    i = void 0, m();
  }
  function he(m) {
    if (m.key === "Escape" && a)
      return cl(a, m);
    const k = i?.el;
    if (m.key !== "Tab" || !k)
      return;
    const O = n();
    if (O === "native")
      return;
    if (O === "close")
      return e.close("focus-out", { event: m, focus: !1 });
    const F = Ie(k), Y = Ln(k), q = Y[0], d = Y.at(-1), y = ae(), A = !q || y === q || y === k, P = !d || y === d, B = O === "trap" ? rc(F, k) : [];
    if (B.length) {
      const z = [...B, ...F.filter((ue) => !B.includes(ue))], H = z.indexOf(y), K = y === k ? z.at(m.shiftKey ? -1 : 0) : z.at((H + (m.shiftKey ? -1 : 1)) % z.length), te = B.includes(y) || !!K && B.includes(K), Q = y?.shadowRoot, oe = !m.shiftKey && !!Q && Ie(Q).length > 0;
      if (y !== k && (H < 0 || !te || oe))
        return;
      m.preventDefault(), K?.focus({ preventScroll: !0 });
      return;
    }
    if (O === "trap") {
      if (m.shiftKey ? A : P) {
        m.preventDefault(), ((m.shiftKey ? d : q) ?? k).focus({
          preventScroll: !0
        });
        return;
      }
      const z = F.indexOf(y), H = z < 0 ? void 0 : F[z + (m.shiftKey ? -1 : 1)], K = H && !H.checked ? Mi(H) : [];
      K.some((te) => te.checked) && !K.includes(y) && (m.preventDefault(), H?.focus({ preventScroll: !0 }));
      return;
    }
    const $ = e.trigger();
    if ($) {
      if (m.shiftKey && A)
        m.preventDefault(), $.focus({ preventScroll: !0 });
      else if (!m.shiftKey && P) {
        const z = ic($, k);
        if (!z)
          return;
        m.preventDefault(), z.focus();
      }
    }
  }
  return {
    // Call from the content slot's `bind`. Content kept mounted binds while
    // closed and shows when the popup opens. Vue sets refs on a client-only
    // mount before the app is in the document, and a disconnected popup can't
    // be shown, so it waits for that.
    bind(m, k = {}) {
      let O = !1;
      const F = bo(m), Y = () => {
        r = { el: m, config: k }, o.get().mounted && (i && i.el !== m && ie(), ne());
      };
      return m.isConnected ? Y() : queueMicrotask(() => {
        !O && m.isConnected && Y();
      }), () => {
        O = !0;
        const q = e.finalFocus?.() ?? "trigger";
        if (F(), r?.el === m && (r = void 0, i?.el === m)) {
          const d = ae(), y = o.get().open && t.movesFocus && (!d || d === m.ownerDocument.body || De(m, d)), A = C;
          if (ie(), y) {
            const P = g;
            g = void 0, queueMicrotask(() => {
              !r && !m.isConnected && fn() && X(m, A, !0, P, q);
            });
          }
        }
      };
    },
    // Call from the content's keydown, for keys from this popup only.
    keydown: he,
    // Call from the trigger's keydown. Tab from the trigger enters an open
    // flowing popup, even when it renders somewhere else in the document.
    triggerKeydown(m) {
      const k = i?.el;
      m.key !== "Tab" || m.shiftKey || !k || !o.get().open || n() === "flow" && (m.preventDefault(), (Ln(k)[0] ?? k).focus({ preventScroll: !0 }));
    },
    // Call before opening, with how and from what event.
    opening(m, k) {
      u = m, b = k?.type === "pointerdown", S = k?.type === "keydown";
    },
    opener: () => u,
    // For the popup's control only: hears every open and close first, from any
    // source, and returns why a close happened. A second call replaces the first.
    observe(m) {
      j = m;
    },
    // Asks the component to close, returning focus, like a sheet swiped away.
    requestClose: (m, k) => e.close(m, { event: k, focus: !0 }),
    // Where focus goes on the next close. Reset after every close, and on open.
    returnFocus(m) {
      h = m;
    },
    // Runs the component's initial focus now, like when a controller asks an open popup.
    initialFocus: ee,
    // Places the shown popup again now, without animating, like once its size is known.
    place: () => I?.(),
    // Checks the shown popup's placement without starting it over, like when
    // its arrow binds late, so an animation it runs goes on.
    checkPlacement: () => _?.(),
    // Applies `modal` again while shown, after it changed, like a sheet
    // crossing the snap point above which it's modal. Focus doesn't move.
    updateModal: () => T?.(),
    layer: () => a,
    element: () => i?.el,
    // For a component whose state the layer reads through a lens, which
    // derives `mounted` with a controlled `open` itself.
    mountedAs: w,
    // Call from a backdrop's `bind`. A backdrop that binds after its popup
    // has shown goes into the top layer, and the popup goes back above it.
    // Returns a cleanup.
    backdrop(m) {
      if (!i || i.backdrop === m)
        return () => {
        };
      const { el: k } = i, O = r?.config.host?.() ?? k, F = !!r?.config.inline;
      i.backdrop = m;
      const Y = le(m, F), q = ae();
      if (!F)
        try {
          O.hidePopover(), O.showPopover();
        } catch {
        }
      q && q !== ae() && q.focus({ preventScroll: !0 });
      const d = a?.keep?.(m);
      return () => {
        d?.(), Y(), i?.backdrop === m && (i.backdrop = void 0), de(m);
      };
    }
  };
}
var hn = /* @__PURE__ */ new WeakMap();
function zi(e, t) {
  const n = hn.get(e);
  if (n)
    return void n.push(t);
  const o = [t];
  hn.set(e, o), queueMicrotask(() => {
    hn.delete(e);
    const r = {};
    for (const i of o)
      i(r);
    e.set(r);
  });
}
function Hi(e, t, { now: n = !1 } = {}) {
  const o = (r) => n ? e.set({ [t]: r }) : zi(e, (i) => i[t] = r);
  return o(!0), () => o(!1);
}
function Yi(e, t) {
  zi(e, (n) => {
    n[t] === void 0 && e.get()[t] === null && (n[t] = !1);
  });
}
function Ae(e, t) {
  const n = [...e.parts()].filter(
    (o) => o.slot === t && !!o.el?.isConnected
  );
  return Nt(n).map(({ el: o, key: r, props: i }) => ({
    el: o,
    key: r,
    props: i
  }));
}
var Yl = "Loading", Kl = 1e3, Ki = /* @__PURE__ */ new WeakSet(), Ui = (e) => (Ki.add(e), e), Ul = (e) => !!e && typeof e.then == "function" && !Ki.has(e), Xi = /* @__PURE__ */ Symbol("canceled action");
function _i(e, t, n) {
  const o = (a) => {
    n.failed(a);
  }, r = () => co(t, n.done);
  let i;
  try {
    i = e({ source: t });
  } catch (a) {
    return o(a);
  }
  if (i !== Xi) {
    if (!Ul(i))
      return r();
    n.pending(!0), i.then(
      () => {
        n.pending(!1), r();
      },
      (a) => {
        n.pending(!1), o(a);
      }
    );
  }
}
function Zi(e, t) {
  const n = () => {
    const a = e.options().pendingAnnouncement ?? Yl;
    Promise.resolve().then(() => Au).then(
      ({ announce: s }) => r && s(a),
      () => {
      }
    );
  };
  let o, r = !1;
  const i = e.store.subscribe(() => {
    const a = t();
    a !== r && (r = a, clearTimeout(o), a && (o = setTimeout(n, Kl)));
  });
  e.onDestroy(() => {
    r = !1, clearTimeout(o), i();
  });
}
function vr(e, t) {
  return Ui(
    Promise.resolve({
      reason: e,
      source: bt(e, t)
    })
  );
}
function Xl(e) {
  const { popup: t, store: n, rules: o = {} } = e, r = "imperative", i = "trigger-press";
  let a, s, c;
  t.observe((h) => {
    const v = h ? void 0 : s ?? { reason: r, source: "programmatic" };
    if (s = void 0, !!v)
      return a?.resolve(v), a = void 0, v;
  }), e.onDestroy(() => {
    a?.resolve({ reason: "unmount", source: "programmatic" }), a = void 0;
  });
  function l(h) {
    if (!a) {
      let v;
      a = { promise: Ui(
        new Promise((M) => v = M)
      ), resolve: v };
    }
    if (h && !h.aborted) {
      const v = () => t.requestClose("imperative");
      h.addEventListener("abort", v, { once: !0 }), a.promise.then(() => h.removeEventListener("abort", v));
    }
    return a.promise;
  }
  function u(h = {}, v) {
    return p(h, v).result;
  }
  function p(h, v) {
    const { event: g, signal: M } = h;
    if (M?.aborted)
      return { opened: !1, result: vr(r) };
    const C = h.reason ?? (g ? i : r), R = v ?? C, V = { ...h, reason: R, payloadReason: C };
    let I = !1;
    const _ = (T = h.by ?? "imperative") => {
      c = h.anchor;
      const j = e.payload?.opening(
        h.trigger,
        h.payload,
        {
          reason: C,
          event: g
        }
      );
      return t.opening(T, g), I = e.change(!0, { reason: R, event: g }), I || j?.(), I;
    };
    return n.get().open ? (t.opener() === "hover" && h.by !== "hover" && t.opening(h.by ?? "imperative", g), h.trigger === void 0 && e.payload?.reopening(h, { reason: C }) && h.anchor && (c = h.anchor), o.reopen?.(V, _), { opened: I, result: l(M) }) : (o.open ? o.open(V, _) : _(), {
      opened: I,
      result: I ? l(M) : vr(R, g)
    });
  }
  function f(h = {}) {
    if (!n.get().open)
      return !1;
    const { event: v, returnValue: g } = h, M = h.reason ?? r;
    if (e.dismissal && !e.dismissal.allows(M, v))
      return !1;
    let C = !1;
    const R = () => {
      s = { reason: M, source: bt(M, v), returnValue: g }, t.returnFocus(h.focus ?? e.returnFocus ?? !0);
      const V = e.change(!1, {
        reason: M,
        event: v,
        ...g !== void 0 && { returnValue: g }
      });
      return V || (t.returnFocus(!0), s = void 0), C = V, V;
    };
    return o.close ? o.close({ ...h, reason: M }, R) : R(), C;
  }
  function b({
    trigger: h,
    payload: v,
    anchor: g,
    reason: M,
    event: C
  }) {
    c = g, e.payload?.handOver(h, v, { reason: M, event: C });
  }
  const S = (h, v) => p(
    { reason: r, event: v },
    h
  ).opened;
  return {
    // The controller's methods. Components add `focus` and `getPayload` themselves, so lists don't expose a payload.
    api: {
      isOpen: () => n.get().open,
      setOpen: (h, { reason: v, event: g } = {}) => h ? S(v, g) : f({ reason: v, event: g }),
      // An app's event is no trigger's, so the reason stays "imperative" unless it names one.
      open: (h = {}) => u({ ...h, reason: h.reason ?? r }),
      close: ({
        reason: h,
        event: v,
        returnValue: g
      } = {}) => f({ reason: h, event: v, returnValue: g }),
      toggle: ({ reason: h, event: v } = {}) => n.get().open ? f({ reason: h, event: v }) : S(h, v)
    },
    show: u,
    attempt: p,
    hide: f,
    takeOver: b,
    // The next close, for an `open()` that opened the popup its own way.
    result: l,
    // A controller's or a take-over's anchor. The component falls back to its own.
    anchor: () => c
  };
}
function _l(e, t) {
  const n = e, { store: o, element: r, options: i } = n, { preset: a } = t, s = t.slot ?? "content", c = t.trigger ?? "trigger", l = po(n), u = (W) => W !== void 0 && n.props(s, W) || Ae(n, s)[0]?.props || n.props(s) || {}, p = () => {
    if (g?.trigger)
      return g.trigger();
    const W = o.get().trigger;
    return W !== null && r(c, W) || r(c);
  };
  let f = null, b;
  const S = () => {
    const W = o.get().trigger;
    if (g?.trigger || W === null || W === f)
      return p();
    const X = b ?? Ae(n, c).length <= 1;
    return r(c, W) ?? (X ? r(c) : void 0);
  };
  let h = o.get().open;
  o.subscribe(() => {
    const { open: W, trigger: X } = o.get();
    W !== h && (h = W, W && (f = X !== null && !r(c, X) ? X : null, b = Ae(n, c).length <= 1));
  });
  const v = {
    label: n.label,
    role: t.role ?? a.role,
    store: o,
    options: i,
    onOptions: n.onOptions,
    onDestroy: n.onDestroy,
    element: r,
    parts: n.parts,
    preset: a,
    // The layer and the steps are made last, since they call the features,
    // which reach them through these once something happens.
    get popup() {
      return E;
    },
    get control() {
      return L;
    },
    triggerElement: p,
    triggerSlot: c,
    triggerDisabled: (W) => !!n.props(c, W)?.disabled,
    contentProps: u
  }, g = v.rules = t.rules?.(v), M = a.dismissal?.(i, g), C = a.presentation?.(v, M), R = a.press?.(v), V = a.group?.(v), I = a.hover?.(v, V), _ = a.focus?.(v), T = a.triggerName?.(v);
  a.resetStyles?.prepare(n.label, s), a.placement?.prepare();
  function j(W, X) {
    if (a.modal !== void 0)
      return {
        modal: W.modal ?? (X.presentation === "sheet" ? !0 : a.modal)
      };
  }
  function x() {
    const W = j(i(), o.get());
    W && o.set(W);
  }
  function w(W, X) {
    g?.dismiss ? g.dismiss(W, X) : L.hide({ reason: W, ...X });
  }
  const E = Hl({
    ...t.behavior,
    preset: a.behavior,
    position: a.placement?.position,
    owner: { component: n.label, id: n.id },
    store: o,
    trigger: p,
    returnTrigger: S,
    contains: (W, X) => g?.contains ? g.contains(W, X) : !!p()?.contains(W) || !!R?.contains(W, X),
    close: w,
    modal: () => g?.modal?.() ?? Tl(o.get().modal),
    parent: () => g?.parent?.(),
    persistent: () => g?.persistent?.() ?? [],
    finalFocus: () => u().finalFocus,
    onEscape: (W) => g?.onEscape ? g.onEscape(W) : w("escape-key", { event: W, focus: !0 }),
    onShow: (W) => g?.onShow?.(W),
    onOpenChange(W, X) {
      if (g?.onOpenChange?.(W, X), V?.change(W), W) {
        C?.open(), x();
        return;
      }
      I?.clear(), _?.clear();
    },
    onOpenChangeComplete(W, X) {
      g?.onOpenChangeComplete?.(W, X), i().onOpenChangeComplete?.(W);
    }
  }), L = Xl({
    dismissal: M,
    popup: E,
    store: o,
    payload: a.payload?.(
      o,
      (W, X) => l("payload", W, X)
    ),
    change: (W, X) => l("open", W, { ...X, ...g?.details?.() }),
    onDestroy: n.onDestroy,
    // Read on every close, once the rules exist.
    get returnFocus() {
      return g?.returnFocus;
    },
    rules: {
      // A pending hover open or close never fires once something else opens it.
      open(W, X) {
        I?.clear(), V?.opening(W.event), g?.open ? g.open(W, X) : X();
      },
      // Another trigger that shares the open popup takes it over, with its payload.
      reopen(W) {
        if (I?.clear(), g?.reopen)
          return g.reopen(W);
        const { trigger: X, payload: ee, payloadReason: re, event: ne } = W;
        X !== void 0 && X !== o.get().trigger && L.takeOver({ trigger: X, payload: ee, reason: re, event: ne });
      },
      close: (W, X) => g?.close ? g.close(W, X) : X()
    }
  });
  x(), Jt(
    n,
    ["modal"],
    (W, X, ee) => j(ee, { ...X, ...W })
  );
  let N = o.get().modal;
  o.subscribe(() => {
    const { modal: W } = o.get();
    W !== N && (N = W, E.updateModal());
  });
  const U = {
    dismissal: M,
    presentation: C,
    press: R,
    group: V,
    hover: I,
    focus: _,
    triggerName: T,
    rules: g
  };
  return {
    ...{
      ...L.api,
      getPayload: () => o.get().payload,
      focus: () => p()?.focus()
    },
    // Internal. Used by parts and adapters: the core the features share, with
    // them and what the parts call.
    internal: Object.assign(v, U)
  };
}
function Gi(e, t = {}) {
  const n = () => e().dismissible !== !1, o = (r, i) => e().onDismissAttempt?.({
    reason: r,
    event: i
  });
  return {
    allows(r, i) {
      const a = t.refusal?.(r) ?? (yi(r) && !n() ? "attempt" : void 0);
      return a ? (a === "attempt" && r !== "focus-out" && r !== "window-blur" && (o(r, i), t.refused?.(r)), !1) : !0;
    },
    sheet: {
      dismissible: n,
      onDismissAttempt: (r) => o("swipe", r)
    }
  };
}
function Zl(e, t = !1) {
  return e === "start" ? t ? "right" : "left" : e === "end" ? t ? "left" : "right" : e;
}
var Gl = [
  ["button", "button"],
  ["a[href]", "link"],
  ["input[type=checkbox][switch]", "switch"],
  ["input[type=checkbox]", "checkbox"],
  ["input[type=radio]", "radio"],
  ["input[type=range]", "slider"],
  ["dialog", "dialog"],
  ["h1, h2, h3, h4, h5, h6", "heading"]
], Jl = /* @__PURE__ */ new Set([
  "button",
  "cell",
  "checkbox",
  "columnheader",
  "gridcell",
  "heading",
  "link",
  "menuitem",
  "menuitemcheckbox",
  "menuitemradio",
  "option",
  "radio",
  "row",
  "rowheader",
  "switch",
  "tab",
  "treeitem"
]);
function Ql(e) {
  const t = e.getAttribute("role")?.trim().split(/\s+/)[0];
  return t || (Gl.find(([n]) => e.matches(n))?.[1] ?? "");
}
function wr(e) {
  if (e.hasAttribute("hidden") || e.getAttribute("aria-hidden") === "true")
    return !0;
  const t = e.ownerDocument.defaultView?.getComputedStyle(e);
  return t?.display === "none" || t?.visibility === "hidden";
}
function eu(e, t) {
  return e.getRootNode().getElementById?.(t) ?? null;
}
function Ji(e) {
  return (e.getAttribute("aria-labelledby") ?? "").split(/\s+/).map((t) => t && eu(e, t)).filter((t) => !!t).map((t) => t.getAttribute("aria-label") ?? tn(t, !0)).join(" ");
}
function Qi(e) {
  return e.localName === "img" ? e.getAttribute("alt") ?? "" : e.localName !== "svg" ? "" : [...e.children].find((t) => t.localName === "title")?.textContent ?? "";
}
function tu(e, t, n) {
  if (e.matches("input, select, textarea"))
    return "";
  const o = !t && Ji(e) || e.getAttribute("aria-label")?.trim() || Qi(e);
  if (o)
    return ` ${o} `;
  if (e.localName === "svg")
    return "";
  const r = tn(e, t, n), i = e.getAttribute("title");
  return r || (i ? ` ${i} ` : "");
}
function tn(e, t = !1, n = wr(e)) {
  let o = "";
  for (const r of e.childNodes)
    r.nodeType === Node.TEXT_NODE ? o += r.nodeValue : r.nodeType === Node.ELEMENT_NODE && (n || !wr(r)) && (o += tu(r, t, n));
  return o;
}
var nu = (e) => e.replace(/\s+/g, " ").trim(), Nn = (e) => [...e.labels ?? []].map((t) => tn(t)).join(" "), es = [
  Ji,
  (e) => e.getAttribute("aria-label") ?? "",
  Nn,
  Qi,
  (e) => Jl.has(Ql(e)) ? tn(e) : "",
  (e) => e.getAttribute("title") ?? ""
];
[
  ...es.filter((e) => e !== Nn)
];
function ou(e, t) {
  for (const n of t) {
    const o = nu(n(e));
    if (o)
      return o;
  }
  return "";
}
function ru(e) {
  return ou(e, es);
}
function ts(e) {
  const { store: t, preset: n } = e;
  function o(r, i, a) {
    if (i.disabled)
      return;
    const s = Dl(a);
    if (!t.get().open)
      return e.control.show({
        event: a,
        by: s,
        reason: "trigger-press",
        trigger: r,
        payload: i.payload
      });
    const c = t.get().trigger;
    if (c !== null && c !== r)
      return e.control.takeOver({
        trigger: r,
        payload: i.payload,
        reason: "trigger-press",
        event: a
      });
    if (e.popup.opener() === "hover")
      return e.control.show({ event: a, by: s });
    e.control.hide({ reason: "trigger-press", event: a });
  }
  return {
    press: o,
    // Elements other than buttons need Enter and Space wired up. Says whether it took the key.
    keydown(r, i, a, s) {
      return i.tagName === "BUTTON" || r.key !== "Enter" && r.key !== " " ? !1 : (r.preventDefault(), o(a, s, r), !0);
    },
    // A press on another trigger takes the popup over instead of closing and
    // reopening it. Focus moving there still leaves it.
    contains: (r, i) => !!i && Ae(e, e.triggerSlot).some(
      ({ el: a, props: s }) => a.contains(r) && !s.disabled
    ),
    // Where focus goes on open: the content's `initialFocus`. `"auto"` picks
    // what the popup prefers, like a dialog's autofocused element, else the
    // first focusable element, else the content itself.
    initialFocus(r, i = "auto", a) {
      if (i !== "none")
        return i === "content" ? r : i === "auto" ? a?.() ?? Ln(r)[0] ?? r : typeof i == "function" ? i() ?? r : typeof i == "string" ? r.querySelector(i) ?? r : ce && i instanceof HTMLElement ? i : r;
    },
    // Named by its title, else its trigger, and described by its description.
    // Until the content binds, as on the server, the trigger names it: a title
    // may not render, and a missing one would leave it with no name at all.
    // Only a popup that can present as a sheet says how it presents.
    contentAttrs: (r, i, a) => ({
      "aria-labelledby": a ? r.titled ? `${i}-title` : `${i}-trigger` : void 0,
      "aria-describedby": r.described ? `${i}-description` : void 0,
      "aria-modal": (a === "dialog" || a === "alertdialog") && r.modal === !0 ? "true" : void 0,
      "data-presentation": n.presentation && r.presentation
    }),
    // A button that says what kind of popup it opens, and whether it's open.
    // Content without a role, like a navigation menu's panel, is no popup to name.
    triggerAttrs(r, i, a, s, c) {
      const l = c === "menu" || c === "listbox" ? c : c && "dialog";
      return {
        ...Rl(r, i, l ?? "", a),
        "aria-haspopup": l,
        type: "button",
        ...jl(s)
      };
    }
  };
}
var iu = (e) => e && ru(e) || void 0;
function ns(e) {
  return {
    // Only a dialog that makes the page inert is modal to assistive
    // technology. One that only traps focus leaves the page usable.
    contentAttrs: (t, n) => ({
      "aria-labelledby": t.titled !== !1 ? `${n}-title` : void 0,
      "aria-label": t.titled === !1 ? iu(e.triggerElement()) : void 0,
      "aria-modal": t.modal === !0 ? "true" : void 0
    })
  };
}
var kr = /* @__PURE__ */ new Map(), os = {
  // Written ahead of the first open, once the instance is kept, so never on
  // a server, from the names the parts' `data-slot` has unless the primitive
  // has a `label`. Binding writes each part's own anyway.
  prepare(e, t) {
    const n = `${e}-${t}`, o = kr.get(n) ?? [
      `[data-slot="${n}"]`,
      `[data-slot="${e}-backdrop"]`
    ];
    kr.set(n, o), lo(() => ql(o));
  },
  bind(e) {
    yo(e.ownerDocument, [
      `[data-slot="${e.getAttribute("data-slot")}"]`
    ]);
  }
};
function rs(e, t) {
  return {
    // Call before an open fires `onOpenChange`, so it reads the new payload.
    // Returns what puts the trigger and payload back, for an open that was canceled.
    opening(n, o, r) {
      const i = {
        trigger: e.get().trigger,
        payload: e.get().payload
      };
      return n !== void 0 && e.set({ trigger: n }), t(o, r), () => e.set(i);
    },
    // Another trigger takes the open popup over, with its own payload.
    handOver(n, o, r) {
      e.set({ trigger: n }), t(o, r);
    },
    // A controller opens the popup while it's open. A payload it passes
    // replaces the current one, like a handover, and the trigger key stays, as
    // when a controller opens it closed. Without a payload nothing changes.
    // Returns whether the payload changed, so the caller can move its anchor too.
    reopening(n, o) {
      return "payload" in n && t(n.payload, o);
    }
  };
}
var is, xr = () => is ??= Promise.resolve().then(() => Op), Sr = (e) => ce && matchMedia(e).matches;
function su(e, t, n, o, r) {
  const i = () => {
    const c = n(), l = c === "auto" && Sr("(max-width: 640px) and (pointer: coarse)");
    return c === "sheet" || l ? "sheet" : o;
  }, a = () => e.set({ presentation: i() }), s = n();
  return s === "sheet" && a(), ce && !is && (s === "sheet" || s === "auto" && Sr("(pointer: coarse)")) && (window.requestIdleCallback ?? setTimeout)(
    () => xr().then((c) => c.prepareVariables())
  ), {
    open: a,
    /** How it would present if it opened now. */
    resolve: i,
    bind(c, l) {
      const u = t();
      if (n() === "auto" && u.opener() === "initial" && e.get().open && queueMicrotask(a), e.get().presentation !== "sheet")
        return u.bind(c, l);
      let p, f = !1;
      const b = () => c.hidden || (c.hidden = !0), S = new MutationObserver(b), h = (g) => {
        S.disconnect(), f || (p = g());
      };
      xr().then(
        ({ presentSheet: g }) => h(
          () => g(c, u, { ...r?.sheet, ...l })
        ),
        () => h(() => u.bind(c, l))
      ), b(), S.observe(c, { attributeFilter: ["hidden"] });
      const v = bo(c);
      return () => {
        f = !0, S.disconnect(), v(), p?.();
      };
    }
  };
}
function au(e, t) {
  const n = e.preset.behavior === "dialog";
  return n && e.store.set({ presentation: "dialog" }), su(
    e.store,
    () => e.popup,
    () => e.rules?.presentation ? e.rules.presentation() : e.options().presentation,
    n ? "dialog" : "popover",
    t
  );
}
var cu = {
  payload: rs,
  behavior: "dialog",
  role: "dialog",
  dismissal: Gi,
  modal: !0,
  presentation: au,
  press: ts,
  triggerName: ns,
  resetStyles: os
}, lu = {
  payload: rs,
  behavior: "dialog",
  role: "alertdialog",
  dismissal: Gi,
  press: ts,
  triggerName: ns,
  resetStyles: os
}, mn = /* @__PURE__ */ new Set();
function uu(e, t) {
  if (mn.has(e))
    return t();
  mn.add(e);
  try {
    t();
  } finally {
    mn.delete(e);
  }
}
var du = /* @__PURE__ */ new WeakMap(), Ft = /* @__PURE__ */ new WeakMap();
function fu(e, t) {
  return Ft.set(e, t), () => {
    Ft.get(e) === t && Ft.delete(e);
  };
}
function pu(e) {
  const t = Ft.get(e);
  t ? t() : e.focus();
}
var gn = /* @__PURE__ */ new WeakSet();
function hu(e, t) {
  const n = t ?? e.ownerDocument;
  gn.has(n) || (gn.add(n), setTimeout(() => gn.delete(n)), pu(e));
}
function mu(e, t, n) {
  du.set(e, { internals: t, bind: n });
}
var gu = /* @__PURE__ */ new Set();
function ss(e) {
  gu.forEach((t) => t(e));
}
function bu(e) {
  for (let t = e.parentElement; t; t = t.parentElement) {
    if (!(t instanceof HTMLFieldSetElement) || !t.disabled)
      continue;
    if (!t.querySelector(":scope > legend")?.contains(e))
      return !0;
  }
  return !1;
}
var Vn = /* @__PURE__ */ new WeakMap();
function yu(e, t) {
  let n, o, r = !0;
  const i = () => {
    if (o) {
      o.disconnect();
      for (let c = e.parentElement; c?.closest("fieldset"); c = c.parentElement)
        o.observe(c, {
          childList: !0,
          attributeFilter: ["disabled"]
        });
    }
    const s = bu(e);
    s !== n && t(n = s);
  }, a = () => {
    r && (typeof MutationObserver < "u" && (o = new MutationObserver(i)), i(), Vn.set(e, i));
  };
  return e.isConnected ? a() : queueMicrotask(a), () => {
    r = !1, o?.disconnect(), Vn.delete(e);
  };
}
var vu = (e) => Vn.get(e)?.(), ke = (e) => e.disabled || e.formDisabled, wu = (e, t) => yu(e, (n) => t.set({ formDisabled: n })), ku = 0;
function xu(e) {
  const t = [], n = e.closest("label");
  return n?.control === e && t.push(n), e.id && e.getRootNode().querySelectorAll(`label[for="${CSS.escape(e.id)}"]`).forEach((r) => {
    r !== n && r.control === e && t.push(r);
  }), t.sort(Ai);
}
function Su(e, t, n = e) {
  let o;
  const r = () => {
    const i = e.getAttribute("aria-labelledby");
    if (e.hasAttribute("aria-label") || i !== null && i !== o)
      return;
    const a = t();
    for (const c of a)
      c.id || (c.id = `ui-sdk-label-${++ku}`);
    const s = a.map((c) => c.id).join(" ");
    if (!s) {
      o !== void 0 && e.removeAttribute("aria-labelledby"), o = void 0;
      return;
    }
    o = s, i !== s && e.setAttribute("aria-labelledby", s);
  };
  return queueMicrotask(r), n.addEventListener("focusin", r), () => n.removeEventListener("focusin", r);
}
var Ar = /* @__PURE__ */ new WeakMap(), Er = {};
function Bn(e, t) {
  let n = Ar.get(e);
  n || Ar.set(e, n = {});
  const o = n[t];
  if (o?.isConnected)
    return o;
  const r = e.createElement("div");
  return r.setAttribute("role", t === "assertive" ? "alert" : "status"), r.setAttribute("aria-live", t), r.setAttribute("aria-atomic", "true"), r.setAttribute(
    "data-ui-sdk-announcer",
    t === "assertive" ? "assertive" : ""
  ), r.style.cssText = "position:fixed;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap", e.body.append(r), n[t] = r, r;
}
function as(e) {
  e.body && (Bn(e, "polite"), Bn(e, "assertive"));
}
function cs(e, {
  priority: t = "polite",
  doc: n = typeof document > "u" ? void 0 : document
} = {}) {
  if (!e || !n?.body)
    return;
  const o = Bn(n, t);
  o.textContent = "", clearTimeout(Er[t]), Er[t] = setTimeout(() => {
    o.textContent = e;
  }, 100);
}
const Au = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  announce: cs,
  prepareAnnouncements: as
}, Symbol.toStringTag, { value: "Module" }));
function Eu(e, t, n) {
  ls.add(t);
  const o = e.ownerDocument.defaultView ?? window, r = t.pointerId;
  let i = 0, a = !1;
  const s = {
    x: 0,
    y: 0,
    movementX: 0,
    movementY: 0,
    locked: !1,
    event: t
  };
  let c = t.clientX, l = t.clientY, u = !n.threshold && !n.onStart, p = !1;
  const f = () => {
    try {
      e.setPointerCapture(r);
    } catch {
    }
  };
  n.threshold || f();
  const b = () => e.ownerDocument.pointerLockElement === e, S = () => {
    i = 0, a && (a = !1, n.onMove(s), s.movementX = 0, s.movementY = 0);
  }, h = (I) => {
    if (I.pointerId !== r)
      return;
    if (I.pointerType === "mouse" && I.buttons === 0)
      return V(I, !1);
    if (!u) {
      const T = n.threshold ?? 0, j = Math.abs(I.clientX - t.clientX), x = Math.abs(I.clientY - t.clientY);
      if (T && j < T && x < T)
        return;
      if (u = !0, n.onStart?.(I) === !1)
        return R();
      T && f(), n.cancelOnEscape && e.ownerDocument.addEventListener("keydown", M, !0);
    }
    !p && us(I.clientX - t.clientX, I.clientY - t.clientY) && (p = !0, n.lock && t.pointerType === "mouse" && Ou(e));
    const _ = b();
    s.movementX += _ ? I.movementX : I.clientX - c, s.movementY += _ ? I.movementY : I.clientY - l, s.x = c = I.clientX, s.y = l = I.clientY, s.locked = _, s.event = I, a = !0, i ||= o.requestAnimationFrame(S);
  }, v = (I) => {
    I.pointerId === r && (p && Yt(e.ownerDocument), V(I, !1));
  }, g = (I) => {
    I.pointerId === r && V(I, !0);
  }, M = (I) => {
    I.key === "Escape" && (I.preventDefault(), I.stopPropagation(), p && Yt(e.ownerDocument, !0, r), V(s.event, !0));
  }, C = [
    ["pointermove", h],
    ["pointerup", v],
    ["pointercancel", g]
  ];
  for (const [I, _] of C)
    e.ownerDocument.addEventListener(I, _);
  u && n.cancelOnEscape && e.ownerDocument.addEventListener("keydown", M, !0);
  function R() {
    i && o.cancelAnimationFrame(i), i = 0;
    for (const [I, _] of C)
      e.ownerDocument.removeEventListener(I, _);
    e.ownerDocument.removeEventListener("keydown", M, !0), e.hasPointerCapture?.(r) && e.releasePointerCapture(r), b() && e.ownerDocument.exitPointerLock();
  }
  function V(I, _) {
    S(), R(), n.onEnd(I, _);
  }
  return R;
}
var ls = /* @__PURE__ */ new WeakSet(), bn = (e) => ls.has(e), Mu = (e) => !e.isPrimary && e.pointerType !== "mouse" && e.pointerType !== "";
function Pu(e) {
  let t;
  e?.(() => t?.cancel());
  const n = {
    /**
     * Whether a press can start a drag now. Check it first, before the
     * component's own guards: ending a stale drag can change what they read.
     */
    accepts(o) {
      return o.button !== 0 || Mu(o) || o.defaultPrevented ? !1 : (t && t.down !== o && t.down.pointerType === o.pointerType && t.cancel(), !t);
    },
    /** Follows the press, like `bindDrag`, as this component's one drag. */
    start(o, r, i) {
      const a = () => {
        t === l && (t = void 0);
      }, s = i.onStart, c = Eu(o, r, {
        ...i,
        // A drag that can't start leaves the way clear for the next press.
        onStart: s && ((u) => {
          const p = s(u);
          return p === !1 && a(), p;
        }),
        onEnd(u, p) {
          a(), i.onEnd(u, p);
        }
      }), l = {
        down: r,
        cancel() {
          a(), c(), i.onEnd(r, !0);
        }
      };
      t = l;
    },
    /**
     * Waits for the press to move until `pick` decides: `undefined` to keep
     * waiting, `false` to let it go, like a scroll, or `true` to follow it from
     * that move, like `start`. The pointer isn't captured while it waits, so
     * a press that lifts first stays a click, and `onTap` hears it.
     */
    startOnMove(o, r, {
      pick: i,
      onTap: a,
      ...s
    }) {
      const c = o.ownerDocument, l = (b) => b.pointerId === r.pointerId, u = () => {
        p.forEach((b) => b()), t === f && (t = void 0);
      }, p = [
        G(c, "pointermove", (b) => {
          if (!l(b))
            return;
          const S = i(b);
          S !== void 0 && (u(), S && n.start(o, b, {
            ...s,
            onEnd(h, v) {
              const g = (M) => us(h.clientX - M.clientX, h.clientY - M.clientY);
              !v && g(r) && !g(b) && Yt(c), s.onEnd(h, v);
            }
          }));
        }),
        G(c, "pointerup", (b) => {
          l(b) && (u(), a?.(b));
        }),
        G(c, "pointercancel", (b) => l(b) && u())
      ], f = { down: r, cancel: u };
      t = f;
    },
    /** Ends the running drag, if any, as canceled. */
    cancel: () => t?.cancel()
  };
  return n;
}
var Mr = 3;
function us(e, t) {
  return Math.abs(e) >= Mr || Math.abs(t) >= Mr;
}
function Ou(e) {
  if (typeof e.requestPointerLock == "function")
    try {
      const t = e.requestPointerLock();
      t instanceof Promise && t.catch(() => {
      });
    } catch {
    }
}
function Yt(e, t = !1, n) {
  const o = e.defaultView ?? window, r = (l) => n === void 0 || !("pointerId" in l) || l.pointerId === n, i = (l) => {
    r(l) && (l.preventDefault(), l.stopPropagation(), e.removeEventListener("click", i, !0));
  }, a = () => {
    e.removeEventListener("click", i, !0), e.removeEventListener("pointerdown", s, !0), e.removeEventListener("pointerup", c, !0), e.removeEventListener("pointercancel", c, !0);
  }, s = (l) => r(l) && a(), c = (l) => r(l) && o.setTimeout(a);
  if (e.addEventListener("click", i, !0), e.addEventListener("pointerdown", s, !0), !t)
    return o.setTimeout(a);
  e.addEventListener("pointerup", c, !0), e.addEventListener("pointercancel", c, !0);
}
function Tu(e, t, n = () => !1, o = () => !1) {
  if (!e)
    return 0;
  const r = typeof e == "function" ? e() : e;
  if (!r || !r.isConnected)
    return null;
  if (n(r))
    return 1 / 0;
  const i = t(r);
  return i ? i.order ?? 0 : o(r) ? null : 0;
}
function Cu(e, t) {
  return e === null ? !1 : t === void 0 || e >= t;
}
function Du(e) {
  if (!e || !e.tagName)
    return !1;
  const t = e;
  if (t.isContentEditable || t.tagName === "TEXTAREA" || t.tagName === "SELECT")
    return !0;
  if (t.tagName !== "INPUT")
    return !1;
  const n = t.type;
  return !/^(button|checkbox|radio|submit|reset|range|color|file|image)$/.test(
    n
  );
}
var ot = (e) => (typeof e.keys == "function" ? e.keys() : e.keys) || void 0;
function Fu(e) {
  return ze(e, !0).split("+").sort().join("+");
}
function Lu() {
  const e = [], t = /* @__PURE__ */ new Set();
  let n = 0, o;
  function r() {
    return Pt().filter((c) => c.blocking).at(-1)?.order;
  }
  function i(c, l) {
    const { scope: u, when: p, layer: f } = c.options;
    if (u !== void 0 && !t.has(u) || p && !p())
      return null;
    const b = Tu(
      f,
      st,
      mo,
      El
    );
    return Cu(b, l) ? b : null;
  }
  function a(c) {
    if (c.defaultPrevented || so(c))
      return;
    let l, u;
    const p = qe();
    for (const f of e) {
      const b = ot(f);
      if (!b || c.repeat && !f.options.repeat || !Zc(c, b, p) || (l ??= {
        typing: Du(c.composedPath()[0]),
        blocking: r()
      }, l.typing && !f.options.allowInInput && !Gc(b)))
        continue;
      const S = i(f, l.blocking);
      S !== null && (!u || S > u.order || S === u.order && f.id > u.entry.id) && (u = { entry: f, order: S });
    }
    u && (c.preventDefault(), u.entry.handler(c));
  }
  function s() {
    o || !ce || (o = G(document, "keydown", a));
  }
  return {
    /**
     * Registers a shortcut, like `register("mod+k", openSearch)`. Keys are
     * `+`-separated: `mod` is Command on Apple platforms and Control elsewhere.
     * Returns a function that unregisters it.
     */
    register(c, l, u = {}) {
      typeof c == "string" && Fu(c);
      const p = { keys: c, handler: l, options: u, id: n++ };
      return e.push(p), s(), () => {
        const f = e.indexOf(p);
        f !== -1 && e.splice(f, 1), e.length || (o?.(), o = void 0);
      };
    },
    /** The shortcuts that would run now, oldest first, formatted for this platform. For a help screen. */
    list() {
      const c = ce ? r() : void 0, l = qe();
      return e.filter(
        (u) => !!ot(u) && i(u, c) !== null
      ).map((u) => ({
        keys: ot(u),
        hint: Ri(ot(u), l),
        ariaKeyshortcuts: ze(ot(u), l),
        description: u.options.description,
        scope: u.options.scope
      }));
    },
    /** Turns a named scope on or off. Shortcuts registered with that `scope` run only while it's on. */
    setScope(c, l) {
      l ? t.add(c) : t.delete(c);
    },
    /** Whether a named scope is on. */
    isScopeActive: (c) => t.has(c),
    /** Unregisters every shortcut and stops listening. */
    destroy() {
      e.length = 0, t.clear(), o?.(), o = void 0;
    }
  };
}
function $u(e, t, n) {
  return ds.register(e, t, n);
}
var ds = globalThis[/* @__PURE__ */ Symbol.for("ui-sdk.shortcuts@1")] ??= Lu();
function Pr(e, t) {
  return e ? Ri(e, t) : "";
}
function fs(e) {
  queueMicrotask(
    () => e.get().apple !== qe() && e.set({ apple: qe() })
  );
}
function Iu(e, t, n, o) {
  let r, i;
  const a = () => {
    const c = e() || void 0;
    c !== r && (i?.(), r = c, i = c ? ds.register(c, t, n) : void 0);
  };
  a();
  const s = o(a);
  return () => {
    s(), i?.();
  };
}
function Wu(e, t, n, { beside: o = !1 } = {}) {
  return Ae(e, t).find(
    (i) => i.el.contains(n) || o && !!n.parentElement?.contains(i.el)
  )?.props?.shortcut;
}
function Ru(e, t) {
  return e({
    props: { shortcut: "string" },
    state: (n, { props: o, api: r }) => ({
      text: Pr(o.shortcut ?? t(n, r), n.apple)
    }),
    attrs: () => ({ "aria-hidden": "true", translate: "no" }),
    bind(n, { store: o, api: r, props: i }) {
      if (fs(o), n.childNodes.length)
        return;
      const a = () => {
        const c = o.get();
        n.textContent = Pr(
          i.shortcut ?? t(c, r, n),
          c.apple
        );
      };
      a();
      const s = o.subscribe(a);
      return () => {
        s(), n.textContent = "";
      };
    }
  });
}
var ju = 0;
function Nu() {
  let e = [];
  const t = /* @__PURE__ */ new Set();
  let n = 0;
  const o = () => t.forEach((i) => i());
  function r(i) {
    const a = e.filter((s) => s.id !== i);
    a.length !== e.length && (e = a, o());
  }
  return {
    /**
     * Adds an overlay for the hosts to render. Returns its id; pass it to
     * `unmount()` once the overlay has finished closing. `rendered` says
     * whether something else already shows it, like a region the app placed,
     * so development builds don't warn about a missing host.
     */
    mount(i, a, s) {
      const c = `${i}-${++ju}`;
      return e = [...e, { id: c, type: i, data: a }], o(), c;
    },
    /** Removes an overlay. */
    unmount: r,
    /** The overlays to render, oldest first. The same array until something changes. */
    entries: () => e,
    /** Calls `listener` whenever an overlay is added or removed. Returns a function that stops it. */
    subscribe(i) {
      return t.add(i), () => {
        t.delete(i);
      };
    },
    /** Counts a host that renders this registry. Hosts call it while mounted. Returns a release. */
    attachHost() {
      n++;
      let i = !0;
      return () => {
        i && n--, i = !1;
      };
    },
    /** Whether a host is mounted to render the overlays. */
    hasHost: () => n > 0
  };
}
var Vu = globalThis[/* @__PURE__ */ Symbol.for("ui-sdk.overlays@1")] ??= Nu(), Bu = 0, qu = 0;
function zu(e) {
  return !e || typeof e != "object" || Object.getPrototypeOf(e) !== Object.prototype ? !1 : !("$$typeof" in e) && !("__v_isVNode" in e);
}
var ps = /* @__PURE__ */ new WeakMap();
function Or(e) {
  const t = ps.get(e);
  if (!t)
    throw new Error("Expected a toaster from createToaster().");
  return t;
}
function Hu({
  duration: e = 5e3,
  overlays: t = Vu
} = {}) {
  let n = [];
  const o = /* @__PURE__ */ new Set();
  let r = 0, i = !1;
  const a = () => o.forEach((h) => h());
  function s(h, v) {
    return { ...zu(h) ? h : { title: h }, ...v };
  }
  function c(h, v) {
    const g = h.type ?? v?.type ?? "default", M = !!v && g !== v.type;
    return {
      ...v,
      ...h,
      id: h.id ?? v?.id ?? `toast-${++Bu}`,
      type: g,
      duration: h.duration ?? (M ? void 0 : v?.duration) ?? (g === "loading" ? 1 / 0 : e),
      priority: h.priority ?? (M ? void 0 : v?.priority) ?? (g === "error" ? "assertive" : "polite"),
      version: (v?.version ?? 0) + 1,
      order: v?.order ?? ++qu
    };
  }
  function l(h) {
    const v = h.id ? n.find((M) => M.id === h.id) : void 0;
    if (v)
      return u(v.id, h), v.id;
    const g = c(h);
    return n = [g, ...n], !i && !r && (i = !0, t.mount("toaster", { toaster: f }, () => r > 0)), a(), g.id;
  }
  function u(h, v) {
    const g = n.findIndex((C) => C.id === h);
    if (g === -1)
      return !1;
    const M = [...n];
    return M[g] = c({ ...s(v), id: h }, n[g]), n = M, a(), !0;
  }
  function p(h, v, g) {
    const M = n.find((R) => R.id === h);
    if (!M)
      return !1;
    const C = wi(
      { reason: v, event: g },
      bt(v, g)
    );
    return M.onDismiss?.(C), C.canceled ? !1 : (n = n.filter((R) => R !== M), a(), !0);
  }
  function f(h, v) {
    return l(s(h, v));
  }
  const b = (h) => (v, g) => l({ ...s(v, g), type: h }), S = {
    /** Shows a success toast. Returns its id. */
    success: b("success"),
    /** Shows an error toast, announced assertively. Returns its id. */
    error: b("error"),
    /** Shows an informational toast. Returns its id. */
    info: b("info"),
    /** Shows a warning toast. Returns its id. */
    warning: b("warning"),
    /** Shows a loading toast, which stays until you update or dismiss it. Returns its id. */
    loading: b("loading"),
    /**
     * Shows a loading toast for a Promise, then turns it into a success or an
     * error toast when it settles. A toast dismissed while loading stays closed.
     * Returns its id.
     */
    promise(h, v, g) {
      const M = l({ ...s(v.loading, g), type: "loading" }), C = (V, I, _) => {
        if (I === void 0)
          return p(M, "imperative");
        const T = typeof I == "function" ? I(_) : I;
        u(M, { ...s(T), type: V });
      };
      return (typeof h == "function" ? h() : h).then(
        (V) => C("success", v.success, V),
        (V) => C("error", v.error, V)
      ), M;
    },
    update: u,
    /** Closes one toast by id, or every toast without one. */
    dismiss(h) {
      for (const v of h === void 0 ? n : n.filter((g) => g.id === h))
        p(v.id, "imperative");
    },
    /** The toasts in the queue, newest first. The same array until something changes. */
    toasts: () => n,
    /** Calls `listener` whenever a toast is added, updated or closed. Returns a function that stops it. */
    subscribe(h) {
      return o.add(h), () => {
        o.delete(h);
      };
    }
  };
  return Object.assign(f, S), ps.set(f, {
    close: p,
    attachRegion(h) {
      if (!h)
        return () => {
        };
      r++, a();
      let v = !0;
      return () => {
        v && (v = !1, r--, a());
      };
    },
    hasPlacedRegion: () => r > 0
  }), f;
}
var vo = globalThis[/* @__PURE__ */ Symbol.for("ui-sdk.toast@1")] ??= Hu(), qn = /* @__PURE__ */ new WeakMap(), hs = /* @__PURE__ */ new WeakMap();
function Lt(e, t, ...n) {
  t === "customValidity" && hs.set(e, n[0]);
  const o = qn.get(e)?.[t];
  return o?.(...n), !!o;
}
function Yu(e, t, n) {
  let o = "";
  const r = () => {
    const l = n.value();
    if (l instanceof FormData)
      t.setFormValue(l, n.state());
    else if (Array.isArray(l)) {
      const b = new FormData(), S = n.name?.();
      if (S)
        for (const h of l)
          b.append(S, h);
      t.setFormValue(b, n.state());
    } else
      t.setFormValue(l, n.state());
    const u = n.valueMissing(), p = hs.get(e), f = n.invalid?.();
    p ? t.setValidity(
      { customError: !0 },
      p,
      n.anchor?.() ?? e
    ) : f ? t.setValidity(
      f.flags,
      f.message,
      f.anchor ?? n.anchor?.() ?? e
    ) : u ? t.setValidity(
      { valueMissing: !0 },
      n.message(),
      n.anchor?.() ?? e
    ) : t.setValidity({}), (f?.message ?? "") !== o && (o = f?.message ?? "", ss(e));
  };
  r();
  const i = n.subscribe(r), a = n.focus ? fu(e, n.focus) : () => {
  };
  e.matches(":disabled") && n.disabled(!0), qn.set(e, {
    reset: () => {
      n.reset(), r();
    },
    disabled: (l) => n.disabled(l),
    restore: (l) => {
      typeof l == "string" && n.restore(l);
    },
    customValidity: r
  });
  const s = Su(e, () => xu(e)), c = () => {
    n.focus && hu(e, t.form);
  };
  return e.addEventListener("invalid", c), () => {
    e.removeEventListener("invalid", c), i(), s(), qn.delete(e), a();
  };
}
function ms() {
  const e = [];
  let t = !0;
  return { waitUntil: (r) => {
    if (!t)
      throw new DOMException(
        "waitUntil() can only be called while the event dispatches.",
        "InvalidStateError"
      );
    e.push(r);
  }, done: () => (t = !1, e) };
}
var zn = (e) => (t, n) => {
  const { waitUntil: o, done: r } = ms(), i = e.dispatchEvent(
    new CustomEvent("action", {
      cancelable: !0,
      composed: !0,
      detail: { ...n, waitUntil: o }
    })
  ), a = r();
  return i ? a.length ? Promise.all(a) : void 0 : Xi;
}, yn = /* @__PURE__ */ new WeakMap(), gs = 0, Tr = /* @__PURE__ */ new Set();
function bs(e) {
  return typeof customElements > "u" || Tr.has(e) || customElements.get(e) ? !1 : (Tr.add(e), !0);
}
function Hn(e) {
  return yn.has(e) || yn.set(e, `auto-${++gs}`), yn.get(e);
}
function Me(e) {
  return e.querySelector(
    ":scope > button, :scope > a, :scope > ui-button > button, :scope > ui-button > a"
  ) ?? e.firstElementChild;
}
function Fe(e, t) {
  return t ? t(e) : e.hasAttribute("as-child") ? e.firstElementChild : e;
}
var ys = (e, t) => e.id !== t.id || e.value !== t.value, nn = (e) => e.replace(/[A-Z]/g, (t) => `-${t.toLowerCase()}`), Kt = ["role", "aria-disabled"];
function vs(e, t) {
  if (t !== null) {
    if (typeof e == "function")
      return e(t);
    if (e === "boolean")
      return t !== "false";
    if (e === "number") {
      const n = Number(t);
      return t.trim() === "" || Number.isNaN(n) ? void 0 : n;
    }
    return e === "list" ? t.split(",").map((n) => n.trim()).filter(Boolean) : t;
  }
}
var Ku = /* @__PURE__ */ new Set(["disabled", "required"]);
function wo(e, t, n) {
  const o = e.getAttribute(nn(t));
  return n === "boolean" && Ku.has(t) ? o === null ? void 0 : !0 : vs(n, o);
}
function ws(e, t) {
  const n = {};
  for (const [o, r] of Object.entries(t)) {
    const i = wo(e, o, r);
    i !== void 0 && (n[o] = i);
  }
  return n;
}
var Cr = (e, t) => typeof t == "function" ? t(e) : t;
function ks(e, t, n = {}) {
  for (const [o, r] of Object.entries(t)) {
    if (o in e)
      continue;
    const i = nn(o);
    Object.defineProperty(e, o, {
      configurable: !0,
      get() {
        return wo(this, o, r) ?? Cr(this, n[o]) ?? (r === "boolean" ? !1 : void 0);
      },
      set(a) {
        const s = a === !1 && r === "boolean" && !Cr(this, n[o]);
        a == null || s ? this.removeAttribute(i) : this.setAttribute(
          i,
          a === !0 ? "" : Array.isArray(a) ? a.join(",") : String(a)
        );
      }
    });
  }
}
function xs(e, t) {
  for (const n of t) {
    if (!Object.prototype.hasOwnProperty.call(e, n))
      continue;
    const o = e[n];
    delete e[n], e[n] = o;
  }
}
var Ee = /* @__PURE__ */ new Set();
function Ss(e, t, n) {
  Ee.add(e);
  try {
    return Lt(e, "restore", t, n);
  } finally {
    Ee.delete(e);
  }
}
var Ne = /* @__PURE__ */ new Map();
function Yn(e) {
  for (const t of Ne.keys())
    t.contains(e) && Ne.delete(t);
}
function As(e, t, n) {
  const o = {};
  Ne.set(e, o), queueMicrotask(() => {
    Ne.get(e) === o && (Ne.delete(e), Ss(e, t, n));
  });
}
function Uu(e) {
  const t = Je.get(e);
  if (Ee.has(e) || t && Ee.has(t))
    return !0;
  for (const n of Ee)
    if (e.contains(n))
      return !0;
  return !1;
}
function Xu(e, t) {
  return t === void 0 && !!e && typeof e == "object" && "reason" in e && !(typeof Event < "u" && e instanceof Event);
}
function Kn(e, t, n = [], o = [], r = {}) {
  return new Proxy(t, {
    get(i, a) {
      if (a in i || typeof a != "string" || !/^on[A-Z]/.test(a))
        return i[a];
      if (!n.includes(a))
        return (s, c) => {
          if (Uu(e))
            return;
          const l = Xu(s, c), { cancel: u, canceled: p, ...f } = (l ? s : c) ?? {}, b = l ? f : { ...f, value: s }, S = o.includes(a) ? ms() : void 0;
          S && (b.waitUntil = S.waitUntil);
          const h = new CustomEvent(
            r[a] ?? a.slice(2).toLowerCase(),
            {
              detail: b,
              bubbles: !1,
              // Only a change with details or an event to cancel is cancelable.
              cancelable: typeof u == "function" || typeof s?.preventDefault == "function",
              composed: !0
            }
          ), v = e.dispatchEvent(h), g = S?.done() ?? [];
          return v || (typeof u == "function" ? u() : s && typeof s.preventDefault == "function" && s.preventDefault()), g.length > 1 ? Promise.all(g).then((M) => M.at(-1)) : g[0];
        };
    }
  });
}
var $t = /* @__PURE__ */ new WeakMap();
function Es(e) {
  return e ? $t.get(e) : void 0;
}
var _u = /^(?:get|is|can)[A-Z]|^focus$/;
function Zu(e, t, n) {
  const o = {};
  for (const r of n) {
    const i = t[r];
    typeof i == "function" && (o[r] = (...a) => (_u.test(r) || Yn(e), i.apply(t, a)));
  }
  return Object.freeze(o);
}
var Ms = /* @__PURE__ */ new Map(), Ps = /* @__PURE__ */ new Set(), vn;
function Os() {
  if (vn)
    return vn;
  const e = globalThis, t = /* @__PURE__ */ Symbol.for("ui-sdk.web-styles@1");
  return e[t] = (e[t] ?? 0) + 1, vn = `ui-sdk-web-${e[t]}`;
}
var Ut = "", Un = 0, Dr = /* @__PURE__ */ new WeakMap();
function Ts(e, t, n = !1) {
  n && Ps.add(e), !(!t && !n) && (t && Ms.set(e, t), Ut = Cs(), Pe(document, Os(), Ut), Un++);
}
function Cs() {
  return [
    "@layer ui-sdk {",
    // Parts that aren't shown stay hidden whatever display a class gives them.
    '  :where([data-slot][hidden]:not([hidden="until-found"])) { display: none !important }',
    // Content hidden until found is only hidden inside a box, so those keep theirs.
    ...[...Ms].map(
      ([e, t]) => `  :where(${e}:not([hidden]), ${e}[hidden="until-found"]) { display: ${t} }`
    ),
    ...[...Ps].map(
      (e) => `  :where(${e}[align]) { text-align: inherit }`
    ),
    // A part with as-child hands its role to its child, so it has no box of its own.
    "  :where([as-child]) { display: contents }",
    "}"
  ].join(`
`);
}
function Xn(e) {
  const t = e.getRootNode();
  if (!Ds(t))
    return Ju(e.ownerDocument);
  const n = Gu(t.ownerDocument);
  !n || t.adoptedStyleSheets.includes(n) || (t.adoptedStyleSheets = [n, ...t.adoptedStyleSheets]);
}
var Ds = (e) => e.nodeType === 11 && "host" in e;
function Gu(e) {
  const t = e.defaultView;
  if (!t)
    return;
  let n = Dr.get(e);
  return n || Dr.set(
    e,
    n = { sheet: new t.CSSStyleSheet(), version: -1 }
  ), n.version !== Un && (n.sheet.replaceSync(Cs()), n.version = Un), n.sheet;
}
function Ju(e) {
  Ut && Pe(e, Os(), Ut);
}
var _n = /* @__PURE__ */ new Set();
function Fr(e) {
  for (const t of _n)
    t !== e && e.contains(t) && t.reconfigure();
}
var Xt = /* @__PURE__ */ new WeakMap(), Zn = /* @__PURE__ */ new WeakMap();
function Qu(e, t) {
  Zn.set(e, t);
}
function ed(e) {
  for (let t = e.parentElement; t; t = t.parentElement) {
    const n = Xt.get(t);
    if (n)
      return Zn.has(n) ? Zn.get(n) : n;
  }
  return null;
}
var Je = /* @__PURE__ */ new WeakMap(), dt = /* @__PURE__ */ new WeakMap();
function td(e, t) {
  for (let n = e.el; n && n !== t; n = n.parentElement) {
    const o = dt.get(n);
    if (o === e)
      return;
    if (o?.el === e.el && ft.has(o))
      return o;
  }
}
function nd(e) {
  e.dataSlot = void 0;
  const t = [];
  for (let n = e.el; n; n = n.parentElement) {
    const o = dt.get(n);
    o && o !== e && o.el === e.el && ft.has(o) && t.push(o);
  }
  if (t.length) {
    e.el.removeAttribute("data-slot"), uo(e.el, "data-slot");
    for (const n of t)
      n.sync?.();
  }
}
var ft = /* @__PURE__ */ new WeakSet(), Fs = /* @__PURE__ */ new WeakMap(), Ls = (e) => e.value !== void 0 && typeof e.value != "string";
function od(e, t, n) {
  for (let o = e.parentElement; o; o = o.parentElement) {
    const r = dt.get(o);
    if (!(r?.slot !== t || Je.get(o) !== n))
      return r.keyed && Ls(r.props) ? { ...r.props, value: r.props.id } : r.props;
  }
}
function wt(e, t) {
  const n = e.getAttribute("for");
  if (n) {
    const o = e.getRootNode(), r = "getElementById" in o ? o.getElementById(n) : null;
    if (r?.matches(t))
      return r;
  }
  for (let o = e.parentElement; o; o = o.parentElement) {
    if (o.matches(t))
      return o;
    const r = Je.get(o);
    if (r?.matches(t))
      return r;
  }
}
var Lr = /* @__PURE__ */ new WeakMap();
function rd(e, t) {
  for (let n = e.getRootNode(); ; n = n.host.getRootNode()) {
    const o = n.querySelector(t);
    if (o)
      return o;
    if (!Ds(n))
      break;
  }
  return Lr.get(e) !== t && (`${e.localName}${t}`, void 0), Lr.set(e, t), null;
}
function $s(e, t) {
  queueMicrotask(() => {
    e.isConnected || t();
  });
}
var Is = /* @__PURE__ */ new WeakMap(), id = (e, t, n) => (Is.set(e, n.state), Yu(e, t, n));
function Ws(e) {
  return class extends e {
    static formAssociated = !0;
    #t;
    constructor() {
      super(), this.#t = this.attachInternals(), mu(this, this.#t, id);
    }
    get form() {
      return this.#t.form;
    }
    get labels() {
      return this.#t.labels;
    }
    get name() {
      return this.getAttribute("name") ?? "";
    }
    set name(t) {
      this.setAttribute("name", t);
    }
    get validity() {
      return this.#t.validity;
    }
    get validationMessage() {
      return this.#t.validationMessage;
    }
    get willValidate() {
      return this.#t.willValidate;
    }
    checkValidity() {
      return this.#t.checkValidity();
    }
    reportValidity() {
      return this.#t.reportValidity();
    }
    setCustomValidity(t) {
      Lt(this, "customValidity", t) || this.#t.setValidity(
        t ? { customError: !0 } : {},
        t
      );
    }
    formResetCallback() {
      Ne.delete(this), Lt(this, "reset");
    }
    formDisabledCallback(t) {
      Lt(this, "disabled", t);
    }
    formStateRestoreCallback(t, n) {
      Ne.delete(this), Ss(this, t, n) || As(this, t, n);
    }
  };
}
var wn = (e) => `default${e[0].toUpperCase()}${e.slice(1)}`;
function sd(e, t, n) {
  if (!bs(e))
    return;
  Ts(e, n.display);
  const o = {
    debug: "boolean",
    ...n.attributes
  }, r = n.state ?? {}, i = (a, s, c) => {
    const l = ws(a, o);
    for (const u of c)
      delete l[u];
    for (const [u, p] of Object.entries(s))
      p !== void 0 && (l[u] = p);
    for (const u of Object.keys(r)) {
      if (!(u in l))
        continue;
      const p = wn(u);
      p in l || (l[p] = l[u]), delete l[u];
    }
    return { ...l, ...n.options?.(a) };
  };
  customElements.define(
    e,
    class It extends (n.formAssociated ? Ws(HTMLElement) : HTMLElement) {
      static observedAttributes = [
        ...Object.keys(o).map(nn),
        ...Kt
      ];
      #t;
      get #e() {
        return $t.get(this);
      }
      // The controller's methods. Internals stay out of reach.
      get api() {
        if (this.#e)
          return this.#t ??= Zu(
            this,
            this.#e.api,
            n.api ?? []
          );
      }
      #o = /* @__PURE__ */ new Set();
      #n = /* @__PURE__ */ new Set();
      #r = !1;
      #a = !1;
      #c = /* @__PURE__ */ new Set();
      #b = /* @__PURE__ */ new Set();
      #w = /* @__PURE__ */ new Set();
      // Left the page and destroyed its instance, which a reconnect replaces.
      #u = !1;
      #d = {};
      // State properties set while there's no live instance, like before the
      // element connects, where the next instance starts.
      #f = {};
      // What a form-associated element reported to its form when it left,
      // which it restores when it's back.
      #y;
      static {
        for (const [s, { get: c, set: l }] of Object.entries(r))
          Object.defineProperty(It.prototype, s, {
            get() {
              return s in this.#f ? this.#f[s] : this.#e ? c(this.#e.api) : void 0;
            },
            set(u) {
              Yn(this), this.#e && !this.#u ? this.#k(() => l(this.#e.api, u)) : this.#f[s] = u;
            }
          });
        for (const s of n.properties ?? [])
          Object.defineProperty(It.prototype, s, {
            get() {
              return this.#d[s];
            },
            set(c) {
              Object.is(this.#d[s], c) || (this.#d[s] = c, this.#r && (this.#i(), this.#x()));
            }
          });
        ks(
          It.prototype,
          o,
          n.defaults
        );
      }
      // Options come from attributes and properties, with `defaults` over them.
      // Re-read them into the instance.
      #i(s) {
        this.#e?.setOptions(
          Kn(
            this,
            {
              ...i(this, this.#d, this.#c),
              ...s,
              id: this.#e.id
            },
            n.silent,
            n.actions,
            n.events
          )
        );
      }
      attributeChangedCallback(s, c, l) {
        if (uo(this, s), Kt.includes(s))
          return;
        const u = s.replace(
          /-(\w)/g,
          (b, S) => S.toUpperCase()
        );
        if (u in r && l !== c && !this.#a && Yn(this), !this.#a || l === null ? this.#c.delete(u) : c === null && this.#c.add(u), !this.#r || (this.#i(), Fr(this), !(u in r) || l === c))
          return;
        const p = o[u], f = p === "boolean" ? !1 : p === "list" ? [] : null;
        this.#k(
          () => r[u].set(
            this.#e.api,
            l === null ? f : vs(p, l)
          )
        );
      }
      // State set from script commits without events, like a native input's
      // `value`, so a page that renders the state back never hears its own write.
      #k(s) {
        const c = Ee.has(this);
        Ee.add(this);
        try {
          uu(this, s);
        } finally {
          c || (Ee.delete(this), ss(this));
        }
      }
      connectedCallback() {
        if (Xn(this), this.#r) {
          for (const p of this.#o)
            vu(p.el);
          n.options && this.#i();
          return;
        }
        xs(this, [
          ...Object.keys(r),
          ...n.properties ?? [],
          ...Object.keys(o)
        ]);
        for (const [p, f] of Object.entries(n.host ?? {}))
          this.hasAttribute(p) || this.setAttribute(p, f);
        const s = this.#u && !Object.keys(this.#f).length ? this.#y : void 0, c = {};
        if (this.#u && s === void 0)
          for (const [p, { get: f }] of Object.entries(r))
            c[p] = f(this.#e.api);
        Object.assign(c, this.#f), this.#f = {};
        const l = Object.fromEntries(
          Object.entries(c).map(([p, f]) => [
            wn(p),
            f
          ])
        );
        this.#u && ($t.delete(this), this.#t = void 0, this.#u = !1, this.#y = void 0);
        let u = this.#e;
        if (u ? this.#i() : (u = t(
          Kn(
            this,
            {
              ...i(this, this.#d, this.#c),
              ...l,
              id: this.id || `ui-sdk-${e.replace(/^ui-/, "")}-${++gs}`
            },
            n.silent,
            n.actions,
            n.events
          )
        ), $t.set(this, u)), n.formAssociated && Object.keys(c).length) {
          const p = u.startState(
            i(this, this.#d, this.#c)
          );
          this.#i(
            Object.fromEntries(
              Object.keys(c).map((f) => [wn(f), p[f]])
            )
          );
        }
        if (this.#r = !0, n.options && _n.add(this), n.self) {
          const p = Fe(this, n.target);
          p && this.#S(p);
        }
        for (const [p, f] of Object.entries(n.children ?? {})) {
          const b = f(this);
          b ? this.#A(p, b) : n.optionalChildren?.includes(p);
        }
        if ((n.children || n.target) && (this.#g = new MutationObserver(() => {
          this.#C(), this.#T();
        }), this.#g.observe(this, { childList: !0 })), this.#x(), this.id) {
          const p = this.getRootNode();
          for (const f of p.querySelectorAll(
            `[for="${CSS.escape(this.id)}"]`
          ))
            Fs.get(f)?.();
        }
        s !== void 0 && As(this, s, "restore");
      }
      #h;
      // Runs only while connected, when the instance exists.
      #x() {
        this.#h?.(), this.#h = n.render?.(this, this.#e) || void 0;
      }
      reconfigure() {
        this.#r && this.#i();
      }
      #m = /* @__PURE__ */ new Map();
      #g;
      #l;
      #S(s) {
        this.#l = { slot: n.self, el: s, props: {} }, this.register(this.#l);
      }
      // The element the own slot binds was replaced: the new one binds instead.
      #T() {
        if (!n.self || !n.target)
          return;
        const s = Fe(this, n.target);
        s !== this.#l?.el && (this.#l && this.unregister(this.#l), this.#l = void 0, this.#i(), s && this.#S(s));
      }
      #A(s, c) {
        const l = {
          slot: s,
          el: c,
          props: n.childProps?.read?.(c) ?? {}
        };
        n.childProps && (l.observer = new MutationObserver(() => {
          l.props = n.childProps.read?.(c) ?? {}, this.#i(), this.update(l, !1);
        }), l.observer.observe(c, {
          attributeFilter: n.childProps.attributes
        })), this.#m.set(s, l), this.register(l);
      }
      #C() {
        for (const [s, c] of Object.entries(n.children ?? {})) {
          const l = c(this), u = this.#m.get(s);
          u?.el !== l && (u && (this.unregister(u), this.#m.delete(s)), l && this.#A(s, l));
        }
      }
      disconnectedCallback() {
        $s(this, () => {
          this.#y = Is.get(this)?.(), this.#h?.(), this.#h = void 0, this.#g?.disconnect(), this.#g = void 0, this.#m.clear(), this.#l = void 0, this.#r = !1, _n.delete(this);
          for (const s of this.#o)
            this.unregister(s);
          this.#e?.destroy(), this.#u = !0;
        });
      }
      // Parts register as they upgrade, in no useful order. They sync together a
      // microtask later in DOM order, so a trigger binds before an open popup.
      register(s) {
        this.#o.add(s), ft.add(s), s.sync = () => this.#n.has(s) || this.#s(s), this.#n.size || queueMicrotask(() => this.#D()), this.#n.add(s);
      }
      #D() {
        const s = Nt([...this.#n]);
        this.#n.clear();
        for (const c of s)
          this.#o.has(c) && (c.reread && (c.props = c.reread()), c.feature && this.#e.use(c.feature), this.#E(c), this.#s(c));
      }
      // Syncs a part again when a change can affect it, so a highlight change
      // reaches the two items it moves between, not every part. Live state is
      // written by the core, so only changes to state that affects rendering
      // apply attributes again. A part that selects on a live key, like an
      // item on the highlight, hears that key alone, and has nothing to apply.
      #E(s) {
        const c = this.#e;
        s.unwatch?.();
        const l = c.part(s.slot, s.props);
        s.record = l, s.selected = Vo(l), s.version = ln(c), s.unwatch = ct(l, (u) => {
          if (No(l) !== s.shown)
            return s.version = ln(c), this.#s(s);
          if (u)
            return;
          const p = ln(c);
          p !== s.version && (s.version = p, this.#s(s));
        });
      }
      unregister(s) {
        s.unwatch?.(), s.unwatch = void 0, s.observer?.disconnect(), s.observer = void 0, this.#p(s), xc(s.el, this.#O), s.disconnect?.(), s.disconnect = void 0, this.#v(s), this.#o.delete(s), ft.delete(s), this.#n.delete(s), nd(s);
      }
      // Binds every bound part again, in DOM order, for what they found when
      // they bound, like the menubar a menu joins, which may upgrade later.
      rebind() {
        const s = Nt(
          [...this.#o].filter((c) => !this.#n.has(c))
        );
        for (const c of s)
          this.#p(c);
        for (const c of s)
          this.#s(c);
      }
      // Props changed. A new key needs a new binding. Other parts can depend on
      // this one's props, like radio items on their group's value, or on its
      // attributes, like toolbar items on their group's `disabled`, so they
      // read their props again and sync too.
      update(s, c) {
        if (!this.#n.has(s)) {
          this.#M(s, c), this.#s(s);
          for (const l of this.#o)
            if (!(l === s || this.#n.has(l))) {
              if (l.reread) {
                const u = l.props;
                l.props = l.reread(), this.#M(l, ys(u, l.props));
              }
              this.#s(l);
            }
          Fr(s.el);
        }
      }
      #M(s, c) {
        c && this.#p(s);
        const l = this.#e.part(s.slot, s.props);
        (l !== s.record || Vo(l) !== s.selected) && this.#E(s);
      }
      #s(s) {
        if (this.#b.has(s))
          return void this.#w.add(s);
        Xn(s.el);
        const l = this.#e.part(s.slot, s.props);
        if (s.disconnect ??= Sa(l, s.el), s.shown = No(l), s.shown) {
          const u = this.#L(s);
          u !== void 0 && this.#$(s, u) && (this.#p(s), this.#I(s, u));
          const p = Re(l);
          p.hidden === void 0 && (ga(l) || "hidden" in p) && s.el.removeAttribute("hidden"), this.#P(s, p), s.unbind || this.#F(s, l);
        } else {
          s.unbind && (this.#P(s, Re(l)), this.#p(s)), s.el.hasAttribute("hidden") || s.el.setAttribute("hidden", "");
          const u = Re(l)["data-slot"];
          u && !s.el.hasAttribute("data-slot") && s.el.setAttribute("data-slot", u), this.#v(s);
        }
      }
      // Binding and unbinding can change state, which syncs parts again. The part
      // counts as bound from the start, so a nested sync never binds it twice,
      // and as unbound from the start, so it never unbinds twice.
      #F(s, c) {
        let l, u = !1;
        s.unbind = () => {
          u = !0, l?.();
        }, l = xa(c, s.el), u && l();
      }
      #p(s) {
        const c = s.unbind;
        s.unbind = void 0, c?.();
      }
      // Where a portaled slot's part belongs: a container, or null for in
      // place. Undefined for slots that never move.
      #L(s) {
        if (n.portal?.slots.includes(s.slot))
          return Wi(n.portal.container(this, s));
      }
      #$(s, c) {
        return c ? s.el.parentNode !== c : !!s.placeholder;
      }
      // Moves a part into its container, or back in place for null.
      #I(s, c) {
        this.#v(s), c && (s.placeholder = document.createComment(`${e} ${s.slot}`), s.el.replaceWith(s.placeholder), c.appendChild(s.el), Xt.set(s.el, c));
      }
      // An attribute the owner writes on itself is state, not an option, like a
      // grouped checkbox's `disabled` from its group, so it never disables it for good.
      #P(s, c) {
        const l = td(s, this);
        l?.dataSlot && (c = { ...c, "data-slot": l.dataSlot }), s.dataSlot = c["data-slot"];
        const u = this.#a;
        this.#a = s.el === this, this.#b.add(s);
        try {
          Vt(s.el, c, this.#O);
        } finally {
          this.#a = u, this.#b.delete(s);
        }
        this.#w.delete(s) && this.#s(s);
      }
      // What the owner writes on its parts' elements. By host, not instance, so
      // one put back on the page replaces what its last instance wrote, like its parts' ids.
      get #O() {
        return `render:${Hn(this)}`;
      }
      #v(s) {
        s.placeholder && (s.placeholder.replaceWith(s.el), s.placeholder = void 0, Xt.delete(s.el));
      }
    }
  );
}
function ad(e, t) {
  if (!bs(e))
    return;
  const n = t.props ?? {};
  Ts(e, t.display, "align" in n), customElements.define(
    e,
    class Gn extends (t.formAssociated ? Ws(HTMLElement) : HTMLElement) {
      static observedAttributes = [
        ...Object.keys(n).map(nn),
        "for",
        ...Kt
      ];
      #t;
      #e;
      #o = {};
      constructor() {
        super(), Fs.set(this, () => {
          this.isConnected && this.connectedCallback();
        });
      }
      static {
        for (const r of t.properties ?? [])
          Object.defineProperty(Gn.prototype, r, {
            get() {
              return this.#o[r] ?? (n[r] && wo(this, r, n[r]));
            },
            set(i) {
              this.#o[r] = i, this.attributeChangedCallback("");
            }
          });
        ks(Gn.prototype, n, t.defaults);
      }
      // What the element says itself, its attributes and properties, wins
      // over what its surroundings give it.
      #n() {
        const r = {
          ...t.context?.(this),
          ...ws(this, n)
        };
        for (const i of t.properties ?? [])
          this.#o[i] !== void 0 && (r[i] = this.#o[i]);
        for (const [i, { slot: a, prop: s }] of Object.entries(
          t.from ?? {}
        ))
          r[i] ??= od(this, a, this.#t)?.[s];
        for (const i of t.ids ?? [])
          r[i] ??= Hn(this);
        return r.value === void 0 && r.id === void 0 && (r.id = Hn(this)), t.keyed && Ls(r) && (r.id ??= Es(this.#t)?.api.internal.keyOf(
          r.value
        )), Kn(this, r, [], t.actions);
      }
      // Watches the children for the element the part binds, which can come
      // later or be replaced, like a framework's conditional content.
      #r;
      connectedCallback() {
        xs(this, [
          ...t.properties ?? [],
          ...Object.keys(n)
        ]), Xn(this), (t.target || this.hasAttribute("as-child")) && !this.#r && (this.#r = new MutationObserver(() => this.#c()), this.#r.observe(this, { childList: !0 }));
        const r = wt(this, t.owner) ?? this.#t;
        if (!r)
          return queueMicrotask(() => this.#a());
        if (!("register" in r)) {
          customElements.whenDefined(r.localName).then(() => this.isConnected && this.connectedCallback());
          return;
        }
        if (r === this.#t && this.#e && ft.has(this.#e))
          return;
        this.#t && this.#e && this.#t.unregister(this.#e);
        const i = Fe(this, t.target);
        if (!i)
          return queueMicrotask(() => {
            this.isConnected && !this.#e && Fe(this, t.target);
          });
        !this.#e && (t.render?.(this), this.#e) || (this.#t = r, this.#e = {
          slot: t.slot,
          feature: t.feature,
          el: i,
          props: this.#n(),
          reread: (t.context || t.from) && (() => this.#n()),
          keyed: t.keyed
        }, Je.set(this, r), dt.set(this, this.#e), r.register(this.#e));
      }
      // Put back on the page, a part can connect before what leads to its owner
      // does, like an item in a list its owner renders again. Warned only when
      // the owner is still missing once the task's other elements connected.
      #a() {
        !this.isConnected || this.#t || (wt(this, t.owner) ? this.connectedCallback() : t.alone ? t.alone(Fe(this, t.target) ?? this, this) : this.hasAttribute("for") || (`${e}${t.owner}`, void 0));
      }
      // The element the part binds came, left or was replaced: the part lets go
      // of the old one and registers again with what's there now. One the owner
      // moved into a portal, like an input a sheet puts in its header, stays bound.
      #c() {
        const r = this.#e?.el;
        if (!this.isConnected || r && Xt.has(r))
          return;
        const i = Fe(this, t.target);
        i !== (r ?? null) && (this.#t && this.#e && this.#t.unregister(this.#e), this.#t = void 0, this.#e = void 0, i && this.connectedCallback());
      }
      disconnectedCallback() {
        $s(this, () => {
          this.#r?.disconnect(), this.#r = void 0, this.#t && this.#e && this.#t.unregister(this.#e), Je.delete(this), dt.delete(this), this.#t = void 0, this.#e = void 0;
        });
      }
      attributeChangedCallback(r) {
        if (uo(this, r), Kt.includes(r))
          return;
        if (r === "for") {
          if (!this.isConnected)
            return;
          !wt(this, t.owner) && this.#t && this.#e && (this.#t.unregister(this.#e), this.#t = void 0, Je.delete(this)), this.connectedCallback();
          return;
        }
        if (!this.#t || !this.#e) {
          t.alone && this.isConnected && !wt(this, t.owner) && t.alone(Fe(this, t.target) ?? this, this);
          return;
        }
        const i = this.#e.props;
        this.#e.props = this.#n();
        const a = this.#e.props, s = ys(i, a) || !!t.rebind?.some((c) => i[c] !== a[c]);
        this.#t.update(this.#e, s), t.changed?.(this);
      }
    }
  );
}
var kn = /* @__PURE__ */ new WeakMap();
function $r(e, t, n = {}) {
  const o = {}, r = [], i = [], a = [];
  let s = !1;
  const c = {};
  for (const [l, u] of Object.entries({ ...e, ...n })) {
    if (!u)
      continue;
    if (typeof u == "object") {
      const [f, b = l] = u.from.split(".");
      if (f in t.slots && (c[l] = { slot: f, prop: b }), !(l in n))
        continue;
    }
    const p = typeof u == "object" ? u.kind : u;
    p === "value" ? r.push(l) : p === "action" ? a.push(l) : p === "id" ? i.push(l) : p === "key" && (s = !0), !(p === "value" || p === "action" || p === "callback") && (l !== "id" || l in n) && (o[l] = p === "id" || p === "key" ? "string" : p);
  }
  return {
    attributes: o,
    properties: r,
    ids: i,
    actions: a,
    keyed: s,
    from: Object.keys(c).length ? c : void 0
  };
}
var Ir = (e) => typeof e == "string" ? { tag: e } : e;
function Jn(e, t, n, o) {
  const r = vc(e);
  if (t === "root") {
    const {
      tag: v,
      self: g,
      kinds: M,
      properties: C = [],
      ...R
    } = Ir(n);
    kn.set(e, [
      .../* @__PURE__ */ new Set([...kn.get(e) ?? [], v])
    ]);
    const { debug: V, ...I } = r.options, _ = $r(I, r, M), T = {
      ...R,
      self: g ?? ("root" in r.slots && !R.children?.root ? "root" : void 0),
      attributes: _.attributes,
      // Live state has its own property.
      properties: [.../* @__PURE__ */ new Set([..._.properties, ...C])].filter(
        (j) => !R.state?.[j]
      ),
      actions: _.actions
    };
    return { kind: "owner", key: t, tagName: v, config: T };
  }
  const {
    tag: i,
    slot: a = t,
    owners: s = [],
    kinds: c,
    properties: l = [],
    ...u
  } = Ir(n), p = kn.get(e);
  if (!p)
    throw new Error(
      `<${i}> is a part of ${e.name}: define its root first.`
    );
  const f = r.slots[a] ?? (u.feature?.slots[a] && (u.feature.slots[a].props ?? {}));
  if (!f)
    throw new Error(`<${i}>: ${e.name} has no ${a} slot.`);
  const { attributes: b, ...S } = $r(f, r, c), h = {
    ...u,
    slot: a,
    owner: [.../* @__PURE__ */ new Set([...o ? [o] : [], ...p, ...s])].join(
      ", "
    ),
    props: b,
    ...S,
    properties: [.../* @__PURE__ */ new Set([...S.properties, ...l])]
  };
  return { kind: "part", key: t, tagName: i, config: h };
}
function cd(e, t) {
  const { root: n, ...o } = t, r = Jn(e, "root", n);
  return [
    r,
    ...Object.entries(
      o
    ).flatMap(
      ([i, a]) => a ? [Jn(e, i, a, r.tagName)] : []
    )
  ];
}
function Rs(e, t) {
  t.kind === "owner" ? sd(t.tagName, e, t.config) : ad(t.tagName, t.config);
}
var ld = (e) => e.replace(/(^|-)(\w)/g, (t, n, o) => o.toUpperCase());
function on(e, t) {
  const n = {};
  for (const o of cd(e, t))
    Rs(e, o), n[ld(o.key)] = typeof customElements > "u" ? void 0 : customElements.get(o.tagName);
  return n;
}
function Te(e, t, n) {
  Rs(e, Jn(e, t, n));
}
function ud() {
  on(qc, {
    root: {
      tag: "ui-tabs",
      display: "block",
      defaults: { loop: !0 },
      // `value` is live: setting the property or the attribute selects a tab,
      // like a controller, and fires `valuechange`.
      state: {
        value: {
          get: (e) => e.getValue(),
          set: (e, t) => e.setValue(t)
        }
      },
      api: ["getValue", "setValue", "select", "focus"]
    },
    list: { tag: "ui-tabs-list", display: "block" },
    // A wrapper, so the tab stays a real button with its built-in behavior. It
    // has no role, so the tab list still sees its tabs as direct children.
    tab: {
      tag: "ui-tabs-tab",
      display: "contents",
      target: Me,
      render: (e) => e.setAttribute("role", "none")
    },
    // An icon inside a tab's button. Screen readers skip it.
    "tab-icon": "ui-tabs-tab-icon",
    indicator: { tag: "ui-tabs-indicator", display: "block" },
    panel: { tag: "ui-tabs-panel", display: "block" }
  });
}
ud();
function dd(e) {
  if (e !== null)
    return e === "false" ? !1 : e === "pointer" || e === "trap-focus" ? e : !0;
}
function fd(e, t, n, o, r) {
  e.press?.keydown(t, n, o, r) || e.focus?.keydown(t) || e.popup.triggerKeydown(t);
}
function pd(e, t, n, o) {
  const {
    preset: r,
    control: i,
    contentProps: a,
    triggerElement: s,
    element: c,
    popup: l,
    press: u,
    rules: p,
    presentation: f
  } = t, { placement: b } = r;
  r.resetStyles?.bind(e);
  const S = !!a(n).inline;
  return (f ?? l).bind(e, {
    inline: S,
    // What it's placed against: a controller's anchor, the content's, or the trigger.
    anchor: () => i.anchor() ?? b?.anchor(e, a().anchor, s),
    // Props are read on every check, so a new side applies while open.
    position: b && !S ? () => b.options(
      a(n),
      { side: r.side, align: "center" },
      c("arrow")
    ) : void 0,
    rendered: o,
    // Where focus goes once the popup and its children have bound. Hover content takes none.
    initialFocus: u && (() => u.initialFocus(
      l.element(),
      a().initialFocus,
      p?.preferredFocus
    )),
    backdrop: () => c("backdrop"),
    ...p?.bind?.()
  });
}
function hd(e, t) {
  return e.get().trigger === null && e.set({ trigger: t }), () => {
    e.get().trigger === t && !e.get().open && e.set({ trigger: null });
  };
}
function md(e) {
  return e({
    props: {
      id: "id",
      disabled: "boolean",
      focusableWhenDisabled: "boolean",
      payload: "value"
    },
    state: (t, { key: n, props: o }) => ({
      open: t.open && (t.trigger === null || t.trigger === n),
      disabled: !!o.disabled
    }),
    // What the trigger says it opens comes from the feature that opens it: a
    // press's button, or a hover's link that a tooltip describes.
    attrs: (t, { id: n, key: o, props: r, api: i }) => {
      const { press: a, focus: s, role: c } = i.internal;
      return (a ?? s)?.triggerAttrs(t, n, o, r, c) ?? {};
    },
    on: {
      pointerenter: (t, { api: n, key: o, props: r }) => !r.disabled && n.internal.hover?.enter(t, o, r.payload),
      pointerleave: (t, { api: n }) => n.internal.hover?.leave(t),
      focusin: (t, { api: n, key: o, props: r }) => !r.disabled && n.internal.focus?.enter(o, r.payload, t),
      focusout: (t, { api: n }) => n.internal.focus?.leave(t),
      keydown: (t, { api: n, el: o, key: r, props: i }) => o && fd(n.internal, t, o, r, i)
    },
    press: ({ api: t, key: n, props: o }, r) => t.internal.press?.press(n, o, r),
    bind(t, { api: n, key: o, id: r, store: i }) {
      return hd(i, o);
    }
  });
}
function gd(e) {
  return e({ present: (t) => t.presentation === "sheet" });
}
function bd(e) {
  return e({
    attrs: (t, { id: n }) => ({ id: `${n}-title` }),
    bind: (t, { store: n }) => Hi(n, "titled", { now: !0 })
  });
}
function yd(e) {
  return e({
    attrs: (t, { id: n }) => ({ id: `${n}-description` }),
    bind: (t, { store: n }) => Hi(n, "described", { now: !0 })
  });
}
var Wr = /* @__PURE__ */ new WeakMap();
function vd(e, t, n) {
  const o = Math.max(0, t.layoutHeight - t.offsetTop - t.height);
  return Math.abs(t.height - t.layoutHeight) <= 1 && Wr.set(e, t.scale), t.scale > (Wr.get(e) ?? 1) + 0.01 ? 0 : Math.round(o);
}
function ko(e, t) {
  const n = e.ownerDocument.defaultView, o = n?.visualViewport;
  if (!n || !o)
    return () => {
    };
  let r = null;
  const i = (c) => {
    const l = vd(n, c), u = r !== null && l !== r;
    r = l, u && t?.before(), e.style.setProperty("--keyboard-inset", `${l}px`), e.style.setProperty(
      "--visual-viewport-height",
      `${Math.round(c.height)}px`
    ), l > 0 ? e.setAttribute("data-keyboard", "") : e.removeAttribute("data-keyboard"), u && t?.after();
  }, a = Wt.get(n);
  i(
    a && a.layoutHeight - a.offsetTop - a.height <= 1 ? a : xo(n, o)
  );
  const s = kd(n, o, i);
  return () => {
    s(), e.style.removeProperty("--keyboard-inset"), e.style.removeProperty("--visual-viewport-height"), e.removeAttribute("data-keyboard");
  };
}
function xo(e, t) {
  return {
    width: t.width,
    layoutHeight: e.innerHeight,
    height: t.height,
    offsetTop: t.offsetTop,
    scale: t.scale
  };
}
var Qn = /* @__PURE__ */ new WeakMap();
function wd(e, t) {
  const n = /* @__PURE__ */ new Set(), o = (a) => {
    const s = xo(e, t);
    for (const c of n)
      c(s, a);
  };
  t.addEventListener("resize", o), t.addEventListener("scroll", o);
  const i = { followers: n, stop: () => {
    t.removeEventListener("resize", o), t.removeEventListener("scroll", o), Qn.delete(t);
  } };
  return Qn.set(t, i), i;
}
function kd(e, t, n) {
  const { followers: o, stop: r } = Qn.get(t) ?? wd(e, t);
  return o.add(n), () => {
    o.delete(n) && !o.size && r();
  };
}
var Wt = /* @__PURE__ */ new WeakMap();
function xd(e) {
  const t = e?.visualViewport;
  !e || !t || Wt.has(e) || (Wt.set(e, xo(e, t)), setTimeout(() => Wt.delete(e)));
}
var xn = /* @__PURE__ */ new WeakMap(), Sd = [
  '[data-slot="dialog-content"]',
  '[data-slot="alert-dialog-content"]',
  '[data-slot="drawer-content"]'
].join(","), Ad = ["imperative", "action", "parent-close"];
function Ed(e, t) {
  const n = yi(e);
  if (t.pending && !Ad.includes(e) || n && (!t.dismissible || e === "outside-press" && !t.outsidePress))
    return n && !(e === "outside-press" && t.beside) ? "attempt" : "silent";
}
function Md(e) {
  return !e || !ce ? [] : typeof e == "function" ? e() : e.flatMap(
    (t) => typeof t == "string" ? Array.from(document.querySelectorAll(t)) : [t]
  );
}
function Pd(e, t, n = {}) {
  const { store: o, element: r } = e, i = e.options;
  Zi(e, () => o.get().pending !== null);
  const a = () => o.get().modal;
  let s = 0;
  const c = () => !t && (i().closeOnOutsidePress ?? a() !== !1);
  let l;
  const u = /* @__PURE__ */ new Set();
  function p() {
    const g = u.size ? Math.max(...[...u].map((M) => M.stack() + 1)) : 0;
    g !== o.get().stack && (o.set({ stack: g }), l?.add(f));
  }
  const f = {
    close: (g) => S.hide({ reason: g }),
    stack: () => o.get().stack,
    add(g) {
      u.add(g), p();
    },
    remove(g) {
      u.delete(g), p();
    }
  }, b = _l(
    e,
    {
      // A modal dialog wraps Tab, pauses the page's shortcuts and blocks the
      // page, its trigger included. A non-modal one is part of the page, and
      // focus leaving doesn't close it. Either stays open whatever has focus.
      preset: n.preset ?? lu,
      role: t ? "alertdialog" : "dialog",
      rules: (g) => ({
        persistent: () => Md(i().persistentElements),
        onEscape(M) {
          a() === !1 && !g.popup.element()?.contains(ae()) || g.control.hide({ reason: "escape-key", event: M });
        },
        onShow(M) {
          xn.set(M, f), l = void 0;
          for (let R = M.parent; R && !l; R = R.parent)
            l = xn.get(R);
          l?.add(f), o.set({ nested: !!l });
          const C = n.onShow?.(M);
          return () => {
            C?.(), xn.delete(M);
          };
        },
        onOpenChange(M) {
          if (n.onOpenChange?.(M), M) {
            if (ce) {
              const C = g.triggerElement()?.ownerDocument ?? document;
              a() === !0 && pl(C), xd(C.defaultView);
            }
            return;
          }
          s++, o.set({ pending: null });
          for (const C of [...u])
            C.close("parent-close");
          l?.remove(f), l = void 0;
        },
        // Close parts' errors are from the last time it was open.
        open(M, C) {
          o.set({ errors: {} }), C();
        },
        // How Dialog refuses a close, before any rule hears it.
        refusal: (M) => Ed(M, {
          dismissible: i().dismissible !== !1,
          outsidePress: c(),
          pending: o.get().pending !== null,
          beside: a() !== !0 && !t
        }),
        refused: (M) => n.onRefuse?.(M),
        dismiss(M, C) {
          n.intercept?.(M, C.event) || g.control.hide({ reason: M, ...C });
        },
        // `"auto"` focuses an autofocused element first, and an alert dialog its
        // least destructive action, before the first focusable element.
        preferredFocus() {
          const C = g.popup.element()?.querySelector(
            "[autofocus], [data-autofocus]"
          );
          if (C && lt(C))
            return C;
          if (t)
            return Ae(e, "close").find(({ el: R }) => lt(R))?.el;
        },
        bind: n.bind
      })
    }
  ), { control: S } = b.internal;
  function h(g, M, C) {
    if (!o.get().open || o.get().pending !== null)
      return;
    const R = M.action;
    if (!R)
      return S.hide({
        reason: "close-press",
        event: C,
        returnValue: M.value
      });
    const { [g]: V, ...I } = o.get().errors;
    o.set({ errors: I });
    const _ = bt("action", C);
    let T = !1;
    const j = s;
    _i((x) => R(C, x), _, {
      pending(x) {
        j === s && (T = !0, o.set({ pending: x ? g : null }), qt(e, "pending", x, { reason: "action", source: _ }));
      },
      done() {
        j === s && S.hide({
          reason: "action",
          event: T ? void 0 : C,
          returnValue: M.value
        });
      },
      failed: (x) => {
        j === s && (o.set({ errors: { ...o.get().errors, [g]: x } }), qt(e, "error", x, { reason: "action", source: _ }));
      }
    });
  }
  function v(g, M) {
    const C = e.props("trigger", g) ?? {};
    if (!C.disabled) {
      if (o.get().open)
        return S.hide({ reason: "shortcut", event: M });
      S.show({
        event: M,
        by: "keyboard",
        reason: "shortcut",
        trigger: g,
        payload: C.payload
      });
    }
  }
  return {
    ...b,
    // Internal. Used by slots and adapters.
    internal: Object.assign(b.internal, {
      options: i,
      show: S.show,
      hide: S.hide,
      takeOver: S.takeOver,
      alert: t,
      // Where focus goes on open, for a drawer, which binds its content itself.
      initialFocus: () => {
        const { press: g, popup: M, contentProps: C, rules: R } = b.internal;
        return g.initialFocus(
          M.element(),
          C().initialFocus,
          R?.preferredFocus
        );
      },
      closePress: h,
      shortcutPress: v,
      // The shortcut of the trigger an element sits in or beside.
      shortcutOf: (g) => Wu(e, "trigger", g, { beside: !0 }),
      backdropElement: () => r("backdrop")
    })
  };
}
var Od = Pd;
function Td(e, { name: t }) {
  const n = md(e);
  return {
    // A popup trigger whose `shortcut` presses it. A modal dialog's trigger
    // is inert while it's open, and "collapsed" once it closes says nothing
    // useful, so it leaves `aria-expanded` out. A non-modal one keeps it, and
    // so does one that only traps focus, since the page still takes presses.
    trigger: e({
      props: {
        id: "id",
        disabled: "boolean",
        focusableWhenDisabled: "boolean",
        payload: "value",
        shortcut: "string"
      },
      state: n.state,
      attrs: (o, r) => ({
        ...n.attrs(o, r),
        ...o.modal === !0 && { "aria-expanded": void 0 },
        "aria-keyshortcuts": r.props.shortcut ? ze(r.props.shortcut, o.apple) : void 0
      }),
      on: n.on,
      press: n.press,
      bind(o, r) {
        const { key: i, store: a, api: s } = r, c = n.bind(o, r);
        fs(a);
        const l = Iu(
          () => r.props.shortcut,
          (u) => s.internal.shortcutPress(i, u),
          { layer: o },
          (u) => Zt(r, u)
        );
        return () => {
          l(), c?.();
        };
      }
    }),
    backdrop: e({
      state: (o) => ({
        open: o.open,
        nested: o.nested,
        nestedOpen: o.stack > 0
      }),
      // Kept mounted with the content, so both show together.
      present: (o, { api: r }) => o.mounted || !!r.internal.contentProps().keepMounted,
      role: "presentation",
      attrs: (o) => ({
        hidden: o.mounted ? void 0 : "",
        ...Ze(o.open),
        "data-nested": o.nested ? "" : void 0,
        "data-nested-open": o.stack > 0 ? "" : void 0
      }),
      bind(o, { api: r }) {
        return r.internal.preset.resetStyles?.bind(o), r.internal.popup.backdrop(o);
      }
    }),
    content: e({
      props: {
        container: "value",
        initialFocus: "string",
        finalFocus: "string",
        keepMounted: "boolean",
        inline: "boolean"
      },
      connect: bo,
      role: (o, { api: r }) => r.internal.role,
      roles: ["dialog", "alertdialog"],
      state: (o) => ({
        open: o.open,
        modal: o.modal,
        nested: o.nested,
        nestedOpen: o.stack > 0,
        stack: o.stack,
        payload: o.payload,
        pending: o.pending !== null,
        presentation: o.presentation
      }),
      present: (o, { props: r }) => o.mounted || !!r.keepMounted,
      attrs: (o, { id: r, api: i }) => ({
        ...Nl(o, r),
        ...i.internal.triggerName?.contentAttrs(o, r),
        "aria-describedby": o.described ? `${r}-description` : void 0,
        "data-nested": o.nested ? "" : void 0,
        "data-nested-open": o.stack > 0 ? "" : void 0,
        // Only a dialog presents, so only a dialog says how.
        "data-presentation": i.internal.presentation && o.presentation
      }),
      on: {
        keydown(o, { api: r, el: i }) {
          Ml(i, o, Sd) && r.internal.popup.keydown(o);
        }
      },
      bind(o, { api: r, store: i, id: a, key: s }) {
        const c = () => o.style.setProperty("--dialog-stack", String(i.get().stack));
        c();
        const l = i.subscribe(c), u = pd(o, r.internal, s);
        Yi(i, "titled");
        const p = i.get().presentation === "sheet" ? void 0 : ko(o);
        return () => {
          l(), p?.(), u(), o.style.removeProperty("--dialog-stack");
        };
      }
    }),
    title: bd(e),
    description: yd(e),
    close: e({
      props: { id: "id", value: "string", action: "action" },
      state: (o, { key: r }) => ({
        pending: o.pending === r,
        error: o.errors[r]
      }),
      attrs: (o, { key: r }) => ({
        type: "button",
        "data-pending": o.pending === r ? "" : void 0,
        "aria-busy": o.pending === r ? "true" : void 0,
        // Presses do nothing while it's pending. Not the native attribute, which would drop focus.
        "aria-disabled": o.pending === r ? "true" : void 0
      }),
      press: ({ api: o, key: r, props: i }, a) => o.internal.closePress(r, i, a)
    }),
    // Without keys of its own, it shows the shortcut of the trigger it sits in.
    shortcut: Ru(
      e,
      (o, r, i) => i && r.internal.shortcutOf(i)
    )
  };
}
function Cd(e, t, n, o) {
  return Qt({
    name: e,
    // Spread from the shared and own schemas, which TypeScript can't check
    // against `Options` while it's generic. Each half `satisfies` its type.
    options: {
      container: "value",
      open: "boolean",
      defaultOpen: "boolean",
      onOpenChangeComplete: "callback",
      dismissible: "boolean",
      onDismissAttempt: "callback",
      persistentElements: "list",
      pendingAnnouncement: "string",
      ...n
    },
    state: (r) => ({
      open: r.defaultOpen ?? !1,
      mounted: r.open ?? r.defaultOpen ?? !1,
      // Unknown until the parts bind: the server names an open dialog by its title.
      titled: null,
      described: !1,
      trigger: null,
      payload: void 0,
      modal: !0,
      nested: !1,
      stack: 0,
      pending: null,
      errors: {},
      apple: Yc(),
      presentation: "dialog"
    }),
    sync: (r) => ({
      ...r.open !== void 0 && { open: r.open },
      // An alert dialog is always modal.
      modal: r.modal ?? !0
    }),
    api: (r) => Od(
      r,
      t,
      o?.rules(r.store, r.options)
    ),
    // Without an extension there are no extra parts, and spreading undefined adds none.
    slots: (r) => ({
      ...Td(r, { name: e }),
      ...o?.slots(r)
    }),
    agent: { actions: ["setOpen"] }
  });
}
var Dd = {
  rules() {
    let e;
    return {
      preset: cu,
      bind: () => ({ onSheet: (t) => e = t }),
      onRefuse: () => e?.nudge()
    };
  },
  slots: (e) => ({
    viewport: gd(e)
  })
}, Fd = /* @__PURE__ */ Cd(
  "dialog",
  !1,
  {
    onOpenChange: "callback",
    onPayloadChange: "callback",
    modal: dd,
    closeOnOutsidePress: "boolean",
    presentation: "string",
    controller: "value"
  },
  Dd
), Rr = Fd, jr = {
  slots: ["content"],
  container: (e, t) => {
    const o = (t?.slot === "content" ? t.el?.getAttribute("container") ?? null : null) ?? e.getAttribute("container");
    return o ? rd(e, o) : ed(e);
  }
}, Nr = /* @__PURE__ */ new WeakMap();
function Ld(e, t = jr.slots) {
  return {
    slots: t,
    container(n, o) {
      const r = jr.container(n, o), i = Es(n);
      if (!i || Re(i.part(o.slot, o.props))["data-presentation"] !== "sheet")
        return r;
      let a = Nr.get(n);
      if (!a) {
        const l = n.ownerDocument.createElement(e);
        l.setAttribute(
          "data-slot",
          Re(i.part("viewport", {}))["data-slot"] ?? ""
        ), new MutationObserver(
          () => l.hasChildNodes() || l.remove()
        ).observe(l, {
          childList: !0
        }), Nr.set(n, l), a = l;
      }
      const s = Wi(r), c = s ?? n;
      return a.parentNode !== c && c.append(a), Qu(a, s), a;
    }
  };
}
var js = { container: "string" }, $d = ["isOpen", "setOpen", "open", "close", "toggle", "getPayload", "focus"], Id = {
  open: {
    get: (e) => e.isOpen(),
    set: (e, t) => e.setOpen(!!t)
  }
}, Wd = (e) => e.getAttribute("modal") !== "false";
function Rd(e) {
  e.hasAttribute("as-child") || e.hasAttribute("role") || e.querySelector("h1, h2, h3, h4, h5, h6, [role=heading]") || (e.setAttribute("role", "heading"), e.setAttribute("aria-level", "2"));
}
var jd = ["backdrop", "content"], Nd = () => ({ container: void 0 });
function Vd(e, t) {
  Te(e, "trigger", {
    tag: `${t}-trigger`,
    display: "contents",
    target: Me
  }), Te(e, "close", {
    tag: `${t}-close`,
    display: "contents",
    target: Me,
    context: (n) => n.hasAttribute("action") ? { action: zn(n) } : {}
  }), Te(e, "shortcut", {
    tag: `${t}-shortcut`,
    context: (n) => ({
      shortcut: n.closest(`${t}-trigger`)?.getAttribute("shortcut") ?? void 0
    })
  }), Te(e, "backdrop", `${t}-backdrop`), Te(e, "content", {
    tag: `${t}-content`,
    kinds: js
  }), Te(e, "title", {
    tag: `${t}-title`,
    display: "block",
    render: Rd
  }), Te(e, "description", {
    tag: `${t}-description`,
    display: "block",
    // A paragraph, like the p other frameworks render.
    render(n) {
      !n.hasAttribute("as-child") && !n.hasAttribute("role") && n.setAttribute("role", "paragraph");
    }
  });
}
function Bd() {
  on(Rr, {
    root: {
      tag: "ui-dialog",
      kinds: js,
      defaults: {
        modal: !0,
        dismissible: !0,
        closeOnOutsidePress: Wd
      },
      // Selectors of elements that stay usable while it's modal, as a property too.
      properties: ["persistentElements"],
      options: Nd,
      state: Id,
      api: $d,
      portal: Ld("ui-dialog-viewport", jd)
    }
  }), Vd(Rr, "ui-dialog");
}
Bd();
var qd = /* @__PURE__ */ Qt({
  name: "collapsible",
  options: {
    open: "boolean",
    defaultOpen: "boolean",
    onOpenChange: "callback",
    onOpenChangeComplete: "callback",
    disabled: "boolean",
    controller: "value"
  },
  state: (e) => ({
    open: e.defaultOpen ?? !1,
    disabled: !1,
    formDisabled: !1,
    // Shown while it animates out.
    exiting: !1,
    // Whether the panel is in the page, so the trigger can point at it. Null
    // until the trigger binds, like on a server, where an open one is.
    panel: null
  }),
  sync: (e) => ({
    disabled: e.disabled ?? !1,
    ...e.open === void 0 ? {} : { open: e.open }
  }),
  api(e) {
    const { id: t, store: n, options: o, element: r } = e, i = po(e);
    let a;
    const s = Ia("imperative");
    Jt(
      e,
      ["exiting"],
      (u, p) => "open" in u && u.open !== p.open ? { exiting: !u.open && p.panel === !0 } : void 0
    );
    let c = n.get().open;
    n.subscribe(() => {
      const { open: u } = n.get();
      if (u === c)
        return;
      c = u;
      const p = s.take();
      a = u ? p : void 0, n.set({ exiting: !u && n.get().panel === !0 });
    });
    function l(u, { reason: p = "imperative", event: f } = {}) {
      if (n.get().open === u)
        return !1;
      s.set(p);
      const b = i("open", u, { reason: p, event: f });
      return b || s.take(), b;
    }
    return {
      id: t,
      options: o,
      isOpen: () => n.get().open,
      setOpen: l,
      open: (u) => l(!0, u),
      close: (u) => l(!1, u),
      toggle: (u) => l(!n.get().open, u),
      focus: () => r("trigger")?.focus(),
      internal: {
        triggerElement: () => r("trigger"),
        // Find in page shows its match at once, without an animation.
        opening: () => a === void 0 ? "mount" : a === "find-in-page" ? "instant" : "animate",
        registerPanel() {
          return n.set({ panel: !0 }), () => n.set({ panel: !1, exiting: !1 });
        },
        exited: () => n.set({ exiting: !1 }),
        settled(u) {
          a = void 0, o().onOpenChangeComplete?.(u);
        }
      }
    };
  },
  slots: (e) => ({
    root: e({
      state: (t) => ({ open: t.open, disabled: ke(t) }),
      attrs: (t) => ({
        ...Ze(t.open),
        "data-disabled": ke(t) ? "" : void 0
      }),
      bind: (t, { store: n }) => wu(t, n)
    }),
    trigger: e({
      state: (t) => ({ open: t.open, disabled: ke(t) }),
      attrs: (t, { id: n }) => ({
        id: `${n}-trigger`,
        type: "button",
        "aria-expanded": String(t.open),
        "aria-controls": t.panel ?? t.open ? `${n}-panel` : void 0,
        "aria-disabled": ke(t) ? "true" : void 0,
        ...Ze(t.open),
        "data-disabled": ke(t) ? "" : void 0
      }),
      // The panel coming and going moves the reference without rendering the trigger again.
      direct: kc(["aria-controls"]),
      press({ api: t, el: n, store: o }, r) {
        if (ke(o.get())) {
          r?.preventDefault();
          return;
        }
        ja(n), t.toggle({ reason: "trigger-press", event: r });
      },
      on: { keydown: (t, { el: n }) => Ra(t, n) },
      bind(t, { store: n }) {
        return Yi(n, "panel"), Wa(t);
      }
    }),
    panel: e({
      props: { keepMounted: "boolean", hiddenUntilFound: "boolean" },
      present: (t, { props: n }) => t.open || t.exiting || !!n.keepMounted || !!n.hiddenUntilFound,
      state: (t) => ({ open: t.open, disabled: ke(t) }),
      attrs: (t, { id: n, props: o }) => ({
        id: `${n}-panel`,
        ...gi(t.open || t.exiting, !!o.hiddenUntilFound),
        ...Ze(t.open),
        "data-disabled": ke(t) ? "" : void 0
      }),
      bind(t, n) {
        const { api: o, store: r } = n, i = o.internal.registerPanel(), a = La(t, {
          size(s, c, l) {
            s.style.setProperty("--collapsible-panel-height", c), s.style.setProperty("--collapsible-panel-width", l);
          },
          isOpen: () => r.get().open,
          isExiting: () => r.get().exiting,
          isFindable: () => !!n.props.hiddenUntilFound,
          opening: o.internal.opening,
          reveal: (s) => o.open({ reason: "find-in-page", event: s }),
          trigger: o.internal.triggerElement,
          subscribe: $a(r, n),
          settled: o.internal.settled,
          exited: o.internal.exited
        });
        return () => {
          a(), i();
        };
      }
    })
  }),
  agent: { actions: ["setOpen"] }
}), zd = qd;
function Hd() {
  on(zd, {
    root: {
      tag: "ui-collapsible",
      display: "block",
      state: {
        open: {
          get: (e) => e.isOpen(),
          set: (e, t) => e.setOpen(!!t)
        }
      },
      api: ["isOpen", "setOpen", "open", "close", "toggle", "focus"]
    },
    // A wrapper, so the trigger stays a real button with its built-in behavior.
    trigger: {
      tag: "ui-collapsible-trigger",
      display: "contents",
      target: Me
    },
    panel: { tag: "ui-collapsible-panel", display: "block" }
  });
}
Hd();
var Ns = 8;
function Vr(e, t, n) {
  return e === "up" ? -n : e === "down" ? n : e === "left" ? -t : t;
}
function Yd(e) {
  return Math.sign(e) * 4 * Math.log1p(Math.abs(e) / 4);
}
function Kd(e, t, n, o) {
  const r = (i, a, s) => i < 0 && o.includes(a) || i > 0 && o.includes(s) ? i : Yd(i);
  return n === "x" ? { x: r(e, "left", "right"), y: 0 } : { x: 0, y: r(t, "up", "down") };
}
function Ud({
  x: e,
  y: t,
  velocityX: n,
  velocityY: o,
  directions: r,
  threshold: i = 40,
  flick: a = 0.3
}) {
  for (const s of r) {
    const c = Vr(s, e, t), l = Vr(s, n, o);
    if (c >= i || c > Ns && l >= a)
      return s;
  }
  return null;
}
function Xd(e, t, n) {
  if (Math.hypot(e, t) < Ns)
    return;
  const o = Math.abs(e) > Math.abs(t) ? "x" : "y";
  return (o === "x" ? n.some(
    (i) => i === "left" || i === "right"
  ) : n.some(
    (i) => i === "up" || i === "down"
  )) ? o : null;
}
function _d(e, t, n, o, r) {
  const i = { x: n.clientX, y: n.clientY }, a = [{ x: i.x, y: i.y, time: n.timeStamp }];
  let s = "x";
  e.startOnMove(t, n, {
    pick(c) {
      const l = Xd(
        c.clientX - i.x,
        c.clientY - i.y,
        o
      );
      if (l !== void 0)
        return l === null ? !1 : (s = l, r.onStart(s), !0);
    },
    onMove: ({ x: c, y: l, event: u }) => {
      a.push({ x: c, y: l, time: u.timeStamp }), a.length > 2 && a.shift(), r.onMove(Kd(c - i.x, l - i.y, s, o));
    },
    onEnd: (c, l) => {
      const [u, p] = a, f = p ? Math.max(1, p.time - u.time) : 1 / 0, b = c.clientX - i.x, S = c.clientY - i.y, h = l ? null : Ud({
        x: s === "x" ? b : 0,
        y: s === "y" ? S : 0,
        velocityX: p ? (p.x - u.x) / f : 0,
        velocityY: p ? (p.y - u.y) / f : 0,
        directions: o
      });
      r.onEnd(h, c);
    }
  });
}
var Zd = `@layer ui-sdk {
:where([data-slot="toast-region"]) { position: fixed; z-index: 2147483000; display: flex; flex-direction: column; max-width: 100vw }
:where([data-slot="toast-region"][data-side="bottom"]) { bottom: calc(var(--keyboard-inset, 0px) + env(safe-area-inset-bottom, 0px)) }
:where([data-slot="toast-region"][data-side="top"]) { top: env(safe-area-inset-top, 0px) }
:where([data-slot="toast-region"][data-align="start"]) { inset-inline-start: env(safe-area-inset-left, 0px) }
:where([data-slot="toast-region"][data-align="end"]) { inset-inline-end: env(safe-area-inset-right, 0px) }
:where([data-slot="toast-region"][data-align="center"]) { left: 50%; translate: -50% 0 }
:where([data-slot="toast-list"]) { margin: 0; padding: 0; list-style: none }
}`;
function Gd(e) {
  Pe(e, "ui-sdk-toast-defaults", Zd);
}
function Jd(e, t, n) {
  const o = [e === "top" ? "up" : "down"];
  return t === "end" && o.push(n ? "left" : "right"), t === "start" && o.push(n ? "right" : "left"), o;
}
function Qd(e, t) {
  let n = 0, o = 0;
  const r = /* @__PURE__ */ new Map();
  for (const a of e) {
    if (a.leaving)
      continue;
    r.set(a.id, { index: a.index, offset: n });
    const s = t.get(a.id) ?? 0;
    n += s, o += s;
  }
  const i = e.find((a) => !a.leaving);
  return { layout: r, total: o, front: i ? t.get(i.id) : 0 };
}
function ef(e) {
  const { style: t } = e, n = t.getPropertyValue("height"), o = t.getPropertyPriority("height");
  t.setProperty("height", "auto", "important");
  const r = getComputedStyle(e);
  let i = parseFloat(r.height);
  if (r.boxSizing !== "border-box")
    for (const a of ["Top", "Bottom"])
      i += parseFloat(r[`padding${a}`]) + parseFloat(r[`border${a}Width`]);
  return t.setProperty("height", n, o), getComputedStyle(e).height, i;
}
function kt(e, t, n) {
  Number.isNaN(n) ? e.style.removeProperty(t) : e.style.setProperty(t, `${n}px`);
}
function tf(e, t, n) {
  const o = e.indexOf(t), r = e.filter((i) => i !== t);
  return r.length ? r[Math.min(Math.max(o, 0), r.length - 1)] : n;
}
function nf(e) {
  const t = e.target?.ownerDocument;
  if (!t)
    return !1;
  const { clientX: n, clientY: o } = e, r = t.caretPositionFromPoint?.(n, o), i = r ? r.offsetNode : t.caretRangeFromPoint?.(n, o)?.startContainer;
  if (i?.nodeType !== Node.TEXT_NODE)
    return !1;
  for (let s = i.parentElement; s; s = s.parentElement) {
    const { userSelect: c, webkitUserSelect: l } = getComputedStyle(s), u = c || l;
    if (u === "none")
      return !1;
    if (u && u !== "auto")
      break;
  }
  const a = t.createRange();
  return a.selectNodeContents(i), Array.from(a.getClientRects()).some(
    (s) => n >= s.left && n <= s.right && o >= s.top && o <= s.bottom
  );
}
function of(e, t) {
  const n = e.ownerDocument, o = n.defaultView ?? window, r = () => t.away("page-hide", n.visibilityState === "hidden"), i = [
    G(
      e,
      "pointerenter",
      (a) => a.pointerType !== "touch" && t.hover(!0)
    ),
    G(
      e,
      "pointerleave",
      (a) => a.pointerType !== "touch" && t.hover(!1)
    ),
    G(e, "focusin", (a) => {
      const s = a.relatedTarget;
      t.focus(!0, s && !e.contains(s) ? s : void 0);
    }),
    G(e, "focusout", (a) => {
      const s = a.relatedTarget;
      if (s)
        return void (!e.contains(s) && t.focus(!1));
      queueMicrotask(
        () => (!n.hasFocus() || !e.contains(n.activeElement)) && t.focus(!1)
      );
    }),
    G(
      o,
      "blur",
      () => setTimeout(
        () => n.activeElement?.tagName !== "IFRAME" && t.away("window-blur", !0)
      )
    ),
    G(o, "focus", () => t.away("window-blur", !1))
  ];
  return n.addEventListener("visibilitychange", r), n.visibilityState === "hidden" && t.away("page-hide", !0), () => {
    i.forEach((a) => a()), n.removeEventListener("visibilitychange", r);
  };
}
function rf(e, t = () => Date.now()) {
  const n = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Set();
  let r = [];
  function i(c) {
    c.startedAt !== void 0 && (clearTimeout(c.timer), c.remaining -= t() - c.startedAt, c.startedAt = void 0, c.timer = void 0);
  }
  function a(c, l) {
    l.startedAt !== void 0 || !Number.isFinite(l.remaining) || (l.startedAt = t(), l.timer = setTimeout(
      () => {
        l.startedAt = void 0, l.timer = void 0, l.remaining = 0, e(c) === !1 && n.get(c) === l && (l.remaining = l.duration, s());
      },
      Math.max(0, l.remaining)
    ));
  }
  function s() {
    const c = new Set(r.map((l) => l.id));
    for (const [l, u] of n)
      c.has(l) || i(u);
    for (const l of r) {
      let u = n.get(l.id);
      (!u || u.version !== l.version) && (u && i(u), u = {
        version: l.version,
        duration: l.duration,
        remaining: l.duration
      }, n.set(l.id, u)), o.size || l.held ? i(u) : a(l.id, u);
    }
  }
  return {
    /**
     * The toasts on screen now, and the ids still in the queue. Countdowns for
     * toasts that left the queue are dropped.
     */
    update(c, l) {
      r = c;
      for (const [u, p] of n)
        l.has(u) || (i(p), n.delete(u));
      s();
    },
    /** Pauses every countdown for a reason, until that reason is cleared. */
    pause(c) {
      o.has(c) || (o.add(c), s());
    },
    /** Clears one reason. Countdowns resume once no reason is left. */
    resume(c) {
      o.delete(c) && s();
    },
    /** Whether anything pauses the countdowns now. */
    isPaused: () => o.size > 0,
    /** The time a toast has left, in ms, for tests and devtools. */
    remaining(c) {
      const l = n.get(c);
      if (l)
        return l.startedAt === void 0 ? l.remaining : l.remaining - (t() - l.startedAt);
    },
    /** Stops every countdown, for when the region leaves the page. */
    destroy() {
      for (const c of n.values())
        i(c);
      n.clear();
    }
  };
}
var we = (e, t) => e.find((n) => n.toast.id === t), xt = (e) => e.alwaysExpanded || e.hovered || e.focused, _t = (e) => e.some((t) => !t.leaving), sf = (e) => ({
  items: [],
  toaster: e.toaster ?? vo,
  side: e.side ?? "bottom",
  align: e.align ?? "end",
  maxVisible: e.maxVisible ?? 3,
  alwaysExpanded: !!e.expanded,
  shortcut: e.shortcut === void 0 ? "F6" : e.shortcut,
  label: e.label,
  hovered: !1,
  focused: !1,
  // Pending and failed actions and close buttons, by part key.
  buttons: {}
}), af = (e) => ({
  toaster: e.toaster ?? vo,
  side: e.side ?? "bottom",
  align: e.align ?? "end",
  maxVisible: e.maxVisible ?? 3,
  alwaysExpanded: !!e.expanded,
  shortcut: e.shortcut === void 0 ? "F6" : e.shortcut,
  label: e.label
});
function cf(e) {
  const { store: t, options: n, onDestroy: o, element: r } = e, i = Pu(o), a = Ii(), s = () => t.get().toaster, c = n(), l = rf((d) => R(d, "timeout")), u = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new Set();
  let f, b;
  const S = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map(), v = /* @__PURE__ */ new Set(), g = /* @__PURE__ */ new Map();
  let M = null, C = !1;
  const R = (d, y, A) => Or(s()).close(d, y, A);
  Zi(e, () => {
    const { buttons: d } = t.get();
    for (const y in d)
      if (d[y].pending)
        return !0;
    return !1;
  });
  function I() {
    const { items: d, maxVisible: y } = t.get(), A = s().toasts(), P = A.slice(0, Math.max(0, y)), B = new Set(P.map((K) => K.id)), $ = d.filter((K) => !B.has(K.toast.id)).map((K) => K.leaving ? K : { ...K, leaving: !0 }), z = [
      ...P.map((K, te) => ({ toast: K, index: te, leaving: !1 })),
      ...$
    ].sort((K, te) => te.toast.order - K.toast.order);
    t.set({ items: z }), _();
    for (const K of P)
      u.get(K.id) !== K.version && (u.set(K.id, K.version), p.add(K.id));
    const H = new Set(A.map((K) => K.id));
    for (const K of u.keys())
      H.has(K) || u.delete(K);
    p.size && j();
  }
  function _() {
    const d = t.get().items.filter((y) => !y.leaving);
    l.update(
      d.map(({ toast: y }) => ({
        id: y.id,
        version: y.version,
        duration: y.duration,
        held: v.has(y.id)
      })),
      new Set(
        s().toasts().map((y) => y.id)
      )
    );
  }
  function T(d) {
    const y = [
      r("title", d.id),
      r("description", d.id)
    ].filter((P) => !!P && !P.hidden);
    if (y.length)
      return y.map((P) => rr(P).trim()).filter(Boolean).join(". ");
    const A = r("root", d.id);
    return A ? rr(A).trim() : [d.title, d.description].filter((P) => typeof P == "string").join(". ");
  }
  function j() {
    const d = Date.now();
    b ??= d, clearTimeout(f), f = setTimeout(
      x,
      Math.max(0, Math.min(100, b + 400 - d))
    );
  }
  function x() {
    f = void 0, b = void 0;
    const d = { polite: [], assertive: [] };
    for (const y of t.get().items) {
      if (y.leaving || !p.has(y.toast.id))
        continue;
      const A = T(y.toast);
      A && d[y.toast.priority].push(A);
    }
    p.clear();
    for (const y of ["assertive", "polite"])
      d[y].length && cs(d[y].join(". "), { priority: y });
  }
  function w(d) {
    S.delete(d);
    const { items: y } = t.get();
    y.some((A) => A.leaving && A.toast.id === d) && t.set({
      items: y.filter(
        (A) => !(A.leaving && A.toast.id === d)
      )
    }), we(t.get().items, d) || J(d);
  }
  function E() {
    for (const d of t.get().items) {
      const y = d.toast.id, A = S.get(y);
      if (!d.leaving) {
        A && (A(), S.delete(y));
        continue;
      }
      if (A)
        continue;
      const P = r("root", y);
      if (!P) {
        S.set(y, () => {
        }), queueMicrotask(() => w(y));
        continue;
      }
      P.contains(ae(P.ownerDocument)) && L(P), S.set(
        y,
        Gt(P, () => w(y))
      );
    }
    N();
  }
  function L(d) {
    const { items: y } = t.get(), A = Ae(e, "root").filter(({ el: B, key: $ }) => B === d || !we(y, $)?.leaving).map(({ el: B }) => B), P = M?.isConnected ? M : void 0;
    tf(A, d, P)?.focus({ preventScroll: !0 });
  }
  function N() {
    const d = r("region");
    if (!d)
      return;
    const { items: y } = t.get(), A = Qd(
      y.map((P) => ({
        id: P.toast.id,
        index: P.index,
        leaving: P.leaving
      })),
      h
    );
    A.front !== void 0 && kt(d, "--toast-front-height", A.front), kt(d, "--toast-stack-height", A.total), d.style.setProperty("--toast-count", String(A.layout.size));
    for (const [P, B] of A.layout) {
      const $ = r("root", P);
      if (!$)
        continue;
      $.style.setProperty("--toast-index", String(B.index)), kt($, "--toast-offset", B.offset);
      const z = h.get(P);
      z !== void 0 && kt($, "--toast-height", z);
    }
  }
  function U(d, y, A) {
    const P = { ...t.get().buttons };
    A ? (P[d] = A, g.set(d, y)) : (delete P[d], g.delete(d)), t.set({ buttons: P });
  }
  function J(d) {
    const y = [...g].filter(([, P]) => P === d).map(([P]) => P);
    if (!y.length)
      return;
    const A = { ...t.get().buttons };
    for (const P of y)
      delete A[P], g.delete(P);
    t.set({ buttons: A });
  }
  function W(d, y) {
    y ? v.add(d) : v.delete(d), _();
  }
  function X() {
    const d = r("region");
    if (!d)
      return !1;
    const y = ae(d.ownerDocument);
    if (y && d.contains(y))
      return ee(), !0;
    const A = Ae(e, "root").find(
      ({ key: P }) => !we(t.get().items, P)?.leaving
    );
    return A ? (M = y, C = !0, A.el.focus({ preventScroll: !0 }), !0) : !1;
  }
  function ee() {
    C = !1, M?.isConnected && M.focus({ preventScroll: !0 });
  }
  const re = (d) => l.pause(d), ne = (d) => l.resume(d);
  function le(d) {
    const y = d.ownerDocument;
    yo(y, ['[data-slot="toast-region"]']), as(y), Gd(y);
    const A = () => {
      if (!d.isConnected)
        return requestAnimationFrame(A);
      try {
        d.showPopover();
      } catch {
      }
    };
    zt() && (d.setAttribute("popover", "manual"), A());
    const P = [
      q(),
      el(d),
      ko(d),
      // The user's attention: each kind pauses the timers on its own.
      of(d, {
        hover: (H) => {
          t.set({ hovered: H }), H ? re("item-hover") : ne("item-hover");
        },
        focus: (H, K) => {
          H && !t.get().focused && K && (M = K), H || (C = !1), t.set({ focused: H }), H ? re("focus-in") : ne("focus-in");
        },
        away: (H, K) => K ? re(H) : ne(H)
      })
    ];
    let B = null, $ = () => {
    };
    const z = () => {
      const H = t.get().shortcut || null;
      H !== B && ($(), B = H, $ = H ? $u(H, () => X(), {
        layer: d,
        // A function key, like F6, types nothing, so it works from text fields too.
        allowInInput: /^F\d+$/i.test(H),
        when: () => _t(t.get().items),
        description: "Move focus to notifications"
      }) : () => {
      });
    };
    return z(), P.push(t.subscribe(z), () => $()), N(), () => {
      P.forEach((H) => H());
      for (const H of [
        "item-hover",
        "focus-in",
        "window-blur",
        "page-hide"
      ])
        ne(H);
      t.set({ hovered: !1, focused: !1 });
    };
  }
  function de(d, y) {
    if (d.key !== "Tab" || !C)
      return;
    const A = Ie(y), P = d.shiftKey ? A[0] : A.at(-1);
    d.target !== P || !M?.isConnected || (d.preventDefault(), ee());
  }
  function ie(d) {
    const y = r("root", d);
    if (!y)
      return;
    const A = (P) => {
      const B = r(P, d);
      return B && !B.hidden ? B.id : void 0;
    };
    Vt(
      y,
      {
        "aria-labelledby": A("title"),
        "aria-describedby": A("description")
      },
      "toast-labels"
    );
  }
  function he(d, y) {
    const P = [we(t.get().items, y)?.leaving ? () => {
    } : je(d)];
    ie(y);
    let B = !0, $, z = !1;
    const H = () => {
      const oe = we(t.get().items, y);
      if (!B || z || !oe || oe.leaving || !d.isConnected)
        return;
      const ue = d.getAnimations().filter(
        (Z) => "transitionProperty" in Z && Z.transitionProperty === "height"
      );
      if (ue.length) {
        z = !0, Promise.allSettled(
          ue.map((Z) => Z.finished)
        ).then(() => {
          z = !1, H();
        });
        return;
      }
      const D = ef(d);
      h.get(y) !== D && (h.set(y, D), N());
    }, K = new ResizeObserver((oe) => {
      let ue = !1;
      for (const D of oe)
        if (D.target !== d)
          ue = !0;
        else {
          const Z = D.borderBoxSize?.[0], fe = `${Z?.inlineSize} ${(Z?.blockSize ?? 0) - (D.contentBoxSize?.[0]?.blockSize ?? 0)}`;
          fe !== $ && (ue = !0), $ = fe;
        }
      ue && H();
    }), te = () => {
      for (const oe of d.children)
        K.observe(oe, { box: "border-box" });
    }, Q = new MutationObserver((oe) => {
      oe.some(
        (ue) => ue.type !== "attributes" || ue.target === d
      ) && (te(), H());
    });
    return K.observe(d), te(), Q.observe(d, {
      subtree: !0,
      childList: !0,
      characterData: !0,
      attributeFilter: ["class"]
    }), H(), P.push(
      () => {
        B = !1, K.disconnect(), Q.disconnect();
      },
      G(d, "pointerdown", (oe) => m(d, y, oe))
    ), N(), () => P.forEach((oe) => oe());
  }
  function m(d, y, A) {
    const P = we(t.get().items, y)?.toast;
    if (!i.accepts(A) || !P || P.dismissible === !1 || A.target?.closest(
      "input, textarea, select, [contenteditable]:not([contenteditable='false'])"
    ))
      return;
    const { side: $, align: z } = t.get(), H = Jd($, z, mt(d));
    A.pointerType === "mouse" && nf(A) || _d(i, d, A, H, {
      onStart: () => {
        d.ownerDocument.getSelection()?.removeAllRanges(), d.setAttribute("data-swiping", ""), re("swipe");
      },
      onMove: ({ x: K, y: te }) => {
        d.style.setProperty("--toast-swipe-x", `${K}px`), d.style.setProperty("--toast-swipe-y", `${te}px`);
      },
      onEnd: (K, te) => {
        if (d.removeAttribute("data-swiping"), ne("swipe"), K && R(y, "swipe", te)) {
          d.setAttribute("data-swipe-direction", K);
          return;
        }
        d.style.removeProperty("--toast-swipe-x"), d.style.removeProperty("--toast-swipe-y");
      }
    });
  }
  function k(d, y, A, P, B, $) {
    if (t.get().buttons[d]?.pending)
      return;
    const z = a(B, $);
    _i((H) => A?.($, H), z, {
      pending: (H) => {
        U(d, y, { pending: H }), W(y, H), qt(e, "pending", H, { reason: B, source: z });
      },
      done: () => {
        t.get().buttons[d] && U(d, y, void 0), P && R(y, B, $);
      },
      failed: (H) => {
        U(d, y, { pending: !1, error: H }), qt(e, "error", H, { reason: B, source: z });
      }
    });
  }
  let O = 0, F = () => {
  };
  l.pause("detached");
  function Y(d) {
    const y = d.subscribe(I), A = Or(d).attachRegion(
      c.placed ?? !0
    );
    return () => {
      y(), A();
    };
  }
  function q() {
    if (O++ === 0) {
      let y = s(), A = Y(y), P = t.get().maxVisible;
      const B = t.subscribe(() => {
        const { maxVisible: $, toaster: z } = t.get();
        (z !== y || $ !== P) && (z !== y && (A(), A = Y(y = z)), P = $, I()), E();
      });
      F = () => {
        A(), B();
      }, I(), ne("detached");
    }
    let d = !0;
    return () => {
      d && (d = !1, !(--O > 0) && (F(), re("detached")));
    };
  }
  return o(() => {
    F(), l.destroy(), clearTimeout(f), S.forEach((d) => d());
  }), {
    /** Moves focus to the newest toast, or back where it was when focus is already in the region. Returns whether it moved. */
    focus: X,
    /** Pauses every timer in the region for a reason, until `resume(reason)`. Other reasons keep their own hold. */
    pause: re,
    /** Clears one pause reason. Timers run again once no reason is left. */
    resume: ne,
    internal: {
      bindRegion: le,
      bindToast: he,
      regionKeydown: de,
      label: ie,
      press: k,
      close: R,
      toaster: s,
      // Follows the toaster while the region is on the page. Headless tests call it without an element.
      connect: q
    }
  };
}
var lf = cf, uf = (e) => ({
  region: e({
    // A landmark only while there's something in it.
    role: (t) => _t(t.items) ? "region" : void 0,
    roles: ["region"],
    attrs: (t) => {
      const n = _t(t.items);
      return {
        "aria-label": n ? t.label ?? "Notifications" : void 0,
        "aria-keyshortcuts": n && t.shortcut ? ze(t.shortcut) : void 0,
        "data-side": t.side,
        "data-align": t.align,
        "data-expanded": xt(t) ? "" : void 0
      };
    },
    state: (t) => ({
      side: t.side,
      align: t.align,
      expanded: xt(t),
      toasts: t.items
    }),
    on: {
      keydown: (t, { el: n, api: o }) => n && o.internal.regionKeydown(t, n)
    },
    bind: (t, { api: n }) => n.internal.bindRegion(t)
  }),
  list: e({}),
  root: e({
    present: (t, { key: n }) => !!we(t.items, n),
    attrs: (t, { key: n }) => {
      const o = we(t.items, n);
      return o ? {
        tabindex: "0",
        "data-type": o.toast.type,
        // A closing toast keeps it, so it leaves from where it was.
        "data-front": o.index === 0 ? "" : void 0,
        "data-expanded": xt(t) ? "" : void 0,
        // Swipes are the toast's, not the page's.
        style: o.toast.dismissible === !1 ? void 0 : "touch-action:none"
      } : {};
    },
    state: (t, { key: n }) => {
      const o = we(t.items, n);
      return {
        type: o?.toast.type ?? "default",
        index: o?.index ?? 0,
        front: !!o && o.index === 0,
        expanded: xt(t),
        // A part can render once more after its toast left the region.
        leaving: !o || o.leaving
      };
    },
    on: {
      keydown: (t, { key: n, api: o }) => {
        if (t.key !== "Escape")
          return;
        const r = o.internal.toaster().toasts().find((i) => i.id === n);
        !r || r.dismissible === !1 || (t.preventDefault(), o.internal.close(n, "escape-key", t));
      }
    },
    bind: (t, { key: n, api: o }) => o.internal.bindToast(t, n)
  }),
  title: e({
    props: { id: { kind: "string", from: "root" } },
    attrs: (t, { id: n, key: o }) => ({ id: `${n}-${Le(o)}-title` }),
    bind: (t, { key: n, api: o }) => (o.internal.label(n), () => queueMicrotask(() => o.internal.label(n)))
  }),
  description: e({
    props: { id: { kind: "string", from: "root" } },
    attrs: (t, { id: n, key: o }) => ({ id: `${n}-${Le(o)}-description` }),
    bind: (t, { key: n, api: o }) => (o.internal.label(n), () => queueMicrotask(() => o.internal.label(n)))
  }),
  action: e({
    props: {
      id: "id",
      toast: { kind: "string", from: "root.id" },
      onAction: "action",
      dismiss: "boolean"
    },
    attrs: (t, { key: n }) => Br(t.buttons[n]),
    state: (t, { key: n }) => ({
      pending: !!t.buttons[n]?.pending,
      error: t.buttons[n]?.error
    }),
    press: ({ key: t, props: n, api: o }, r) => {
      const i = o.internal.toaster().toasts().find((a) => a.id === n.toast)?.action;
      o.internal.press(
        t,
        n.toast,
        n.onAction ?? i?.onAction,
        n.dismiss ?? i?.dismiss ?? !0,
        "action",
        r
      );
    }
  }),
  close: e({
    props: {
      id: "id",
      toast: { kind: "string", from: "root.id" },
      action: "action"
    },
    attrs: (t, { key: n }) => Br(t.buttons[n]),
    state: (t, { key: n }) => ({
      pending: !!t.buttons[n]?.pending,
      error: t.buttons[n]?.error
    }),
    press: ({ key: t, props: n, api: o }, r) => o.internal.press(
      t,
      n.toast,
      n.action,
      !0,
      "close-press",
      r
    )
  })
});
function Br(e) {
  return {
    "data-pending": e?.pending ? "" : void 0,
    "aria-busy": e?.pending ? "true" : void 0,
    // Presses do nothing while it's pending. Not the native attribute, which would drop focus.
    "aria-disabled": e?.pending ? "true" : void 0
  };
}
function df(e) {
  if (e !== null)
    return e === "none" || e === "" ? null : e;
}
var ff = /* @__PURE__ */ Qt({
  name: "toast",
  options: {
    toaster: "value",
    side: "string",
    align: "string",
    maxVisible: "number",
    expanded: "boolean",
    shortcut: df,
    pendingAnnouncement: "string",
    // Internal: passed by renderers.
    placed: "boolean",
    label: "string"
  },
  state: sf,
  sync: af,
  controlled: [],
  // Arrow functions, so TypeScript infers the slot names before it checks the api and the parts.
  api: (e) => lf(e),
  slots: (e) => uf(e),
  agent: { actions: ["pause"], shown: (e) => _t(e.items) }
}), pf = ff, eo = /* @__PURE__ */ new WeakMap(), Sn = /* @__PURE__ */ new WeakMap(), rn = /* @__PURE__ */ new WeakSet(), So = /* @__PURE__ */ new WeakMap(), An = /* @__PURE__ */ new WeakMap(), Ke = (e) => document.createElement(e);
function qr(e) {
  const t = Ke(e), n = Ke("button");
  return n.setAttribute("type", "button"), t.append(n), t;
}
function hf() {
  const e = Ke("ui-toast"), t = Ke("div");
  t.append(Ke("ui-toast-title"), Ke("ui-toast-description")), e.append(t);
  const n = qr("ui-toast-close");
  return rn.add(n), e.append(qr("ui-toast-action"), n), e;
}
function mf(e) {
  const t = e.content.cloneNode(!0).querySelector("ui-toast");
  for (const n of t.querySelectorAll("ui-toast-close"))
    (Me(n) ?? n).childNodes.length || rn.add(n);
  return t;
}
var gf = (e) => (t, n) => {
  const o = e.closest("ui-toast");
  return o ? So.get(o)?.cancel?.onCancel?.(t, n) : void 0;
};
function bf(e, t) {
  So.set(e, t);
  const n = [
    ["ui-toast-title", t.title],
    ["ui-toast-description", t.description],
    ["ui-toast-action", t.action?.label],
    ["ui-toast-close", t.cancel?.label]
  ];
  for (const [o, r] of n)
    for (const i of e.querySelectorAll(o)) {
      if (o === "ui-toast-close" && !rn.has(i))
        continue;
      const a = o === "ui-toast-action" || o === "ui-toast-close" ? Me(i) ?? i : i;
      (Sn.has(a) ? Sn.get(a) === r : a.childNodes.length) || (i.hidden = r == null, a.replaceChildren(...r == null ? [] : [r]), Sn.set(a, r));
    }
}
function zr(e, t, n = !1) {
  const o = eo.get(e);
  if (!o)
    return;
  const r = e.querySelector(":scope > template"), i = t.get().items, a = new Set(i.map((c) => c.toast.id));
  for (const [c, l] of o.toasts)
    a.has(c) || (o.toasts.delete(c), l.remove());
  let s = null;
  for (const { toast: c } of i) {
    let l = o.toasts.get(c.id);
    l || (l = r ? mf(r) : hf(), l.setAttribute("toast", c.id), o.toasts.set(c.id, l)), (n || So.get(l) !== c) && (bf(l, c), e.renderToast?.(c, l)), t.api.internal.label(c.id);
    const u = s ? s.nextElementSibling : o.list.firstElementChild;
    u !== l && o.list.insertBefore(l, u), s = l;
  }
}
function yf(e, t) {
  if (!eo.has(e)) {
    const n = document.createElement("ol");
    n.setAttribute("data-slot", "toast-list"), e.append(n), eo.set(e, { list: n, toasts: /* @__PURE__ */ new Map() });
  }
  return zr(e, t, !0), t.subscribe(() => zr(e, t));
}
function vf() {
  on(pf, {
    root: {
      tag: "ui-toast-region",
      self: "region",
      display: "block",
      // The region sets these itself: whether a host placed it, and its author's name.
      kinds: { placed: null, label: null },
      // Described on `UiToastRegionElement`.
      properties: ["renderToast"],
      options: (e) => (An.has(e) || An.set(e, e.getAttribute("aria-label") ?? void 0), {
        placed: !e.hosted,
        label: An.get(e)
      }),
      api: ["focus", "pause", "resume"],
      render: (e, t) => yf(e, t)
    },
    toast: {
      tag: "ui-toast",
      // Each toast fills the root slot, since the region fills `region`.
      slot: "root",
      display: "block",
      context: (e) => ({
        id: e.getAttribute("toast") ?? void 0
      }),
      // In the region's list, each toast is an item of it.
      render: (e) => e.setAttribute("role", "listitem")
    },
    title: { tag: "ui-toast-title", display: "block" },
    description: { tag: "ui-toast-description", display: "block" },
    // Runs the toast's action. Without one, an `action` attribute fires a
    // cancelable `action` event; pass a Promise to `event.detail.waitUntil()` to
    // keep the toast open, and the button pending, until it settles.
    action: {
      tag: "ui-toast-action",
      defaults: { dismiss: !0 },
      display: "contents",
      target: Me,
      // Always present, so the toast's own action runs when there's no attribute.
      context: (e) => ({
        onAction: e.hasAttribute("action") ? zn(e) : void 0
      })
    },
    // Closes the toast. With an `action` attribute, fires `action` first, like the action part.
    close: {
      tag: "ui-toast-close",
      display: "contents",
      target: Me,
      context: (e) => ({
        action: rn.has(e) ? gf(e) : e.hasAttribute("action") ? zn(e) : void 0
      })
    }
  });
}
var Qe = vo;
vf();
function Vs(e) {
  return e.towardMore ? !e.atLargest && e.expandOnScroll ? "sheet" : "scroll" : e.scrollAtStart ? "sheet" : "scroll";
}
function wf(e, t) {
  return e * t / (1 - t);
}
function Hr(e) {
  const { extent: t, velocity: n, candidates: o } = e;
  if (Math.abs(n) < e.minFlingVelocity)
    return et(o, t);
  const r = t + wf(n, e.rate), i = kf(o, t, Math.sign(n));
  let a = et(o, r);
  return (n > 0 ? o[a] <= t + 0.5 : o[a] >= t - 0.5) && i !== -1 && (a = i), !e.skipSnapPoints && i !== -1 && (a = n > 0 ? Math.min(a, i) : Math.max(a, i)), a;
}
function et(e, t) {
  let n = 0;
  for (let o = 1; o < e.length; o++)
    Math.abs(e[o] - t) < Math.abs(e[n] - t) && (n = o);
  return n;
}
function kf(e, t, n) {
  if (n > 0)
    return e.findIndex((o) => o > t + 0.5);
  for (let o = e.length - 1; o >= 0; o--)
    if (e[o] < t - 0.5)
      return o;
  return -1;
}
var Ao = 0.55;
function Yr(e, t, n = Ao) {
  return e <= 0 ? 0 : (1 - 1 / (e * n / t + 1)) * t;
}
function to(e, t, n = Ao) {
  return e <= 0 ? 0 : (1 / (1 - Math.min(e / t, 0.999999)) - 1) * t / n;
}
function xf(e, t, n = Ao) {
  if (e <= 0)
    return 1;
  const o = e * n / t + 1;
  return n / (o * o);
}
function Eo(e, t, n, o) {
  const r = 2 * Math.PI / (e * 1e3), i = t;
  return Math.abs(i - 1) < 1e-6 ? Af(r, n, o) : i < 1 ? Sf(r, i, n, o) : Ef(r, i, n, o);
}
function Sf(e, t, n, o) {
  const r = t * e, i = e * Math.sqrt(1 - t * t), a = (o + r * n) / i;
  return {
    position: (s) => Math.exp(-r * s) * (n * Math.cos(i * s) + a * Math.sin(i * s)),
    velocity: (s) => {
      const c = Math.cos(i * s), l = Math.sin(i * s);
      return Math.exp(-r * s) * ((a * i - r * n) * c - (n * i + r * a) * l);
    }
  };
}
function Af(e, t, n) {
  const o = n + e * t;
  return {
    position: (r) => Math.exp(-e * r) * (t + o * r),
    velocity: (r) => Math.exp(-e * r) * (o - e * (t + o * r))
  };
}
function Ef(e, t, n, o) {
  const r = Math.sqrt(t * t - 1), i = -e * (t + r), a = -e * (t - r), s = (o - i * n) / (a - i), c = n - s;
  return {
    position: (l) => s * Math.exp(a * l) + c * Math.exp(i * l),
    velocity: (l) => s * a * Math.exp(a * l) + c * i * Math.exp(i * l)
  };
}
function Bs(e, {
  positionTolerance: t = 0.5,
  velocityTolerance: n = 0.02,
  step: o = 1,
  limit: r = 1e4
} = {}) {
  for (let i = 0; i <= r; i += o)
    if (Math.abs(e.position(i)) <= t && Math.abs(e.velocity(i)) <= n)
      return i;
  return r;
}
function qs(e, t, n, o, r = 1e3 / 120) {
  const i = n - t;
  if (Math.abs(i) < 1e-6)
    return "linear";
  const a = [];
  for (let s = 0; s < o; s += r)
    a.push(Mf(1 + e.position(s) / i));
  return a.push("1"), `linear(${a.join(", ")})`;
}
function Mf(e) {
  return String(Math.round(e * 1e4) / 1e4);
}
var me = [];
function pe(e, t) {
  return { phase: "idle", extent: e, restingIndex: t };
}
function zs(e, t, n) {
  switch (t.type) {
    case "down":
      return Pf(e, t, n);
    case "move":
      return Of(e, t, n);
    case "up":
      return Df(e, t, n);
    case "settled":
      return Ff(e);
    case "rest":
      return Lf(e, t, n);
    case "snap-to":
      return $f(e, t, n);
    case "nudge":
      return If(e, t, n);
    case "close":
      return We(e, n, {
        targetIndex: -1,
        motion: Mo(e, t.time),
        time: t.time,
        reason: "imperative",
        outcome: { type: "dismiss", reason: "imperative" }
      });
  }
}
function Mo(e, t) {
  if (e.phase !== "settling")
    return { extent: e.extent, velocity: 0 };
  const n = Eo(
    e.response,
    e.dampingRatio,
    e.from - e.to,
    e.velocity
  ), o = Math.max(0, t - e.startTime);
  return {
    extent: e.to + n.position(o),
    velocity: n.velocity(o)
  };
}
function Pf(e, t, n) {
  const o = t.pointer === "mouse" ? n.physics.mouseSlop : n.physics.touchSlop;
  if (e.phase === "idle" && e.restingIndex >= 0)
    return {
      state: {
        ...e,
        phase: "pending",
        originX: t.x,
        originY: t.y,
        slop: o
      },
      effects: me
    };
  if (e.phase !== "settling")
    return { state: e, effects: me };
  const { extent: r } = Mo(e, t.time);
  return {
    state: {
      phase: "dragging",
      extent: r,
      restingIndex: e.restingIndex,
      anchorY: t.y,
      anchorExtent: Wf(r, n),
      lastY: t.y,
      isScrollingContent: !1
    },
    effects: [{ type: "move", extent: r }]
  };
}
function Of(e, t, n) {
  return e.phase === "pending" ? Tf(e, t, n) : e.phase === "scrolling" && n.contentScroll ? n.contentScroll.move(e, t) : e.phase === "dragging" ? Cf(e, t, n) : { state: e, effects: me };
}
function Tf(e, t, n) {
  const o = t.x - e.originX, r = t.y - e.originY;
  if (Math.max(Math.abs(o), Math.abs(r)) < e.slop)
    return { state: e, effects: me };
  if (Math.abs(o) > Math.abs(r))
    return {
      state: pe(e.extent, e.restingIndex),
      effects: me
    };
  const i = n.contentScroll?.claim(e, t, r < 0, n);
  if (i)
    return { state: i, effects: me };
  const a = {
    ...Hs(e, e.originY + Math.sign(r) * e.slop),
    lastY: t.y
  }, s = Ys(
    a.anchorExtent + (a.anchorY - t.y),
    n
  );
  return {
    state: { ...a, extent: s },
    effects: [{ type: "move", extent: s }]
  };
}
function Hs(e, t) {
  return {
    phase: "dragging",
    extent: e.extent,
    restingIndex: e.restingIndex,
    anchorY: t,
    anchorExtent: e.extent,
    lastY: t,
    isScrollingContent: !1
  };
}
function Cf(e, t, n) {
  const o = e.lastY - t.y, r = e.isScrollingContent ? { anchorY: e.lastY, anchorExtent: e.extent } : e, i = r.anchorExtent + (r.anchorY - t.y), a = n.contentScroll?.drag(
    e,
    t,
    o,
    i,
    n
  );
  if (a)
    return a;
  const s = Ys(i, n);
  return {
    state: {
      ...e,
      anchorY: r.anchorY,
      anchorExtent: r.anchorExtent,
      extent: s,
      lastY: t.y,
      isScrollingContent: !1
    },
    effects: [{ type: "move", extent: s }]
  };
}
function Df(e, t, n) {
  if (e.phase === "pending" || e.phase === "scrolling")
    return {
      state: pe(e.extent, e.restingIndex),
      effects: me
    };
  if (e.phase !== "dragging")
    return { state: e, effects: me };
  const o = n.contentScroll?.release(e, t, n);
  if (o)
    return o;
  const r = -t.velocity * Rf(e.extent, n), i = [0, ...Ks(n)], a = n.physics, s = {
    candidates: i,
    rate: a.projectionRate,
    minFlingVelocity: a.minFlingVelocity,
    skipSnapPoints: a.skipSnapPoints
  }, c = Hr({
    ...s,
    extent: e.extent,
    velocity: r
  }), l = {
    motion: { extent: e.extent, velocity: r },
    time: t.time,
    reason: "swipe"
  };
  if (n.dismissible)
    return c > 0 ? We(e, n, { ...l, targetIndex: c - 1 }) : We(e, n, {
      ...l,
      targetIndex: -1,
      outcome: { type: "dismiss", reason: "swipe" }
    });
  const u = e.anchorExtent + (e.anchorY - e.lastY), p = Hr({
    ...s,
    extent: u,
    velocity: -t.velocity
  }) === 0, f = Math.max(0, c - 1);
  return p ? We(e, n, {
    ...l,
    targetIndex: 0,
    outcome: { type: "attempt-dismiss", reason: "swipe" }
  }) : We(e, n, { ...l, targetIndex: f });
}
function Ff(e) {
  return e.phase !== "settling" ? { state: e, effects: me } : { state: pe(e.to, e.targetIndex), effects: me };
}
function Lf(e, t, n) {
  if (t.extent < 1 && n.dismissible)
    return {
      state: pe(0, -1),
      effects: [{ type: "dismiss", reason: "swipe" }]
    };
  const o = et(Ks(n), t.extent), r = o === e.restingIndex ? [] : [{ type: "snap", id: n.snapPoints[o].id, reason: "swipe" }];
  return { state: pe(t.extent, o), effects: r };
}
function $f(e, t, n) {
  const o = n.snapPoints.findIndex((r) => r.id === t.id);
  return o === -1 || e.phase === "dragging" ? { state: e, effects: me } : We(e, n, {
    targetIndex: o,
    motion: Mo(e, t.time),
    time: t.time,
    reason: t.reason
  });
}
function If(e, t, n) {
  return e.phase !== "idle" || e.restingIndex < 0 ? { state: e, effects: me } : We(e, n, {
    targetIndex: e.restingIndex,
    motion: { extent: e.extent, velocity: -1 },
    time: t.time,
    reason: "imperative"
  });
}
function We(e, t, n) {
  const { targetIndex: o, motion: r, time: i, reason: a } = n, s = t.physics, c = o < 0 ? 0 : t.snapPoints[o].extent, u = Math.abs(r.velocity) >= s.minFlingVelocity ? s.momentumDampingRatio : s.dampingRatio, p = {
    phase: "settling",
    extent: r.extent,
    restingIndex: e.restingIndex,
    targetIndex: o,
    from: r.extent,
    to: c,
    velocity: r.velocity,
    response: s.response,
    dampingRatio: u,
    startTime: i
  }, f = [
    {
      type: "settle",
      from: r.extent,
      to: c,
      velocity: r.velocity,
      response: s.response,
      dampingRatio: u
    }
  ];
  return o >= 0 && o !== e.restingIndex && f.push({
    type: "snap",
    id: t.snapPoints[o].id,
    reason: a
  }), n.outcome && f.push(n.outcome), { state: p, effects: f };
}
function Ys(e, t) {
  const n = pt(t), { coefficient: o, dimension: r } = Po(t);
  if (e > n)
    return n + Yr(e - n, r, o);
  if (t.dismissible)
    return Math.max(0, e);
  const i = t.snapPoints[0].extent;
  return e < i ? i - Yr(i - e, r, o) : e;
}
function Wf(e, t) {
  const n = pt(t), { coefficient: o, dimension: r } = Po(t);
  if (e > n)
    return n + to(e - n, r, o);
  const i = t.snapPoints[0].extent;
  return !t.dismissible && e < i ? i - to(i - e, r, o) : e;
}
function Po(e) {
  return {
    coefficient: e.physics.rubberBand,
    dimension: e.physics.rubberBandDimension ?? e.dimension
  };
}
function Rf(e, t) {
  const { coefficient: n, dimension: o } = Po(t), r = pt(t), i = t.snapPoints[0].extent, a = e > r ? e - r : !t.dismissible && e < i ? i - e : 0;
  return a <= 0 ? 1 : xf(
    to(a, o, n),
    o,
    n
  );
}
function pt(e) {
  return e.snapPoints[e.snapPoints.length - 1].extent;
}
function Ks(e) {
  return e.snapPoints.map((t) => t.extent);
}
var Kr = [], jf = {
  // Past the slop, whether the scroll area under the finger takes the gesture.
  // Returns the scrolling state when it does.
  claim(e, t, n, o) {
    if (!(!t.scroll || Vs({
      towardMore: n,
      scrollAtStart: t.scroll.atStart,
      atLargest: e.extent >= pt(o) - 0.5,
      expandOnScroll: o.expandOnScroll
    }) !== "scroll"))
      return {
        phase: "scrolling",
        extent: e.extent,
        restingIndex: e.restingIndex,
        lastY: t.y
      };
  },
  // A move while the content scrolls. The content reached its top while the
  // finger keeps pulling down: the rest of the same gesture moves the sheet.
  move(e, t) {
    return t.y > e.lastY && t.scroll?.atStart ? { state: Hs(e, t.y), effects: Kr } : { state: { ...e, lastY: t.y }, effects: Kr };
  },
  // A drag move the content takes, or undefined when the sheet moves.
  // `delta` is positive when the finger moves up, and `fingerExtent` is where
  // the finger would put the sheet.
  drag(e, t, n, o, r) {
    const i = t.scroll;
    if (!i)
      return;
    if (e.isScrollingContent && (n > 0 ? !i.atEnd : !i.atStart)) {
      const l = [{ type: "scroll", delta: n }];
      return { state: { ...e, lastY: t.y }, effects: l };
    }
    const a = pt(r);
    if (!(n > 0 && o > a && e.extent <= a && !i.atEnd))
      return;
    const s = [
      { type: "scroll", delta: o - a }
    ];
    return e.extent !== a && s.unshift({ type: "move", extent: a }), { state: {
      ...e,
      extent: a,
      anchorY: t.y,
      anchorExtent: a,
      lastY: t.y,
      isScrollingContent: !0
    }, effects: s };
  },
  // A release while the content scrolls: the sheet reached its largest snap
  // point on the way, rests there, and the content coasts.
  release(e, t, n) {
    if (!e.isScrollingContent)
      return;
    const o = n.snapPoints.length - 1, r = [
      { type: "fling-scroll", velocity: -t.velocity }
    ];
    return e.restingIndex !== o && r.push({
      type: "snap",
      id: n.snapPoints[o].id,
      reason: "swipe"
    }), { state: pe(e.extent, o), effects: r };
  }
}, En = {
  ios: {
    response: 0.34,
    dampingRatio: 1,
    momentumDampingRatio: 0.88,
    projectionRate: 0.99,
    minFlingVelocity: 0.5,
    skipSnapPoints: !0,
    // UIKit's sheet band stops near 23pt: d 24, c 1.9 fit the recording.
    rubberBand: 1.9,
    rubberBandDimension: 24,
    touchSlop: 8,
    mouseSlop: 4,
    dim: 0.2,
    velocityHorizon: 70
  }
};
function Nf(e) {
  return String(e);
}
function Vf(e, t) {
  if (typeof e == "number")
    return e <= 1 ? e * t.container : e;
  if (e === "content")
    return t.content;
  const n = parseFloat(e);
  return e.endsWith("rem") ? n * t.rootFontSize : e.endsWith("%") ? n / 100 * t.container : e.endsWith("px") ? n : NaN;
}
function Bf(e, t) {
  const n = e.map((r, i) => ({
    value: r,
    index: i,
    extent: Math.min(Vf(r, t), t.content)
  })).filter((r) => r.extent > 0).sort((r, i) => r.extent - i.extent || r.index - i.index), o = [];
  for (const r of n) {
    const i = Nf(r.value), a = o[o.length - 1];
    if (a && r.extent - a.extent < 1) {
      a.ids.push(i), r.index > a.index && Object.assign(a, { id: i, value: r.value, index: r.index }), a.extent = Math.max(a.extent, r.extent);
      continue;
    }
    o.push({
      id: i,
      value: r.value,
      extent: Math.round(r.extent * 100) / 100,
      ids: [i],
      index: r.index
    });
  }
  return o.map(({ index: r, ...i }) => i);
}
function Ue(e, t) {
  if (t == null)
    return -1;
  const n = String(t);
  return e.findIndex((o) => o.ids.includes(n));
}
function qf(e, t, n) {
  const o = Ue(e, n), r = Ue(e, t);
  return o >= 0 && r >= 0 && r <= o;
}
function Ur(e, t) {
  return Zl(
    e,
    e === "start" || e === "end" ? mt(t) : !1
  );
}
var Oe = (e) => e === "bottom" || e === "top", Us = (e) => e === "bottom" || e === "right" ? 1 : -1;
function Ye(e, t, n, o) {
  const r = Oe(e);
  return o.y = (r ? n : t) * Us(e), o.x = r ? t : n, o;
}
function St(e, t) {
  const n = `${Math.round(t * Us(e) * 100) / 100}px`;
  return Oe(e) ? `0 ${n}` : `${n} 0`;
}
function zf(e, t) {
  return Oe(t) ? e.offsetHeight : e.offsetWidth;
}
function Hf(e, t, n) {
  const o = Xs(e, t, n);
  if (!o)
    return null;
  const { start: r, end: i } = Kf(o, n);
  return { atStart: r, atEnd: i, area: o };
}
function Xs(e, t, n) {
  const o = t.ownerDocument.defaultView;
  if (!o || !(e instanceof Element) || !t.contains(e))
    return null;
  const r = Oe(n);
  for (let i = e; i && i !== t.parentElement; i = i.parentElement) {
    if (!(r ? i.scrollHeight > i.clientHeight + 1 : i.scrollWidth > i.clientWidth + 1) || !(i instanceof HTMLElement))
      continue;
    const s = r ? o.getComputedStyle(i).overflowY : o.getComputedStyle(i).overflowX;
    if (/auto|scroll/.test(s))
      return i;
  }
  return null;
}
function Yf(e, t) {
  if (Oe(t)) {
    const i = e.scrollHeight - e.clientHeight;
    return {
      position: t === "bottom" ? e.scrollTop : i - e.scrollTop,
      max: i
    };
  }
  const n = e.scrollWidth - e.clientWidth, o = Math.abs(e.scrollLeft), r = mt(e) ? n - o : o;
  return { position: t === "right" ? r : n - r, max: n };
}
function Kf(e, t) {
  const { position: n, max: o } = Yf(e, t);
  return { start: n <= 0.5, end: n >= o - 1 };
}
function Xr(e, t, n) {
  if (Oe(t))
    e.scrollTop += t === "bottom" ? n : -n;
  else {
    const o = t === "right" ? n : -n;
    e.scrollLeft += mt(e) ? -o : o;
  }
}
var _s = 1e3;
function Zs(e, t) {
  e.requestAnimationFrame(() => e.requestAnimationFrame(t));
}
var Xe = 120;
function Mn(e) {
  return e === "bottom" ? -Xe : -32;
}
function Gs(e, t) {
  const n = [];
  for (let o = 0; o < e.duration; o += 1e3 / 60)
    n.push(t(e.extentAt(o)));
  return n.push(t(e.extentAt(e.duration))), n;
}
var Uf = 200, Xf = 150;
function ht(e, t) {
  const n = Object.entries(t).map(
    ([o, r]) => at(e, o, r)
  );
  return () => n.forEach((o) => o());
}
var Oo = (e) => Math.max(0, Math.min(1, e));
function _f(e, t, n = -1) {
  const o = n < 0 ? 0 : t[n], r = n < 0 ? t[0] : t[n + 1];
  return r === void 0 || r <= o ? e > o ? 1 : 0 : Oo((e - o) / (r - o));
}
function Zf(e, t) {
  const n = t[t.length - 1], o = t.length > 1 ? t[t.length - 2] : 0;
  return n <= o ? e >= n ? 1 : 0 : Oo((e - o) / (n - o));
}
function Gf(e, t) {
  const n = t[t.length - 1];
  return n > 0 ? Oo(e / n) : 0;
}
var _r = 1e3 / 60, no = [
  "--drawer-progress",
  "--drawer-dim",
  "--drawer-expand",
  "--drawer-stack"
], oo = /* @__PURE__ */ new WeakSet();
function Js(e) {
  const t = e.defaultView?.CSS;
  if (!(oo.has(e) || !t?.registerProperty)) {
    oo.add(e);
    for (const n of no)
      try {
        t.registerProperty({
          name: n,
          syntax: "<number>",
          inherits: !1,
          initialValue: "0"
        });
      } catch {
      }
  }
}
function Jf() {
  typeof document < "u" && !oo.has(document) && ii(() => Js(document));
}
var To = () => typeof CSS < "u" && CSS.supports("animation-timing-function", "linear(0, 1)"), Rt = (e) => Math.round(e * 1e4) / 1e4;
function Qf(e) {
  Js(e.sheet.ownerDocument);
  let t = [1], n = -1, o = [];
  const r = /* @__PURE__ */ new Map(), i = { dim: 0, progress: 0, expand: 0 };
  let a;
  function s(T) {
    t = T.snapExtents.length ? T.snapExtents : [1], n = T.undimmedIndex;
  }
  function c(T, j = i) {
    return j.dim = Rt(_f(T, t, n)), j.progress = Rt(Gf(T, t)), j.expand = Rt(Zf(T, t)), j;
  }
  let l = !1;
  function u(T, { rest: j = !1 } = {}) {
    if (!l) {
      V(), c(T), p(i.dim), S(e.sheet, i), b(i.progress);
      for (const x of e.outlets())
        S(x.el, i), x.keyframes && h(x, i.expand, j);
      j && e.themeColor?.(i.dim);
    }
  }
  function p(T) {
    const j = e.backdrop();
    j && (j.style.opacity = String(T));
    const x = f();
    x && (x.currentTime = T * 1e3);
  }
  function f() {
    return !e.dimmed || a || (a = e.dimmed.animate(
      { opacity: [0, 1] },
      { ...Zr, duration: 1e3, fill: "both" }
    ), a.pause(), a.currentTime = 0), a;
  }
  function b(T) {
    const j = e.ancestors();
    for (let x = 0; x < j.length; x++)
      j[x].style.setProperty(
        "--drawer-stack",
        String(x + T)
      );
  }
  function S(T, { dim: j, progress: x, expand: w }) {
    T.style.setProperty("--drawer-progress", String(x)), T.style.setProperty("--drawer-dim", String(j)), T.style.setProperty("--drawer-expand", String(w));
  }
  function h(T, j, x) {
    let w = r.get(T.el);
    w || (w = T.el.animate(Gr(T.keyframes), {
      duration: 1e3,
      fill: "both"
    }), w.pause(), r.set(T.el, w)), w.currentTime = j * 1e3, x && (w.commitStyles?.(), w.cancel(), r.delete(T.el));
  }
  function v(T) {
    if (l)
      return;
    if (V(), I(), !To())
      return u(
        T.type === "settle" ? T.extentAt(T.duration) : 0,
        { rest: !0 }
      );
    const j = C(T);
    f();
    const x = T.type === "settle" ? { duration: Math.max(1, T.duration), fill: "both" } : { timeline: T.timeline, fill: "both" }, w = (U, J, W, X) => {
      const ee = U.animate(J, {
        ...x,
        ...X,
        easing: ep(W)
      });
      T.type === "settle" && (ee.startTime = T.startTime), o.push(ee);
    }, E = e.backdrop();
    E && w(E, { opacity: [0, 1] }, j.dim), e.dimmed && w(e.dimmed, { opacity: [0, 1] }, j.dim, Zr), g(e.sheet, j, w), e.ancestors().forEach(
      (U, J) => w(U, { "--drawer-stack": [J, J + 1] }, j.progress)
    );
    for (const U of e.outlets())
      g(U.el, j, w), U.keyframes && w(U.el, Gr(U.keyframes), j.expand);
    if (T.type !== "settle")
      return;
    const L = T.extentAt(T.duration);
    M(L);
    const N = o;
    N[0] && (N[0].onfinish = () => o === N && V());
  }
  function g(T, j, x) {
    x(T, { "--drawer-progress": [0, 1] }, j.progress), x(T, { "--drawer-dim": [0, 1] }, j.dim), x(T, { "--drawer-expand": [0, 1] }, j.expand);
  }
  function M(T) {
    const j = c(T, { dim: 0, progress: 0, expand: 0 });
    p(j.dim), S(e.sheet, j), b(j.progress);
    for (const x of e.outlets())
      if (S(x.el, j), !!x.keyframes)
        for (const [w, E] of Object.entries(x.keyframes)) {
          const L = E[j.expand >= 0.5 ? E.length - 1 : 0];
          x.el.style.setProperty(Jr(w), String(L));
        }
    e.themeColor?.(j.dim);
  }
  function C(T) {
    const j = {
      dim: [],
      progress: [],
      expand: []
    }, x = { dim: 0, progress: 0, expand: 0 }, w = T.type === "settle" ? Math.max(2, Math.ceil(T.duration / _r) + 1) : 61;
    for (let E = 0; E < w; E++) {
      const L = E / (w - 1), N = T.type === "settle" ? T.extentAt(Math.min(T.duration, E * _r)) : T.extentAt(L);
      c(N, x), j.dim.push(x.dim), j.progress.push(x.progress), j.expand.push(x.expand);
    }
    return j;
  }
  function R(T) {
    for (const j of o)
      j.startTime = T;
  }
  function V() {
    if (o.length) {
      for (const T of o)
        T.cancel();
      o = [];
    }
  }
  function I() {
    for (const T of r.values())
      T.cancel();
    r.clear();
  }
  function _() {
    l = !0, V(), I(), e.backdrop()?.style.removeProperty("opacity"), a?.cancel();
    for (const T of no.slice(0, 3))
      e.sheet.style.removeProperty(T);
    for (const T of e.outlets()) {
      for (const j of no.slice(0, 3))
        T.el.style.removeProperty(j);
      for (const j of Object.keys(T.keyframes ?? {}))
        T.el.style.removeProperty(Jr(j));
    }
  }
  return {
    configure: s,
    compute: c,
    apply: u,
    play: v,
    sync: R,
    follow: v,
    stop: V,
    destroy: _
  };
}
var Zr = { pseudoElement: "::backdrop" };
function ep(e) {
  return `linear(${e.map(Rt).join(", ")})`;
}
var Gr = (e) => e;
function Jr(e) {
  return e.startsWith("--") ? e : e.replace(/[A-Z]/g, (t) => `-${t.toLowerCase()}`);
}
var tp = {
  /** How far back samples count, in ms before the newest. Defaults to 70. */
  horizon: 70,
  /** How old the newest sample can be, in ms, before the pointer counts as stopped and reads 0. Defaults to 40. */
  staleAfter: 40,
  /** The fastest the tracker reads, in px/ms either way. Defaults to 8. */
  maxSpeed: 8,
  /** How many samples it keeps. Defaults to 20, enough for the horizon at 240 Hz. */
  capacity: 20
};
function np(e, t, n = 0, o = e.length) {
  const r = o - n;
  if (r < 2)
    return 0;
  const i = e[o - 1];
  if (r < 4)
    return Qr(e, t, n, o);
  let a = 0, s = 0, c = 0, l = 0, u = 0, p = 0, f = 0, b = 0;
  for (let v = n; v < o; v++) {
    const g = e[v] - i, M = t[v], C = g * g;
    a += 1, s += g, c += C, l += C * g, u += C * C, p += M, f += M * g, b += M * C;
  }
  const S = a * (c * u - l * l) - s * (s * u - l * c) + c * (s * l - c * c);
  return Math.abs(S) < 1e-9 ? Qr(e, t, n, o) : (a * (f * u - l * b) - p * (s * u - l * c) + c * (s * b - f * c)) / S;
}
function Qr(e, t, n, o) {
  let r = 0, i = 0;
  const a = o - n;
  for (let l = n; l < o; l++)
    r += e[l] / a, i += t[l] / a;
  let s = 0, c = 0;
  for (let l = n; l < o; l++) {
    const u = e[l] - r;
    s += u * (t[l] - i), c += u * u;
  }
  return c > 0 ? s / c : 0;
}
function op(e = {}) {
  const { horizon: t, staleAfter: n, maxSpeed: o, capacity: r } = {
    ...tp,
    ...e
  }, i = new Float64Array(r), a = new Float64Array(r), s = new Float64Array(r), c = new Float64Array(r);
  let l = 0, u = -1;
  function p(S, h) {
    l > 0 && S <= i[u] || (u = (u + 1) % r, i[u] = S, a[u] = h, l = Math.min(l + 1, r));
  }
  function f(S) {
    if (l < 2)
      return 0;
    const h = i[u];
    if (S - h > n)
      return 0;
    let v = 0;
    for (let M = l - 1; M >= 0; M--) {
      const C = (u - M + r) % r;
      h - i[C] > t || (s[v] = i[C], c[v] = a[C], v++);
    }
    const g = np(
      s,
      c,
      0,
      v
    );
    return Math.max(-o, Math.min(o, g));
  }
  function b() {
    l = 0, u = -1;
  }
  return { add: p, velocity: f, reset: b };
}
var Pn = 0.998, rp = 'input, textarea, select, [contenteditable]:not([contenteditable="false"]), [data-drawer-no-drag]';
function ip(e) {
  const { sheet: t } = e, n = t.ownerDocument, o = n.defaultView ?? window;
  let r = pe(0, -1), i = 0, a = null, s = 0, c = 0, l = null, u = null, p = null, f = null, b = null, S = null, h = null, v = !1, g = !1, M = null, C = null, R = null;
  const V = { x: 0, y: 0 }, I = op({
    horizon: e.config().physics.velocityHorizon
  }), _ = [
    G(n, "touchstart", le, { capture: !0, passive: !0 }),
    G(n, "touchmove", de, { capture: !0, passive: !1 }),
    G(n, "touchend", he, { capture: !0, passive: !0 }),
    G(n, "touchcancel", he, { capture: !0, passive: !0 }),
    G(t, "pointerdown", k)
  ];
  let T = !1;
  function j(d) {
    T || (t.style.translate = St(
      e.side(),
      e.size() - d
    ), i = d);
  }
  function x(d, y) {
    if (T)
      return;
    const A = zs(r, d, e.config());
    r = A.state;
    const P = "time" in d ? d.time : performance.now();
    for (const $ of A.effects)
      w($, P, y);
    const B = r.phase === "dragging";
    B !== v && (v = B, e.onDragChange(v));
  }
  function w(d, y, A) {
    switch (d.type) {
      case "move":
        l ? (U(), j(d.extent), e.onFrame(d.extent)) : (a = d.extent, W());
        return;
      case "settle":
        return E(d, y);
      case "scroll":
        return s += d.delta, W();
      case "fling-scroll":
        return b && (f = {
          velocity: d.velocity,
          startTime: y,
          startScroll: 0,
          area: b
        }), W();
      case "snap":
        return C = d.id, e.onSnap(d.id, d.reason, A);
      case "dismiss":
        return d.reason !== "swipe" ? void 0 : (p = "swipe", e.onDismiss(A));
      case "attempt-dismiss":
        return e.onDismissAttempt(A);
    }
  }
  function E(d, y) {
    U(), a = null;
    const A = e.closedExtent(), P = d.from <= 0 ? A : d.from, B = d.to <= 0 ? A : d.to, $ = e.reducedMotion() && (P === A || B === A), z = e.reducedMotion() ? N(P, B, $) : L(P, B, d);
    if (j($ ? Math.max(B, 0) : B), Math.abs(B - P) < 0.5 && d.velocity === 0 || z.duration === 0)
      return J();
    const H = e.size(), K = e.side();
    l = $ ? t.animate(
      { opacity: P === A ? [0, 1] : [1, 0] },
      { duration: z.duration, fill: "both" }
    ) : Math.abs(B - P) < 1 || !To() ? t.animate(
      {
        translate: Gs(
          z,
          (Q) => St(K, H - Q)
        )
      },
      { duration: z.duration, fill: "backwards" }
    ) : t.animate(
      {
        translate: [
          St(K, H - P),
          St(K, H - B)
        ]
      },
      {
        duration: z.duration,
        easing: z.easing,
        fill: "backwards"
      }
    ), $ && (u = l);
    const te = l;
    l.onfinish = () => {
      l === te && J();
    }, l.startTime = y, e.onMotion({
      type: "settle",
      extentAt: z.extentAt,
      startTime: y,
      duration: z.duration
    });
  }
  function L(d, y, A) {
    const P = Eo(
      A.response,
      A.dampingRatio,
      d - y,
      A.velocity
    ), B = Bs(P);
    return {
      duration: B,
      easing: qs(P, d, y, B),
      extentAt: ($) => y + P.position($)
    };
  }
  function N(d, y, A) {
    const P = A ? Xf : Uf, B = ($) => 1 - (1 - $) ** 3;
    return {
      duration: P,
      easing: "cubic-bezier(0.33, 1, 0.68, 1)",
      extentAt: ($) => d + (y - d) * B(Math.min(1, $ / P))
    };
  }
  function U() {
    l?.cancel(), l = null, u && (u.cancel(), u = null);
  }
  function J() {
    if (U(), x({ type: "settled" }), r.phase === "idle") {
      if (r.restingIndex < 0)
        return p = null, C = null, e.onRest(null);
      C = e.config().snapPoints[r.restingIndex].id, e.onRest(C);
    }
  }
  function W() {
    c ||= o.requestAnimationFrame(X);
  }
  function X(d) {
    c = 0, s && b && (Xr(b, e.side(), s), s = 0), f && ee(d), a !== null && (j(a), a = null, e.onFrame(i));
  }
  function ee(d) {
    if (!f)
      return;
    const y = Math.max(0, d - f.startTime), A = f.velocity * (Pn ** y - 1) / Math.log(Pn);
    Xr(f.area, e.side(), A - f.startScroll), f.startScroll = A, Math.abs(f.velocity * Pn ** y) < 0.01 ? f = null : W();
  }
  function re(d) {
    return d instanceof Element && d.closest(rp) !== null;
  }
  function ne(d) {
    const y = Hf(d, t, e.side());
    return b = y?.area ?? null, y && { atStart: y.atStart, atEnd: y.atEnd };
  }
  function le(d) {
    const y = M !== null && bn(M);
    if (M = null, S || d.touches.length > 1 || p || y || !e.owns(d.target) || re(d.target))
      return;
    const A = d.changedTouches[0];
    S = {
      id: A.identifier,
      originX: A.clientX,
      originY: A.clientY
    }, f = null, I.reset(), Ye(e.side(), A.clientX, A.clientY, V), I.add(d.timeStamp, V.y), x(
      {
        type: "down",
        time: d.timeStamp,
        x: V.x,
        y: V.y,
        pointer: "touch"
      },
      d
    );
  }
  function de(d) {
    const y = m(d.changedTouches);
    if (!y)
      return;
    Ye(e.side(), y.clientX, y.clientY, V), I.add(d.timeStamp, V.y);
    const A = r.phase === "dragging", P = ne(d.target);
    if (x(
      {
        type: "move",
        time: d.timeStamp,
        x: V.x,
        y: V.y,
        scroll: P
      },
      d
    ), r.phase === "pending")
      return ie(d, y, P);
    r.phase === "dragging" && (d.cancelable ? d.preventDefault() : !A && b && (b.style.overscrollBehavior = "none"));
  }
  function ie(d, y, A) {
    if (!d.cancelable || !S)
      return;
    const P = Ye(e.side(), S.originX, S.originY, {
      x: 0,
      y: 0
    });
    if (Math.abs(V.y - P.y) < Math.abs(V.x - P.x))
      return;
    const B = e.config().snapPoints.at(-1)?.extent ?? 0;
    (A ? Vs({
      towardMore: V.y < P.y,
      scrollAtStart: A.atStart,
      atLargest: i >= B - 0.5,
      expandOnScroll: e.config().expandOnScroll
    }) : "sheet") === "sheet" && d.preventDefault();
  }
  function he(d) {
    if (!m(d.changedTouches))
      return;
    S = null, b && b.style.removeProperty("overscroll-behavior");
    const y = d.type === "touchcancel" ? 0 : I.velocity(d.timeStamp);
    x({ type: "up", time: d.timeStamp, velocity: y }, d);
  }
  function m(d) {
    if (!S)
      return null;
    for (let y = 0; y < d.length; y++)
      if (d[y].identifier === S.id)
        return d[y];
    return null;
  }
  function k(d) {
    if (M = d, d.pointerType === "touch" || d.button !== 0 || h !== null || p)
      return;
    const y = d.target;
    if (!e.owns(y) || re(y) || !(y instanceof Element) || !e.canMouseDrag(y))
      return;
    h = d.pointerId, g = !1, R = r.phase === "settling" && r.targetIndex >= 0 ? C : null, f = null, I.reset(), Ye(e.side(), d.clientX, d.clientY, V), I.add(d.timeStamp, V.y), O = [
      G(n, "pointermove", F, { capture: !0 }),
      G(n, "pointerup", Y, { capture: !0 }),
      G(n, "pointercancel", Y, { capture: !0 })
    ];
    const A = d.pointerType === "pen" ? "pen" : "mouse";
    x(
      { type: "down", time: d.timeStamp, x: V.x, y: V.y, pointer: A },
      d
    );
  }
  let O = [];
  function F(d) {
    if (d.pointerId !== h)
      return;
    if (M && bn(M))
      return q(d, 0, R);
    const y = d.getCoalescedEvents?.();
    for (const A of y?.length ? y : [d])
      I.add(
        A.timeStamp,
        Ye(e.side(), A.clientX, A.clientY, V).y
      );
    if (Ye(e.side(), d.clientX, d.clientY, V), x(
      {
        type: "move",
        time: d.timeStamp,
        x: V.x,
        y: V.y,
        scroll: ne(d.target)
      },
      d
    ), !(r.phase !== "dragging" || g)) {
      g = !0, n.getSelection()?.removeAllRanges(), t.style.userSelect = "none";
      try {
        t.setPointerCapture(d.pointerId);
      } catch {
      }
    }
  }
  function Y(d) {
    if (d.pointerId === h) {
      if (M && bn(M))
        return q(d, 0, R);
      q(
        d,
        d.type === "pointercancel" ? 0 : I.velocity(d.timeStamp)
      );
    }
  }
  function q(d, y, A = null) {
    h = null, M = null, O.forEach(($) => $()), O = [], t.style.removeProperty("user-select");
    const P = d.timeStamp, B = e.config().snapPoints.findIndex(($) => $.id === A);
    A !== null && B >= 0 ? (r = pe(r.extent, B), x({ type: "snap-to", time: P, id: A, reason: "imperative" })) : x({ type: "up", time: P, velocity: y }, d), g && Yt(n);
  }
  return {
    open(d, y) {
      p = null, C = d, U();
      const A = e.config().snapPoints.findIndex((B) => B.id === d);
      if (!y && A >= 0)
        return r = pe(e.config().snapPoints[A].extent, A), j(r.extent), e.onRest(d);
      r = pe(0, -1), j(e.closedExtent()), x({
        type: "snap-to",
        time: performance.now() + _s,
        id: d,
        reason: "imperative"
      });
      const P = l;
      P && Zs(o, (B) => {
        l !== P || r.phase !== "settling" || (P.startTime = B, r = { ...r, startTime: B }, e.onMotionStart(B));
      });
    },
    close() {
      const d = p;
      p = "close", d || x({ type: "close", time: performance.now() });
    },
    snapTo(d, y) {
      p !== "close" && (p = null, x({ type: "snap-to", time: performance.now(), id: d, reason: y }));
    },
    nudge() {
      !p && !e.reducedMotion() && x({ type: "nudge", time: performance.now() });
    },
    relayout(d, y) {
      const A = e.config().snapPoints;
      if (p || C === null || r.phase === "dragging" || r.phase === "pending")
        return j(i);
      const P = A.findIndex((K) => K.id === C), B = A.findIndex((K) => K.id === y), $ = P >= 0 ? P : B >= 0 ? B : et(
        A.map((K) => K.extent),
        i
      ), { id: z, extent: H } = A[$];
      if (r.phase === "idle" && (r = pe(i, P), d || Math.abs(H - i) < 0.5))
        return r = pe(H, $), j(H), d ? (z !== C && w(
          { type: "snap", id: z, reason: "content-resize" },
          performance.now()
        ), e.onRest(z)) : void 0;
      x({
        type: "snap-to",
        time: performance.now(),
        id: z,
        reason: "content-resize"
      });
    },
    target: () => p ? null : C,
    isMoving: () => r.phase !== "idle",
    destroy() {
      T = !0, U(), c && o.cancelAnimationFrame(c), _.forEach((d) => d()), O.forEach((d) => d()), v && e.onDragChange(!1);
      for (const d of ["translate", "user-select", "opacity"])
        t.style.removeProperty(d);
    }
  };
}
var ei = 120, sp = 24;
function ap(e) {
  const { sheet: t, host: n } = e, o = t.ownerDocument, r = o.defaultView ?? window;
  let i = pe(0, -1), a = 0, s = [], c = null, l = !1, u = !1, p = !1, f = null, b = 0, S = 0, h = null;
  const v = /* @__PURE__ */ new Map();
  let g = null;
  const M = ht(n, {
    inset: `0 0 calc(var(--keyboard-inset, 0px) - ${Xe}px) 0`,
    display: "block",
    "overflow-y": "scroll",
    "overflow-x": "hidden",
    "scroll-snap-type": "y mandatory",
    "scrollbar-width": "none",
    "overscroll-behavior": "contain",
    "pointer-events": "auto"
  }), C = ht(t, {
    position: "absolute",
    left: "0",
    right: "0"
  }), R = "onscrollend" in n, V = r.ScrollTimeline, I = [
    G(n, "scroll", N, { passive: !0 }),
    ...R ? [G(n, "scrollend", X)] : [],
    G(
      n,
      "touchstart",
      () => {
        l = !0, u = !1, c && !f && re();
      },
      { passive: !0 }
    ),
    G(n, "touchend", J, { passive: !0 }),
    G(n, "touchcancel", J, { passive: !0 })
  ], _ = new IntersectionObserver(ee, {
    root: n,
    rootMargin: "0px 0px -1px 0px",
    threshold: 0
  });
  _.observe(t);
  const T = () => e.config().dimension, j = () => e.config().snapPoints.at(-1)?.extent ?? 0, x = () => j() + sp - a, w = () => Math.min(n.scrollTop + a, j());
  function E() {
    const k = e.config();
    a = k.dismissible ? -Xe : k.snapPoints[0].extent, t.style.top = `${T() - a}px`;
    for (const Y of s)
      Y.remove();
    const O = k.snapPoints.map((Y) => Y.extent);
    s = (k.dismissible ? [a, ...O] : O).map((Y) => L(Y - a, "start")), s.push(L(x() + n.clientHeight - 1, "none")), n.append(...s);
    for (const Y of v.keys())
      t.contains(Y) || v.delete(Y);
    for (const Y of cp(t))
      v.has(Y) || v.set(Y, [
        Y.style.getPropertyValue("overflow-y"),
        Y.style.getPropertyPriority("overflow-y")
      ]);
  }
  function L(k, O) {
    const F = o.createElement("div");
    return F.setAttribute("aria-hidden", "true"), F.style.cssText = `position:absolute;left:0;width:1px;height:1px;top:${k}px;scroll-snap-align:${O};pointer-events:none`, F;
  }
  function N() {
    c || f || (g && l && Math.abs(n.scrollTop - g.offsetTop) > 1 && ne(), l && !p && W(!0), V || (S ||= r.requestAnimationFrame(U)), r.clearTimeout(b), !R && !l && (b = r.setTimeout(X, ei)));
  }
  function U() {
    S = 0, e.onFrame(w());
  }
  function J() {
    if (l = !1, W(!1), g) {
      ne();
      const k = e.config().snapPoints, O = et(
        k.map((F) => F.extent),
        w()
      );
      return m(k[O].id, "swipe");
    }
    !e.config().dismissible && n.scrollTop < -2 && e.onDismissAttempt(), (u || !R) && (b = r.setTimeout(X, ei)), u = !1;
  }
  function W(k) {
    p !== k && (p = k, e.onDragChange(k));
  }
  function X() {
    if (l) {
      u = !0;
      return;
    }
    if (c || f)
      return;
    const k = e.config(), O = zs(i, { type: "rest", extent: w() }, k);
    i = O.state;
    for (const F of O.effects)
      F.type === "snap" && (h = F.id, e.onSnap(F.id, F.reason));
    i.restingIndex >= 0 && ie(k.snapPoints[i.restingIndex].id);
  }
  function ee(k) {
    k[k.length - 1].isIntersecting || c || f || h === null || !e.config().dismissible || (f = "swipe", h = null, e.onDismiss());
  }
  function re() {
    if (!c)
      return;
    const k = Math.max(
      0,
      c.extentAt(performance.now() - c.startTime) - a
    );
    de(), g = L(k, "start"), n.append(g), n.scrollTop = k, U(), he();
  }
  function ne() {
    g?.remove(), g = null;
  }
  function le(k, O, F, Y) {
    de();
    const q = e.config().physics, d = Eo(
      q.response,
      q.dampingRatio,
      O - k,
      0
    ), y = Math.max(1, Bs(d)), A = Math.max(a, k);
    n.scrollTop = A - a;
    const P = (H) => k + d.position(Math.max(0, H)), B = Math.abs(k - O) < 0.5, $ = !B && !To(), z = t.animate(
      {
        translate: $ ? Gs(
          { duration: y, extentAt: P },
          (H) => `0 ${A - H}px`
        ) : [`0 ${A - O}px`, `0 ${A - k}px`]
      },
      {
        duration: y,
        easing: B || $ ? "linear" : qs(d, O, k, y),
        fill: "both"
      }
    );
    z.startTime = F, c = { animation: z, to: k, extentAt: P, startTime: F }, e.onMotion({ type: "settle", extentAt: P, startTime: F, duration: y }), z.onfinish = () => {
      c?.animation === z && (c = null, Y(), z.cancel());
    };
  }
  function de() {
    c?.animation.cancel(), c = null;
  }
  function ie(k) {
    const O = e.config(), F = O.snapPoints.findIndex((q) => q.id === k);
    i = pe(O.snapPoints[F].extent, F), h = k, n.style.pointerEvents = e.isInteractive(k) ? "none" : "auto";
    const Y = F === O.snapPoints.length - 1;
    for (const [q, [d, y]] of v)
      Y ? q.style.setProperty("overflow-y", d, y) : q.style.overflowY = "hidden";
    e.onRest(k), he();
  }
  function he() {
    if (!V)
      return;
    const k = x(), O = new V({ source: n, axis: "block" });
    e.onMotion({
      type: "timeline",
      timeline: O,
      extentAt: (F) => Math.min(j(), F * k + a)
    });
  }
  function m(k, O) {
    const F = e.config().snapPoints.find((q) => q.id === k);
    if (!F || f === "close")
      return;
    f = null, k !== h && (h = k, e.onSnap(k, O));
    const Y = c ? c.extentAt(performance.now() - c.startTime) : w();
    le(F.extent, Y, performance.now(), () => ie(k));
  }
  return {
    open(k, O) {
      f = null, h = k, E();
      const F = e.config().snapPoints.find((q) => q.id === k);
      if (!F)
        return;
      if (!O)
        return n.scrollTop = F.extent - a, ie(k);
      le(
        F.extent,
        -Xe,
        performance.now() + _s,
        () => ie(k)
      );
      const Y = c;
      Zs(r, (q) => {
        !Y || c !== Y || (Y.animation.startTime = q, Y.startTime = q, e.onMotionStart(q));
      });
    },
    close() {
      const k = f;
      if (f = "close", k)
        return;
      h = null;
      const O = c ? c.extentAt(performance.now() - c.startTime) : w();
      le(
        -Xe,
        O,
        performance.now(),
        () => e.onRest(null)
      );
    },
    snapTo: m,
    nudge() {
      if (f || e.reducedMotion() || h === null)
        return;
      const k = e.config().snapPoints.find((O) => O.id === h);
      k && le(
        k.extent,
        k.extent - 20,
        performance.now(),
        () => ie(k.id)
      );
    },
    relayout(k, O) {
      if (f || l)
        return;
      const F = e.config().snapPoints, Y = F.findIndex((P) => P.id === h), q = F.findIndex((P) => P.id === O), d = Y >= 0 ? Y : q >= 0 ? q : et(
        F.map((P) => P.extent),
        w()
      ), y = a;
      E();
      const A = F[d];
      if (A.id !== h && (h = A.id, e.onSnap(A.id, "content-resize")), c) {
        const P = c, B = performance.now();
        (P.to !== A.extent || a !== y) && (le(
          A.extent,
          P.extentAt(B - P.startTime),
          Math.max(B, P.startTime),
          () => ie(A.id)
        ), c = Object.assign(P, c));
        return;
      }
      n.scrollTop = A.extent - a, ie(A.id);
    },
    target: () => f ? null : h,
    isMoving: () => !!c || p,
    destroy() {
      de(), ne(), r.clearTimeout(b), S && r.cancelAnimationFrame(S), _.disconnect(), I.forEach((k) => k());
      for (const k of s)
        k.remove();
      for (const [k, [O, F]] of v)
        k.style.setProperty("overflow-y", O, F);
      p && e.onDragChange(!1), t.style.removeProperty("top"), C(), M();
    }
  };
}
function cp(e) {
  const t = e.ownerDocument.defaultView ?? window;
  return Array.from(e.querySelectorAll("*")).filter(
    (n) => /auto|scroll/.test(t.getComputedStyle(n).overflowY)
  );
}
function lp(e) {
  const t = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(e);
  return t ? [t[1], t[2], t[3]].map(Number) : null;
}
function up(e, t) {
  const n = Array.from(
    e.querySelectorAll('meta[name="theme-color"]')
  ), o = n.map((c) => c.content), r = o.map((c) => lp(dp(e, c)));
  let i = -1;
  function a(c) {
    const l = Math.round(c * t * 100) / 100;
    l !== i && (i = l, n.forEach((u, p) => {
      const f = r[p];
      f && (u.content = l ? `rgb(${f.map((b) => Math.round(b * (1 - l))).join(" ")})` : o[p]);
    }));
  }
  function s() {
    n.forEach((c, l) => c.content = o[l]), i = -1;
  }
  return { write: a, restore: s };
}
function dp(e, t) {
  const n = e.createElement("span");
  n.style.color = t, n.style.display = "none", e.body.append(n);
  const o = e.defaultView?.getComputedStyle(n).color ?? t;
  return n.remove(), o;
}
var fp = 'a[href], button, label, summary, [role="button"], [role="link"], [role="slider"], [tabindex]:not([tabindex="-1"])', pp = (e) => !e.closest(fp), rt = () => {
};
function hp(e) {
  return {
    side: () => "bottom",
    // check-code: allow return-type the literal would widen to `string[]`.
    snapPoints: () => ["content"],
    snapPoint: () => null,
    dismissible: () => !0,
    modalAbove: () => {
    },
    // check-code: allow return-type the literal would widen to string.
    driver: () => "auto",
    expandOnScroll: () => !0,
    physics: () => {
    },
    backdrop: () => {
    },
    hostBackdrop: !1,
    outlets: () => [],
    parent: () => {
    },
    themeColor: () => !1,
    preventEdgeSwipe: () => !1,
    canMouseDrag: pp,
    onSnap: rt,
    onRest: rt,
    onDismissAttempt: rt,
    onDragChange: rt,
    onLayout: rt,
    ...mp(e)
  };
}
function mp(e) {
  return Object.fromEntries(
    Object.entries(e).filter(([, t]) => t !== void 0)
  );
}
var ro = /* @__PURE__ */ new WeakSet(), io = /* @__PURE__ */ new WeakMap();
function gp(e) {
  for (let t = e.parent; t; t = t.parent) {
    const n = io.get(t);
    if (n)
      return n;
  }
}
function bp(e) {
  for (let t = e instanceof Element ? e : null; t; ) {
    if (ro.has(t))
      return t;
    const n = t.getRootNode();
    t = t.parentElement ?? (n instanceof ShadowRoot ? n.host : null);
  }
  return null;
}
var ti = 24;
function yp(e, t) {
  const n = t.driver();
  return n !== "auto" ? n === "scroll-snap" : t.modalAbove() === void 0 && t.expandOnScroll() && !!e.matchMedia?.("(hover: none) and (pointer: coarse)").matches;
}
var vp = {
  duration: 250,
  easing: "cubic-bezier(0.38, 0.7, 0.125, 1)"
};
function wp(e, t) {
  const n = hp(t), { host: o } = n, r = e.ownerDocument, i = r.defaultView ?? window, a = i.matchMedia?.("(prefers-reduced-motion: reduce)");
  let s = Ur(n.side(), e), c = [], l = 0, u, p = En.ios, f, b;
  const S = {
    snapPoints: [],
    dimension: 0,
    dismissible: !0,
    expandOnScroll: !0,
    physics: p,
    contentScroll: jf
  }, h = s === "bottom" && yp(i, n);
  ro.add(e);
  const v = [ni(o, s, e), kp(e)];
  let g = [];
  const M = Qf({
    sheet: e,
    backdrop: n.backdrop,
    dimmed: n.hostBackdrop ? o : void 0,
    outlets: n.outlets,
    ancestors: () => g,
    themeColor: (m) => f?.write(m)
  });
  function C() {
    const m = n.physics();
    return m !== u && (u = m, p = m ? { ...En.ios, ...m } : En.ios), S.physics = p, S.dismissible = n.dismissible(), S.expandOnScroll = n.expandOnScroll(), S;
  }
  function R() {
    const m = Ur(n.side(), e);
    m !== s && (s = m, v[0](), v[0] = ni(o, s, e));
    const k = (Oe(s) ? o.clientHeight : o.clientWidth) - (h ? Xe : 0);
    l = zf(e, s);
    const O = parseFloat(i.getComputedStyle(r.documentElement).fontSize) || 16, F = Bf(n.snapPoints(), {
      container: k,
      content: l,
      rootFontSize: O
    });
    F.length || F.push({
      id: "content",
      value: "content",
      extent: l,
      ids: ["content"]
    });
    const Y = k !== S.dimension || F.length !== c.length || F.some(
      (q, d) => q.id !== c[d].id || Math.abs(q.extent - c[d].extent) >= 0.5
    );
    return c = F, S.dimension = k, S.snapPoints = c.map(({ id: q, extent: d }) => ({ id: q, extent: d })), M.configure({
      snapExtents: S.snapPoints.map((q) => q.extent),
      undimmedIndex: Ue(c, n.modalAbove())
    }), Y && j(), Y;
  }
  let V = !1;
  const I = (m) => m === null ? null : c.find((k) => k.id === m)?.value ?? null, _ = {
    sheet: e,
    host: o,
    side: () => s,
    config: C,
    size: () => l,
    closedExtent: () => Mn(s),
    reducedMotion: () => !!a?.matches,
    owns: (m) => bp(m) === e,
    canMouseDrag: n.canMouseDrag,
    onSnap: (m, k, O) => {
      const F = I(m);
      F !== null && n.onSnap(F, k, O);
    },
    onRest(m) {
      if (V)
        return;
      const k = c.find((O) => O.id === m);
      M.apply(k?.extent ?? Mn(s), { rest: !0 }), n.onRest(I(m)), re && m !== null && le(), re = !1;
    },
    onDismiss: n.onDismiss,
    onDismissAttempt: n.onDismissAttempt,
    onDragChange: n.onDragChange,
    isInteractive: (m) => he.isInteractiveAt(I(m)),
    onFrame: (m) => V || M.apply(m),
    onMotion: (m) => V || M.play(m),
    onMotionStart: (m) => V || M.sync(m)
  };
  let T = !0;
  function j() {
    if (!T)
      return n.onLayout({ side: s, snapPoints: c });
    queueMicrotask(
      () => V || n.onLayout({ side: s, snapPoints: c })
    );
  }
  R(), C();
  const x = h ? ap(_) : ip(_);
  e.setAttribute("data-driver", h ? "scroll-snap" : "pointer"), T = !1;
  const w = new ResizeObserver(() => {
    de(!1);
  });
  w.observe(e), w.observe(o);
  let E = 0, L = i.visualViewport?.height, N = null;
  const J = [
    ko(o, {
      before: () => E = e.getBoundingClientRect().top,
      after: W
    }),
    // A listener that can cancel touches makes the browser wait for script
    // before it scrolls, so it's added only for a sheet that asks for it.
    ...n.preventEdgeSwipe() ? [
      G(r, "touchstart", X, {
        capture: !0,
        passive: !1
      })
    ] : [],
    ...Si() ? [
      G(r, "touchend", ee, {
        capture: !0,
        passive: !1
      })
    ] : [],
    G(e, "focusin", ne)
  ];
  function W() {
    de(!0), le();
    const m = i.visualViewport?.height;
    if (m === L)
      return;
    L = m, N?.cancel(), N = null;
    const k = E - e.getBoundingClientRect().top;
    Math.abs(k) < 1 || a?.matches || (N = o.animate(
      { translate: [`0 ${k}px`, "0 0"] },
      vp
    ));
  }
  function X(m) {
    if (!m.cancelable)
      return;
    const k = m.touches[0];
    if (!k || k.clientX > ti && k.clientX < i.innerWidth - ti)
      return;
    const O = m.target;
    O && (o.contains(O) || n.backdrop()?.contains(O)) && m.preventDefault();
  }
  function ee(m) {
    const k = m.target;
    (k instanceof HTMLInputElement || k instanceof HTMLTextAreaElement) && (!e.contains(k) || k === r.activeElement || x.isMoving() || !m.cancelable || (m.preventDefault(), k.focus({ preventScroll: !0 })));
  }
  let re = !1;
  function ne() {
    x.isMoving() ? re = !0 : le();
  }
  function le() {
    const m = r.activeElement;
    if (!(m instanceof HTMLElement) || !e.contains(m) || m === e)
      return;
    const k = Xs(m, e, "bottom");
    if (!k)
      return;
    const O = i.visualViewport, F = Math.min(
      k.getBoundingClientRect().bottom,
      O ? O.offsetTop + O.height : i.innerHeight
    ), { top: Y, bottom: q } = m.getBoundingClientRect(), d = 16, y = k.getBoundingClientRect().top, A = q + d > F ? q + d - F : Y - d < y ? Y - d - y : 0;
    A && k.scrollBy({
      top: A,
      behavior: a?.matches ? "instant" : "smooth"
    });
  }
  function de(m) {
    R() && x.relayout(
      m,
      c[Ue(c, n.snapPoint())]?.id
    );
  }
  function ie(m) {
    const k = Ue(c, m);
    return c[k >= 0 ? k : 0]?.id;
  }
  const he = {
    element: e,
    parent: n.parent,
    open(m) {
      if (V)
        return;
      g = [];
      for (let O = n.parent(); O; O = O.parent())
        g.push(O.element);
      R(), C(), n.themeColor() && (f ??= up(r, p.dim)), m && M.apply(Mn(s)), b?.();
      const k = n.backdrop();
      b = k && ht(k, { "will-change": "opacity" }), x.open(ie(n.snapPoint()), m);
    },
    close: () => V || x.close(),
    snapTo(m, k) {
      const O = Ue(c, m);
      O >= 0 && c[O].id !== x.target() && x.snapTo(c[O].id, k);
    },
    nudge: () => x.nudge(),
    snapPoints: () => c,
    target: () => I(x.target()),
    isInteractiveAt: (m) => qf(c, m, n.modalAbove()),
    refresh() {
      de(!1);
    },
    destroy() {
      V = !0, w.disconnect(), N?.cancel(), J.forEach((m) => m()), x.destroy(), M.destroy(), b?.(), f?.restore(), v.forEach((m) => m()), e.removeAttribute("data-driver"), ro.delete(e);
    }
  };
  return he;
}
function ni(e, t, n) {
  const o = Oe(t), r = n.ownerDocument.defaultView?.getComputedStyle(e).direction === "rtl";
  return ht(e, {
    position: "fixed",
    inset: "0 0 var(--keyboard-inset, 0px) 0",
    width: "auto",
    height: "auto",
    "max-width": "none",
    "max-height": "none",
    margin: "0",
    padding: "0",
    border: "0",
    background: "transparent",
    color: "inherit",
    overflow: "visible",
    display: "flex",
    "flex-direction": o ? "column" : "row",
    "justify-content": t === "bottom" || t === "right" !== r ? "flex-end" : "flex-start",
    "pointer-events": "none"
  });
}
function kp(e) {
  return ht(e, {
    "pointer-events": "auto",
    "overscroll-behavior": "contain",
    "will-change": "translate"
  });
}
const it = document.querySelector("[data-role='create-case']");
it?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const t = xp(it);
  t && (t.textContent = "");
  const n = it.querySelector("button[type='submit']");
  n && (n.disabled = !0);
  try {
    const o = await fetch(it.action, {
      method: "POST",
      body: new FormData(it),
      headers: { Accept: "application/json" }
    }), r = await o.json();
    if (o.ok && r.ok && r.location) {
      location.href = r.location;
      return;
    }
    t && (t.textContent = r.error ?? "Création refusée."), Qe("Création refusée", { description: r.error ?? "JSON invalide." });
  } catch {
    t && (t.textContent = "Erreur réseau locale.");
  } finally {
    n && (n.disabled = !1);
  }
});
function xp(e) {
  return e.querySelector("[data-role='form-error']");
}
document.querySelector("[data-role='print']")?.addEventListener("click", () => {
  window.print();
});
const Ce = document.querySelector("[data-role='analyze']"), ge = document.querySelector("[data-role='analyze-banner']");
async function Qs(e) {
  for (; ; ) {
    await new Promise((t) => setTimeout(t, 3e3));
    try {
      const t = await fetch(`/cases/${e}/analysis-status`, {
        headers: { Accept: "application/json" }
      });
      if (!t.ok) return "failed";
      const n = await t.json();
      if (n.status === "completed" || n.status === "failed") return n.status;
    } catch {
    }
  }
}
Ce?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const t = Ce.dataset.investigation ?? "";
  if (!t || Ce.dataset.running === "1") return;
  Ce.dataset.running = "1";
  const n = Ce.querySelector("button");
  n && (n.disabled = !0);
  try {
    const o = await fetch(Ce.action, { method: "POST" });
    if (o.ok) {
      ge && (ge.hidden = !1, ge.innerHTML = "<strong>Analyse lancée.</strong> Le modèle local travaille ; la page se rafraîchira à la fin.");
      const i = await Qs(t);
      Qe(
        i === "completed" ? "Analyse terminée" : "Analyse échouée",
        i === "completed" ? { description: "La synthèse a été mise à jour." } : { description: "Consultez le journal de l'investigation." }
      ), location.reload();
      return;
    }
    let r = "Analyse refusée.";
    try {
      const i = await o.json();
      i.error && (r = i.error);
    } catch {
    }
    ge && (ge.hidden = !1, ge.classList.remove("banner-info"), ge.classList.add("banner-danger"), ge.textContent = r), Qe("Analyse refusée", { description: r });
  } catch {
    ge && (ge.hidden = !1, ge.textContent = "Erreur réseau locale pendant le lancement.");
  } finally {
    Ce.dataset.running = "", n && (n.disabled = !1);
  }
});
if (document.querySelector("[data-role='analyzing']")) {
  const e = document.querySelector("[data-role='case']")?.dataset.id ?? "";
  e && Qs(e).then(() => location.reload());
}
for (const e of document.querySelectorAll("[data-role='copy-kql']"))
  e.addEventListener("click", async () => {
    const n = document.querySelector(
      `[data-kql-for='${e.dataset.target ?? ""}']`
    )?.textContent ?? "";
    try {
      await navigator.clipboard.writeText(n), Qe("Requête copiée", { description: "Collez-la dans votre SIEM." });
    } catch {
      Qe("Copie refusée", { description: "Sélectionnez la requête et copiez-la manuellement." });
    }
  });
for (const e of document.querySelectorAll("[data-role='import-result']"))
  e.addEventListener("submit", async (t) => {
    t.preventDefault();
    const n = e.querySelector("[data-role='import-error']");
    n && (n.textContent = "");
    const o = e.querySelector("button[type='submit']");
    o && (o.disabled = !0);
    try {
      const r = await fetch(e.action, {
        method: "POST",
        body: new FormData(e),
        headers: { Accept: "application/json" }
      }), i = await r.json();
      if (r.ok && i.ok && i.location) {
        location.href = i.location;
        return;
      }
      n && (n.textContent = i.error ?? "Import refusé."), Qe("Import refusé", { description: i.error ?? "JSON invalide." });
    } catch {
      n && (n.textContent = "Erreur réseau locale.");
    } finally {
      o && (o.disabled = !1);
    }
  });
function Sp(e) {
  const t = e.getAttribute("data-slot");
  t && Pe(
    e.ownerDocument,
    `ui-sdk-sheet-${t}`,
    `@layer ui-sdk { :where([data-slot="${t}"])::backdrop { background: var(--sheet-backdrop, rgb(0 0 0 / 0.2)); pointer-events: auto } }`
  );
}
function Ap(e, t) {
  const n = [], o = (r) => {
    for (const i of Array.from(r.children))
      t.includes(i) || (t.some((a) => a && i.contains(a)) ? o(i) : i instanceof HTMLElement && n.push(at(i, "display", "none")));
  };
  return o(e), () => n.forEach((r) => r());
}
function Ep(e, t, n) {
  let o;
  const r = t.bind(e, {
    ...n,
    position: void 0,
    inline: !0,
    onShow() {
      const [i, a] = n.drillIn();
      return i && (o = Ap(i, [e, a])), () => o?.();
    },
    onClose() {
      o?.(), o = at(e, "display", "none");
    }
  });
  return () => {
    r(), o?.();
  };
}
function Mp(e, t, n) {
  if (n.drillIn)
    return Ep(e, t, n);
  const o = e.parentElement;
  if (!o)
    return;
  Sp(o);
  let r;
  return t.bind(e, {
    ...n,
    position: void 0,
    host: () => o,
    onShow(i) {
      const a = Pp(e, o, t, n, i);
      return r = a.sheet, () => {
        a.hide(), r = void 0;
      };
    },
    onClose: () => r?.close()
  });
}
function Pp(e, t, n, o, r) {
  let i = null;
  const a = gp(r), s = !o.backdrop?.(), c = wp(e, {
    host: t,
    snapPoints: () => o.snapPoints ?? ["content"],
    snapPoint: () => i,
    backdrop: o.backdrop,
    hostBackdrop: s,
    dismissible: o.dismissible,
    onDismissAttempt: o.onDismissAttempt,
    parent: () => a?.(),
    onSnap: (p) => i = p,
    onDismiss(p) {
      n.requestClose("swipe", p), requestAnimationFrame(() => {
        const f = i ?? c.snapPoints()[0]?.value;
        r.active() && f !== void 0 && c.snapTo(f, "imperative");
      });
    }
  });
  io.set(r, () => c), o.onSheet?.(c);
  const l = G(e, "focusin", (p) => {
    const f = c.snapPoints().at(-1);
    f && c.snapPoints().length > 1 && p.target.matches("input, textarea") && c.snapTo(f.value, "imperative");
  }), u = s ? getComputedStyle(e).getPropertyValue("--sheet-backdrop") : "transparent";
  return u && t.style.setProperty("--sheet-backdrop", u), r.active() && c.open(n.opener() !== "initial"), {
    sheet: c,
    hide() {
      l(), io.delete(r), c.destroy(), o.onSheet?.(void 0), t.style.removeProperty("--sheet-backdrop");
    }
  };
}
const Op = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  prepareVariables: Jf,
  presentSheet: Mp
}, Symbol.toStringTag, { value: "Module" }));
