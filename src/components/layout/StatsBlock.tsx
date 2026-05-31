'use client'

import { PartnerStats } from '@/types'
import { formatRub, formatKzt, formatDate, formatRate } from '@/lib/utils'

interface StatsBlockProps {
  stats: PartnerStats
}

export default function StatsBlock({ stats }: StatsBlockProps) {
  const items = [
    { label: 'Переведено KZT', value: formatKzt(stats.total_kzt) },
    { label: 'Начислено RUB', value: formatRub(stats.total_charged) },
    { label: 'Получено RUB', value: formatRub(stats.total_received) },
    { label: 'Операций', value: String(stats.operations_count) },
    {
      label: 'Средний курс',
      value: stats.avg_rate ? formatRate(stats.avg_rate) : '—',
    },
    {
      label: 'Последняя операция',
      value: stats.last_operation_date ? formatDate(stats.last_operation_date) : '—',
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-3">
      {items.map((item) => (
        <div
          key={item.label}
          className="bg-white border border-gray-200 rounded-xl p-4"
        >
          <p className="text-xs text-gray-500 mb-1">{item.label}</p>
          <p className="text-base font-semibold text-gray-900">{item.value}</p>
        </div>
      ))}
    </div>
  )
}
