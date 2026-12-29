import { useEffect, useState } from 'react'
import { sb, peso } from './lib'
const FIELDS = [['name','Product name','text'],['sku','SKU','text'],['category','Category','text'],['price','Selling price','number'],['discount_price','Discount price','number'],['stock','Stock quantity','number']]
let demo = [{ id: '1', name: 'Demo tote bag', sku: 'DEMO-001', category: 'Bags', price: 350, discount_price: 299, stock: 3, available: true }]
const bucket = () => sb.storage.from('product-images')

export default function Products({ userId }) {
  const [list, setList] = useState(null), [edit, setEdit] = useState(null), [q, setQ] = useState(''), [cat, setCat] = useState(''), [error, setError] = useState(''), [busy, setBusy] = useState(false)
  async function load() {
    if (!sb) return setList([...demo])
    const { data, error } = await sb.from('products').select('*, product_images(path)').order('created_at', { ascending: false })
    error ? setError(error.message) : setList(data)
  }
  useEffect(() => { load() }, [])
  async function run(fn) {
    setBusy(true); setError('')
    try { await fn() } catch (e) { setError(e.message) }
    await load(); setBusy(false)
  }
  const check = r => { if (r.error) throw r.error; return r.data }
  function save(e) {
    e.preventDefault()
    const f = new FormData(e.target)
    const row = { name: f.get('name').trim(), sku: f.get('sku').trim(), category: f.get('category').trim(), description: f.get('description'),
      price: +f.get('price'), discount_price: f.get('discount_price') ? +f.get('discount_price') : null, stock: +f.get('stock'), available: f.has('available') }
    if (!row.name || !row.sku) return setError('Enter a product name and SKU.')
    if (row.discount_price !== null && row.discount_price >= row.price) return setError('Discount price must be lower than selling price.')
    run(async () => {
      if (!sb) { demo = edit.id ? demo.map(p => p.id === edit.id ? { ...p, ...row } : p) : [{ ...row, id: crypto.randomUUID() }, ...demo]; return setEdit(null) }
      const { id } = check(edit.id ? await sb.from('products').update(row).eq('id', edit.id).select().single()
        : await sb.from('products').insert({ ...row, merchant_id: check(await sb.from('merchants').select('id').eq('owner_id', userId).single()).id }).select().single())
      setEdit({ ...row, id })
      for (const file of f.getAll('images').filter(x => x.size)) {
        const path = `${userId}/${crypto.randomUUID()}`
        check(await bucket().upload(path, file, { contentType: file.type }))
        check(await sb.from('product_images').insert({ product_id: id, path }))
      }
      setEdit(null)
    })
  }
  const remove = p => confirm(`Delete ${p.name}?`) && run(async () => {
    if (!sb) { demo = demo.filter(x => x.id !== p.id); return }
    check(await sb.from('products').delete().eq('id', p.id))
    if (p.product_images.length) check(await bucket().remove(p.product_images.map(i => i.path)))
  })
  const stock = (p, d) => run(async () => {
    if (!sb) { demo = demo.map(x => x.id === p.id ? { ...x, stock: x.stock + d } : x); return }
    check(await sb.from('products').update({ stock: p.stock + d }).eq('id', p.id))
  })
  const shown = list?.filter(p => (!cat || p.category === cat) && `${p.name} ${p.sku}`.toLowerCase().includes(q.toLowerCase()))
  if (edit) return (
    <form onSubmit={save} className="card grid gap-3 sm:grid-cols-2">
      {FIELDS.map(([k, label, type]) => <label key={k}>{label}<input className="input" name={k} type={type} min="0" step={k === 'stock' ? 1 : '0.01'} required={!['category','discount_price'].includes(k)} defaultValue={edit[k] ?? ''} /></label>)}
      <label className="sm:col-span-2">Description<textarea className="input py-2" name="description" defaultValue={edit.description} /></label>
      {sb && <label className="sm:col-span-2">Add images (up to 5 MB each)<input className="input py-2" name="images" type="file" accept="image/jpeg,image/png,image/webp" multiple /></label>}
      <label className="flex min-h-11 items-center gap-2"><input type="checkbox" name="available" defaultChecked={edit.available ?? true} />Available for sale</label>
      {error && <p role="alert" className="text-red-600 sm:col-span-2">{error}</p>}
      <div className="flex gap-2 sm:col-span-2"><button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save product'}</button><button type="button" className="ghost" onClick={() => { setEdit(null); setError('') }}>Cancel</button></div>
    </form>)
  return (
    <div className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-[1fr_12rem_auto]">
        <input className="input" aria-label="Search products" placeholder="Search name or SKU" value={q} onChange={e => setQ(e.target.value)} />
        <select className="input dark:bg-slate-900" aria-label="Category" value={cat} onChange={e => setCat(e.target.value)}><option value="">All categories</option>{[...new Set(list?.map(p => p.category).filter(Boolean))].map(c => <option key={c}>{c}</option>)}</select>
        <button className="btn" onClick={() => setEdit({})}>Add product</button>
      </div>
      {error && <p role="alert" className="card text-red-600">{error}</p>}
      {!shown ? <p>Loading…</p> : !shown.length ? <p className="card">No products found. Add one or change your search.</p> :
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">{shown.map(p => <article key={p.id} className="card break-words">
          {p.product_images?.[0] && <img className="mb-2 h-40 w-full rounded-xl object-cover" alt={p.name} src={bucket().getPublicUrl(p.product_images[0].path).data.publicUrl} />}
          <h2 className="font-bold">{p.name}</h2><p className="text-sm opacity-70">{p.sku}, {p.available ? 'available' : 'unavailable'}</p>
          <p className="font-bold text-brand">{peso(p.discount_price ?? p.price)} {p.discount_price != null && <s className="text-sm opacity-60">{peso(p.price)}</s>}</p>
          <div className="flex items-center gap-2">Stock <button className="ghost" aria-label="Decrease stock" disabled={busy || !p.stock} onClick={() => stock(p, -1)}>−</button>{p.stock}<button className="ghost" aria-label="Increase stock" disabled={busy} onClick={() => stock(p, 1)}>+</button></div>
          <button className="ghost" onClick={() => setEdit(p)}>Edit</button><button className="ghost text-red-600" disabled={busy} onClick={() => remove(p)}>Delete</button>
        </article>)}</div>}
    </div>)
}
