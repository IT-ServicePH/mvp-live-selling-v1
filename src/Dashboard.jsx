import { useEffect, useState } from 'react'
import { sb, peso } from './lib'
export default function Dashboard() {
  const [items, setItems] = useState(null), [error, setError] = useState('')
  useEffect(() => {
    if (!sb) return setItems([{ id: 1, name: 'Demo tote bag', stock: 3, available: true }])
    sb.from('products').select('id,name,stock,available').then(({ data, error }) => error ? setError(error.message) : setItems(data))
  }, [])
  const v = x => sb ? '—' : x
  const stats = [['Total sales', v(peso(12450))], ['Total orders', v(18)], ['Active products', items ? items.filter(p => p.available).length : '…'], ['Total customers', v(11)], ['Live sessions', v(2)], ['Monthly revenue', v(peso(8200))]]
  const low = items?.filter(p => p.stock <= 5) || []
  return (
    <div className="space-y-4">
      {error && <p role="alert" className="card">{error}</p>}
      <div className="flex gap-2"><a className="btn flex items-center" href="#Products">Manage products</a><a className="ghost flex items-center" href="#Live%20Studio">Live Studio</a></div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">{stats.map(([l, x]) => <div key={l} className="card"><p className="text-sm opacity-70">{l}</p><p className="text-2xl font-bold">{x}</p></div>)}</div>
      <section className="card"><h2 className="font-bold">Sales, last 7 days {!sb && '(sample)'}</h2>
        {sb ? <p>No sales data yet. Order tracking arrives in a later phase.</p> :
          <div className="mt-3 flex h-32 items-end gap-2" role="img" aria-label="Sample sales chart">{[30,55,40,70,50,90,65].map((h, i) => <div key={i} className="flex-1 rounded-t bg-brand" style={{ height: h + '%' }} />)}</div>}
      </section>
      <section className="card"><h2 className="font-bold">Inventory alerts</h2>
        {low.length ? low.map(p => <p key={p.id}>{p.name}: {p.stock} left</p>) : <p>No low-stock products.</p>}</section>
      <div className="grid gap-3 md:grid-cols-3">{['Recent orders','Recent live sessions','Best-selling products'].map(t => <section key={t} className="card"><h2 className="font-bold">{t}</h2><p className="opacity-70">Nothing to show yet.</p></section>)}</div>
    </div>
  )
}
