import type { Price } from "../db/collections";

export function serializePrice(price: Price) {
  return {
    id: price._id.toHexString(), productId: price.productId.toHexString(),
    storeId: price.storeId.toHexString(), priceCents: price.priceCents, date: price.date,
  };
}
