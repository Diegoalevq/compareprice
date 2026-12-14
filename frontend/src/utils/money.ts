export class InputError extends Error {}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", currencyDisplay: "code" })

export function money(cents: number) {
  return usd.format(cents / 100)
}

export function parseCents(value: string) {
  const text = value.trim()
  if (!/^[0-9]+(?:[.][0-9]{1,2})?$/.test(text)) {
    throw new InputError("Usa un importe con punto y hasta dos decimales.")
  }
  const [whole, fraction = ""] = text.split(".")
  const cents = BigInt(whole + fraction.padEnd(2, "0"))
  if (cents < 1n || cents > 100000000n) {
    throw new InputError("El importe debe estar entre USD 0.01 y USD 1,000,000.00.")
  }
  return Number(cents)
}
