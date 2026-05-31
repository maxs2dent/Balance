'use client'

import { Transaction } from '@/types'
import { formatRub, formatKzt, formatDate, formatRate } from '@/lib/utils'
import { createClient } from '@/lib/supabase'
import { useState } from 'react'
import TransferForm from '../forms/TransferForm'
import PaymentForm from '../forms/PaymentForm'

interface TransactionDetailProps {
  transaction: Transaction
  onClose: () => void
  onRefresh: () => void
  isAdmin: boolean
}

export default function TransactionDetail({
  transaction: tx,
  onClose,
  onRefresh,
  isAdmin,
}: TransactionDetailProps) {
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const supabase = createClient()

  async function handleDelete() {
    if (!confirm('Удалить операцию?')) return
    setDeleting(true)
    await supabase.from('transactions').delete().eq('id', tx.id)
    onRefresh()
  }

  if (editing) {
    return tx.type === 'transfer' ? (
      <TransferForm
        existing={tx}
        onClose={() => setEditing(false)}
        onSaved={onRefresh}
      />
    ) : (
      <PaymentForm
        existing={tx}
        onClose={() => setEditing(false)}
        onSaved={onRefresh}
      />
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0">
      <div className="bg-white w-full max-w-lg rounded-t-3xl p-6 pb-10">
        {/* Шапка */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-gray-900">
            {tx.type === 'transfer' ? '🔄 Перевод тенге' : '💰 Поступление денег'}
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200"
          >
            ✕
          </button>
        </div>

        {/* Детали */}
        <div className="space-y-3">
          <Row label="Дата" value={formatDate(tx.date)} />
          <Row label="Контрагент" value={tx.partner?.name || '—'} />
          {tx.type === 'transfer' && (
            <>
              {tx.recipient && <Row label="Получатель" value={tx.recipient} />}
              <Row label="Сумма KZT" value={tx.amount_kzt ? formatKzt(tx.amount_kzt) : '—'} />
              <Row label="Курс" value={tx.rate ? formatRate(tx.rate) : '—'} />
              <Row
                label="Начислено RUB"
                value={tx.amount_rub ? formatRub(tx.amount_rub) : '—'}
                highlight="green"
              />
            </>
          )}
          {tx.type === 'payment' && (
            <Row
              label="Получено RUB"
              value={tx.payment_rub ? formatRub(tx.payment_rub) : '—'}
              highlight="blue"
            />
          )}
          {tx.comment && <Row label="Комментарий" value={tx.comment} />}
        </div>

        {/* Кнопки */}
        <div className="flex gap-3 mt-8">
          <button
            onClick={() => setEditing(true)}
            className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition"
          >
            Редактировать
          </button>
          {isAdmin && (
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="flex-1 py-3 rounded-xl bg-red-50 text-red-600 font-medium hover:bg-red-100 transition disabled:opacity-50"
            >
              {deleting ? 'Удаление...' : 'Удалить'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

function Row({
  label,
  value,
  highlight,
}: {
  label: string
  value: string
  highlight?: 'green' | 'blue'
}) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-gray-100">
      <span className="text-sm text-gray-500">{label}</span>
      <span
        className={`text-sm font-semibold ${
          highlight === 'green'
            ? 'text-green-600'
            : highlight === 'blue'
            ? 'text-blue-600'
            : 'text-gray-900'
        }`}
      >
        {value}
      </span>
    </div>
  )
}
