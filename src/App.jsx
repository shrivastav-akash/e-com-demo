import { useState } from 'react';
import { css } from './css.js';
import { PRODUCTS, ARTISTS, REVIEWS } from './data.js';

const fmt = (n) => '$' + n.toLocaleString('en-US');

const badge = (type) => {
  if (type === 'Digital') return { bg: '#E4E8D8', fg: '#4A5238' };
  if (type === 'Commission') return { bg: '#F0E3C6', fg: '#7C5A1E' };
  return { bg: '#F2DDCF', fg: '#8E4A2C' };
};

const starsFor = (r) => (parseFloat(r) >= 4.9 ? '★★★★★' : '★★★★☆');

const INITIAL = {
  screen: 'home',
  cart: [],
  favs: {},
  pid: 1,
  artistName: 'Mara Voss',
  coStep: 0,
  obStep: 0,
  obName: '',
  obCraft: 'Painting',
  obOffers: { originals: true, digital: false, commissions: false },
  dashTab: 'listings',
  cat: 'All',
  sort: 'featured',
  following: false,
  studioName: 'Reyes Clayworks',
};

// Editor knobs from the design's data-props are exposed as component props.
export default function App({ accent = '#B85C38', announcement = true, denseGrid = false }) {
  const [state, setRaw] = useState(INITIAL);
  // Mirrors class setState: accepts an object or an updater returning a partial.
  const setState = (patch) =>
    setRaw((s) => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) }));

  const setCartQty = (id, qty) =>
    setState((st) => ({
      cart:
        qty <= 0
          ? st.cart.filter((c) => c.id !== id)
          : st.cart.map((c) => (c.id === id ? { ...c, qty } : c)),
    }));

  const decorate = (p) => {
    const b = badge(p.type);
    return {
      ...p,
      price: p.type === 'Commission' ? 'from ' + fmt(p.price) : fmt(p.price),
      badgeBg: b.bg,
      badgeFg: b.fg,
      stars: starsFor(p.rating),
      favColor: state.favs[p.id] ? accent : '#C9BA9D',
      open: () => setState({ screen: 'product', pid: p.id, coStep: 0 }),
      fav: (e) => {
        e.stopPropagation();
        setState((st) => ({ favs: { ...st.favs, [p.id]: !st.favs[p.id] } }));
      },
    };
  };

  const s = state;
  const all = PRODUCTS.map(decorate);
  const raw = PRODUCTS.find((p) => p.id === s.pid) || PRODUCTS[0];
  const P0 = all.find((p) => p.id === raw.id);
  const pArtist = ARTISTS.find((a) => a.name === raw.artist) || ARTISTS[0];

  // browse filtering + sorting
  let list = all;
  if (s.cat === 'Favorites') list = all.filter((p) => s.favs[p.id]);
  else if (s.cat !== 'All') list = all.filter((p) => p.cat === s.cat);
  const num = (p) => PRODUCTS.find((x) => x.id === p.id).price;
  if (s.sort === 'low') list = [...list].sort((a, b) => num(a) - num(b));
  if (s.sort === 'high') list = [...list].sort((a, b) => num(b) - num(a));
  if (s.sort === 'rated') list = [...list].sort((a, b) => parseFloat(b.rating) - parseFloat(a.rating));

  const cats = ['All', 'Paintings', 'Sketches', '3D Models', 'Commissions', 'Favorites'];
  const catChips = cats.map((c) => {
    const active = s.cat === c;
    return {
      label: c === 'Favorites' ? '♥ Favorites' : c,
      pick: () => setState({ cat: c }),
      bg: active ? accent : '#FDFAF3',
      fg: active ? '#FBF7EE' : '#5C5344',
      bd: active ? accent : '#DCCFB6',
    };
  });

  // cart
  const cartItems = s.cart.map((ci) => {
    const p = all.find((x) => x.id === ci.id);
    const unit = num(p);
    return {
      ...p,
      qty: ci.qty,
      line: fmt(unit * ci.qty),
      inc: () => setCartQty(ci.id, ci.qty + 1),
      dec: () => setCartQty(ci.id, ci.qty - 1),
      remove: () => setState((st) => ({ cart: st.cart.filter((x) => x.id !== ci.id) })),
    };
  });
  const sub = s.cart.reduce((t, ci) => t + num({ id: ci.id }) * ci.qty, 0);
  const hasPhysical = s.cart.some((ci) => PRODUCTS.find((x) => x.id === ci.id).type === 'Original');
  const ship = !hasPhysical ? 0 : sub >= 500 ? 0 : 18;
  const cartCount = s.cart.reduce((t, ci) => t + ci.qty, 0);
  const favCount = Object.values(s.favs).filter(Boolean).length;

  const coLabels = ['Cart', 'Shipping', 'Payment', 'Done'];
  const coSteps = coLabels.map((label, i) => ({
    n: i < s.coStep ? '✓' : String(i + 1),
    label,
    sep: i < 3 ? '—' : '',
    bg: i <= s.coStep ? accent : '#E2D6C0',
    numFg: i <= s.coStep ? '#FBF7EE' : '#8A7E68',
    fg: i <= s.coStep ? '#2A241C' : '#8A7E68',
  }));

  const inCart = s.cart.some((ci) => ci.id === raw.id);
  const addLabel =
    raw.type === 'Commission'
      ? inCart
        ? 'Request added ✓'
        : 'Request this commission'
      : inCart
        ? 'Added to cart ✓'
        : 'Add to cart';

  // onboarding
  const obName = s.obName;
  const obPreviewName = obName || 'Your Studio';
  const obSlug = (obName || 'your-studio')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const obInitials = obPreviewName
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const crafts = [
    { label: 'Painting', wash: 'linear-gradient(140deg,#C1683E,#8E4A2C)' },
    { label: 'Drawing & sketch', wash: 'linear-gradient(160deg,#D8CDB8,#8C8272)' },
    { label: '3D & digital', wash: 'linear-gradient(140deg,#6F7A54,#3E4630)' },
  ];
  const obCrafts = crafts.map((c) => {
    const active = s.obCraft === c.label;
    return {
      ...c,
      pick: () => setState({ obCraft: c.label }),
      bd: active ? accent : '#E2D6C0',
      bg: active ? '#FBF3E8' : '#FDFAF3',
    };
  });
  const offerDefs = [
    { key: 'originals', label: 'Physical originals', sub: 'Paintings, drawings — shipped insured' },
    { key: 'digital', label: 'Digital downloads', sub: '3D models, brush packs, print files' },
    { key: 'commissions', label: 'Commissions', sub: 'Custom work with deposits & milestones' },
  ];
  const obOffers = offerDefs.map((o) => {
    const on = s.obOffers[o.key];
    return {
      ...o,
      check: on ? '✓' : '',
      boxBg: on ? accent : '#FDFAF3',
      boxBd: on ? accent : '#C9BA9D',
      bd: on ? accent : '#E2D6C0',
      bg: on ? '#FBF3E8' : '#FDFAF3',
      pick: () => setState((st) => ({ obOffers: { ...st.obOffers, [o.key]: !st.obOffers[o.key] } })),
    };
  });
  const obBars = [0, 1, 2].map((i) => ({ bg: i <= Math.min(s.obStep, 2) ? accent : '#E2D6C0' }));

  // dashboard
  const dashListings = [
    { ...all[2], views: '1,204', sales: 19, status: 'Active', stBg: '#E4E8D8', stFg: '#4A5238' },
    { ...all[5], views: '2,880', sales: 41, status: 'Active', stBg: '#E4E8D8', stFg: '#4A5238' },
    {
      title: 'Oaxaca market study — stoneware',
      type: 'Original',
      price: '$420',
      wash: 'linear-gradient(140deg,#9C5B34,#472817)',
      views: '312',
      sales: 1,
      status: 'Active',
      stBg: '#E4E8D8',
      stFg: '#4A5238',
    },
    {
      title: 'Glaze test archive — Vol. 2',
      type: 'Digital',
      price: '$29',
      wash: 'linear-gradient(140deg,#6F7A54,#2E3425)',
      views: '86',
      sales: 0,
      status: 'Draft',
      stBg: '#EFE6D4',
      stFg: '#8A7E68',
    },
  ];
  const dashOrders = [
    {
      id: '#UM-20834',
      item: 'Kiln God — 3D model',
      buyer: 'Priya S. · Toronto',
      when: 'Jul 3',
      amount: '$64',
      status: 'Delivered',
      stBg: '#E4E8D8',
      stFg: '#4A5238',
    },
    {
      id: '#UM-20811',
      item: 'Terrace tiles — PBR pack',
      buyer: 'Studio Norra · Oslo',
      when: 'Jul 1',
      amount: '$38',
      status: 'Delivered',
      stBg: '#E4E8D8',
      stFg: '#4A5238',
    },
    {
      id: '#UM-20796',
      item: 'Oaxaca market study — stoneware',
      buyer: 'Daniel M. · Chicago',
      when: 'Jun 28',
      amount: '$420',
      status: 'Shipping',
      stBg: '#F0E3C6',
      stFg: '#7C5A1E',
    },
  ];

  // artist page
  const artistRaw = ARTISTS.find((a) => a.name === s.artistName) || ARTISTS[0];
  const artistWorks = all.filter((p) => p.artist === artistRaw.name);

  const homeCatDefs = [
    { label: 'Paintings', count: '128 works', wash: 'linear-gradient(140deg,#C1683E,#8E4A2C)', cat: 'Paintings' },
    { label: 'Sketches & drawings', count: '94 works', wash: 'linear-gradient(160deg,#D8CDB8,#8C8272)', cat: 'Sketches' },
    { label: '3D models & assets', count: '210 files', wash: 'linear-gradient(140deg,#6F7A54,#3E4630)', cat: '3D Models' },
    { label: 'Commissions', count: '36 open slots', wash: 'linear-gradient(150deg,#D9A441,#7C5A1E)', cat: 'Commissions' },
  ];

  const go = (screen, extra) => () => setState({ screen, ...(extra || {}) });

  // Derived display values
  const gridCols = denseGrid ? 'repeat(4,1fr)' : 'repeat(3,1fr)';
  const homeCats = homeCatDefs.map((c) => ({ ...c, pick: () => setState({ screen: 'browse', cat: c.cat }) }));
  const homeProducts = all.slice(0, 4);
  const artistsList = ARTISTS.map((a) => ({ ...a, open: () => setState({ screen: 'artist', artistName: a.name }) }));
  const browseTitle = s.cat === 'All' ? 'All works' : s.cat === 'Favorites' ? 'Your favorites' : s.cat;
  const P = {
    ...P0,
    initials: pArtist.initials,
    avatarWash: pArtist.avatarWash,
    artistCraft: pArtist.craft + ' · ' + pArtist.location,
    shipNote:
      raw.type === 'Digital'
        ? 'Instant download after purchase — files hosted forever'
        : raw.type === 'Commission'
          ? 'Timeline agreed before deposit — funds held in escrow until you approve'
          : 'Ships insured from ' + pArtist.location + ' within 5 business days',
  };
  const related = all.filter((p) => p.id !== raw.id).slice(0, 4);
  const subtotal = fmt(sub);
  const shipping = ship === 0 ? (hasPhysical ? 'Free' : '—') : fmt(ship);
  const total = fmt(sub + ship);
  const dashName = s.obName || 'Reyes Clayworks';
  const dashSlug = (s.obName || 'reyes-clayworks').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const dashStats = [
    { label: 'Revenue · 30 days', value: '$2,418', delta: '▲ 12% vs last month', deltaColor: '#4A5238' },
    { label: 'Orders', value: '51', delta: '▲ 8 new this week', deltaColor: '#4A5238' },
    { label: 'Storefront views', value: '3.2k', delta: '▲ 21% vs last month', deltaColor: '#4A5238' },
    { label: 'Studio rating', value: '4.8', delta: '107 reviews', deltaColor: '#8A7E68' },
  ];

  const addToCart = () => {
    if (!inCart) setState((st) => ({ cart: [...st.cart, { id: raw.id, qty: 1 }] }));
  };
  const favP = () => setState((st) => ({ favs: { ...st.favs, [raw.id]: !st.favs[raw.id] } }));
  const toggleFollow = () => setState((st) => ({ following: !st.following }));
  const followLabel = s.following ? 'Following ✓' : '+ Follow studio';
  const followBg = s.following ? '#FDFAF3' : accent;
  const followFg = s.following ? '#2A241C' : '#FBF7EE';
  const followBd = s.following ? '#C9BA9D' : accent;

  const goHome = go('home');
  const goBrowse = go('browse', { cat: s.cat === 'Favorites' ? 'All' : s.cat });

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#F5EFE3',
        color: '#2A241C',
        fontFamily: "'Karla',sans-serif",
        '--accent': accent,
      }}
    >
      {/* ============ ANNOUNCEMENT ============ */}
      {announcement && (
        <div style={css('background:#2A241C;color:#EFE6D4;text-align:center;padding:9px 16px;font-size:13px;letter-spacing:0.04em;')}>
          Free shipping on originals over $500 · Digital files delivered instantly
        </div>
      )}

      {/* ============ NAV ============ */}
      <header style={css('position:sticky;top:0;z-index:50;background:rgba(245,239,227,0.92);backdrop-filter:blur(10px);border-bottom:1px solid #E2D6C0;')}>
        <div style={css('max-width:1240px;margin:0 auto;padding:0 28px;height:68px;display:flex;align-items:center;gap:28px;')}>
          <div onClick={goHome} style={css('display:flex;align-items:baseline;gap:8px;cursor:pointer;')}>
            <span style={css("font-family:'Instrument Serif',serif;font-size:28px;letter-spacing:-0.01em;")}>Umber</span>
            <span style={css(`width:9px;height:9px;border-radius:50%;background:${accent};display:inline-block;`)}></span>
          </div>
          <nav style={css('display:flex;gap:22px;font-size:14.5px;font-weight:500;color:#5C5344;')}>
            <span className="nav-link" onClick={goBrowse} style={css('cursor:pointer;padding:6px 0;')}>Browse</span>
            <span className="nav-link" onClick={go('browse', { cat: 'Commissions' })} style={css('cursor:pointer;padding:6px 0;')}>Commissions</span>
            <span className="nav-link" onClick={go('sell', { obStep: 0 })} style={css('cursor:pointer;padding:6px 0;')}>Sell on Umber</span>
          </nav>
          <div style={css('flex:1;display:flex;justify-content:center;')}>
            <input placeholder="Search works, artists, mediums…" onFocus={goBrowse} style={css('width:100%;max-width:360px;padding:10px 16px;border:1px solid #DCCFB6;border-radius:999px;background:#FDFAF3;font-size:14px;color:#2A241C;outline:none;')} />
          </div>
          <div style={css('display:flex;align-items:center;gap:14px;')}>
            <button className="icon-btn" onClick={go('browse', { cat: 'Favorites' })} title="Favorites" style={css('position:relative;background:none;border:none;cursor:pointer;font-size:19px;color:#5C5344;padding:6px;')}>
              ♥
              {favCount > 0 && (
                <span style={css(`position:absolute;top:-2px;right:-4px;background:${accent};color:#FBF7EE;font-size:10.5px;font-weight:700;border-radius:999px;padding:1px 5px;`)}>{favCount}</span>
              )}
            </button>
            <button className="icon-btn" onClick={go('cart', { coStep: 0 })} title="Cart" style={css('position:relative;background:none;border:none;cursor:pointer;font-size:19px;color:#5C5344;padding:6px;')}>
              ◱
              {cartCount > 0 && (
                <span style={css(`position:absolute;top:-2px;right:-4px;background:${accent};color:#FBF7EE;font-size:10.5px;font-weight:700;border-radius:999px;padding:1px 5px;`)}>{cartCount}</span>
              )}
            </button>
            <div onClick={go('dash')} title="Your studio" style={css('width:34px;height:34px;border-radius:50%;background:linear-gradient(140deg,#6F7A54,#49523A);color:#F2EDDF;display:flex;align-items:center;justify-content:center;font-size:12.5px;font-weight:700;cursor:pointer;')}>AR</div>
          </div>
        </div>
      </header>

      {/* ============ HOME ============ */}
      {s.screen === 'home' && (
        <main style={css('animation:fadeUp 0.5s ease both;')}>
          {/* hero */}
          <section style={css('max-width:1240px;margin:0 auto;padding:72px 28px 64px;display:grid;grid-template-columns:1.05fr 1fr;gap:56px;align-items:center;')}>
            <div>
              <div style={css(`font-size:13px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:${accent};margin-bottom:18px;`)}>A marketplace by artists, for collectors</div>
              <h1 style={css("font-family:'Instrument Serif',serif;font-weight:400;font-size:62px;line-height:1.04;margin:0 0 22px;letter-spacing:-0.015em;")}>
                Where the studio<br />meets its <em style={{ color: accent }}>audience.</em>
              </h1>
              <p style={css('font-size:17px;line-height:1.65;color:#5C5344;max-width:480px;margin:0 0 32px;text-wrap:pretty;')}>
                Original paintings, life drawings, and 3D assets — sold directly by the people who made them. Open your own studio storefront in minutes.
              </p>
              <div style={css('display:flex;gap:14px;')}>
                <button className="btn-accent" onClick={goBrowse} style={css(`background:${accent};color:#FBF7EE;border:none;border-radius:999px;padding:14px 30px;font-size:15px;font-weight:600;cursor:pointer;`)}>Browse works</button>
                <button className="btn-outline" onClick={go('sell', { obStep: 0 })} style={css('background:none;color:#2A241C;border:1.5px solid #C9BA9D;border-radius:999px;padding:14px 30px;font-size:15px;font-weight:600;cursor:pointer;')}>Open your studio</button>
              </div>
            </div>
            <div style={css('position:relative;height:420px;')}>
              <div style={css('position:absolute;right:36px;top:0;width:66%;height:78%;background:linear-gradient(145deg,#C1683E 0%,#8E4A2C 55%,#5F3320 100%);border:10px solid #FDFAF3;box-shadow:0 24px 48px rgba(60,42,24,0.22);transform:rotate(1.5deg);')}></div>
              <div style={css('position:absolute;left:0;bottom:24px;width:44%;height:52%;background:linear-gradient(160deg,#EDE6D6,#BCB19D 60%,#847A6B);border:8px solid #FDFAF3;box-shadow:0 18px 36px rgba(60,42,24,0.18);transform:rotate(-3deg);')}></div>
              <div style={css('position:absolute;right:0;bottom:0;width:34%;height:40%;background:linear-gradient(140deg,#6F7A54,#3E4630);border:8px solid #FDFAF3;box-shadow:0 18px 36px rgba(60,42,24,0.18);transform:rotate(2.5deg);')}></div>
            </div>
          </section>

          {/* categories */}
          <section style={css('max-width:1240px;margin:0 auto;padding:0 28px 72px;')}>
            <h2 style={css("font-family:'Instrument Serif',serif;font-weight:400;font-size:30px;margin:0 0 22px;")}>Browse by craft</h2>
            <div style={css('display:grid;grid-template-columns:repeat(4,1fr);gap:18px;')}>
              {homeCats.map((c, i) => (
                <div key={i} className="card" onClick={c.pick} style={css('cursor:pointer;border-radius:16px;overflow:hidden;background:#FDFAF3;border:1px solid #E2D6C0;transition:all 0.2s;')}>
                  <div style={css(`height:110px;background:${c.wash};`)}></div>
                  <div style={css('padding:14px 16px;')}>
                    <div style={css('font-weight:700;font-size:15px;')}>{c.label}</div>
                    <div style={css('font-size:13px;color:#8A7E68;margin-top:2px;')}>{c.count}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* new this week */}
          <section style={css('background:#EFE6D4;border-top:1px solid #E2D6C0;border-bottom:1px solid #E2D6C0;')}>
            <div style={css('max-width:1240px;margin:0 auto;padding:56px 28px 64px;')}>
              <div style={css('display:flex;align-items:baseline;justify-content:space-between;margin-bottom:22px;')}>
                <h2 style={css("font-family:'Instrument Serif',serif;font-weight:400;font-size:30px;margin:0;")}>New this week</h2>
                <span onClick={goBrowse} style={css(`font-size:14px;font-weight:600;color:${accent};cursor:pointer;`)}>View all →</span>
              </div>
              <div style={css('display:grid;grid-template-columns:repeat(4,1fr);gap:18px;')}>
                {homeProducts.map((p) => (
                  <ProductCard key={p.id} p={p} imgHeight={190} showArtist />
                ))}
              </div>
            </div>
          </section>

          {/* artists */}
          <section style={css('max-width:1240px;margin:0 auto;padding:64px 28px;')}>
            <h2 style={css("font-family:'Instrument Serif',serif;font-weight:400;font-size:30px;margin:0 0 22px;")}>Studios to follow</h2>
            <div style={css('display:grid;grid-template-columns:repeat(4,1fr);gap:18px;')}>
              {artistsList.map((a, i) => (
                <div key={i} className="card" onClick={a.open} style={css('cursor:pointer;background:#FDFAF3;border:1px solid #E2D6C0;border-radius:16px;overflow:hidden;transition:all 0.2s;')}>
                  <div style={css(`height:84px;background:${a.wash};`)}></div>
                  <div style={css('padding:0 16px 16px;')}>
                    <div style={css(`width:52px;height:52px;border-radius:50%;background:${a.avatarWash};border:3px solid #FDFAF3;margin-top:-26px;display:flex;align-items:center;justify-content:center;color:#F2EDDF;font-weight:700;font-size:15px;`)}>{a.initials}</div>
                    <div style={css('font-weight:700;font-size:15px;margin-top:8px;')}>{a.name}</div>
                    <div style={css('font-size:13px;color:#8A7E68;')}>{a.craft}</div>
                    <div style={css('font-size:12.5px;color:#8A7E68;margin-top:8px;')}>{a.works} works · ★ {a.rating}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* sell band */}
          <section style={css('max-width:1240px;margin:0 auto;padding:0 28px 80px;')}>
            <div style={css('background:#2A241C;color:#EFE6D4;border-radius:22px;padding:52px 56px;display:flex;align-items:center;justify-content:space-between;gap:32px;')}>
              <div>
                <h2 style={css("font-family:'Instrument Serif',serif;font-weight:400;font-size:36px;margin:0 0 10px;")}>Your work deserves its own room.</h2>
                <p style={css('margin:0;color:#B7AB93;font-size:15.5px;max-width:520px;line-height:1.6;')}>Set up a storefront, list originals or digital files, and take commissions — Umber handles payments, delivery, and the paperwork.</p>
              </div>
              <button className="btn-accent" onClick={go('sell', { obStep: 0 })} style={css(`flex-shrink:0;background:${accent};color:#FBF7EE;border:none;border-radius:999px;padding:15px 32px;font-size:15px;font-weight:600;cursor:pointer;`)}>Open your studio</button>
            </div>
          </section>

          {/* footer */}
          <footer style={css('border-top:1px solid #E2D6C0;background:#EFE6D4;')}>
            <div style={css('max-width:1240px;margin:0 auto;padding:40px 28px;display:flex;justify-content:space-between;align-items:center;font-size:13.5px;color:#8A7E68;')}>
              <span style={css("font-family:'Instrument Serif',serif;font-size:20px;color:#2A241C;")}>Umber</span>
              <div style={css('display:flex;gap:24px;')}>
                <span>About</span><span>Buyer protection</span><span>Seller handbook</span><span>Help</span>
              </div>
              <span>© 2026 Umber Studio Co.</span>
            </div>
          </footer>
        </main>
      )}

      {/* ============ BROWSE ============ */}
      {s.screen === 'browse' && (
        <main style={css('max-width:1240px;margin:0 auto;padding:40px 28px 80px;animation:fadeUp 0.4s ease both;')}>
          <h1 style={css("font-family:'Instrument Serif',serif;font-weight:400;font-size:40px;margin:0 0 6px;")}>{browseTitle}</h1>
          <p style={css('margin:0 0 26px;color:#8A7E68;font-size:14.5px;')}>{list.length} works from independent studios</p>
          <div style={css('display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:28px;')}>
            {catChips.map((c, i) => (
              <button key={i} onClick={c.pick} style={css(`background:${c.bg};color:${c.fg};border:1px solid ${c.bd};border-radius:999px;padding:9px 18px;font-size:13.5px;font-weight:600;cursor:pointer;`)}>{c.label}</button>
            ))}
            <div style={css('flex:1;')}></div>
            <select value={s.sort} onChange={(e) => setState({ sort: e.target.value })} style={css('padding:9px 14px;border:1px solid #DCCFB6;border-radius:999px;background:#FDFAF3;font-size:13.5px;font-weight:600;color:#2A241C;cursor:pointer;')}>
              <option value="featured">Sort: Featured</option>
              <option value="low">Price: low → high</option>
              <option value="high">Price: high → low</option>
              <option value="rated">Top rated</option>
            </select>
          </div>
          {list.length === 0 && (
            <div style={css('text-align:center;padding:80px 0;color:#8A7E68;')}>
              <div style={css("font-family:'Instrument Serif',serif;font-size:26px;color:#2A241C;margin-bottom:8px;")}>Nothing here yet</div>
              <div style={css('font-size:14.5px;')}>Tap the ♥ on works you love and they'll gather here.</div>
            </div>
          )}
          <div style={css(`display:grid;grid-template-columns:${gridCols};gap:18px;`)}>
            {list.map((p) => (
              <ProductCard key={p.id} p={p} imgHeight={200} showMedium />
            ))}
          </div>
        </main>
      )}

      {/* ============ PRODUCT DETAIL ============ */}
      {s.screen === 'product' && (
        <main style={css('max-width:1240px;margin:0 auto;padding:32px 28px 80px;animation:fadeUp 0.4s ease both;')}>
          <div style={css('font-size:13.5px;color:#8A7E68;margin-bottom:24px;')}>
            <span onClick={goHome} style={css('cursor:pointer;')}>Home</span> /{' '}
            <span onClick={goBrowse} style={css('cursor:pointer;')}>{P.cat}</span> /{' '}
            <span style={css('color:#2A241C;')}>{P.title}</span>
          </div>
          <div style={css('display:grid;grid-template-columns:1.15fr 1fr;gap:52px;align-items:start;')}>
            <div>
              <div style={css(`height:520px;background:${P.wash};border:12px solid #FDFAF3;box-shadow:0 24px 48px rgba(60,42,24,0.18);`)}></div>
              <div style={css('display:flex;gap:12px;margin-top:16px;')}>
                <div style={css(`width:76px;height:76px;background:${P.wash};border:4px solid #FDFAF3;box-shadow:0 6px 14px rgba(60,42,24,0.12);outline:2px solid ${accent};`)}></div>
                <div style={css(`width:76px;height:76px;background:${P.wash};border:4px solid #FDFAF3;box-shadow:0 6px 14px rgba(60,42,24,0.12);opacity:0.7;filter:saturate(0.7);`)}></div>
                <div style={css(`width:76px;height:76px;background:${P.wash};border:4px solid #FDFAF3;box-shadow:0 6px 14px rgba(60,42,24,0.12);opacity:0.7;filter:brightness(1.15);`)}></div>
              </div>
            </div>
            <div>
              <span style={css(`background:${P.badgeBg};color:${P.badgeFg};font-size:11.5px;font-weight:700;letter-spacing:0.05em;border-radius:999px;padding:4px 10px;`)}>{P.type}</span>
              <h1 style={css("font-family:'Instrument Serif',serif;font-weight:400;font-size:42px;margin:14px 0 6px;line-height:1.08;")}>{P.title}</h1>
              <div style={css('font-size:14.5px;color:#8A7E68;margin-bottom:14px;')}>{P.medium}</div>
              <div style={css('display:flex;align-items:center;gap:10px;margin-bottom:20px;font-size:14px;')}>
                <span style={css(`color:${accent};letter-spacing:2px;`)}>{P.stars}</span>
                <span style={css('color:#8A7E68;')}>{P.rating} · {P.reviews} reviews</span>
              </div>
              <div style={css('font-size:30px;font-weight:700;margin-bottom:22px;')}>{P.price}</div>
              <p style={css('font-size:15px;line-height:1.65;color:#5C5344;margin:0 0 26px;text-wrap:pretty;')}>{P.desc}</p>
              <div style={css('display:flex;gap:12px;margin-bottom:26px;')}>
                <button className="btn-accent" onClick={addToCart} style={css(`flex:1;background:${accent};color:#FBF7EE;border:none;border-radius:999px;padding:15px 28px;font-size:15px;font-weight:600;cursor:pointer;`)}>{addLabel}</button>
                <button className="btn-outline" onClick={favP} style={css(`width:52px;border:1.5px solid #C9BA9D;border-radius:999px;background:none;font-size:17px;cursor:pointer;color:${P.favColor};`)}>♥</button>
              </div>
              <div style={css('border:1px solid #E2D6C0;border-radius:14px;background:#FDFAF3;padding:16px 18px;font-size:13.5px;color:#5C5344;display:grid;gap:8px;margin-bottom:26px;')}>
                <div>{P.shipNote}</div>
                <div>Buyer protection — full refund if the work arrives damaged</div>
                <div>Certificate of authenticity signed by the artist</div>
              </div>
              <div className="link-row" onClick={() => setState({ screen: 'artist', artistName: raw.artist })} style={css('display:flex;align-items:center;gap:14px;border:1px solid #E2D6C0;border-radius:14px;background:#FDFAF3;padding:14px 18px;cursor:pointer;')}>
                <div style={css(`width:46px;height:46px;border-radius:50%;background:${P.avatarWash};display:flex;align-items:center;justify-content:center;color:#F2EDDF;font-weight:700;`)}>{P.initials}</div>
                <div style={css('flex:1;')}>
                  <div style={css('font-weight:700;font-size:14.5px;')}>{P.artist}</div>
                  <div style={css('font-size:13px;color:#8A7E68;')}>{P.artistCraft}</div>
                </div>
                <span style={css(`font-size:13.5px;font-weight:600;color:${accent};`)}>Visit studio →</span>
              </div>
            </div>
          </div>

          {/* reviews */}
          <section style={css('margin-top:64px;max-width:760px;')}>
            <h2 style={css("font-family:'Instrument Serif',serif;font-weight:400;font-size:28px;margin:0 0 20px;")}>Reviews</h2>
            <div style={css('display:grid;gap:14px;')}>
              {REVIEWS.map((r, i) => (
                <div key={i} style={css('border:1px solid #E2D6C0;border-radius:14px;background:#FDFAF3;padding:18px 20px;')}>
                  <div style={css('display:flex;justify-content:space-between;margin-bottom:6px;')}>
                    <span style={css('font-weight:700;font-size:14px;')}>{r.name}</span>
                    <span style={css(`color:${accent};font-size:13px;letter-spacing:2px;`)}>{r.stars}</span>
                  </div>
                  <p style={css('margin:0;font-size:14px;line-height:1.6;color:#5C5344;')}>{r.text}</p>
                  <div style={css('font-size:12.5px;color:#8A7E68;margin-top:8px;')}>{r.when}</div>
                </div>
              ))}
            </div>
          </section>

          {/* related */}
          <section style={css('margin-top:64px;')}>
            <h2 style={css("font-family:'Instrument Serif',serif;font-weight:400;font-size:28px;margin:0 0 20px;")}>More like this</h2>
            <div style={css('display:grid;grid-template-columns:repeat(4,1fr);gap:18px;')}>
              {related.map((p) => (
                <div key={p.id} className="card" onClick={p.open} style={css('cursor:pointer;background:#FDFAF3;border:1px solid #E2D6C0;border-radius:16px;overflow:hidden;transition:all 0.2s;')}>
                  <div style={css(`height:160px;background:${p.wash};`)}></div>
                  <div style={css('padding:12px 16px;')}>
                    <div style={css('font-weight:700;font-size:14.5px;')}>{p.title}</div>
                    <div style={css('display:flex;justify-content:space-between;margin-top:6px;font-size:13px;color:#8A7E68;')}>
                      <span>{p.artist}</span><span style={css('font-weight:700;color:#2A241C;')}>{p.price}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </main>
      )}

      {/* ============ CART / CHECKOUT ============ */}
      {s.screen === 'cart' && (
        <main style={css('max-width:1080px;margin:0 auto;padding:40px 28px 80px;animation:fadeUp 0.4s ease both;')}>
          <div style={css('display:flex;gap:8px;align-items:center;margin-bottom:34px;font-size:13.5px;font-weight:600;')}>
            {coSteps.map((st, i) => (
              <span key={i} style={css(`display:flex;align-items:center;gap:8px;color:${st.fg};`)}>
                <span style={css(`width:24px;height:24px;border-radius:50%;background:${st.bg};color:${st.numFg};display:inline-flex;align-items:center;justify-content:center;font-size:12px;`)}>{st.n}</span>
                {st.label}
                <span style={css('color:#C9BA9D;margin-left:8px;')}>{st.sep}</span>
              </span>
            ))}
          </div>

          {s.coStep === 0 && (
            <>
              {cartItems.length === 0 && (
                <div style={css('text-align:center;padding:90px 0;')}>
                  <div style={css("font-family:'Instrument Serif',serif;font-size:30px;margin-bottom:10px;")}>Your cart is empty</div>
                  <p style={css('color:#8A7E68;font-size:15px;margin:0 0 24px;')}>Bring something home from the studios.</p>
                  <button className="btn-accent" onClick={goBrowse} style={css(`background:${accent};color:#FBF7EE;border:none;border-radius:999px;padding:14px 30px;font-size:15px;font-weight:600;cursor:pointer;`)}>Browse works</button>
                </div>
              )}
              {cartItems.length > 0 && (
                <div style={css('display:grid;grid-template-columns:1.6fr 1fr;gap:36px;align-items:start;')}>
                  <div style={css('display:grid;gap:14px;')}>
                    {cartItems.map((it) => (
                      <div key={it.id} style={css('display:flex;gap:18px;align-items:center;border:1px solid #E2D6C0;border-radius:16px;background:#FDFAF3;padding:16px 18px;')}>
                        <div style={css(`width:84px;height:84px;background:${it.wash};border-radius:10px;flex-shrink:0;`)}></div>
                        <div style={css('flex:1;')}>
                          <div style={css('font-weight:700;font-size:15px;')}>{it.title}</div>
                          <div style={css('font-size:13px;color:#8A7E68;')}>{it.artist} · {it.type}</div>
                          <div style={css('display:flex;align-items:center;gap:10px;margin-top:10px;')}>
                            <button onClick={it.dec} style={css('width:28px;height:28px;border-radius:50%;border:1px solid #C9BA9D;background:none;cursor:pointer;font-size:14px;')}>−</button>
                            <span style={css('font-weight:700;font-size:14px;min-width:16px;text-align:center;')}>{it.qty}</span>
                            <button onClick={it.inc} style={css('width:28px;height:28px;border-radius:50%;border:1px solid #C9BA9D;background:none;cursor:pointer;font-size:14px;')}>+</button>
                            <button onClick={it.remove} style={css('border:none;background:none;color:#8A7E68;font-size:13px;cursor:pointer;text-decoration:underline;margin-left:6px;')}>Remove</button>
                          </div>
                        </div>
                        <div style={css('font-weight:700;font-size:16px;')}>{it.line}</div>
                      </div>
                    ))}
                  </div>
                  <div style={css('border:1px solid #E2D6C0;border-radius:16px;background:#FDFAF3;padding:24px;')}>
                    <h3 style={css("font-family:'Instrument Serif',serif;font-weight:400;font-size:22px;margin:0 0 16px;")}>Summary</h3>
                    <div style={css('display:grid;gap:10px;font-size:14.5px;color:#5C5344;')}>
                      <div style={css('display:flex;justify-content:space-between;')}><span>Subtotal</span><span style={css('font-weight:700;color:#2A241C;')}>{subtotal}</span></div>
                      <div style={css('display:flex;justify-content:space-between;')}><span>Shipping</span><span style={css('font-weight:700;color:#2A241C;')}>{shipping}</span></div>
                      <div style={css('border-top:1px solid #E2D6C0;padding-top:12px;display:flex;justify-content:space-between;font-size:16px;color:#2A241C;')}><span style={css('font-weight:700;')}>Total</span><span style={css('font-weight:700;')}>{total}</span></div>
                    </div>
                    <button className="btn-accent" onClick={() => setState({ coStep: 1 })} style={css(`width:100%;margin-top:20px;background:${accent};color:#FBF7EE;border:none;border-radius:999px;padding:15px;font-size:15px;font-weight:600;cursor:pointer;`)}>Continue to shipping</button>
                  </div>
                </div>
              )}
            </>
          )}

          {s.coStep === 1 && (
            <div style={css('max-width:560px;')}>
              <h2 style={css("font-family:'Instrument Serif',serif;font-weight:400;font-size:30px;margin:0 0 22px;")}>Shipping</h2>
              <div style={css('display:grid;gap:14px;')}>
                <div style={css('display:grid;grid-template-columns:1fr 1fr;gap:14px;')}>
                  <input placeholder="First name" style={INPUT} />
                  <input placeholder="Last name" style={INPUT} />
                </div>
                <input placeholder="Street address" style={INPUT} />
                <div style={css('display:grid;grid-template-columns:2fr 1fr;gap:14px;')}>
                  <input placeholder="City" style={INPUT} />
                  <input placeholder="Postcode" style={INPUT} />
                </div>
                <input placeholder="Email — for digital delivery & receipts" style={INPUT} />
              </div>
              <div style={css('display:flex;gap:12px;margin-top:24px;')}>
                <button onClick={() => setState({ coStep: 0 })} style={css('background:none;border:1.5px solid #C9BA9D;border-radius:999px;padding:14px 26px;font-size:14.5px;font-weight:600;cursor:pointer;color:#2A241C;')}>Back</button>
                <button className="btn-accent" onClick={() => setState({ coStep: 2 })} style={css(`flex:1;background:${accent};color:#FBF7EE;border:none;border-radius:999px;padding:14px;font-size:15px;font-weight:600;cursor:pointer;`)}>Continue to payment</button>
              </div>
            </div>
          )}

          {s.coStep === 2 && (
            <div style={css('max-width:560px;')}>
              <h2 style={css("font-family:'Instrument Serif',serif;font-weight:400;font-size:30px;margin:0 0 22px;")}>Payment</h2>
              <div style={css('display:grid;gap:14px;')}>
                <input placeholder="Name on card" style={INPUT} />
                <input placeholder="Card number" style={INPUT} />
                <div style={css('display:grid;grid-template-columns:1fr 1fr;gap:14px;')}>
                  <input placeholder="MM / YY" style={INPUT} />
                  <input placeholder="CVC" style={INPUT} />
                </div>
              </div>
              <div style={css('border:1px solid #E2D6C0;border-radius:14px;background:#FDFAF3;padding:16px 18px;margin-top:18px;display:flex;justify-content:space-between;font-size:15px;')}>
                <span style={css('color:#5C5344;')}>You'll be charged</span><span style={css('font-weight:700;')}>{total}</span>
              </div>
              <div style={css('display:flex;gap:12px;margin-top:24px;')}>
                <button onClick={() => setState({ coStep: 1 })} style={css('background:none;border:1.5px solid #C9BA9D;border-radius:999px;padding:14px 26px;font-size:14.5px;font-weight:600;cursor:pointer;color:#2A241C;')}>Back</button>
                <button className="btn-accent" onClick={() => setState({ coStep: 3, cart: [] })} style={css(`flex:1;background:${accent};color:#FBF7EE;border:none;border-radius:999px;padding:14px;font-size:15px;font-weight:600;cursor:pointer;`)}>Place order</button>
              </div>
            </div>
          )}

          {s.coStep === 3 && (
            <div style={css('text-align:center;padding:70px 0;')}>
              <div style={css(`width:64px;height:64px;border-radius:50%;background:${accent};color:#FBF7EE;display:flex;align-items:center;justify-content:center;font-size:28px;margin:0 auto 20px;`)}>✓</div>
              <h2 style={css("font-family:'Instrument Serif',serif;font-weight:400;font-size:36px;margin:0 0 10px;")}>Order confirmed</h2>
              <p style={css('color:#5C5344;font-size:15.5px;margin:0 0 6px;')}>Order <strong>#UM-20841</strong> · a receipt is on its way to your inbox.</p>
              <p style={css('color:#8A7E68;font-size:14px;margin:0 0 28px;')}>Originals ship insured within 5 days. Digital files are in your downloads now.</p>
              <button className="btn-outline" onClick={goBrowse} style={css('background:none;border:1.5px solid #C9BA9D;border-radius:999px;padding:14px 30px;font-size:15px;font-weight:600;cursor:pointer;color:#2A241C;')}>Keep browsing</button>
            </div>
          )}
        </main>
      )}

      {/* ============ SELLER ONBOARDING ============ */}
      {s.screen === 'sell' && (
        <main style={css('max-width:680px;margin:0 auto;padding:48px 28px 80px;animation:fadeUp 0.4s ease both;')}>
          <div style={css('display:flex;gap:6px;margin-bottom:36px;')}>
            {obBars.map((b, i) => (
              <div key={i} style={css(`flex:1;height:5px;border-radius:99px;background:${b.bg};`)}></div>
            ))}
          </div>

          {s.obStep === 0 && (
            <>
              <div style={css(`font-size:13px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:${accent};margin-bottom:12px;`)}>Step 1 of 3 · Your studio</div>
              <h1 style={css("font-family:'Instrument Serif',serif;font-weight:400;font-size:40px;margin:0 0 10px;")}>Name your studio</h1>
              <p style={css('color:#5C5344;font-size:15px;line-height:1.6;margin:0 0 28px;')}>This is how collectors will find you. You can change it later.</p>
              <input value={obName} onChange={(e) => setState({ obName: e.target.value })} placeholder="e.g. Reyes Clayworks" style={css('width:100%;padding:16px 18px;border:1px solid #DCCFB6;border-radius:14px;background:#FDFAF3;font-size:16px;outline:none;')} />
              <div style={css('border:1px solid #E2D6C0;border-radius:16px;background:#FDFAF3;margin-top:22px;overflow:hidden;')}>
                <div style={css('height:72px;background:linear-gradient(140deg,#6F7A54,#3E4630);')}></div>
                <div style={css('padding:0 18px 16px;')}>
                  <div style={css('width:44px;height:44px;border-radius:50%;background:linear-gradient(140deg,#C1683E,#8E4A2C);border:3px solid #FDFAF3;margin-top:-22px;display:flex;align-items:center;justify-content:center;color:#F2EDDF;font-weight:700;font-size:13px;')}>{obInitials}</div>
                  <div style={css('font-weight:700;font-size:15px;margin-top:6px;')}>{obPreviewName}</div>
                  <div style={css('font-size:12.5px;color:#8A7E68;')}>umber.shop/{obSlug}</div>
                </div>
              </div>
              <button className="btn-accent" onClick={() => setState((st) => ({ obStep: st.obStep + 1 }))} style={css(`width:100%;margin-top:28px;background:${accent};color:#FBF7EE;border:none;border-radius:999px;padding:15px;font-size:15px;font-weight:600;cursor:pointer;`)}>Continue</button>
            </>
          )}

          {s.obStep === 1 && (
            <>
              <div style={css(`font-size:13px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:${accent};margin-bottom:12px;`)}>Step 2 of 3 · Your craft</div>
              <h1 style={css("font-family:'Instrument Serif',serif;font-weight:400;font-size:40px;margin:0 0 10px;")}>What do you make?</h1>
              <p style={css('color:#5C5344;font-size:15px;line-height:1.6;margin:0 0 28px;')}>Pick your primary craft and what you plan to sell — this shapes your storefront layout.</p>
              <div style={css('display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:26px;')}>
                {obCrafts.map((c, i) => (
                  <div key={i} onClick={c.pick} style={css(`cursor:pointer;border:1.5px solid ${c.bd};background:${c.bg};border-radius:16px;padding:18px 16px;text-align:center;`)}>
                    <div style={css(`height:52px;border-radius:10px;background:${c.wash};margin-bottom:12px;`)}></div>
                    <div style={css('font-weight:700;font-size:14.5px;')}>{c.label}</div>
                  </div>
                ))}
              </div>
              <div style={css('display:grid;gap:10px;')}>
                {obOffers.map((o, i) => (
                  <div key={i} onClick={o.pick} style={css(`cursor:pointer;display:flex;align-items:center;gap:14px;border:1.5px solid ${o.bd};background:${o.bg};border-radius:14px;padding:14px 18px;`)}>
                    <span style={css(`width:20px;height:20px;border-radius:6px;border:1.5px solid ${o.boxBd};background:${o.boxBg};color:#FBF7EE;display:inline-flex;align-items:center;justify-content:center;font-size:12px;`)}>{o.check}</span>
                    <div>
                      <div style={css('font-weight:700;font-size:14.5px;')}>{o.label}</div>
                      <div style={css('font-size:13px;color:#8A7E68;')}>{o.sub}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div style={css('display:flex;gap:12px;margin-top:28px;')}>
                <button onClick={() => setState((st) => ({ obStep: st.obStep - 1 }))} style={css('background:none;border:1.5px solid #C9BA9D;border-radius:999px;padding:14px 26px;font-size:14.5px;font-weight:600;cursor:pointer;color:#2A241C;')}>Back</button>
                <button className="btn-accent" onClick={() => setState((st) => ({ obStep: st.obStep + 1 }))} style={css(`flex:1;background:${accent};color:#FBF7EE;border:none;border-radius:999px;padding:14px;font-size:15px;font-weight:600;cursor:pointer;`)}>Continue</button>
              </div>
            </>
          )}

          {s.obStep === 2 && (
            <>
              <div style={css(`font-size:13px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:${accent};margin-bottom:12px;`)}>Step 3 of 3 · First listing</div>
              <h1 style={css("font-family:'Instrument Serif',serif;font-weight:400;font-size:40px;margin:0 0 10px;")}>List your first work</h1>
              <p style={css('color:#5C5344;font-size:15px;line-height:1.6;margin:0 0 28px;')}>A rough draft is fine — you can polish it from your dashboard.</p>
              <div style={css('display:grid;gap:14px;')}>
                <div className="upload" style={css('border:1.5px dashed #C9BA9D;border-radius:16px;background:#FDFAF3;padding:34px;text-align:center;color:#8A7E68;font-size:14px;cursor:pointer;')}>Drop photos of the work here, or click to upload</div>
                <input placeholder="Title — e.g. Kiln God, glazed stoneware study" style={INPUT} />
                <div style={css('display:grid;grid-template-columns:1fr 1fr;gap:14px;')}>
                  <input placeholder="Price (USD)" style={INPUT} />
                  <select style={css('padding:13px 16px;border:1px solid #DCCFB6;border-radius:12px;background:#FDFAF3;font-size:14.5px;color:#2A241C;')}>
                    <option>Original — ships physically</option>
                    <option>Digital download</option>
                    <option>Commission slot</option>
                  </select>
                </div>
                <textarea placeholder="Tell its story — materials, process, dimensions…" rows="4" style={css('padding:13px 16px;border:1px solid #DCCFB6;border-radius:12px;background:#FDFAF3;font-size:14.5px;outline:none;resize:vertical;')}></textarea>
              </div>
              <div style={css('display:flex;gap:12px;margin-top:28px;')}>
                <button onClick={() => setState((st) => ({ obStep: st.obStep - 1 }))} style={css('background:none;border:1.5px solid #C9BA9D;border-radius:999px;padding:14px 26px;font-size:14.5px;font-weight:600;cursor:pointer;color:#2A241C;')}>Back</button>
                <button className="btn-accent" onClick={() => setState({ obStep: 3, studioName: obPreviewName })} style={css(`flex:1;background:${accent};color:#FBF7EE;border:none;border-radius:999px;padding:14px;font-size:15px;font-weight:600;cursor:pointer;`)}>Open my studio</button>
              </div>
            </>
          )}

          {s.obStep === 3 && (
            <div style={css('text-align:center;padding:50px 0;')}>
              <div style={css(`width:64px;height:64px;border-radius:50%;background:${accent};color:#FBF7EE;display:flex;align-items:center;justify-content:center;font-size:28px;margin:0 auto 20px;`)}>✓</div>
              <h1 style={css("font-family:'Instrument Serif',serif;font-weight:400;font-size:40px;margin:0 0 10px;")}>{obPreviewName} is live</h1>
              <p style={css('color:#5C5344;font-size:15.5px;margin:0 0 28px;')}>Your storefront is up at <strong>umber.shop/{obSlug}</strong>. Manage listings, orders, and payouts from your dashboard.</p>
              <button className="btn-accent" onClick={go('dash')} style={css(`background:${accent};color:#FBF7EE;border:none;border-radius:999px;padding:15px 32px;font-size:15px;font-weight:600;cursor:pointer;`)}>Go to my dashboard</button>
            </div>
          )}
        </main>
      )}

      {/* ============ SELLER DASHBOARD ============ */}
      {s.screen === 'dash' && (
        <main style={css('max-width:1240px;margin:0 auto;padding:40px 28px 80px;animation:fadeUp 0.4s ease both;')}>
          <div style={css('display:flex;align-items:center;gap:16px;margin-bottom:30px;')}>
            <div style={css('width:54px;height:54px;border-radius:50%;background:linear-gradient(140deg,#6F7A54,#49523A);color:#F2EDDF;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:16px;')}>AR</div>
            <div style={css('flex:1;')}>
              <h1 style={css("font-family:'Instrument Serif',serif;font-weight:400;font-size:34px;margin:0;")}>{dashName}</h1>
              <div style={css('font-size:13.5px;color:#8A7E68;')}>umber.shop/{dashSlug} · Studio since March 2025</div>
            </div>
            <button className="btn-outline" onClick={() => setState({ screen: 'artist', artistName: 'Ana Reyes' })} style={css('background:none;border:1.5px solid #C9BA9D;border-radius:999px;padding:12px 22px;font-size:14px;font-weight:600;cursor:pointer;color:#2A241C;')}>View storefront</button>
            <button className="btn-accent" style={css(`background:${accent};color:#FBF7EE;border:none;border-radius:999px;padding:12px 22px;font-size:14px;font-weight:600;cursor:pointer;`)}>+ New listing</button>
          </div>

          <div style={css('display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:32px;')}>
            {dashStats.map((st, i) => (
              <div key={i} style={css('border:1px solid #E2D6C0;border-radius:16px;background:#FDFAF3;padding:20px 22px;')}>
                <div style={css('font-size:13px;color:#8A7E68;font-weight:600;')}>{st.label}</div>
                <div style={css("font-family:'Instrument Serif',serif;font-size:32px;margin-top:6px;")}>{st.value}</div>
                <div style={css(`font-size:12.5px;color:${st.deltaColor};margin-top:4px;font-weight:600;`)}>{st.delta}</div>
              </div>
            ))}
          </div>

          <div style={css('display:flex;gap:8px;margin-bottom:20px;border-bottom:1px solid #E2D6C0;')}>
            <button onClick={() => setState({ dashTab: 'listings' })} style={css(`background:none;border:none;cursor:pointer;font-size:14.5px;font-weight:700;padding:12px 18px;color:${s.dashTab === 'listings' ? '#2A241C' : '#8A7E68'};border-bottom:2.5px solid ${s.dashTab === 'listings' ? accent : 'transparent'};margin-bottom:-1px;`)}>Listings</button>
            <button onClick={() => setState({ dashTab: 'orders' })} style={css(`background:none;border:none;cursor:pointer;font-size:14.5px;font-weight:700;padding:12px 18px;color:${s.dashTab === 'orders' ? '#2A241C' : '#8A7E68'};border-bottom:2.5px solid ${s.dashTab === 'orders' ? accent : 'transparent'};margin-bottom:-1px;`)}>Orders</button>
          </div>

          {s.dashTab === 'listings' && (
            <div style={css('display:grid;gap:12px;')}>
              {dashListings.map((l, i) => (
                <div key={i} style={css('display:flex;align-items:center;gap:18px;border:1px solid #E2D6C0;border-radius:14px;background:#FDFAF3;padding:14px 18px;')}>
                  <div style={css(`width:58px;height:58px;border-radius:10px;background:${l.wash};flex-shrink:0;`)}></div>
                  <div style={css('flex:1;')}>
                    <div style={css('font-weight:700;font-size:14.5px;')}>{l.title}</div>
                    <div style={css('font-size:13px;color:#8A7E68;')}>{l.type} · {l.price}</div>
                  </div>
                  <div style={css('font-size:13px;color:#8A7E68;width:90px;')}>{l.views} views</div>
                  <div style={css('font-size:13px;color:#8A7E68;width:70px;')}>{l.sales} sold</div>
                  <span style={css(`background:${l.stBg};color:${l.stFg};font-size:12px;font-weight:700;border-radius:999px;padding:5px 12px;`)}>{l.status}</span>
                  <button style={css(`border:none;background:none;color:${accent};font-size:13.5px;font-weight:600;cursor:pointer;`)}>Edit</button>
                </div>
              ))}
            </div>
          )}

          {s.dashTab === 'orders' && (
            <div style={css('display:grid;gap:12px;')}>
              {dashOrders.map((o, i) => (
                <div key={i} style={css('display:flex;align-items:center;gap:18px;border:1px solid #E2D6C0;border-radius:14px;background:#FDFAF3;padding:16px 18px;')}>
                  <div style={css('font-weight:700;font-size:14px;width:100px;')}>{o.id}</div>
                  <div style={css('flex:1;')}>
                    <div style={css('font-weight:700;font-size:14.5px;')}>{o.item}</div>
                    <div style={css('font-size:13px;color:#8A7E68;')}>{o.buyer} · {o.when}</div>
                  </div>
                  <div style={css('font-weight:700;font-size:14.5px;width:80px;')}>{o.amount}</div>
                  <span style={css(`background:${o.stBg};color:${o.stFg};font-size:12px;font-weight:700;border-radius:999px;padding:5px 12px;`)}>{o.status}</span>
                </div>
              ))}
            </div>
          )}
        </main>
      )}

      {/* ============ ARTIST STOREFRONT ============ */}
      {s.screen === 'artist' && (
        <main style={css('animation:fadeUp 0.4s ease both;')}>
          <div style={css(`height:220px;background:${artistRaw.wash};`)}></div>
          <div style={css('max-width:1240px;margin:0 auto;padding:0 28px 80px;')}>
            <div style={css('display:flex;align-items:flex-end;gap:22px;margin-top:-44px;margin-bottom:30px;')}>
              <div style={css(`width:104px;height:104px;border-radius:50%;background:${artistRaw.avatarWash};border:5px solid #F5EFE3;display:flex;align-items:center;justify-content:center;color:#F2EDDF;font-weight:700;font-size:28px;box-shadow:0 10px 24px rgba(60,42,24,0.18);`)}>{artistRaw.initials}</div>
              <div style={css('flex:1;padding-bottom:6px;')}>
                <h1 style={css("font-family:'Instrument Serif',serif;font-weight:400;font-size:38px;margin:0;")}>{artistRaw.name}</h1>
                <div style={css('font-size:14.5px;color:#8A7E68;')}>{artistRaw.craft} · {artistRaw.location} · ★ {artistRaw.rating} ({artistRaw.reviewCount} reviews)</div>
              </div>
              <button onClick={toggleFollow} style={css(`background:${followBg};color:${followFg};border:1.5px solid ${followBd};border-radius:999px;padding:13px 28px;font-size:14.5px;font-weight:600;cursor:pointer;margin-bottom:8px;`)}>{followLabel}</button>
            </div>
            <p style={css('max-width:640px;font-size:15.5px;line-height:1.7;color:#5C5344;margin:0 0 36px;text-wrap:pretty;')}>{artistRaw.bio}</p>
            <div style={css('display:flex;gap:28px;border-bottom:1px solid #E2D6C0;margin-bottom:26px;font-size:14.5px;font-weight:700;')}>
              <span style={css(`padding:12px 2px;border-bottom:2.5px solid ${accent};margin-bottom:-1px;`)}>Works ({artistWorks.length})</span>
              <span style={css('padding:12px 2px;color:#8A7E68;')}>About the studio</span>
              <span style={css('padding:12px 2px;color:#8A7E68;')}>Reviews</span>
            </div>
            <div style={css('display:grid;grid-template-columns:repeat(4,1fr);gap:18px;')}>
              {artistWorks.map((p) => (
                <div key={p.id} className="card" style={css('background:#FDFAF3;border:1px solid #E2D6C0;border-radius:16px;overflow:hidden;transition:all 0.2s;')}>
                  <div onClick={p.open} style={css(`position:relative;height:190px;background:${p.wash};cursor:pointer;`)}>
                    <span style={css(`position:absolute;top:10px;left:10px;background:${p.badgeBg};color:${p.badgeFg};font-size:11.5px;font-weight:700;letter-spacing:0.05em;border-radius:999px;padding:4px 10px;`)}>{p.type}</span>
                    <button onClick={p.fav} style={css(`position:absolute;top:8px;right:8px;width:32px;height:32px;border-radius:50%;border:none;background:rgba(253,250,243,0.9);cursor:pointer;font-size:14px;color:${p.favColor};`)}>♥</button>
                  </div>
                  <div onClick={p.open} style={css('padding:14px 16px;cursor:pointer;')}>
                    <div style={css('font-weight:700;font-size:15px;')}>{p.title}</div>
                    <div style={css('display:flex;justify-content:space-between;margin-top:8px;')}>
                      <span style={css('font-weight:700;font-size:15px;')}>{p.price}</span>
                      <span style={css('font-size:12.5px;color:#8A7E68;')}>★ {p.rating}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      )}
    </div>
  );
}

const INPUT = css('padding:13px 16px;border:1px solid #DCCFB6;border-radius:12px;background:#FDFAF3;font-size:14.5px;outline:none;');

// Shared product card used on Home, Browse (grid) screens.
function ProductCard({ p, imgHeight, showArtist, showMedium }) {
  return (
    <div className="card" style={css('background:#FDFAF3;border:1px solid #E2D6C0;border-radius:16px;overflow:hidden;transition:all 0.2s;')}>
      <div onClick={p.open} style={css(`position:relative;height:${imgHeight}px;background:${p.wash};cursor:pointer;`)}>
        <span style={css(`position:absolute;top:10px;left:10px;background:${p.badgeBg};color:${p.badgeFg};font-size:11.5px;font-weight:700;letter-spacing:0.05em;border-radius:999px;padding:4px 10px;`)}>{p.type}</span>
        <button onClick={p.fav} style={css(`position:absolute;top:8px;right:8px;width:32px;height:32px;border-radius:50%;border:none;background:rgba(253,250,243,0.9);cursor:pointer;font-size:14px;color:${p.favColor};`)}>♥</button>
      </div>
      <div onClick={p.open} style={css('padding:14px 16px;cursor:pointer;')}>
        <div style={css('font-weight:700;font-size:15px;')}>{p.title}</div>
        <div style={css('font-size:13px;color:#8A7E68;margin-top:2px;')}>
          {p.artist}{showMedium ? ` · ${p.medium}` : ''}
        </div>
        <div style={css('display:flex;justify-content:space-between;align-items:center;margin-top:10px;')}>
          <span style={css('font-weight:700;font-size:15px;')}>{p.price}</span>
          <span style={css('font-size:12.5px;color:#8A7E68;')}>★ {p.rating} ({p.reviews})</span>
        </div>
      </div>
    </div>
  );
}
