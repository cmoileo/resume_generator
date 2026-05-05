import '../chunks/modulepreload-polyfill-DTsWB9Rp.js';
import { $ as $PROXY, b as batch, a as $TRACK, g as getListener, c as createSignal, d as customElement, e as delegateEvents, o as onMount, i as insert, f as createComponent, h as createRenderEffect, S as Show, F as For, s as setStyleProperty, t as template } from '../chunks/index-4MUIr2VC.js';

const $RAW = Symbol("store-raw"),
  $NODE = Symbol("store-node"),
  $HAS = Symbol("store-has"),
  $SELF = Symbol("store-self");
function wrap$1(value) {
  let p = value[$PROXY];
  if (!p) {
    Object.defineProperty(value, $PROXY, {
      value: p = new Proxy(value, proxyTraps$1)
    });
    if (!Array.isArray(value)) {
      const keys = Object.keys(value),
        desc = Object.getOwnPropertyDescriptors(value);
      for (let i = 0, l = keys.length; i < l; i++) {
        const prop = keys[i];
        if (desc[prop].get) {
          Object.defineProperty(value, prop, {
            enumerable: desc[prop].enumerable,
            get: desc[prop].get.bind(p)
          });
        }
      }
    }
  }
  return p;
}
function isWrappable(obj) {
  let proto;
  return obj != null && typeof obj === "object" && (obj[$PROXY] || !(proto = Object.getPrototypeOf(obj)) || proto === Object.prototype || Array.isArray(obj));
}
function unwrap(item, set = new Set()) {
  let result, unwrapped, v, prop;
  if (result = item != null && item[$RAW]) return result;
  if (!isWrappable(item) || set.has(item)) return item;
  if (Array.isArray(item)) {
    if (Object.isFrozen(item)) item = item.slice(0);else set.add(item);
    for (let i = 0, l = item.length; i < l; i++) {
      v = item[i];
      if ((unwrapped = unwrap(v, set)) !== v) item[i] = unwrapped;
    }
  } else {
    if (Object.isFrozen(item)) item = Object.assign({}, item);else set.add(item);
    const keys = Object.keys(item),
      desc = Object.getOwnPropertyDescriptors(item);
    for (let i = 0, l = keys.length; i < l; i++) {
      prop = keys[i];
      if (desc[prop].get) continue;
      v = item[prop];
      if ((unwrapped = unwrap(v, set)) !== v) item[prop] = unwrapped;
    }
  }
  return item;
}
function getNodes(target, symbol) {
  let nodes = target[symbol];
  if (!nodes) Object.defineProperty(target, symbol, {
    value: nodes = Object.create(null)
  });
  return nodes;
}
function getNode(nodes, property, value) {
  if (nodes[property]) return nodes[property];
  const [s, set] = createSignal(value, {
    equals: false,
    internal: true
  });
  s.$ = set;
  return nodes[property] = s;
}
function proxyDescriptor$1(target, property) {
  const desc = Reflect.getOwnPropertyDescriptor(target, property);
  if (!desc || desc.get || !desc.configurable || property === $PROXY || property === $NODE) return desc;
  delete desc.value;
  delete desc.writable;
  desc.get = () => target[$PROXY][property];
  return desc;
}
function trackSelf(target) {
  getListener() && getNode(getNodes(target, $NODE), $SELF)();
}
function ownKeys(target) {
  trackSelf(target);
  return Reflect.ownKeys(target);
}
const proxyTraps$1 = {
  get(target, property, receiver) {
    if (property === $RAW) return target;
    if (property === $PROXY) return receiver;
    if (property === $TRACK) {
      trackSelf(target);
      return receiver;
    }
    const nodes = getNodes(target, $NODE);
    const tracked = nodes[property];
    let value = tracked ? tracked() : target[property];
    if (property === $NODE || property === $HAS || property === "__proto__") return value;
    if (!tracked) {
      const desc = Object.getOwnPropertyDescriptor(target, property);
      if (getListener() && (typeof value !== "function" || target.hasOwnProperty(property)) && !(desc && desc.get)) value = getNode(nodes, property, value)();
    }
    return isWrappable(value) ? wrap$1(value) : value;
  },
  has(target, property) {
    if (property === $RAW || property === $PROXY || property === $TRACK || property === $NODE || property === $HAS || property === "__proto__") return true;
    getListener() && getNode(getNodes(target, $HAS), property)();
    return property in target;
  },
  set() {
    return true;
  },
  deleteProperty() {
    return true;
  },
  ownKeys: ownKeys,
  getOwnPropertyDescriptor: proxyDescriptor$1
};
function setProperty(state, property, value, deleting = false) {
  if (!deleting && state[property] === value) return;
  const prev = state[property],
    len = state.length;
  if (value === undefined) {
    delete state[property];
    if (state[$HAS] && state[$HAS][property] && prev !== undefined) state[$HAS][property].$();
  } else {
    state[property] = value;
    if (state[$HAS] && state[$HAS][property] && prev === undefined) state[$HAS][property].$();
  }
  let nodes = getNodes(state, $NODE),
    node;
  if (node = getNode(nodes, property, prev)) node.$(() => value);
  if (Array.isArray(state) && state.length !== len) {
    for (let i = state.length; i < len; i++) (node = nodes[i]) && node.$();
    (node = getNode(nodes, "length", len)) && node.$(state.length);
  }
  (node = nodes[$SELF]) && node.$();
}
function mergeStoreNode(state, value) {
  const keys = Object.keys(value);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    setProperty(state, key, value[key]);
  }
}
function updateArray(current, next) {
  if (typeof next === "function") next = next(current);
  next = unwrap(next);
  if (Array.isArray(next)) {
    if (current === next) return;
    let i = 0,
      len = next.length;
    for (; i < len; i++) {
      const value = next[i];
      if (current[i] !== value) setProperty(current, i, value);
    }
    setProperty(current, "length", len);
  } else mergeStoreNode(current, next);
}
function updatePath(current, path, traversed = []) {
  let part,
    prev = current;
  if (path.length > 1) {
    part = path.shift();
    const partType = typeof part,
      isArray = Array.isArray(current);
    if (Array.isArray(part)) {
      for (let i = 0; i < part.length; i++) {
        updatePath(current, [part[i]].concat(path), traversed);
      }
      return;
    } else if (isArray && partType === "function") {
      for (let i = 0; i < current.length; i++) {
        if (part(current[i], i)) updatePath(current, [i].concat(path), traversed);
      }
      return;
    } else if (isArray && partType === "object") {
      const {
        from = 0,
        to = current.length - 1,
        by = 1
      } = part;
      for (let i = from; i <= to; i += by) {
        updatePath(current, [i].concat(path), traversed);
      }
      return;
    } else if (path.length > 1) {
      updatePath(current[part], path, [part].concat(traversed));
      return;
    }
    prev = current[part];
    traversed = [part].concat(traversed);
  }
  let value = path[0];
  if (typeof value === "function") {
    value = value(prev, traversed);
    if (value === prev) return;
  }
  if (part === undefined && value == undefined) return;
  value = unwrap(value);
  if (part === undefined || isWrappable(prev) && isWrappable(value) && !Array.isArray(value)) {
    mergeStoreNode(prev, value);
  } else setProperty(current, part, value);
}
function createStore(...[store, options]) {
  const unwrappedStore = unwrap(store || {});
  const isArray = Array.isArray(unwrappedStore);
  const wrappedStore = wrap$1(unwrappedStore);
  function setStore(...args) {
    batch(() => {
      isArray && args.length === 1 ? updateArray(unwrappedStore, args[0]) : updatePath(unwrappedStore, args);
    });
  }
  return [wrappedStore, setStore];
}
const producers = new WeakMap();
const setterTraps = {
  get(target, property) {
    if (property === $RAW) return target;
    const value = target[property];
    let proxy;
    return isWrappable(value) ? producers.get(value) || (producers.set(value, proxy = new Proxy(value, setterTraps)), proxy) : value;
  },
  set(target, property, value) {
    setProperty(target, property, unwrap(value));
    return true;
  },
  deleteProperty(target, property) {
    setProperty(target, property, undefined, true);
    return true;
  }
};
function produce(fn) {
  return state => {
    if (isWrappable(state)) {
      let proxy;
      if (!(proxy = producers.get(state))) {
        producers.set(state, proxy = new Proxy(state, setterTraps));
      }
      fn(proxy);
    }
    return state;
  };
}

