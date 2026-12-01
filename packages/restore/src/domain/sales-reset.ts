import type { BackupData } from "@bravos/backup";
import { RestoreValidationError } from "./errors.ts";

const STOCK_ADDED = new Set([
  "return", "correction_restore", "stock_reconciliation_restore", "order_cancellation_restore", "failed_delivery_restore",
]);
const STOCK_REMOVED = new Set(["sale", "correction_deduct", "stock_reconciliation_allocate", "order_confirmation"]);
const RESET_OPERATION_KINDS = new Set(["sale", "return", "stock_reconciliation", "order_confirmation", "order_disposition"]);

// Subtract the net effect of removed ledger entries at their original batch and location.
// Receiving corrections also use correction_restore/deduct and must be retained.
export function resetSalesAndOrders(data: BackupData): BackupData {
  const inventory = data.inventory;
  const operations = requiredRows(inventory, "inventory_operation");
  const movements = requiredRows(inventory, "inventory_movement");
  const resetOperations = new Set([
    ...operations.filter((row) => RESET_OPERATION_KINDS.has(String(row.kind))).map((row) => row.id),
    ...requiredRows(data.corrections, "recording_correction").map((row) => row.operation_id),
  ]);
  const removed = (row: Record<string, unknown>) => resetOperations.has(row.operation_id);
  const key = (row: Record<string, unknown>) => `${row.batch_id}:${row.branch_id}`;
  const adjustments = new Map<string, number>();
  const affectedBatches = new Set<unknown>();
  for (const movement of movements.filter(removed)) {
    const kind = String(movement.kind);
    const quantity = Number(movement.quantity);
    if (!Number.isSafeInteger(quantity) || quantity <= 0 || (!STOCK_ADDED.has(kind) && !STOCK_REMOVED.has(kind))) {
      throw new RestoreValidationError("تعذر تحديد أثر إحدى حركات المخزون المرتبطة بالمبيعات أو الطلبات.");
    }
    affectedBatches.add(movement.batch_id);
    const balanceKey = key(movement);
    const adjustment = STOCK_ADDED.has(kind) ? -quantity : quantity;
    adjustments.set(balanceKey, (adjustments.get(balanceKey) ?? 0) + adjustment);
  }

  const balances = requiredRows(inventory, "inventory_batch_balance").map((row) => {
    const balanceKey = key(row);
    const adjustment = adjustments.get(balanceKey);
    if (adjustment === undefined) return row;
    adjustments.delete(balanceKey);
    const remaining = Number(row.remaining_quantity) + adjustment;
    if (!Number.isSafeInteger(remaining) || remaining < 0 || remaining > 2_147_483_647) {
      throw new RestoreValidationError("لا يمكن عكس الحركات مع الأرصدة والتحويلات الحالية. راجع المخزون في الفروع أولاً.");
    }
    return { ...row, remaining_quantity: remaining };
  });
  if (adjustments.size) throw new RestoreValidationError("توجد حركة مرتبطة برصيد دفعة غير موجود.");

  const batchTotals = new Map<unknown, number>();
  for (const row of balances) {
    if (!affectedBatches.has(row.batch_id)) continue;
    batchTotals.set(row.batch_id, (batchTotals.get(row.batch_id) ?? 0) + Number(row.remaining_quantity));
  }
  // Existing physical counts can make an otherwise valid ledger reversal exceed a batch's capacity.
  for (const batch of requiredRows(inventory, "inventory_batch")) {
    const total = batchTotals.get(batch.id);
    const effectiveQuantity = Number(batch.effective_received_quantity);
    if (total !== undefined && (!Number.isSafeInteger(total) || !Number.isSafeInteger(effectiveQuantity) || total > effectiveQuantity)) {
      throw new RestoreValidationError("التصفير يتجاوز الكمية المستلمة لإحدى الدفعات. راجع الجرد قبل إعادة المحاولة.");
    }
  }

  return {
    ...data,
    sales: { ...data.sales, sales_sale: [], sales_sale_line: [], sales_sale_unit: [] },
    online_orders: cleared(data.online_orders),
    returns: cleared(data.returns),
    corrections: cleared(data.corrections),
    pricing: { ...data.pricing, pricing_coupon_usage: [] },
    inventory: {
      ...inventory,
      inventory_operation: operations.filter((row) => !resetOperations.has(row.id)),
      inventory_movement: movements.filter((row) => !removed(row)),
      inventory_allocation: requiredRows(inventory, "inventory_allocation").filter((row) => !removed(row)),
      inventory_discrepancy: requiredRows(inventory, "inventory_discrepancy").filter((row) => !removed(row)),
      inventory_batch_balance: balances,
      inventory_stock_clock: requiredRows(inventory, "inventory_stock_clock").map((row) => ({ ...row, version: (BigInt(String(row.version)) + 1n).toString() })),
      inventory_protected_order: [],
      inventory_protected_order_allocation: [],
      inventory_order_disposition: [],
      inventory_order_disposition_allocation: [],
      inventory_delivered_return_allocation_effect: [],
      inventory_stock_reconciliation: [],
      inventory_stock_reconciliation_batch: [],
    },
  };
}

function requiredRows(section: BackupData[keyof BackupData], table: string) {
  const rows = section[table];
  if (!rows) throw new RestoreValidationError("بيانات المعاينة لا تتضمن جميع جداول المخزون اللازمة للتصفير.");
  return rows;
}

function cleared(section: BackupData[keyof BackupData]) {
  return Object.fromEntries(Object.keys(section).map((table) => [table, []]));
}
