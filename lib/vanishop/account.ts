import "server-only";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { clientOf, storefrontApi, unwrap } from "./client";
import { VaniApiError } from "./errors";
import type { paths } from "./generated/storefront";
import { customerToken } from "./session";

type Json<P extends keyof paths, M extends keyof paths[P], S extends number> = paths[P][M] extends {
  responses: { [K in S]: { content: { "application/json": infer T } } };
}
  ? T
  : never;

export type Customer = Json<"/me", "get", 200>["data"];
export type ProfileInput = NonNullable<paths["/me"]["patch"]["requestBody"]>["content"]["application/json"];
export type Address = Json<"/me/addresses", "get", 200>["data"][number];
export type AddressInput = NonNullable<paths["/me/addresses"]["post"]["requestBody"]>["content"]["application/json"];
export type Consents = Json<"/me/consents", "get", 200>["data"];
export type OrderPage = Json<"/me/orders", "get", 200>;
export type AccountOrder = Json<"/me/orders/{order}", "get", 200>["data"];
export type CancelInput = NonNullable<paths["/me/orders/{order}/cancel"]["post"]["requestBody"]>["content"]["application/json"];
export type DeletionCheck = Json<"/me/delete", "get", 200>["data"];

/** Lý do huỷ khách chọn được (enum đóng của `CustomerOrderCancellation`). */
export const CANCEL_REASONS: Record<string, string> = {
  changed_mind: "Tôi đổi ý",
  ordered_by_mistake: "Tôi đặt nhầm",
  delivery_timing: "Thời gian giao hàng không phù hợp",
  other: "Lý do khác",
};

async function meApi() {
  const token = await customerToken();
  if (!token) throw new VaniApiError(401, "customer.unauthenticated", "Vui lòng đăng nhập.");
  return storefrontApi({ customerToken: token, client: clientOf(await headers()) });
}

/** Khách đang đăng nhập; chưa đăng nhập hoặc token hết hạn → null. */
export const getMe = cache(async (): Promise<Customer | null> => {
  if (!(await customerToken())) return null;
  try {
    return unwrap(await (await meApi()).GET("/me")).data;
  } catch (error) {
    if (error instanceof VaniApiError && error.status === 401) return null;
    throw error;
  }
});

/** Trang tài khoản: chưa đăng nhập → trang đăng nhập rồi quay lại. */
export async function requireMe(back: string): Promise<Customer> {
  const me = await getMe();
  if (!me) redirect(`/tai-khoan/dang-nhap?quay-lai=${encodeURIComponent(back)}`);
  return me;
}

export async function updateProfile(input: ProfileInput): Promise<Customer> {
  return unwrap(await (await meApi()).PATCH("/me", { body: input })).data;
}

export async function changePassword(current: string | null, password: string, confirmation: string): Promise<void> {
  unwrap(await (await meApi()).PUT("/me/password", { body: { current_password: current, password, password_confirmation: confirmation } }));
}

export async function resendEmailVerification(): Promise<void> {
  unwrap(await (await meApi()).POST("/me/email/verification", {}));
}

export async function getAddresses(): Promise<Address[]> {
  return unwrap(await (await meApi()).GET("/me/addresses")).data;
}

export async function createAddress(input: AddressInput): Promise<Address> {
  return unwrap(await (await meApi()).POST("/me/addresses", { body: input })).data;
}

export async function updateAddress(id: number, input: AddressInput): Promise<Address> {
  return unwrap(await (await meApi()).PATCH("/me/addresses/{address}", { params: { path: { address: id } }, body: input })).data;
}

export async function deleteAddress(id: number): Promise<void> {
  unwrap(await (await meApi()).DELETE("/me/addresses/{address}", { params: { path: { address: id } } }));
}

export async function getConsents(): Promise<Consents> {
  return unwrap(await (await meApi()).GET("/me/consents")).data;
}

export async function setConsent(channel: string, granted: boolean): Promise<Consents> {
  return unwrap(await (await meApi()).PUT("/me/consents", { body: { channel, purpose: "marketing", granted } })).data;
}

export async function getOrders(page = 1): Promise<OrderPage> {
  return unwrap(await (await meApi()).GET("/me/orders", { params: { query: { page, per_page: 10 } } }));
}

/** Đơn của khách; không phải đơn của mình → null. */
export async function getAccountOrder(id: string): Promise<AccountOrder | null> {
  try {
    return unwrap(await (await meApi()).GET("/me/orders/{order}", { params: { path: { order: id } } })).data;
  } catch (error) {
    if (error instanceof VaniApiError && error.status === 404) return null;
    throw error;
  }
}

export async function cancelOrder(id: string, input: CancelInput): Promise<AccountOrder> {
  return unwrap(await (await meApi()).POST("/me/orders/{order}/cancel", { params: { path: { order: id } }, body: input })).data;
}

/** Dữ liệu cá nhân (JSON) để khách tải về. */
export async function exportData(): Promise<unknown> {
  return unwrap(await (await meApi()).GET("/me/export"));
}

export async function deletionCheck(): Promise<DeletionCheck> {
  return unwrap(await (await meApi()).GET("/me/delete")).data;
}

export async function sendDeletionCode(): Promise<Json<"/me/delete/code", "post", 200>["data"]> {
  return unwrap(await (await meApi()).POST("/me/delete/code", {})).data;
}

export async function deleteAccount(input: { password?: string | null; code?: string | null }): Promise<void> {
  unwrap(await (await meApi()).POST("/me/delete", { body: input }));
}
