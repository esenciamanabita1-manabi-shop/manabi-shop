'use client'
import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await signIn('credentials', {
      email,
      password,
      redirect: false,
    })

    setLoading(false)

    if (res?.error) {
      setError('Correo o contraseña incorrectos')
    } else {
      // Obtenemos la sesión para saber el rol
      const sessionRes = await fetch('/api/auth/session')
      const sessionData = await sessionRes.json()
      const role = sessionData?.user?.role

      // Redirigimos según el rol
      if (role === 'ADMIN' || role === 'SUPERADMIN') {
        router.push('/admin')
      } else if (role === 'DELIVERY') {
        router.push('/repartidor')
      } else {
        router.push('/')
      }
      router.refresh()
    }
  }

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow-sm border border-stone-200 w-full max-w-md space-y-4">
        <h1 className="font-serif text-3xl text-center mb-6">Iniciar Sesión</h1>
        
        <div>
          <label className="block text-sm font-medium mb-1">Correo Electrónico</label>
          <input 
            type="email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border rounded-lg p-3" 
            required 
            placeholder="cliente@manabi.com"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Contraseña</label>
          <input 
            type="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border rounded-lg p-3" 
            required 
            placeholder="Test1234!"
          />
        </div>

        {error && <p className="text-red-600 text-sm text-center">{error}</p>}

        <button 
          disabled={loading}
          className="w-full bg-amber-700 text-white py-3 rounded-lg font-medium hover:bg-amber-800 disabled:bg-stone-400 transition-colors"
        >
          {loading ? 'Ingresando...' : 'Entrar'}
        </button>
        
        <div className="bg-stone-50 p-3 rounded-lg text-xs text-stone-500 mt-4">
          <p><strong>Manabí en tu Hogar</strong></p>
          <p>Productos 100% naturales</p>
          <p>Envios Gratis a partir de $20</p>
          <p>Gana puntos por tus compras</p>
          <p className="mt-1"><strong>Programa tu compra semanal</strong></p>
        </div>
      </form>
    </div>
  )
}