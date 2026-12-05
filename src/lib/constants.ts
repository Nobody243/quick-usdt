export const PAYMENT_METHODS = [
  { id: 'bank_transfer', label: 'Bank Transfer' },
  { id: 'raast', label: 'Raast' },
  { id: 'easypaisa', label: 'Easypaisa' },
  { id: 'jazzcash', label: 'JazzCash' },
  { id: 'sadapay', label: 'SadaPay' },
  { id: 'nayapay', label: 'NayaPay' },
] as const

export type PaymentMethodId = (typeof PAYMENT_METHODS)[number]['id']

export const PAYMENT_METHOD_IDS = PAYMENT_METHODS.map((m) => m.id) as [
  PaymentMethodId,
  ...PaymentMethodId[],
]

export function paymentMethodLabel(id: string) {
  return PAYMENT_METHODS.find((m) => m.id === id)?.label ?? id
}

/** Routes that require a signed-in user. Used by middleware and the navbar. */
export const PROTECTED_PREFIXES = [
  '/dashboard',
  '/trades',
  '/profile',
  '/kyc',
  '/seller',
  '/admin',
]
