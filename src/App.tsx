import { useEffect, useMemo, useRef, useState } from 'react'
import {
  BowlFood, Bread, Cake, CalendarBlank, CaretLeft, CaretRight, CheckCircle,
  Cheese, Clock, Coffee, CookingPot, Drop, Flame, ForkKnife, Globe, IceCream,
  Leaf, MagnifyingGlass, Martini, Minus, Phone, Pizza, Plus, Carrot, ShoppingBag,
  Star, Trash, User, Users, Wine, X,
} from '@phosphor-icons/react'
import { detectLang, useDict, type Lang } from './i18n.ts'

type Cat = 'antipasti' | 'pasta' | 'pizza' | 'desserts' | 'drinks'
type Dish = { id: number; cat: Cat; price: number; veg?: boolean; spicy?: boolean; popular?: boolean }

const DISHES: Dish[] = [
  { id: 1, cat: 'antipasti', price: 9, veg: true, popular: true },
  { id: 2, cat: 'antipasti', price: 14, veg: true, popular: true },
  { id: 3, cat: 'antipasti', price: 11, veg: true },
  { id: 4, cat: 'antipasti', price: 16 },
  { id: 5, cat: 'pasta', price: 24, veg: true, popular: true },
  { id: 6, cat: 'pasta', price: 17, veg: true },
  { id: 7, cat: 'pasta', price: 21 },
  { id: 8, cat: 'pasta', price: 16, veg: true, spicy: true },
  { id: 9, cat: 'pizza', price: 16, veg: true, popular: true },
  { id: 10, cat: 'pizza', price: 19, veg: true },
  { id: 11, cat: 'pizza', price: 18, spicy: true, popular: true },
  { id: 12, cat: 'pizza', price: 20, veg: true },
  { id: 13, cat: 'desserts', price: 11, veg: true, popular: true },
  { id: 14, cat: 'desserts', price: 9, veg: true },
  { id: 15, cat: 'desserts', price: 8, veg: true },
  { id: 16, cat: 'desserts', price: 7, veg: true },
  { id: 17, cat: 'drinks', price: 12, popular: true },
  { id: 18, cat: 'drinks', price: 13 },
  { id: 19, cat: 'drinks', price: 6, veg: true },
  { id: 20, cat: 'drinks', price: 4, veg: true },
]

const CATS: ('all' | Cat)[] = ['all', 'antipasti', 'pasta', 'pizza', 'desserts', 'drinks']

const CAT_COLOR: Record<Cat, string> = {
  antipasti: '#6b7c3f',
  pasta: '#c96f3f',
  pizza: '#b4552d',
  desserts: '#b97a6b',
  drinks: '#d9a441',
}

const CAT_BG: Record<Cat, string> = {
  antipasti: '#eef0e2',
  pasta: '#fbeadd',
  pizza: '#fbe3d8',
  desserts: '#f8e8e4',
  drinks: '#fbf0d8',
}

function DishIcon({ id, size = 34 }: { id: number; size?: number }) {
  const props = { size, weight: 'duotone' as const }
  switch (id) {
    case 1: return <Bread {...props} />
    case 2: return <Cheese {...props} />
    case 3: return <BowlFood {...props} />
    case 4: return <Carrot {...props} />
    case 5: case 6: case 7: case 8: return <CookingPot {...props} />
    case 9: case 10: case 11: case 12: return <Pizza {...props} />
    case 13: case 15: return <Cake {...props} />
    case 14: return <BowlFood {...props} />
    case 16: return <IceCream {...props} />
    case 17: return <Martini {...props} />
    case 18: return <Wine {...props} />
    case 19: return <Drop {...props} />
    default: return <Coffee {...props} />
  }
}

const SPECIAL_IDS = [5, 2, 11, 13]
const TIME_SLOTS = ['12:00', '13:00', '14:00', '18:00', '19:00', '20:00', '21:00', '22:00']
const TABLES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

type Cart = Record<number, number>
type Reservation = { ref: string; date: string; time: string; guests: number; name: string; phone: string }

