'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { roundUpTo10 } from '@/lib/utils'
import { Partner, Transaction } from '@/types'

interface TransferFormProps {
  partners?: Partner[]
  existing?: Transaction
  onClose: () => void
  onSaved: () => void
}

export default function TransferForm({
  partners = [],
  existing,
  onClose,
  onSaved,
}: TransferFormProps) {
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    date: existing?.date || new Date().toISOString().split('T')[0],
    partner_id: existing?.partner_id || (partners[0]?.id || ''),
    recipient: existing?.recipient || '',
    amount_kzt: existing?.amount_kzt?.toString() || '',
    rate: existing?.rate?.toString() || '',
    comment: existing?.comment || '',
  })

  const amountKzt = parseFloat(form.amount_kzt) || 0
  const rate = parseFloat(form.rate) || 0
  const amountRub = amountKzt > 0 && rate > 0 ? roundUpTo10(amountKzt / rate) : 0

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSave() {
    if (!form.partner_id || !form.amount_kzt || !form.rate || !form.date) {
      setError('Заполните обязательные поля')
      return
    }
    setLoading(true)
    setError('')

    const payload = {
      type: 'transfer' as const,
      partner_id: form.partner_id,
      date: form.date,
      recipient: form.recipient || null,
      amount_kzt: amountKzt,
      rate: rate,
      amount_rub: amountRub,
      payment_rub: null,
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

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40">
      <div className="bg-white w-full max-w-lg rounded-t-3xl p-6 pb-10 overflow-y-auto max-h-[92vh]">
        {/* Шапка */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-gray-900">
            {existing ? 'Редактировать перевод' : '➕ Новый перевод'}
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500"
          >
            ✕
          </button>
        </div>

        <div className="space-y-4">
          {/* Дата */}
          <Field label="Дата *">
            <input
              type="date"
              value={form.date}
              onChange={(e) => set('date', e.target.value)}
              className={inputCls}
            />
          </Field>

          {/* Контрагент */}
          {partners.length > 0 && (
            <Field label="Контрагент *">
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
            </Field>
          )}

          {/* Получатель */}
          <Field label="Получатель">
            <input
              type="text"
              value={form.recipient}
              onChange={(e) => set('recipient', e.target.value)}
              placeholder="Имя получателя"
              className={inputCls}
            />
          </Field>

          {/* Сумма KZT */}
          <Field label="Сумма KZT *">
            <input
              type="number"
              inputMode="decimal"
              value={form.amount_kzt}
              onChange={(e) => set('amount_kzt', e.target.value)}
              placeholder="0"
              className={inputCls}
            />
          </Field>

          {/* Курс */}
          <Field label="Курс *">
            <input
              type="number"
              inputMode="decimal"
              value={form.rate}
              onChange={(e) => set('rate', e.target.value)}
              placeholder="5.00"
              step="0.01"
              className={inputCls}
            />
          </Field>

          {/* Расчет */}
          {amountRub > 0 && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4">
              <p className="text-xs text-green-600 mb-1">К оплате (округлено до 10 ₽)</p>
              <p className="text-2xl font-bold text-green-700">
                {amountRub.toLocaleString('ru-RU')} ₽
              </p>
            </div>
          )}

          {/* Комментарий */}
          <Field label="Комментарий">
            <input
              type="text"
              value={form.comment}
              onChange={(e) => set('comment', e.target.value)}
              placeholder="Необязательно"
              className={inputCls}
            />
          </Field>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 rounded-xl px-4 py-3">{error}</p>
          )}

          <button
            onClick={handleSave}
            disabled={loading}
            className="w-full bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white font-semibold py-4 rounded-xl text-base transition"
          >
            {loading ? 'Сохранение...' : existing ? 'Сохранить изменения' : 'Добавить перевод'}
          </button>
        </div>
      </div>
    </div>
  )
}

const inputCls =
  'w-full px-4 py-3 rounded-xl border border-gray-200 text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition text-base'

function Field({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
      {children}
    </div>
  )
}
