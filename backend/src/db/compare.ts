import type { ClientSession, ObjectId } from "mongodb";
import type { Collections, Price } from "./collections";

export function currentPrices(
  prices: Collections["prices"], productIds: ObjectId[], today: string, session: ClientSession,
) {
  return prices.aggregate<Price>([
    { $match: { productId: { $in: productIds }, date: { $lte: today } } },
    { $sort: { productId: 1, storeId: 1, date: -1 } },
    { $group: { _id: { productId: "$productId", storeId: "$storeId" }, latest: { $first: "$$ROOT" } } },
    { $replaceWith: "$latest" },
  ], { session }).toArray();
}