var _tmpl$ = /* @__PURE__ */ template(`<style>
        :host {
          display: block;
          font-family: system-ui, -apple-system, sans-serif;
          color: #111827;
        }
        .card {
          background: white;
          border-radius: 12px;
          padding: 32px;
          box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
        }
        h1 { margin-top: 0; font-size: 24px; }
        .step-indicator { font-size: 14px; color: #6b7280; margin-bottom: 24px; }
        .field { display: flex; flex-direction: column; gap: 8px; margin-bottom: 16px; }
        label { font-size: 14px; font-weight: 600; color: #374151; }
        input, textarea {
          padding: 10px;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          font-family: inherit;
          font-size: 14px;
        }
        button {
          padding: 10px 16px;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          border: none;
        }
        .btn-primary { background: #2563eb; color: white; }
        .btn-primary:hover { background: #1d4ed8; }
        .btn-secondary { background: #f3f4f6; color: #374151; }
        .btn-secondary:hover { background: #e5e7eb; }
        .actions { display: flex; justify-content: space-between; margin-top: 32px; }
        .repeater-block {
          border: 1px solid #e5e7eb; padding: 16px; border-radius: 8px; margin-bottom: 16px;
        }
        .bullet-row { display: flex; gap: 8px; margin-bottom: 8px; }
        .bullet-row input { flex: 1; }
      `), _tmpl$2 = /* @__PURE__ */ template(`<div><h2>Identité</h2><div class=field><label>Prénom</label><input type=text></div><div class=field><label>Nom</label><input type=text></div><div class=field><label>Email</label><input type=email></div><div class=field><label>Téléphone</label><input type=text></div><div class=field><label>Localisation</label><input type=text>`), _tmpl$3 = /* @__PURE__ */ template(`<div><h2>Résumé professionnel</h2><div class=field><label>Un court paragraphe de présentation (sera adapté pour chaque offre)</label><textarea rows=6>`), _tmpl$4 = /* @__PURE__ */ template(`<div><h2>Expériences</h2><button class=btn-secondary>+ Ajouter une expérience`), _tmpl$5 = /* @__PURE__ */ template(`<div><h2>Formation</h2><button class=btn-secondary>+ Ajouter une formation`), _tmpl$6 = /* @__PURE__ */ template(`<div><h2>Compétences</h2><div class=field><label>Hard skills (séparées par une virgule)</label><input type=text></div><div class=field><label>Soft skills (séparées par une virgule)</label><input type=text>`), _tmpl$7 = /* @__PURE__ */ template(`<div><h2>Langues</h2><p style=color:#6b7280;font-size:13px>(À implémenter si besoin)`), _tmpl$8 = /* @__PURE__ */ template(`<div><h2>Récapitulatif</h2><p><strong>Identité :</strong> <!> </p><p><strong>Expériences :</strong> </p><p><strong>Formations :</strong> `), _tmpl$9 = /* @__PURE__ */ template(`<button class=btn-primary>Suivant`), _tmpl$0 = /* @__PURE__ */ template(`<button class=btn-primary>Enregistrer`), _tmpl$1 = /* @__PURE__ */ template(`<div class=card><h1></h1><p class=step-indicator>Étape <!> sur 7</p><div class=actions><button class=btn-secondary>Retour`), _tmpl$10 = /* @__PURE__ */ template(`<div class=repeater-block><div class=field><label>Entreprise</label><input type=text></div><div class=field><label>Rôle</label><input type=text></div><div style=display:flex;gap:16px><div class=field style=flex:1><label>Début</label><input type=text placeholder=MM/YYYY></div><div class=field style=flex:1><label>Fin</label><input type=text placeholder="MM/YYYY ou present"></div></div><div class=field><label>Impacts (Bullet points)</label><button class=btn-secondary style=align-self:flex-start>+ Ajouter bullet point`), _tmpl$11 = /* @__PURE__ */ template(`<div class=bullet-row><input type=text>`), _tmpl$12 = /* @__PURE__ */ template(`<div class=repeater-block><div class=field><label>Institution</label><input type=text></div><div class=field><label>Diplôme</label><input type=text></div><div class=field><label>Domaine</label><input type=text></div><div class=field><label>Année</label><input type=text>`);
