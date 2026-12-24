import { storeDate } from "lib/catalog/date";
import {
  addReturnPhotosAction,
  cancelOrderAction,
  cancelReturnAction,
  confirmReceivedAction,
  requestReturnAction,
  returnShippedAction,
} from "app/actions/orders";
import { ActionForm, FieldError, Input } from "components/account/form";
import type { Order } from "lib/vanishop/checkout";
import type { OrderReturn, ReturnForm } from "lib/vanishop/orders";

const PHOTO_TYPES = "image/jpeg,image/png,image/webp";
const date = (iso: string | null | undefined) => (iso ? storeDate(iso) : null);

/**
 * Sau bán trên một đơn (N4): huỷ, xác nhận đã nhận, yêu cầu đổi/trả và thao tác trên yêu cầu — như trang đơn Blade.
 * Hiện theo cờ của API (`can_cancel`, `receipt.can_confirm`, `returns[].status`, `can_add_photos`, form G37).
 */
export function AfterSale({ order, returnForm }: { order: Order; returnForm: ReturnForm | null }) {
  return (
    <>
      {order.can_cancel ? <CancelOrder orderId={order.id} reasons={order.cancellation_reasons} /> : null}
      {order.receipt.can_confirm ? <ConfirmReceived orderId={order.id} /> : null}
      {order.returns.length > 0 || returnForm ? (
        <section className="grid gap-3" aria-labelledby="returns-heading">
          <h2 id="returns-heading" className="text-lg font-semibold">
            Đổi / trả hàng
          </h2>
          {order.returns.map((ret) => (
            <ReturnCard key={ret.id} orderId={order.id} ret={ret} />
          ))}
          {returnForm ? <ReturnRequest orderId={order.id} form={returnForm} /> : null}
        </section>
      ) : null}
    </>
  );
}

function CancelOrder({ orderId, reasons }: { orderId: string; reasons: Order["cancellation_reasons"] }) {
  return (
    <section className="grid gap-3 rounded border p-4">
      <h2 className="font-semibold">Huỷ đơn</h2>
      <ActionForm action={cancelOrderAction} submit="Huỷ đơn">
        <input type="hidden" name="order" value={orderId} />
        <label className="grid gap-1 text-sm">
          Lý do
          <select name="reason_code" required className="rounded border px-3 py-2">
            <option value="">Chọn lý do</option>
            {/* Lý do huỷ do VaniShop trả (0.5.166) — cùng danh sách trang đơn Blade. */}
            {reasons.map((reason) => (
              <option key={reason.code} value={reason.code}>
                {reason.label}
              </option>
            ))}
          </select>
          <FieldError name="reason_code" />
        </label>
        <label className="grid gap-1 text-sm">
          Ghi chú (không bắt buộc)
          <textarea name="reason" maxLength={255} rows={2} className="rounded border px-3 py-2" />
        </label>
      </ActionForm>
    </section>
  );
}

function ConfirmReceived({ orderId }: { orderId: string }) {
  return (
    <section className="grid gap-3 rounded border p-4 text-sm">
      <h2 className="font-semibold">Đã nhận được hàng?</h2>
      <ActionForm action={confirmReceivedAction} submit="Xác nhận đã nhận hàng">
        <input type="hidden" name="order" value={orderId} />
        <label className="flex items-center gap-2">
          <input type="checkbox" name="waive_returns" value="1" />
          Tôi không đổi/trả đơn này
        </label>
      </ActionForm>
    </section>
  );
}

