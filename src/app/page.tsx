import { createServerSupabaseClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import Dashboard from '@/components/layout/Dashboard'

export default async function HomePage() {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: stats } = await supabase
    .from('partner_stats')
    .select('*')

  const { data: transactions } = await supabase
    .from('transactions')
    .select('*, partner:partners(id, name)')
    .order('date', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(50)

  const { data: partners } = await supabase
    .from('partners')
    .select('*')
    .eq('is_active', true)
    .order('name')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  return (
    <Dashboard
      stats={stats || []}
      transactions={transactions || []}
      partners={partners || []}
      profile={profile}
    />
  )
}