const DEFAULT_PROFILE = {
  identity: {
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    location: ""
  },
  summary: "",
  experience: [],
  education: [],
  skills: {
    hard: [],
    soft: []
  },
  languages: []
};
customElement("cv-onboarding", {}, (props, {
  element
}) => {
  const [profile, setProfile] = createStore(DEFAULT_PROFILE);
  const [currentStep, setCurrentStep] = createSignal(1);
  const totalSteps = 7;
  const isEditMode = new URLSearchParams(window.location.search).get("mode") === "edit";
  onMount(() => {
    chrome.storage.local.get("profile", (data) => {
      if (data.profile) {
        const p = data.profile;
        p.experience = Array.isArray(p.experience) ? p.experience : Object.values(p.experience || {});
        p.education = Array.isArray(p.education) ? p.education : Object.values(p.education || {});
        if (p.skills) {
          p.skills.hard = Array.isArray(p.skills.hard) ? p.skills.hard : Object.values(p.skills.hard || {});
          p.skills.soft = Array.isArray(p.skills.soft) ? p.skills.soft : Object.values(p.skills.soft || {});
        }
        for (let i = 0; i < p.experience.length; i++) {
          p.experience[i].bullets = Array.isArray(p.experience[i].bullets) ? p.experience[i].bullets : Object.values(p.experience[i].bullets || {});
        }
        setProfile(p);
      }
    });
  });
  const nextStep = () => setCurrentStep((s) => Math.min(s + 1, totalSteps));
  const prevStep = () => setCurrentStep((s) => Math.max(s - 1, 1));
  const handleSave = () => {
    chrome.storage.local.set({
      profile: unwrap(profile)
    }, () => {
      element.dispatchEvent(new CustomEvent("cv-profile-saved", {
        bubbles: true,
        composed: true
      }));
      alert("Profil enregistré avec succès ! Vous pouvez fermer cet onglet.");
    });
  };
  const addExperience = () => {
    setProfile("experience", profile.experience.length, {
      company: "",
      role: "",
      startDate: "",
      endDate: "",
      bullets: [""]
    });
  };
  const updateExperience = (idx, field, val) => {
    setProfile("experience", idx, field, val);
  };
  const addBullet = (idx) => {
    setProfile(produce((p) => {
      p.experience[idx].bullets.push("");
    }));
  };
  const updateBullet = (expIdx, bulletIdx, val) => {
    setProfile("experience", expIdx, "bullets", bulletIdx, val);
  };
  const addEducation = () => {
    setProfile("education", profile.education.length, {
      institution: "",
      degree: "",
      field: "",
      year: ""
    });
  };
  return [_tmpl$(), (() => {
    var _el$2 = _tmpl$1(), _el$3 = _el$2.firstChild, _el$4 = _el$3.nextSibling, _el$5 = _el$4.firstChild, _el$7 = _el$5.nextSibling; _el$7.nextSibling; var _el$56 = _el$4.nextSibling, _el$57 = _el$56.firstChild;
    insert(_el$3, isEditMode ? "Modifier mon profil" : "Créer mon profil");
    insert(_el$4, currentStep, _el$7);
    insert(_el$2, createComponent(Show, {
      get when() {
        return currentStep() === 1;
      },
      get children() {
        var _el$8 = _tmpl$2(), _el$9 = _el$8.firstChild, _el$0 = _el$9.nextSibling, _el$1 = _el$0.firstChild, _el$10 = _el$1.nextSibling, _el$11 = _el$0.nextSibling, _el$12 = _el$11.firstChild, _el$13 = _el$12.nextSibling, _el$14 = _el$11.nextSibling, _el$15 = _el$14.firstChild, _el$16 = _el$15.nextSibling, _el$17 = _el$14.nextSibling, _el$18 = _el$17.firstChild, _el$19 = _el$18.nextSibling, _el$20 = _el$17.nextSibling, _el$21 = _el$20.firstChild, _el$22 = _el$21.nextSibling;
        _el$10.$$input = (e) => setProfile("identity", "firstName", e.currentTarget.value);
        _el$13.$$input = (e) => setProfile("identity", "lastName", e.currentTarget.value);
        _el$16.$$input = (e) => setProfile("identity", "email", e.currentTarget.value);
        _el$19.$$input = (e) => setProfile("identity", "phone", e.currentTarget.value);
        _el$22.$$input = (e) => setProfile("identity", "location", e.currentTarget.value);
        createRenderEffect(() => _el$10.value = profile.identity.firstName);
        createRenderEffect(() => _el$13.value = profile.identity.lastName);
        createRenderEffect(() => _el$16.value = profile.identity.email);
        createRenderEffect(() => _el$19.value = profile.identity.phone);
        createRenderEffect(() => _el$22.value = profile.identity.location);
        return _el$8;
      }
    }), _el$56);
    insert(_el$2, createComponent(Show, {
      get when() {
        return currentStep() === 2;
      },
      get children() {
        var _el$23 = _tmpl$3(), _el$24 = _el$23.firstChild, _el$25 = _el$24.nextSibling, _el$26 = _el$25.firstChild, _el$27 = _el$26.nextSibling;
        _el$27.$$input = (e) => setProfile("summary", e.currentTarget.value);
        createRenderEffect(() => _el$27.value = profile.summary);
        return _el$23;
      }
    }), _el$56);
    insert(_el$2, createComponent(Show, {
      get when() {
        return currentStep() === 3;
      },
      get children() {
        var _el$28 = _tmpl$4(), _el$29 = _el$28.firstChild, _el$30 = _el$29.nextSibling;
        insert(_el$28, createComponent(For, {
          get each() {
            return profile.experience;
          },
          children: (exp, idx) => (() => {
            var _el$60 = _tmpl$10(), _el$61 = _el$60.firstChild, _el$62 = _el$61.firstChild, _el$63 = _el$62.nextSibling, _el$64 = _el$61.nextSibling, _el$65 = _el$64.firstChild, _el$66 = _el$65.nextSibling, _el$67 = _el$64.nextSibling, _el$68 = _el$67.firstChild, _el$69 = _el$68.firstChild, _el$70 = _el$69.nextSibling, _el$71 = _el$68.nextSibling, _el$72 = _el$71.firstChild, _el$73 = _el$72.nextSibling, _el$74 = _el$67.nextSibling, _el$75 = _el$74.firstChild, _el$76 = _el$75.nextSibling;
            _el$63.$$input = (e) => updateExperience(idx(), "company", e.currentTarget.value);
            _el$66.$$input = (e) => updateExperience(idx(), "role", e.currentTarget.value);
            _el$70.$$input = (e) => updateExperience(idx(), "startDate", e.currentTarget.value);
            _el$73.$$input = (e) => updateExperience(idx(), "endDate", e.currentTarget.value);
            insert(_el$74, createComponent(For, {
              get each() {
                return exp.bullets;
              },
              children: (b, bIdx) => (() => {
                var _el$77 = _tmpl$11(), _el$78 = _el$77.firstChild;
                _el$78.$$input = (e) => updateBullet(idx(), bIdx(), e.currentTarget.value);
                _el$78.value = b;
                return _el$77;
              })()
            }), _el$76);
            _el$76.$$click = () => addBullet(idx());
            createRenderEffect(() => _el$63.value = exp.company);
            createRenderEffect(() => _el$66.value = exp.role);
            createRenderEffect(() => _el$70.value = exp.startDate);
            createRenderEffect(() => _el$73.value = exp.endDate);
            return _el$60;
          })()
        }), _el$30);
        _el$30.$$click = addExperience;
        return _el$28;
      }
    }), _el$56);
    insert(_el$2, createComponent(Show, {
      get when() {
        return currentStep() === 4;
      },
      get children() {
        var _el$31 = _tmpl$5(), _el$32 = _el$31.firstChild, _el$33 = _el$32.nextSibling;
        insert(_el$31, createComponent(For, {
          get each() {
            return profile.education;
          },
          children: (edu, idx) => (() => {
            var _el$79 = _tmpl$12(), _el$80 = _el$79.firstChild, _el$81 = _el$80.firstChild, _el$82 = _el$81.nextSibling, _el$83 = _el$80.nextSibling, _el$84 = _el$83.firstChild, _el$85 = _el$84.nextSibling, _el$86 = _el$83.nextSibling, _el$87 = _el$86.firstChild, _el$88 = _el$87.nextSibling, _el$89 = _el$86.nextSibling, _el$90 = _el$89.firstChild, _el$91 = _el$90.nextSibling;
            _el$82.$$input = (e) => setProfile("education", idx(), "institution", e.currentTarget.value);
            _el$85.$$input = (e) => setProfile("education", idx(), "degree", e.currentTarget.value);
            _el$88.$$input = (e) => setProfile("education", idx(), "field", e.currentTarget.value);
            _el$91.$$input = (e) => setProfile("education", idx(), "year", e.currentTarget.value);
            createRenderEffect(() => _el$82.value = edu.institution);
            createRenderEffect(() => _el$85.value = edu.degree);
            createRenderEffect(() => _el$88.value = edu.field);
            createRenderEffect(() => _el$91.value = edu.year);
            return _el$79;
          })()
        }), _el$33);
        _el$33.$$click = addEducation;
        return _el$31;
      }
    }), _el$56);
    insert(_el$2, createComponent(Show, {
      get when() {
        return currentStep() === 5;
      },
      get children() {
        var _el$34 = _tmpl$6(), _el$35 = _el$34.firstChild, _el$36 = _el$35.nextSibling, _el$37 = _el$36.firstChild, _el$38 = _el$37.nextSibling, _el$39 = _el$36.nextSibling, _el$40 = _el$39.firstChild, _el$41 = _el$40.nextSibling;
        _el$38.$$input = (e) => setProfile("skills", "hard", e.currentTarget.value.split(",").map((s) => s.trim()).filter(Boolean));
        _el$41.$$input = (e) => setProfile("skills", "soft", e.currentTarget.value.split(",").map((s) => s.trim()).filter(Boolean));
        createRenderEffect(() => _el$38.value = profile.skills.hard.join(", "));
        createRenderEffect(() => _el$41.value = profile.skills.soft.join(", "));
        return _el$34;
      }
    }), _el$56);
    insert(_el$2, createComponent(Show, {
      get when() {
        return currentStep() === 6;
      },
      get children() {
        return _tmpl$7();
      }
    }), _el$56);
    insert(_el$2, createComponent(Show, {
      get when() {
        return currentStep() === 7;
      },
      get children() {
        var _el$43 = _tmpl$8(), _el$44 = _el$43.firstChild, _el$45 = _el$44.nextSibling, _el$46 = _el$45.firstChild, _el$47 = _el$46.nextSibling, _el$49 = _el$47.nextSibling; _el$49.nextSibling; var _el$50 = _el$45.nextSibling, _el$51 = _el$50.firstChild; _el$51.nextSibling; var _el$53 = _el$50.nextSibling, _el$54 = _el$53.firstChild; _el$54.nextSibling;
        insert(_el$45, () => profile.identity.firstName, _el$49);
        insert(_el$45, () => profile.identity.lastName, null);
        insert(_el$50, () => profile.experience.length, null);
        insert(_el$53, () => profile.education.length, null);
        return _el$43;
      }
    }), _el$56);
    _el$57.$$click = prevStep;
    insert(_el$56, createComponent(Show, {
      get when() {
        return currentStep() < totalSteps;
      },
      get children() {
        var _el$58 = _tmpl$9();
        _el$58.$$click = nextStep;
        return _el$58;
      }
    }), null);
    insert(_el$56, createComponent(Show, {
      get when() {
        return currentStep() === totalSteps;
      },
      get children() {
        var _el$59 = _tmpl$0();
        _el$59.$$click = handleSave;
        return _el$59;
      }
    }), null);
    createRenderEffect((_p$) => {
      var _v$ = currentStep() === 1, _v$2 = currentStep() === 1 ? "hidden" : "visible";
      _v$ !== _p$.e && (_el$57.disabled = _p$.e = _v$);
      _v$2 !== _p$.t && setStyleProperty(_el$57, "visibility", _p$.t = _v$2);
      return _p$;
    }, {
      e: void 0,
      t: void 0
    });
    return _el$2;
  })()];
});
delegateEvents(["input", "click"]);