function loadCart(): Cart {
  try {
    const raw = localStorage.getItem('tavola-order')
    if (raw) return JSON.parse(raw) as Cart
  } catch { /* ignore */ }
  return {}
}
function loadReservations(): Reservation[] {
  try {
    const raw = localStorage.getItem('tavola-reservations')
    if (raw) return JSON.parse(raw) as Reservation[]
  } catch { /* ignore */ }
  return []
}
function money(n: number): string {
  return `$${n.toFixed(2)}`
}
function ref(prefix: string): string {
  return `${prefix}-${Math.floor(100000 + Math.random() * 900000)}`
}
function todayStr(): string {
  return new Date().toISOString().slice(0, 10)
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const { t } = useDict(lang)
  const rtl = lang === 'ar'
  const [search, setSearch] = useState('')
  const [cat, setCat] = useState<'all' | Cat>('all')
  const [cart, setCart] = useState<Cart>(loadCart)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'form' | 'done'>('cart')
  const [coName, setCoName] = useState('')
  const [coPhone, setCoPhone] = useState('')
  const [coType, setCoType] = useState<'dineIn' | 'pickup'>('dineIn')
  const [coTable, setCoTable] = useState('')
  const [coErrors, setCoErrors] = useState<string[]>([])
  const [orderNo, setOrderNo] = useState('')
  const [specialIdx, setSpecialIdx] = useState(0)
  const [resDate, setResDate] = useState('')
  const [resTime, setResTime] = useState('')
  const [resGuests, setResGuests] = useState(2)
  const [resName, setResName] = useState('')
  const [resPhone, setResPhone] = useState('')
  const [resErrors, setResErrors] = useState<string[]>([])
  const [resRef, setResRef] = useState('')
  const [reservations, setReservations] = useState<Reservation[]>(loadReservations)
  const [justAdded, setJustAdded] = useState<number | null>(null)
  const justAddedTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = rtl ? 'rtl' : 'ltr'
    try { localStorage.setItem('tavola-lang', lang) } catch { /* ignore */ }
  }, [lang, rtl])

  useEffect(() => {
    try { localStorage.setItem('tavola-order', JSON.stringify(cart)) } catch { /* ignore */ }
  }, [cart])

  useEffect(() => {
    try { localStorage.setItem('tavola-reservations', JSON.stringify(reservations)) } catch { /* ignore */ }
  }, [reservations])

  useEffect(() => {
    const id = setInterval(() => setSpecialIdx((i) => (i + 1) % SPECIAL_IDS.length), 5000)
    return () => clearInterval(id)
  }, [])

  const cartCount = useMemo(() => Object.values(cart).reduce((a, b) => a + b, 0), [cart])
  const subtotal = useMemo(
    () => DISHES.reduce((sum, d) => sum + (cart[d.id] ?? 0) * d.price, 0),
    [cart],
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return DISHES.filter((d) => {
      if (cat !== 'all' && d.cat !== cat) return false
      if (!q) return true
      const name = t(`d${d.id}Name`).toLowerCase()
      const desc = t(`d${d.id}Desc`).toLowerCase()
      return name.includes(q) || desc.includes(q) || d.cat.includes(q)
    })
  }, [cat, search, t])

  function addDish(id: number) {
    setCart((c) => ({ ...c, [id]: (c[id] ?? 0) + 1 }))
    setJustAdded(id)
    if (justAddedTimer.current) clearTimeout(justAddedTimer.current)
    justAddedTimer.current = setTimeout(() => setJustAdded(null), 1200)
  }
  function setQty(id: number, qty: number) {
    setCart((c) => {
      const next = { ...c }
      if (qty <= 0) delete next[id]
      else next[id] = qty
      return next
    })
  }
  function dishById(id: number): Dish {
    return DISHES.find((d) => d.id === id)!
  }

  function placeOrder() {
    const errs: string[] = []
    if (!coName.trim()) errs.push(t('errName'))
    if (coPhone.replace(/\D/g, '').length < 7) errs.push(t('errPhone'))
    if (coType === 'dineIn' && !coTable) errs.push(t('errTable'))
    setCoErrors(errs)
    if (errs.length > 0) return
    setOrderNo(ref('TVL'))
    setCheckoutStep('done')
    setCart({})
  }

  function bookTable() {
    const errs: string[] = []
    if (!resDate || resDate < todayStr()) errs.push(t('errDate'))
    if (!resTime) errs.push(t('errTime'))
    if (resGuests < 1 || resGuests > 12) errs.push(t('errGuests'))
    if (!resName.trim()) errs.push(t('errResName'))
    if (resPhone.replace(/\D/g, '').length < 7) errs.push(t('errResPhone'))
    setResErrors(errs)
    if (errs.length > 0) return
    const r = ref('RSV')
    setReservations((list) => [
      { ref: r, date: resDate, time: resTime, guests: resGuests, name: resName.trim(), phone: resPhone.trim() },
      ...list,
    ])
    setResRef(r)
    setResDate('')
    setResTime('')
    setResGuests(2)
    setResName('')
    setResPhone('')
  }

  const special = dishById(SPECIAL_IDS[specialIdx])
  const inputCls =
    'w-full rounded-xl border border-[#e3d5bd] bg-white px-3 py-2.5 text-sm text-[#292018] outline-none focus:border-[#b4552d] focus:ring-2 focus:ring-[#b4552d]/20'
  const labelCls = 'mb-1 block text-xs font-bold uppercase tracking-wide text-[#7a6a55]'

  return (
    <div dir={rtl ? 'rtl' : 'ltr'} className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#e8dcc6] bg-[#faf3e7]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <a href="#top" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#b4552d] text-[#faf3e7]">
              <ForkKnife size={22} weight="fill" />
            </span>
            <span className="leading-none">
              <span className="block font-display text-2xl font-bold tracking-wide text-[#292018]">TAVOLA</span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#b4552d]">
                {t('brandTag')}
              </span>
            </span>
          </a>
          <nav className="ms-4 hidden items-center gap-5 text-sm font-semibold text-[#5c4f41] md:flex">
            <a href="#menu" className="hover:text-[#b4552d]">{t('navMenu')}</a>
            <a href="#specials" className="hover:text-[#b4552d]">{t('navSpecials')}</a>
            <a href="#reserve" className="hover:text-[#b4552d]">{t('navReserve')}</a>
          </nav>
          <div className="relative ms-auto hidden w-56 sm:block">
            <MagnifyingGlass size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[#a08a6d]" />
            <label className="sr-only" htmlFor="hdr-search">{t('searchLabel')}</label>
            <input
              id="hdr-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('searchPlaceholder')}
              className="w-full rounded-full border border-[#e3d5bd] bg-white py-2 pe-3 ps-9 text-sm outline-none focus:border-[#b4552d]"
            />
          </div>
          <button
            onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
            className="flex items-center gap-1.5 rounded-full border border-[#e3d5bd] bg-white px-3 py-2 text-sm font-bold text-[#5c4f41] hover:border-[#b4552d]"
            aria-label="Switch language"
          >
            <Globe size={16} />
            {lang === 'en' ? 'عربي' : 'EN'}
          </button>
          <button
            onClick={() => { setCheckoutStep('cart'); setDrawerOpen(true) }}
            className="relative flex items-center gap-2 rounded-full bg-[#292018] px-4 py-2 text-sm font-bold text-[#faf3e7] hover:bg-[#b4552d]"
          >
            <ShoppingBag size={17} weight="fill" />
            <span className="hidden sm:inline">{t('order')}</span>
            {cartCount > 0 && (
              <span key={cartCount} className="badge-pop absolute -top-2 -end-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#b4552d] text-xs font-extrabold text-white ring-2 ring-[#faf3e7]">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Hero */}
      <section id="top" className="mx-auto grid max-w-6xl items-center gap-8 px-4 pb-10 pt-10 md:grid-cols-2 md:pt-16">
        <div className="fade-up">
          <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-[#b4552d]">{t('heroEyebrow')}</p>
          <h1 className="mt-3 font-display text-5xl font-bold leading-tight text-[#292018] md:text-6xl">
            {t('heroTitle')}
          </h1>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-[#5c4f41]">{t('heroSub')}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#menu" className="rounded-full bg-[#b4552d] px-6 py-3 text-sm font-bold text-white hover:bg-[#96431f]">
              {t('heroCtaMenu')}
            </a>
            <a href="#reserve" className="rounded-full border-2 border-[#292018] px-6 py-3 text-sm font-bold text-[#292018] hover:bg-[#292018] hover:text-[#faf3e7]">
              {t('heroCtaReserve')}
            </a>
          </div>
          <p className="mt-5 flex items-center gap-2 text-xs font-semibold text-[#a08a6d]">
            <Clock size={14} /> {t('heroNote')}
          </p>
        </div>
        {/* Decorative plate scene — CSS/SVG only */}
        <div className="fade-up relative mx-auto flex h-72 w-72 items-center justify-center md:h-96 md:w-96" aria-hidden="true">
          <div className="absolute inset-0 rounded-full bg-[#f3e6cf]" />
          <div className="absolute inset-4 rounded-full border-2 border-dashed border-[#d9c39a]" />
          <div className="absolute inset-10 rounded-full bg-white shadow-xl" />
          <div className="absolute inset-16 rounded-full bg-[#fbeadd]" />
          <div className="absolute inset-24 rounded-full bg-[#c96f3f] opacity-90" />
          <div className="absolute inset-32 rounded-full bg-[#e8a06a]" />
          <div className="absolute left-1/2 top-6 -translate-x-1/2 text-[#b4552d]">
            <span className="steam block h-8 w-1 rounded-full bg-[#b4552d]/50" />
          </div>
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-[#292018] px-4 py-2 text-xs font-bold tracking-widest text-[#faf3e7] uppercase">
            Tavola · 1987
          </div>
          <div className="absolute -start-2 top-8 flex h-14 w-14 items-center justify-center rounded-full bg-[#6b7c3f] text-white shadow-lg">
            <Leaf size={26} weight="fill" />
          </div>
          <div className="absolute -end-1 bottom-14 flex h-12 w-12 items-center justify-center rounded-full bg-[#d9a441] text-white shadow-lg">
            <Star size={22} weight="fill" />
          </div>
        </div>
      </section>

      {/* Specials carousel */}
      <section id="specials" className="bg-[#292018] py-12 text-[#faf3e7]">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl font-bold md:text-4xl">{t('specialsTitle')}</h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#d8c9ae]">{t('specialsSub')}</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setSpecialIdx((specialIdx - 1 + SPECIAL_IDS.length) % SPECIAL_IDS.length)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#6b5a44] hover:bg-[#3a2f24]"
                aria-label="Previous special"
              >
                <CaretLeft size={18} />
              </button>
              <button
                onClick={() => setSpecialIdx((specialIdx + 1) % SPECIAL_IDS.length)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#6b5a44] hover:bg-[#3a2f24]"
                aria-label="Next special"
              >
                <CaretRight size={18} />
              </button>
            </div>
          </div>
          <div key={special.id} className="carousel-in mt-8 grid items-center gap-6 rounded-3xl bg-[#3a2f24] p-6 md:grid-cols-[auto_1fr_auto] md:p-8">
            <div
              className="mx-auto flex h-36 w-36 items-center justify-center rounded-full shadow-inner"
              style={{ background: CAT_BG[special.cat], color: CAT_COLOR[special.cat] }}
            >
              <DishIcon id={special.id} size={56} />
            </div>
            <div>
              <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.2em] text-[#e8a06a]">
                <Star size={14} weight="fill" /> {t('chefPick')} · {t(`cat${special.cat[0].toUpperCase()}${special.cat.slice(1)}` as never)}
              </p>
              <h3 className="mt-2 font-display text-3xl font-bold">{t(`d${special.id}Name`)}</h3>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#d8c9ae]">{t(`s${specialIdx + 1}Tag`)}</p>
              <p className="mt-2 text-sm text-[#d8c9ae]">{t(`d${special.id}Desc`)}</p>
            </div>
            <div className="flex flex-col items-center gap-3 md:items-end">
              <span className="font-display text-4xl font-bold text-[#f5c86b]">{money(special.price)}</span>
              <button
                onClick={() => addDish(special.id)}
                className="flex items-center gap-2 rounded-full bg-[#b4552d] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#d06a3a]"
              >
                <Plus size={16} weight="bold" />
                {justAdded === special.id ? t('added') : t('addToOrder')}
              </button>
              <div className="flex gap-1.5">
                {SPECIAL_IDS.map((id, i) => (
                  <button
                    key={id}
                    onClick={() => setSpecialIdx(i)}
                    aria-label={`Special ${i + 1}`}
                    className={`h-2 rounded-full transition-all ${i === specialIdx ? 'w-6 bg-[#f5c86b]' : 'w-2 bg-[#6b5a44] hover:bg-[#a08a6d]'}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Menu */}
      <section id="menu" className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="font-display text-3xl font-bold md:text-4xl">{t('navMenu')}</h2>
        <div className="relative mt-5 sm:hidden">
          <MagnifyingGlass size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[#a08a6d]" />
          <label className="sr-only" htmlFor="menu-search">{t('searchLabel')}</label>
          <input
            id="menu-search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="w-full rounded-full border border-[#e3d5bd] bg-white py-2.5 pe-3 ps-9 text-sm outline-none focus:border-[#b4552d]"
          />
        </div>
        <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Menu categories">
          {CATS.map((c) => (
            <button
              key={c}
              role="tab"
              aria-selected={cat === c}
              onClick={() => setCat(c)}
              className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                cat === c ? 'bg-[#292018] text-[#faf3e7]' : 'border border-[#e3d5bd] bg-white text-[#5c4f41] hover:border-[#b4552d]'
              }`}
            >
              {c === 'all' ? t('all') : t(`cat${c[0].toUpperCase()}${c.slice(1)}` as never)}
            </button>
          ))}
          {search.trim() && (
            <button onClick={() => setSearch('')} className="flex items-center gap-1 rounded-full bg-[#fbe3d8] px-3 py-2 text-sm font-bold text-[#b4552d]">
              <X size={14} weight="bold" /> {t('clearSearch')}
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <p className="mt-10 rounded-2xl border border-dashed border-[#d9c39a] bg-white p-8 text-center text-sm font-semibold text-[#5c4f41]">
            {t('noResults')}
          </p>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((d) => {
              const qty = cart[d.id] ?? 0
              return (
                <article key={d.id} className="fade-up flex flex-col rounded-3xl border border-[#eadfc8] bg-white p-5 shadow-sm">
                  <div className="flex items-start gap-4">
                    <div
                      className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full"
                      style={{ background: CAT_BG[d.cat], color: CAT_COLOR[d.cat] }}
                    >
                      <DishIcon id={d.id} size={36} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-display text-xl font-bold leading-snug">{t(`d${d.id}Name`)}</h3>
                      <p className="mt-1 text-xs font-bold uppercase tracking-wide" style={{ color: CAT_COLOR[d.cat] }}>
                        {t(`cat${d.cat[0].toUpperCase()}${d.cat.slice(1)}` as never)}
                      </p>
                    </div>
                    <span className="ms-auto font-display text-xl font-bold text-[#b4552d]">{money(d.price)}</span>
                  </div>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-[#5c4f41]">{t(`d${d.id}Desc`)}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {d.veg && (
                      <span className="flex items-center gap-1 rounded-full bg-[#eef0e2] px-2.5 py-1 text-[11px] font-bold text-[#556b2f]">
                        <Leaf size={12} weight="fill" /> {t('veg')}
                      </span>
                    )}
                    {d.spicy && (
                      <span className="flex items-center gap-1 rounded-full bg-[#fbe3d8] px-2.5 py-1 text-[11px] font-bold text-[#b4552d]">
                        <Flame size={12} weight="fill" /> {t('spicy')}
                      </span>
                    )}
                    {d.popular && (
                      <span className="flex items-center gap-1 rounded-full bg-[#fbf0d8] px-2.5 py-1 text-[11px] font-bold text-[#8a6d1f]">
                        <Star size={12} weight="fill" /> {t('popular')}
                      </span>
                    )}
                  </div>
                  <div className="mt-4">
                    {qty === 0 ? (
                      <button
                        onClick={() => addDish(d.id)}
                        className="flex w-full items-center justify-center gap-2 rounded-full bg-[#b4552d] py-2.5 text-sm font-bold text-white hover:bg-[#96431f]"
                      >
                        <Plus size={16} weight="bold" /> {t('addToOrder')}
                      </button>
                    ) : (
                      <div className="flex items-center justify-between rounded-full border-2 border-[#b4552d] px-2 py-1">
                        <button onClick={() => setQty(d.id, qty - 1)} className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#fbe3d8]" aria-label="Decrease quantity">
                          <Minus size={16} weight="bold" />
                        </button>
                        <span className="text-sm font-bold">
                          {qty} × {money(d.price)} = {money(qty * d.price)}
                          {justAdded === d.id && <span className="ms-2 text-[#b4552d]">· {t('added')}</span>}
                        </span>
                        <button onClick={() => setQty(d.id, qty + 1)} className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#fbe3d8]" aria-label="Increase quantity">
                          <Plus size={16} weight="bold" />
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      {/* Reservation */}
      <section id="reserve" className="bg-[#f3e6cf] py-12">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="font-display text-3xl font-bold md:text-4xl">{t('reserveTitle')}</h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#5c4f41]">{t('reserveSub')}</p>
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <form
              className="rounded-3xl border border-[#e3d5bd] bg-white p-6 shadow-sm"
              onSubmit={(e) => { e.preventDefault(); bookTable() }}
            >
              {resRef && (
                <div className="mb-4 rounded-2xl bg-[#eef0e2] p-4">
                  <p className="flex items-center gap-2 font-bold text-[#556b2f]">
                    <CheckCircle size={20} weight="fill" /> {t('reserveDone')}
                  </p>
                  <p className="mt-1 text-sm text-[#5c4f41]">
                    {t('reserveRef')}: <strong>{resRef}</strong>
                  </p>
                  <p className="mt-1 text-xs text-[#7a6a55]">{t('reserveThanks')}</p>
                </div>
              )}
              {resErrors.length > 0 && (
                <ul className="mb-4 rounded-2xl bg-[#fbe3d8] p-4 text-sm font-semibold text-[#96431f]">
                  {resErrors.map((err) => <li key={err}>• {err}</li>)}
                </ul>
              )}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelCls} htmlFor="res-date">{t('reserveDate')}</label>
                  <input id="res-date" type="date" min={todayStr()} value={resDate} onChange={(e) => setResDate(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls} htmlFor="res-time">{t('reserveTime')}</label>
                  <select id="res-time" value={resTime} onChange={(e) => setResTime(e.target.value)} className={inputCls}>
                    <option value="">{t('selectTime')}</option>
                    {TIME_SLOTS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls} htmlFor="res-guests">{t('reserveGuests')} (1–12)</label>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => setResGuests(Math.max(1, resGuests - 1))} className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e3d5bd] bg-white hover:border-[#b4552d]" aria-label="Fewer guests">
                      <Minus size={16} weight="bold" />
                    </button>
                    <span className="flex h-10 min-w-12 items-center justify-center rounded-xl border border-[#e3d5bd] bg-white px-3 text-sm font-bold">
                      <Users size={15} className="me-1.5 text-[#a08a6d]" /> {resGuests}
                    </span>
                    <button type="button" onClick={() => setResGuests(Math.min(12, resGuests + 1))} className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e3d5bd] bg-white hover:border-[#b4552d]" aria-label="More guests">
                      <Plus size={16} weight="bold" />
                    </button>
                  </div>
                </div>
                <div>
                  <label className={labelCls} htmlFor="res-name">{t('reserveName')}</label>
                  <input id="res-name" value={resName} onChange={(e) => setResName(e.target.value)} placeholder={t('reserveName')} className={inputCls} />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls} htmlFor="res-phone">{t('reservePhone')}</label>
                  <input id="res-phone" type="tel" value={resPhone} onChange={(e) => setResPhone(e.target.value)} placeholder="+20 ..." className={inputCls} />
                </div>
              </div>
              <button type="submit" className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#292018] py-3 text-sm font-bold text-[#faf3e7] hover:bg-[#b4552d]">
                <CalendarBlank size={17} weight="fill" /> {t('reserveBtn')}
              </button>
            </form>

            <div className="rounded-3xl border border-[#e3d5bd] bg-white p-6 shadow-sm">
              <h3 className="font-display text-xl font-bold">{t('myReservations')}</h3>
              {reservations.length === 0 ? (
                <p className="mt-3 text-sm text-[#7a6a55]">{t('noReservations')}</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {reservations.map((r) => (
                    <li key={r.ref} className="flex items-start justify-between gap-3 rounded-2xl bg-[#faf3e7] p-4">
                      <div className="text-sm">
                        <p className="font-bold">{r.name} · {r.guests} {t('guests')}</p>
                        <p className="mt-0.5 text-[#5c4f41]">{r.date} · {r.time}</p>
                        <p className="mt-0.5 text-xs text-[#a08a6d]">{t('reserveRef')}: {r.ref}</p>
                      </div>
                      <button
                        onClick={() => setReservations((list) => list.filter((x) => x.ref !== r.ref))}
                        className="flex items-center gap-1 rounded-full border border-[#e3d5bd] px-3 py-1.5 text-xs font-bold text-[#b4552d] hover:border-[#b4552d]"
                      >
                        <X size={13} weight="bold" /> {t('cancel')}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-4 flex items-center gap-2 text-xs font-semibold text-[#a08a6d]">
                <Phone size={14} /> {t('heroNote')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#292018] py-10 text-[#d8c9ae]">
        <div className="mx-auto max-w-6xl px-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#b4552d] text-[#faf3e7]">
              <ForkKnife size={22} weight="fill" />
            </span>
            <span className="font-display text-2xl font-bold text-[#faf3e7]">TAVOLA</span>
            <span className="rounded-full border border-[#6b5a44] px-3 py-1 text-[11px] font-bold uppercase tracking-widest">{t('demo')}</span>
          </div>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed">{t('footerNote')}</p>
          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[#a08a6d]">{t('footerSource')}</p>
          <p className="mt-2 text-xs text-[#a08a6d]">{t('footerRights')}</p>
        </div>
      </footer>

      {/* Floating order bar */}
      {cartCount > 0 && !drawerOpen && (
        <button
          onClick={() => { setCheckoutStep('cart'); setDrawerOpen(true) }}
          className="fixed bottom-4 inset-x-4 z-40 mx-auto flex max-w-xl items-center justify-between gap-3 rounded-full bg-[#292018] px-5 py-3.5 text-[#faf3e7] shadow-2xl hover:bg-[#3a2f24]"
        >
          <span className="flex items-center gap-2 text-sm font-bold">
            <ShoppingBag size={18} weight="fill" />
            {cartCount} {t('order').toLowerCase()} · {money(subtotal)}
          </span>
          <span className="rounded-full bg-[#b4552d] px-4 py-1.5 text-sm font-bold text-white">{t('checkout')}</span>
        </button>
      )}

      {/* Order drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50">
          <button aria-label={t('close')} onClick={() => setDrawerOpen(false)} className="absolute inset-0 bg-black/50" />
          <aside className="drawer-slide absolute inset-y-0 end-0 flex w-full max-w-md flex-col bg-[#faf3e7] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e8dcc6] px-5 py-4">
              <h2 className="font-display text-2xl font-bold">{checkoutStep === 'done' ? t('orderDone') : t('orderTitle')}</h2>
              <button onClick={() => setDrawerOpen(false)} className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#f3e6cf]" aria-label={t('close')}>
                <X size={20} weight="bold" />
              </button>
            </div>

            {checkoutStep === 'done' ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
                <CheckCircle size={56} weight="fill" className="text-[#6b7c3f]" />
                <p className="text-sm text-[#5c4f41]">{t('orderThanks')}</p>
                <p className="rounded-2xl bg-white px-5 py-3 text-sm font-bold">
                  {t('orderNumber')}: <span className="text-[#b4552d]">{orderNo}</span>
                </p>
                <button
                  onClick={() => { setDrawerOpen(false); setCheckoutStep('cart'); setCoName(''); setCoPhone(''); setCoTable(''); setCoErrors([]) }}
                  className="mt-2 rounded-full bg-[#292018] px-6 py-3 text-sm font-bold text-[#faf3e7] hover:bg-[#b4552d]"
                >
                  {t('orderAgain')}
                </button>
              </div>
            ) : checkoutStep === 'form' ? (
              <form
                className="flex-1 overflow-y-auto px-5 py-4"
                onSubmit={(e) => { e.preventDefault(); placeOrder() }}
              >
                {coErrors.length > 0 && (
                  <ul className="mb-4 rounded-2xl bg-[#fbe3d8] p-4 text-sm font-semibold text-[#96431f]">
                    {coErrors.map((err) => <li key={err}>• {err}</li>)}
                  </ul>
                )}
                <div className="space-y-4">
                  <div>
                    <label className={labelCls} htmlFor="co-name">{t('name')}</label>
                    <input id="co-name" value={coName} onChange={(e) => setCoName(e.target.value)} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls} htmlFor="co-phone">{t('phone')}</label>
                    <input id="co-phone" type="tel" value={coPhone} onChange={(e) => setCoPhone(e.target.value)} className={inputCls} />
                  </div>
                  <div>
                    <span className={labelCls}>{t('orderType')}</span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setCoType('dineIn')}
                        className={`flex items-center justify-center gap-2 rounded-xl border-2 py-2.5 text-sm font-bold ${coType === 'dineIn' ? 'border-[#b4552d] bg-[#fbe3d8] text-[#96431f]' : 'border-[#e3d5bd] bg-white text-[#5c4f41]'}`}
                      >
                        <User size={16} /> {t('dineIn')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setCoType('pickup')}
                        className={`flex items-center justify-center gap-2 rounded-xl border-2 py-2.5 text-sm font-bold ${coType === 'pickup' ? 'border-[#b4552d] bg-[#fbe3d8] text-[#96431f]' : 'border-[#e3d5bd] bg-white text-[#5c4f41]'}`}
                      >
                        <ShoppingBag size={16} /> {t('pickup')}
                      </button>
                    </div>
                  </div>
                  {coType === 'dineIn' ? (
                    <div>
                      <label className={labelCls} htmlFor="co-table">{t('tableNumber')}</label>
                      <select id="co-table" value={coTable} onChange={(e) => setCoTable(e.target.value)} className={inputCls}>
                        <option value="">{t('selectTable')}</option>
                        {TABLES.map((n) => <option key={n} value={n}>{t('tableNumber')} {n}</option>)}
                      </select>
                      <p className="mt-1 text-xs text-[#a08a6d]">{t('tableHint')}</p>
                    </div>
                  ) : (
                    <p className="rounded-2xl bg-[#fbf0d8] p-3 text-sm text-[#8a6d1f]">{t('pickupHint')}</p>
                  )}
                  <p className="rounded-2xl bg-[#eef0e2] p-3 text-xs leading-relaxed text-[#556b2f]">{t('checkoutNote')}</p>
                </div>
                <div className="mt-5 flex gap-2">
                  <button type="button" onClick={() => setCheckoutStep('cart')} className="rounded-full border-2 border-[#292018] px-5 py-3 text-sm font-bold text-[#292018]">
                    {t('close')}
                  </button>
                  <button type="submit" className="flex-1 rounded-full bg-[#b4552d] py-3 text-sm font-bold text-white hover:bg-[#96431f]">
                    {t('placeOrder')} · {money(subtotal)}
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-5 py-4">
                  {cartCount === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
                      <ShoppingBag size={48} weight="duotone" className="text-[#d9c39a]" />
                      <p className="font-bold">{t('orderEmpty')}</p>
                      <p className="text-sm text-[#7a6a55]">{t('orderEmptyHint')}</p>
                      <button onClick={() => setDrawerOpen(false)} className="mt-1 rounded-full bg-[#292018] px-5 py-2.5 text-sm font-bold text-[#faf3e7]">
                        {t('continueOrdering')}
                      </button>
                    </div>
                  ) : (
                    <ul className="space-y-3">
                      {Object.entries(cart).map(([idStr, qty]) => {
                        const d = dishById(Number(idStr))
                        return (
                          <li key={idStr} className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full" style={{ background: CAT_BG[d.cat], color: CAT_COLOR[d.cat] }}>
                              <DishIcon id={d.id} size={22} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-bold">{t(`d${d.id}Name`)}</p>
                              <p className="text-xs text-[#a08a6d]">{money(d.price)} {t('qty')}: {qty}</p>
                            </div>
                            <div className="flex items-center gap-1">
                              <button onClick={() => setQty(d.id, qty - 1)} className="flex h-7 w-7 items-center justify-center rounded-full border border-[#e3d5bd] hover:border-[#b4552d]" aria-label="Decrease quantity">
                                <Minus size={14} weight="bold" />
                              </button>
                              <span className="w-5 text-center text-sm font-bold">{qty}</span>
                              <button onClick={() => setQty(d.id, qty + 1)} className="flex h-7 w-7 items-center justify-center rounded-full border border-[#e3d5bd] hover:border-[#b4552d]" aria-label="Increase quantity">
                                <Plus size={14} weight="bold" />
                              </button>
                            </div>
                            <span className="w-14 text-end text-sm font-bold text-[#b4552d]">{money(qty * d.price)}</span>
                            <button onClick={() => setQty(d.id, 0)} className="text-[#a08a6d] hover:text-[#b4552d]" aria-label={t('remove')}>
                              <Trash size={17} />
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </div>
                {cartCount > 0 && (
                  <div className="border-t border-[#e8dcc6] bg-white px-5 py-4">
                    <div className="flex justify-between text-sm font-semibold text-[#5c4f41]">
                      <span>{t('subtotal')}</span><span>{money(subtotal)}</span>
                    </div>
                    <div className="mt-1 flex justify-between font-display text-xl font-bold">
                      <span>{t('total')}</span><span>{money(subtotal)}</span>
                    </div>
                    <button onClick={() => setCheckoutStep('form')} className="mt-3 w-full rounded-full bg-[#b4552d] py-3 text-sm font-bold text-white hover:bg-[#96431f]">
                      {t('checkout')} · {money(subtotal)}
                    </button>
                    <button onClick={() => setCart({})} className="mt-2 w-full text-center text-xs font-bold text-[#a08a6d] hover:text-[#b4552d]">
                      {t('clearOrder')}
                    </button>
                  </div>
                )}
              </>
            )}
          </aside>
        </div>
      )}
    </div>
  )
}
