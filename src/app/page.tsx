'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Dashboard from '@/components/layout/Dashboard'
import { PartnerStats, Transaction, Partner, Profile } from '@/types'

export default function HomePage() {
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<{
    stats: PartnerStats[]
    transactions: Transaction[]
    partners: Partner[]
    profile: Profile | null
  }>({ stats: [], transactions: [], partners: [], profile: null })
  const router = useRouter()

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        router.push('/login')
        return
      }

      const [statsRes, txRes, partnersRes, profileRes] = await Promise.all([
        supabase.from('partner_stats').select('*'),
        supabase.from('transactions').select('*, partner:partners(id, name)').order('date', { ascending: false }).order('created_at', { ascending: false }).limit(50),
        supabase.from('partners').select('*').eq('is_active', true).order('name'),
        supabase.from('profiles').select('*').eq('id', user.id).single(),
      ])

      setData({
        stats: statsRes.data || [],
        transactions: txRes.data || [],
        partners: partnersRes.data || [],
        profile: profileRes.data,
      })
      setLoading(false)
    }
    load()
  }, [router])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 bg-green-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-xl font-bold">₸</span>
          </div>
          <p className="text-gray-500 text-sm">Загрузка...</p>
        </div>
      </div>
    )
  }

  return <Dashboard {...data} />
}
