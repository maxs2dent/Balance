'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { Partner, Transaction } from '@/types'

interface PaymentFormProps {
  partners?: Partner[]
  existing?: Transaction
  onClose: () => void
  onSaved: () => void
}

export default function PaymentForm({
  partners = [],
  existing,
  onClose,
  onSaved,
}: PaymentFormProps) {
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    date: existing?.date || new Date().toISOString().split('T')[0],
    partner_id: existing?.partner_id || (partners[0]?.id || ''),
    payment_rub: existing?.payment_rub?.toString() || '',
    comment: existing?.comment || '',
  })

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSave() {
    if (!form.partner_id || !form.payment_rub || !form.date) {
      setError('Заполните обязательные поля')
      return
    }
    setLoading(true)
    setError('')

    const payload = {
      type: 'payment' as const,
      partner_id: form.partner_id,
      date: form.date,
      payment_rub: parseFloat(form.payment_rub),
      amount_kzt: null,
      rate: null,
      amount_rub: null,
      recipient: null,
      comment: form.comment || null,
    }

    const { error: err } = existing
      ? await supabase.from('transactions').update(payload).eq('id', existing.id)
      : await supabase.from('transactions').insert(payload)

    if (err) {
      setError(err.message)
      setLoading(false)
    } else {
      onSaved()
    }
  }

  const inputCls =
    'w-full px-4 py-3 rounded-xl border border-gray-200 text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition text-base'

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40">
      <div className="bg-white w-full max-w-lg rounded-t-3xl p-6 pb-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-gray-900">
            {existing ? 'Редактировать поступление' : '💰 Получены деньги'}
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500"
          >
            ✕
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Дата *</label>
            <input
              type="date"
              value={form.date}
              onChange={(e) => set('date', e.target.value)}
              className={inputCls}
            />
          </div>

          {partners.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Контрагент *</label>
              <select
                value={form.partner_id}
                onChange={(e) => set('partner_id', e.target.value)}
                className={inputCls}
              >
                {partners.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Сумма RUB *
            </label>
            <input
              type="number"
              inputMode="decimal"
              value={form.payment_rub}
              onChange={(e) => set('payment_rub', e.target.value)}
              placeholder="0"
              className={inputCls}
            />
          </div>

          {parseFloat(form.payment_rub) > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <p className="text-xs text-blue-600 mb-1">Сумма поступления</p>
              <p className="text-2xl font-bold text-blue-700">
                {parseFloat(form.payment_rub).toLocaleString('ru-RU')} ₽
              </p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Комментарий</label>
            <input
              type="text"
              value={form.comment}
              onChange={(e) => set('comment', e.target.value)}
              placeholder="Необязательно"
              className={inputCls}
            />
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 rounded-xl px-4 py-3">{error}</p>
          )}

          <button
            onClick={handleSave}
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold py-4 rounded-xl text-base transition"
          >
            {loading ? 'Сохранение...' : existing ? 'Сохранить изменения' : 'Добавить поступление'}
          </button>
        </div>
      </div>
    </div>
  )
}
