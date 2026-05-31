import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Округление вверх до ближайших 10 рублей */
export function roundUpTo10(amount: number): number {
  return Math.ceil(amount / 10) * 10
}

/** Форматирование суммы в рублях */
export function formatRub(amount: number): string {
  return new Intl.NumberFormat('ru-RU', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount) + ' ₽'
}

/** Форматирование суммы в тенге */
export function formatKzt(amount: number): string {
  return new Intl.NumberFormat('ru-RU', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount) + ' ₸'
}

/** Форматирование даты dd.mm.yy */
export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
  })
}

/** Форматирование курса */
export function formatRate(rate: number): string {
  return rate.toFixed(2)
}
