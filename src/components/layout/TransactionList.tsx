'use client'

import { Transaction } from '@/types'
import { formatRub, formatKzt, formatDate } from '@/lib/utils'
import { useState } from 'react'
import TransactionDetail from './TransactionDetail'

interface TransactionListProps {
  transactions: Transaction[]
  onRefresh: () => void
  isAdmin: boolean
}

export default function TransactionList({
  transactions,
  onRefresh,
  isAdmin,
}: TransactionListProps) {
  const [selected, setSelected] = useState<Transaction | null>(null)

  if (transactions.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400">
        <p className="text-4xl mb-3">📋</p>
        <p className="text-sm">Операций пока нет</p>
      </div>
    )
  }

  return (
    <>
      <div className="space-y-2">
        {transactions.map((tx) => (
          <button
            key={tx.id}
            onClick={() => setSelected(tx)}
            className="w-full bg-white border border-gray-200 rounded-xl p-4 text-left hover:border-gray-300 active:bg-gray-50 transition"
          >
            <div className="flex items-start justify-between gap-3">
              {/* Индикатор типа */}
              <div
                className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                  tx.type === 'transfer' ? 'bg-green-500' : 'bg-blue-500'
                }`}
              />

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-gray-500">{formatDate(tx.date)}</span>
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      tx.type === 'transfer'
                        ? 'bg-green-50 text-green-700'
                        : 'bg-blue-50 text-blue-700'
                    }`}
                  >
                    {tx.type === 'transfer' ? 'Перевод' : 'Поступление'}
                  </span>
                </div>

                {tx.type === 'transfer' ? (
                  <div>
                    {tx.recipient && (
                      <p className="text-sm font-semibold text-gray-900 truncate">
                        {tx.recipient}
                      </p>
                    )}
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-xs text-gray-500">
                        {tx.amount_kzt ? formatKzt(tx.amount_kzt) : '—'}
                        {tx.rate ? ` / ${tx.rate}` : ''}
                      </span>
                      <span className="text-sm font-bold text-gray-900">
                        +{tx.amount_rub ? formatRub(tx.amount_rub) : '—'}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">
                      {tx.partner?.name}
                    </span>
                    <span className="text-sm font-bold text-blue-600">
                      -{tx.payment_rub ? formatRub(tx.payment_rub) : '—'}
                    </span>
                  </div>
                )}

                {tx.comment && (
                  <p className="text-xs text-gray-400 mt-1 truncate">{tx.comment}</p>
                )}
              </div>
            </div>
          </button>
        ))}
      </div>

      {selected && (
        <TransactionDetail
          transaction={selected}
          onClose={() => setSelected(null)}
          onRefresh={() => {
            setSelected(null)
            onRefresh()
          }}
          isAdmin={isAdmin}
        />
      )}
    </>
  )
}
