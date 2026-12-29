import { useEffect, useState } from 'react'
import { LayoutDashboard, Video, Radio, Package, ShoppingBag, Users, Boxes, Megaphone, BarChart3, Settings, Menu, X, Moon, PanelLeft, LogOut } from 'lucide-react'
import { sb } from './lib'
import Auth from './Auth'
import Dashboard from './Dashboard'
import Products from './Products'
import SplashIntro from './SplashIntro'
const NAV = [['Dashboard',LayoutDashboard],['Live Studio',Video],['Live Sessions',Radio],['Products',Package],['Orders',ShoppingBag],['Customers',Users],['Inventory',Boxes],['Marketing',Megaphone],['Analytics',BarChart3],['Settings',Settings]]
const fromHash = () => NAV.find(([n]) => n === decodeURIComponent(location.hash.slice(1)))?.[0] || 'Dashboard'

export default function App() {
  const [showSplash, setShowSplash] = useState(true)
  const [session, setSession] = useState(sb ? undefined : null)
  const [page, setPage] = useState(fromHash)
  const [open, setOpen] = useState(false)
  const [mini, setMini] = useState(false)
  const [dark, setDark] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches)
  useEffect(() => { document.documentElement.classList.toggle('dark', dark); document.documentElement.style.colorScheme = dark ? 'dark' : 'light' }, [dark])
  useEffect(() => {
    const h = () => { setPage(fromHash()); setOpen(false) }
    addEventListener('hashchange', h); return () => removeEventListener('hashchange', h)
  }, [])
  useEffect(() => {
    if (!sb) return
    const { data } = sb.auth.onAuthStateChange((_, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    const esc = e => e.key === 'Escape' && setOpen(false)
    const wide = matchMedia('(min-width:1024px)'), close = () => setOpen(false)
    addEventListener('keydown', esc); wide.addEventListener('change', close)
    return () => { removeEventListener('keydown', esc); wide.removeEventListener('change', close) }
  }, [open])
  if (session === undefined) return <p className="p-8">Loading…</p>
  if (sb && !session) return (
    <>
      {showSplash && <SplashIntro onFinish={() => setShowSplash(false)} />}
      <Auth />
    </>
  )
  return (
    <div className="min-h-dvh lg:flex">
      {showSplash && <SplashIntro onFinish={() => setShowSplash(false)} />}
      {open && <div className="fixed inset-0 z-20 bg-black/50 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col overflow-y-auto bg-slate-900 p-3 text-slate-200 transition-all lg:visible lg:sticky lg:top-0 lg:h-dvh lg:translate-x-0 ${open ? '' : 'invisible -translate-x-full'} ${mini ? 'lg:w-[4.5rem]' : ''}`}>
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 overflow-hidden">
            <img src="/logo.png" alt="MVP Live Selling" className="h-8 w-8 object-contain shrink-0" />
            <b className={`truncate ${mini ? 'lg:hidden' : ''}`}>MVP LIVE SELLING</b>
          </div>
          <button className="ghost lg:hidden" aria-label="Close menu" onClick={() => setOpen(false)}><X /></button>
          <button className="ghost hidden lg:block shrink-0" aria-label="Collapse sidebar" onClick={() => setMini(!mini)}><PanelLeft size={20} /></button>
        </div>
        <nav>{NAV.map(([n, Icon]) => (
          <a key={n} href={'#' + encodeURIComponent(n)} title={n} aria-current={page === n ? 'page' : undefined} onClick={() => setOpen(false)}
            className={`flex min-h-11 items-center gap-3 rounded-xl px-3 ${page === n ? 'bg-deep text-white' : 'hover:bg-white/10'}`}>
            <Icon size={20} className="shrink-0" /><span className={mini ? 'lg:sr-only' : ''}>{n}</span>
          </a>))}</nav>
      </aside>
      <div className="min-w-0 flex-1">
        {!sb && <p className="bg-accent px-4 py-2 text-sm font-semibold text-slate-950">DEMO MODE: sample data only. Changes are lost on reload.</p>}
        <header className="flex items-center gap-2 p-3">
          <button className="ghost lg:hidden" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}><Menu /></button>
          <h1 className="flex-1 text-xl font-bold">{page}</h1>
          <button className="ghost" aria-label="Toggle dark mode" onClick={() => setDark(!dark)}><Moon size={20} /></button>
          {sb && <button className="ghost" aria-label="Sign out" onClick={() => sb.auth.signOut()}><LogOut size={20} /></button>}
        </header>
        <main className="mx-auto max-w-6xl p-4 pt-0">
          {page === 'Dashboard' ? <Dashboard /> : page === 'Products' ? <Products userId={session?.user.id} />
            : <div className="card">{page} is not built yet. It comes in a later phase.</div>}
        </main>
      </div>
    </div>
  )
}
