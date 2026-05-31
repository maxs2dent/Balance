'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { PartnerStats, Transaction, Partner, Profile } from '@/types'
import BalanceCard from './BalanceCard'
import StatsBlock from './StatsBlock'
import TransactionList from './TransactionList'
import TransferForm from '../forms/TransferForm'
import PaymentForm from '../forms/PaymentForm'
import { createClient } from '@/lib/supabase'

interface DashboardProps {
  stats: PartnerStats[]
  transactions: Transaction[]
  partners: Partner[]
  profile: Profile | null
}

type Modal = 'transfer' | 'payment' | null

export default function Dashboard({
  stats,
  transactions,
  partners,
  profile,
}: DashboardProps) {
  const [modal, setModal] = useState<Modal>(null)
  const [activePartnerIdx, setActivePartnerIdx] = useState(0)
  const router = useRouter()
  const supabase = createClient()

  const isAdmin = profile?.role === 'admin'
  const currentStats = stats[activePartnerIdx] || stats[0]

  function handleRefresh() {
    setModal(null)
    router.refresh()
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm font-bold">₸</span>
            </div>
            <span className="font-bold text-gray-900">BalanceKZT</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-500">{profile?.email}</span>
            <button
              onClick={handleLogout}
              className="text-xs text-gray-500 hover:text-gray-700 border border-gray-200 rounded-lg px-2 py-1"
            >
              Выйти
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-5 space-y-4 pb-24">
        {/* Переключатель контрагентов (если > 1) */}
        {stats.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {stats.map((s, i) => (
              <button
                key={s.partner_id}
                onClick={() => setActivePartnerIdx(i)}
                className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition ${
                  i === activePartnerIdx
                    ? 'bg-gray-900 text-white'
                    : 'bg-white border border-gray-200 text-gray-600'
                }`}
              >
                {s.partner_name}
              </button>
            ))}
          </div>
        )}

        {/* Карточка баланса */}
        {currentStats && <BalanceCard stats={currentStats} />}

        {/* Быстрые действия */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setModal('transfer')}
            className="bg-white border border-gray-200 rounded-xl py-4 px-4 text-left hover:border-green-300 hover:bg-green-50 active:scale-[0.98] transition"
          >
            <span className="text-2xl block mb-1">➕</span>
            <span className="text-sm font-semibold text-gray-900">Новый перевод</span>
            <span className="text-xs text-gray-400 block">KZT → RUB</span>
          </button>
          <button
            onClick={() => setModal('payment')}
            className="bg-white border border-gray-200 rounded-xl py-4 px-4 text-left hover:border-blue-300 hover:bg-blue-50 active:scale-[0.98] transition"
          >
            <span className="text-2xl block mb-1">💰</span>
            <span className="text-sm font-semibold text-gray-900">Получены деньги</span>
            <span className="text-xs text-gray-400 block">Уменьшить долг</span>
          </button>
        </div>

        {/* Статистика */}
        {currentStats && <StatsBlock stats={currentStats} />}

        {/* Журнал операций */}
        <div>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
            Журнал операций
          </h2>
          <TransactionList
            transactions={transactions}
            onRefresh={handleRefresh}
            isAdmin={isAdmin}
          />
        </div>
      </main>

      {/* Модальные окна */}
      {modal === 'transfer' && (
        <TransferForm
          partners={partners}
          onClose={() => setModal(null)}
          onSaved={handleRefresh}
        />
      )}
      {modal === 'payment' && (
        <PaymentForm
          partners={partners}
          onClose={() => setModal(null)}
          onSaved={handleRefresh}
        />
      )}
    </div>
  )
}
