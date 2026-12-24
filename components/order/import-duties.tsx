import { T } from "lib/i18n/client";

/** Đơn giao ra nước ngoài (`import_duties_excluded`, ADR-061 §8): khách phải thấy câu này trước khi đặt. */
export function ImportDuties() {
  return (
    <p className="text-xs text-neutral-600" data-import-duties>
      <T k="Tổng tiền chưa gồm thuế nhập khẩu, thuế nội địa và phí hải quan tại nước nhận. Người nhận trả các khoản này." />
    </p>
  );
}
