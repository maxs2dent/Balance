'use client'

import { PartnerStats } from '@/types'
import { formatRub } from '@/lib/utils'

interface BalanceCardProps {
  stats: PartnerStats
}

export default function BalanceCard({ stats }: BalanceCardProps) {
  const { balance, partner_name } = stats

  const isPositive = balance > 0
  const isNegative = balance < 0
  const isZero = balance === 0

  const config = isPositive
    ? {
        bg: 'bg-green-600',
        text: 'text-white',
        label: `${partner_name.toUpperCase()} ДОЛЖЕН ВАМ`,
        sublabel: 'Ожидается поступление',
      }
    : isNegative
    ? {
        bg: 'bg-red-600',
        text: 'text-white',
        label: `ВЫ ДОЛЖНЫ ${partner_name.toUpperCase()}`,
        sublabel: 'Требуется погашение',
      }
    : {
        bg: 'bg-gray-100',
        text: 'text-gray-700',
        label: 'ВЗАИМОРАСЧЕТЫ ЗАКРЫТЫ',
        sublabel: 'Баланс нулевой',
      }

  return (
    <div className={`${config.bg} rounded-2xl p-6 w-full`}>
      <p className={`text-sm font-semibold tracking-wider opacity-80 ${config.text} mb-2`}>
        {config.label}
      </p>
      <p className={`text-4xl font-bold ${config.text} mb-1`}>
        {formatRub(Math.abs(balance))}
      </p>
      <p className={`text-sm ${config.text} opacity-70`}>
        {config.sublabel}
      </p>
    </div>
  )
}