function ReturnCard({ orderId, ret }: { orderId: string; ret: OrderReturn }) {
  return (
    <article className="grid gap-2 rounded border p-4 text-sm" data-return={ret.number}>
      <p>
        <strong>{ret.number}</strong> · {ret.resolution === "exchange" ? "Đổi hàng" : "Trả hàng hoàn tiền"} ·{" "}
        <span>{ret.status_label}</span>
      </p>
      <ul className="text-neutral-600">
        {ret.lines.map((line) => (
          <li key={line.order_line_id}>
            {line.name} × {line.quantity}
          </li>
        ))}
      </ul>
      {ret.reason ? <p className="text-neutral-500">Lý do: {ret.reason}</p> : null}
      {ret.resolution === "refund" && ret.refund ? <p className="text-neutral-500">Hoàn dự kiến: {ret.refund.formatted}</p> : null}
      {ret.return_tracking_number ? <p className="text-neutral-500">Mã vận đơn gửi về: {ret.return_tracking_number}</p> : null}
      {ret.attachments?.length ? (
        <div className="flex flex-wrap gap-2">
          {ret.attachments.map((photo) => (
            <a key={photo.id} href={photo.url} target="_blank" rel="noopener noreferrer">
              {/* Link có chữ ký hết hạn sau 30 phút: không qua next/image (cache sẽ giữ link hết hạn). */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.url} alt="Ảnh đính kèm" className="h-16 w-16 rounded object-cover" loading="lazy" />
            </a>
          ))}
        </div>
      ) : null}
      {ret.status === "requested" ? (
        <ActionForm action={cancelReturnAction} submit="Huỷ yêu cầu" className="grid gap-2">
          <input type="hidden" name="order" value={orderId} />
          <input type="hidden" name="return" value={ret.id} />
        </ActionForm>
      ) : null}
      {ret.can_add_photos ? (
        <ActionForm action={addReturnPhotosAction} submit="Gửi ảnh" className="grid gap-2">
          <input type="hidden" name="order" value={orderId} />
          <input type="hidden" name="return" value={ret.id} />
          <label className="grid gap-1">
            Gửi thêm ảnh (JPEG/PNG/WebP, tối đa 5 ảnh, mỗi ảnh ≤ 5 MB)
            <input type="file" name="photos" accept={PHOTO_TYPES} multiple required />
          </label>
          <FieldError name="photos" />
        </ActionForm>
      ) : null}
      {ret.status === "approved" ? (
        <ActionForm action={returnShippedAction} submit="Tôi đã gửi hàng về" className="grid gap-2">
          <input type="hidden" name="order" value={orderId} />
          <input type="hidden" name="return" value={ret.id} />
          <Input name="tracking_number" label="Mã vận đơn (không bắt buộc)" maxLength={64} />
        </ActionForm>
      ) : null}
    </article>
  );
}

function ReturnRequest({ orderId, form }: { orderId: string; form: ReturnForm }) {
  return (
    <details className="rounded border p-4 text-sm">
      <summary className="cursor-pointer font-medium">Yêu cầu đổi / trả hàng</summary>
      <ActionForm action={requestReturnAction} submit="Gửi yêu cầu" className="mt-4 grid gap-4">
        <input type="hidden" name="order" value={orderId} />
        <input type="hidden" name="idempotency_key" value={crypto.randomUUID()} />
        {form.deadline ? <p className="text-neutral-500">Hạn đổi/trả: {date(form.deadline)}</p> : null}
        <fieldset className="flex gap-4">
          <legend className="mb-1 font-medium">Bạn muốn</legend>
          <label className="flex items-center gap-1">
            <input type="radio" name="resolution" value="refund" defaultChecked /> Trả hàng, hoàn tiền
          </label>
          <label className="flex items-center gap-1">
            <input type="radio" name="resolution" value="exchange" /> Đổi size/màu
          </label>
        </fieldset>
        <table className="w-full">
          <thead className="text-left text-neutral-500">
            <tr>
              <th className="py-1 font-normal">Sản phẩm</th>
              <th className="py-1 font-normal">Số lượng</th>
              <th className="py-1 font-normal">Đổi sang (nếu đổi)</th>
            </tr>
          </thead>
          <tbody>
            {form.lines.map((line) => (
              <tr key={line.id} className="border-t align-top">
                <td className="py-2 pr-2">
                  {line.name}
                  <span className="block text-xs text-neutral-500">{line.variant}</span>
                </td>
                <td className="py-2 pr-2">
                  <select name={`qty-${line.id}`} aria-label={`Số lượng đổi/trả ${line.name}`} className="rounded border px-2 py-1">
                    {Array.from({ length: line.returnable + 1 }, (_, quantity) => (
                      <option key={quantity} value={quantity}>
                        {quantity}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="py-2">
                  {line.exchange_options.length > 0 ? (
                    <select name={`exchange-${line.id}`} aria-label={`Đổi ${line.name} sang`} className="rounded border px-2 py-1">
                      <option value="">Chọn size/màu</option>
                      {line.exchange_options.map((option) => (
                        <option key={option.variant_id} value={option.variant_id} disabled={!option.available}>
                          {option.label}
                          {option.available ? "" : " (hết hàng)"}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span className="text-xs text-neutral-500">Không có lựa chọn đổi</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <FieldError name="lines" />
        <label className="grid gap-1">
          Lý do
          <select name="reason_code" required className="rounded border px-3 py-2">
            {form.reasons.map((reason) => (
              <option key={reason.code} value={reason.code}>
                {reason.label}
              </option>
            ))}
          </select>
          <FieldError name="reason_code" />
        </label>
        <label className="grid gap-1">
          Ghi chú cho cửa hàng (không bắt buộc)
          <textarea name="note" maxLength={500} rows={2} className="rounded border px-3 py-2" />
        </label>
        <label className="grid gap-1">
          Ảnh sản phẩm (không bắt buộc, tối đa 5 ảnh JPEG/PNG/WebP ≤ 5 MB)
          <input type="file" name="photos" accept={PHOTO_TYPES} multiple />
          <FieldError name="photos" />
        </label>
      </ActionForm>
    </details>
  );
}
