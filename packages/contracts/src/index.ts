export type BranchCode = "abshway" | "fayoum";

export const WAREHOUSE_BRANCH_ID = "33333333-3333-4333-8333-333333333333";
export const WAREHOUSE_BRANCH_CODE = "warehouse";
export const OPERATIONAL_SIZE_ID = "a0000000-0000-4000-8000-000000000001";
export const OPERATIONAL_COLOR_ID = "a0000000-0000-4000-8000-000000000002";
export const OPERATIONAL_STOCK_SCHEMA = "037_operational_stock.sql";

/** Migration 038 keeps the 037 archive rows and existing physical-sale high-water metadata. */
export function backupSchemaProfile(migrationId: string | undefined): string | undefined {
  return migrationId === "038_pos_reference_counter.sql" ? OPERATIONAL_STOCK_SCHEMA : migrationId;
}

export type StaffRole = "manager" | "employee";

export type BranchDto = {
  id: string;
  code: BranchCode;
  nameAr: string;
};

export type StaffGrantDto = {
  branchId: string;
  cashier: boolean;
  orderRepresentative: boolean;
};

export type StaffSummaryDto = {
  id: string;
  loginName: string;
  displayName: string;
  role: StaffRole;
  disabled: boolean;
};

export type WorkspaceDto = {
  staff: StaffSummaryDto;
  authorizedBranches: BranchDto[];
  activeBranch: BranchDto | null;
  capabilities: {
    cashier: boolean;
    orderRepresentative: boolean;
    manageStaff: boolean;
    manageCatalog: boolean;
    manageInventory: boolean;
    managePricing: boolean;
  };
};

export type PublicationStatus = "available" | "coming_soon" | "hidden";

export type CategoryDto = {
  id: string;
  nameAr: string;
  parentId: string | null;
};

export type AutomaticOfferDiscountType = "percentage" | "fixed" | "fixed_bundle" | "buy_x_get_y";

export type AutomaticOfferBundleItemDto = {
  variantId: string;
  requiredQuantity: number;
};

export type AutomaticOfferDto = {
  id: string;
  nameAr: string;
  discountType: AutomaticOfferDiscountType;
  percentageBasisPoints: number | null;
  fixedDiscountPiasters: number | null;
  bundlePricePiasters: number | null;
  bundleItems: AutomaticOfferBundleItemDto[];
  buyQuantity: number | null;
  rewardQuantity: number | null;
  rewardPercentageBasisPoints: number | null;
  buyProductIds: string[];
  buyCategoryIds: string[];
  rewardProductIds: string[];
  rewardCategoryIds: string[];
  startsOn: string;
  endsOn: string;
  active: boolean;
  allowCoupon: boolean;
  productIds: string[];
  categoryIds: string[];
  createdByStaffId: string;
  updatedByStaffId: string;
  createdAt: string;
  updatedAt: string;
};

export type AutomaticOfferWriteDto = Pick<
  AutomaticOfferDto,
  | "nameAr"
  | "discountType"
  | "percentageBasisPoints"
  | "fixedDiscountPiasters"
  | "bundlePricePiasters"
  | "bundleItems"
  | "buyQuantity"
  | "rewardQuantity"
  | "rewardPercentageBasisPoints"
  | "buyProductIds"
  | "buyCategoryIds"
  | "rewardProductIds"
  | "rewardCategoryIds"
  | "startsOn"
  | "endsOn"
  | "active"
  | "allowCoupon"
  | "productIds"
  | "categoryIds"
>;

export type AppliedAutomaticOfferDto = Pick<
  AutomaticOfferDto,
  | "id"
  | "nameAr"
  | "discountType"
  | "percentageBasisPoints"
  | "fixedDiscountPiasters"
  | "bundlePricePiasters"
  | "bundleItems"
  | "buyQuantity"
  | "rewardQuantity"
  | "rewardPercentageBasisPoints"
  | "allowCoupon"
> & {
  discountPiasters: number;
};

export type CouponDiscountType = "percentage" | "fixed";

export type CouponDto = {
  id: string;
  code: string;
  discountType: CouponDiscountType;
  percentageBasisPoints: number | null;
  fixedDiscountPiasters: number | null;
  startsOn: string;
  endsOn: string;
  active: boolean;
  allowAutomaticOffer: boolean;
  usageLimit: number;
  usedCount: number;
  productIds: string[];
  categoryIds: string[];
  createdByStaffId: string;
  updatedByStaffId: string;
  createdAt: string;
  updatedAt: string;
};

export type CouponWriteDto = Pick<
  CouponDto,
  | "code"
  | "discountType"
  | "percentageBasisPoints"
  | "fixedDiscountPiasters"
  | "startsOn"
  | "endsOn"
  | "active"
  | "allowAutomaticOffer"
  | "usageLimit"
  | "productIds"
  | "categoryIds"
>;

export type AppliedCouponDto = Pick<
  CouponDto,
  "id" | "code" | "discountType" | "percentageBasisPoints" | "fixedDiscountPiasters" | "allowAutomaticOffer"
> & {
  discountPiasters: number;
};

export type DeliveryAreaDto = {
  id: string;
  nameAr: string;
  feePiasters: number;
  active: boolean;
  changedByStaffId: string;
  changedAt: string;
};

export type OnlineOrderLineDto = {
  id: string;
  variantId: string;
  productId: string;
  productNameAr: string;
  sizeNameAr: string;
  colorNameAr: string;
  requestedQuantity: number;
  requestedListedUnitPricePiasters: number;
  requestedOriginalPiasters: number;
  requestedAutomaticOfferDiscountPiasters: number;
  requestedCouponDiscountPiasters: number;
  requestedMerchandiseTotalPiasters: number;
};

export type OnlineOrderContactAttemptDto = {
  id: string;
  operationId: string;
  actorStaffId: string;
  outcome: "no_answer" | "reached";
  note: string | null;
  occurredAt: string;
};

export type OnlineOrderAgreementQuoteLineDto = {
  id: string;
  variantId: string;
  productId: string;
  productNameAr: string;
  sizeNameAr: string;
  colorNameAr: string;
  quantity: number;
  availableQuantity: number;
  listedUnitPricePiasters: number;
  originalPiasters: number;
  automaticOfferDiscountPiasters: number;
  couponDiscountPiasters: number;
  merchandiseTotalPiasters: number;
  units: Array<{
    unitIndex: number;
    quantity: number;
    listedPiasters: number;
    automaticOfferDiscountPiasters: number;
    couponDiscountPiasters: number;
    paidPiasters: number;
  }>;
};

export type OnlineOrderAgreementQuoteDto = {
  quoteId: string;
  reviewDigest: string;
  orderId: string;
  orderRevision: number;
  couponCode: string | null;
  lines: OnlineOrderAgreementQuoteLineDto[];
  merchandiseOriginalPiasters: number;
  automaticOfferDiscountPiasters: number;
  couponDiscountPiasters: number;
  merchandiseTotalPiasters: number;
  deliveryFeePiasters: number;
  finalTotalPiasters: number;
  appliedAutomaticOffer: AppliedAutomaticOfferDto | null;
  appliedCoupon: AppliedCouponDto | null;
  reviewedByStaffId: string;
  reviewedAt: string;
};

export type OnlineOrderAgreedRevisionDto = {
  version: number;
  operationId: string;
  agreedByStaffId: string;
  agreedAt: string;
  quote: OnlineOrderAgreementQuoteDto;
};

export type OnlineOrderSettingsDto = {
  revision: number;
  unreachableWaitHours: number;
  minimumContactAttempts: number;
  changedByStaffId: string | null;
  changedAt: string | null;
};

export type OnlineOrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "delivery_failed"
  | "cancelled_unreachable"
  | "cancelled_before_shipment"
  | "cancelled_after_failed_delivery";

export type OnlineOrderLifecycleEventDto = {
  id: string;
  operationId: string;
  type:
    | "confirmed"
    | "shipped"
    | "delivered"
    | "delivery_failed"
    | "cancelled_unreachable"
    | "cancelled_before_shipment"
    | "failed_return_inspection_drafted"
    | "failed_return_inspection_abandoned"
    | "failed_return_inspection_posted"
    | "cancelled_after_failed_delivery";
  fromStatus: OnlineOrderStatus;
  toStatus: OnlineOrderStatus;
  actorStaffId: string;
  occurredAt: string;
  recordedAt: string;
  reason: string | null;
};

export type OnlineOrderFailedReturnInspectionLineDto = {
  confirmedLineId: string;
  variantId: string;
  receivedQuantity: number;
  sellableQuantity: number;
  nonsellableQuantity: number;
};

export type OnlineOrderFailedReturnInspectionDto = {
  id: string;
  operationId: string;
  status: "draft" | "posted" | "abandoned";
  lines: OnlineOrderFailedReturnInspectionLineDto[];
  recordedByStaffId: string;
  recordedAt: string;
  postedByStaffId: string | null;
  postedAt: string | null;
  receivingBranchId: string | null;
  abandonedByStaffId: string | null;
  abandonedAt: string | null;
  abandonmentReason: string | null;
};

export type OnlineOrderActionEligibilityDto = {
  canShip: boolean;
  canDeliver: boolean;
  canMarkDeliveryFailed: boolean;
  canCancelBeforeShipment: boolean;
  canDraftFailedReturnInspection: boolean;
  canPostFailedReturnInspection: boolean;
  canAbandonFailedReturnInspection: boolean;
  canCloseFailedDelivery: boolean;
};

export type OnlineOrderDto = {
  id: string;
  operationId: string;
  reference: string;
  fulfillmentBranchId: string | null;
  status: OnlineOrderStatus;
  revision: number;
  customerName: string;
  primaryPhone: string;
  alternatePhone: string | null;
  detailedAddress: string;
  landmark: string | null;
  notes: string | null;
  deliveryArea: { id: string; nameAr: string; feePiasters: number };
  requestedCouponCode: string | null;
  requestedMerchandiseOriginalPiasters: number;
  requestedAutomaticOfferDiscountPiasters: number;
  requestedCouponDiscountPiasters: number;
  requestedMerchandiseTotalPiasters: number;
  requestedDeliveryFeePiasters: number;
  requestedFinalTotalPiasters: number;
  requestedAppliedAutomaticOffer: { id: string; nameAr: string; discountPiasters: number } | null;
  requestedAppliedCoupon: { code: string; discountPiasters: number } | null;
  lines: OnlineOrderLineDto[];
  contactAttempts: OnlineOrderContactAttemptDto[];
  agreedRevision: OnlineOrderAgreedRevisionDto | null;
  confirmedQuote: OnlineOrderAgreementQuoteDto | null;
  confirmedByStaffId: string | null;
  confirmedAt: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  deliveryFailedAt: string | null;
  cancelledByStaffId: string | null;
  cancelledAt: string | null;
  cancellationReason: string | null;
  preShipmentStockDisposition: "awaiting_inspection" | "released" | null;
  lifecycle: OnlineOrderLifecycleEventDto[];
  failedReturnInspections: OnlineOrderFailedReturnInspectionDto[];
  actionEligibility: OnlineOrderActionEligibilityDto;
  submittedAt: string;
};

export type OnlineOrderMutationResponseDto = {
  created: boolean;
  result: OnlineOrderDto;
};

export type CompletedOnlineOrderDto = {
  orderId: string;
  reference: string;
  deliveredAt: string;
  finalTotalPiasters: number;
  confirmedQuote: OnlineOrderAgreementQuoteDto;
};

export type SizeDto = {
  id: string;
  nameAr: string;
};

export type ColorDto = {
  id: string;
  nameAr: string;
};

export type ManagerVariantDto = {
  id: string;
  size: SizeDto;
  color: ColorDto;
  onlineVisible: boolean;
  sellingPricePiastersOverride: number | null;
  sellingPricePiasters: number;
};

export type ManagerProductDto = {
  id: string;
  editRevision: number;
  code: string;
  nameAr: string;
  descriptionAr: string;
  category: CategoryDto;
  defaultSellingPricePiasters: number;
  minimumSellingPricePiasters: number | null;
  operationalVariantId: string;
  publication: PublicationStatus;
  imageRefs: string[];
  sizeGuideAr: string | null;
  variants: ManagerVariantDto[];
  changedByStaffId: string | null;
  changedAt: string;
};

export type UploadedProductMediaDto = {
  ref: string;
  contentType: "image/jpeg" | "image/png" | "image/webp";
  byteLength: number;
};

export type {
  PublicCatalogBrowseDto,
  PublicProductAvailability,
  PublicProductDto,
  PublicProductPublication,
  PublicProductSummaryDto,
  PublicProductVariantDto,
  PublicStorefrontContactsDto,
} from "./public.ts";

export type StorefrontContactsDto = import("./public.ts").PublicStorefrontContactsDto & {
  changedByStaffId: string | null;
  changedAt: string | null;
};

export type CashierVariantDto = {
  id: string;
  size: SizeDto;
  color: ColorDto;
  sellingPricePiasters: number;
  availableQuantity: number;
};

export type CashierProductLookupDto = {
  id: string;
  categoryId?: string;
  categoryNameAr?: string;
  code: string;
  nameAr: string;
  descriptionAr: string;
  sellingPricePiasters: number;
  minimumSellingPricePiasters: number | null;
  operationalVariantId: string;
  availableQuantity: number;
  variants: CashierVariantDto[];
};

export type VariantIdentityDto = {
  id: string;
  purpose: "website_option" | "operational";
  product: {
    id: string;
    code: string;
    nameAr: string;
  };
  size: SizeDto;
  color: ColorDto;
};

export type ReceiptLineDto = {
  id: string;
  variantId: string;
  quantity: number;
  unitCostPiasters: number;
  effectiveQuantity: number;
  effectiveUnitCostPiasters: number;
  remainingQuantity: number;
  allocatedQuantity: number;
  batchId: string;
  variant: VariantIdentityDto;
};

export type ReceiptCorrectionLineDto = {
  lineId: string;
  originalQuantity: number;
  originalUnitCostPiasters: number;
  previousQuantity: number;
  previousUnitCostPiasters: number;
  effectiveQuantity: number;
  effectiveUnitCostPiasters: number;
  quantityDelta: number;
  unitCostDeltaPiasters: number;
};

export type ReceiptCorrectionDto = {
  id: string;
  operationId: string;
  revision: number;
  reason: string;
  changedByStaffId: string;
  changedByDisplayName: string;
  changedAt: string;
  lines: ReceiptCorrectionLineDto[];
};

export type ReceiptDto = {
  id: string;
  operationId: string;
  branchId: string;
  supplierId: string | null;
  supplierNameAr: string | null;
  receiptDate: string;
  receivedByStaffId: string;
  recordedAt: string;
  correctionRevision: number;
  corrections: ReceiptCorrectionDto[];
  lines: ReceiptLineDto[];
};

export type SupplierDto = {
  id: string;
  nameAr: string;
};

export type SupplierPurchaseDto = {
  receiptId: string;
  supplierId: string | null;
  supplierNameAr: string | null;
  receiptDate: string;
  branchId: string;
  totalCostPiasters: number;
  products: Array<{ nameAr: string; quantity: number; unitCostPiasters: number }>;
};

export type StockLocationDto = {
  id: string;
  code: string;
  nameAr: string;
  kind: "retail" | "warehouse";
};

/** Manager stock visibility. Quantities only; purchase cost stays off this read. */
export type ProductLocationQuantityDto = {
  branchId: string;
  code: string;
  nameAr: string;
  kind: "retail" | "warehouse";
  quantity: number;
};

export type ProductLocationStockDto = {
  productId: string;
  code: string;
  nameAr: string;
  locations: ProductLocationQuantityDto[];
};

export type StockTransferDto = {
  id: string;
  operationId: string;
  sourceBranchId: string;
  destinationBranchId: string;
  productId: string;
  quantity: number;
  recordedAt: string;
  created: boolean;
};

export type CustomerSummaryDto = {
  id: string;
  normalizedPhone: string;
  displayName: string;
};

export type CustomerListDto = {
  customers: CustomerSummaryDto[];
  nextCursor: string | null;
};

export type CustomerPurchaseProductDto = {
  nameAr: string;
  optionText: string | null;
  quantity: number;
};

export type CustomerPurchaseDto = {
  channel: "physical" | "online";
  sourceId: string;
  reference: string;
  paidAt: string;
  products: CustomerPurchaseProductDto[];
};

export type CustomerHistoryDto = {
  customer: CustomerSummaryDto;
  period: "month" | "year";
  from: string;
  to: string;
  purchaseCount: number;
  purchases: CustomerPurchaseDto[];
};

export type InventoryBatchDto = {
  id: string;
  variantId: string;
  branchBalances: Array<{ branchId: string; availableQuantity: number }>;
  receivedQuantity: number;
  effectiveReceivedQuantity: number;
  remainingQuantity: number;
  unitCostPiasters: number;
  effectiveUnitCostPiasters: number;
  recordedAt: string;
  receiptId: string;
  receiptDate: string;
  variant: VariantIdentityDto;
};

export type LowStockVariantDto = {
  branchId: string;
  variantId: string;
  availableQuantity: number;
  threshold: number;
  thresholdSource: "global" | "variant";
  variant: VariantIdentityDto;
};

export type InventorySettingsDto = {
  lowStockThreshold: number;
};

export type VariantLowStockDto = {
  variantId: string;
  lowStockThreshold: number | null;
  updatedByStaffId: string | null;
  updatedAt: string;
};

export type CountCoordinationDeviceDto = {
  deviceId: string;
  knownSnapshotId: string;
  knownSnapshotAt: string;
  knownStockVersion: number | null;
  acknowledgedSnapshotId: string | null;
  acknowledgedAt: string | null;
  acknowledgedStockVersion: number | null;
};

export type CountCoordinationDto = {
  id: string;
  operationId: string;
  status: "active" | "completed" | "cancelled" | "expired";
  boundaryStockVersion: number;
  boundaryAt: string;
  expiresAt: string;
  startedBy: StaffSummaryDto;
  finishedBy: StaffSummaryDto | null;
  finishedAt: string | null;
  devices: CountCoordinationDeviceDto[];
};

export type StockPauseDto = {
  coordinationId: string;
  boundaryStockVersion: number;
  boundaryAt: string;
  expiresAt: string;
};

export type CountCoordinationAcknowledgementDto = {
  coordinationId: string;
  deviceId: string;
  snapshotId: string;
  acknowledgedAt: string;
  acknowledgedStockVersion: number;
};

export type StockCorrectionBatchEffectDto = {
  batchId: string;
  direction: "restore" | "deduct";
  quantity: number;
  unitCostPiasters: number;
  effectiveUnitCostPiasters: number;
};

export type StockCorrectionDto = {
  id: string;
  branchId: string;
  operationId: string;
  coordinationId: string;
  variantId: string;
  variant: VariantIdentityDto;
  previousAvailableQuantity: number;
  correctedAvailableQuantity: number;
  quantityDelta: number;
  reason: string;
  positiveSourceBatchId: string | null;
  changedBy: StaffSummaryDto;
  changedAt: string;
  boundaryStockVersion: number;
  coordinationBoundaryAt: string;
  boundaryAt: string;
  devices: CountCoordinationDeviceDto[];
  batches: StockCorrectionBatchEffectDto[];
};

export type StockReconciliationDto = {
  id: string;
  branchId: string;
  operationId: string;
  correctionId: string;
  saleId: string;
  variantId: string;
  resolution: "included_in_count" | "allocate_missing_source";
  quantity: number;
  previousAvailableQuantity: number;
  resultingAvailableQuantity: number;
  resolvedBy: StaffSummaryDto;
  resolvedAt: string;
  batches: Array<Omit<StockCorrectionBatchEffectDto, "direction"> & { direction: "restore" | "allocate" }>;
};

export type StockReconciliationCaseDto = {
  correctionId: string;
  branchId: string;
  saleId: string;
  saleOperationId: string;
  variantId: string;
  deviceId: string;
  sourceSnapshotId: string;
  sourceSnapshotIssuedAt: string;
  occurredAt: string;
  recordedAt: string;
  boundaryAt: string;
  timing: "before_count" | "after_count";
  soldQuantity: number;
  allocatedQuantity: number;
  unallocatedQuantity: number;
  costsIncomplete: boolean;
  alreadyCountedQuantity: number;
  maximumCountedQuantity: number;
};

export type FifoBatchRef = {
  batchId: string;
  variantId: string;
  remainingQuantity: number;
  unitCostPiasters: number;
  recordedAt: string;
};

export type SaleUnitDto = {
  unitIndex: number;
  quantity: number;
  listedPiasters: number;
  discountPiasters: number;
  paidPiasters: number;
  automaticOfferDiscountPiasters?: number;
  couponDiscountPiasters?: number;
  employeeDiscountPiasters?: number;
};

export type SaleLineDto = {
  id: string;
  variantId: string;
  quantity: number;
  listedUnitPricePiasters: number;
  originalPiasters: number;
  discountPiasters: number;
  paidPiasters: number;
  automaticOfferDiscountPiasters?: number;
  couponDiscountPiasters?: number;
  employeeDiscountPiasters?: number;
  allocatedQuantity: number;
  unallocatedQuantity: number;
  units: SaleUnitDto[];
  variant: VariantIdentityDto;
};

export type SaleDiscrepancyDto = {
  unallocatedQuantity: number;
  messageAr: string;
};

export type CouponUsageDiscrepancyDto = {
  couponId: string;
  couponCode: string;
  couponDiscountPiasters: number;
  usageLimit: number;
  centralUsedCount: number;
  detectedAt: string;
  messageAr: string;
};

export type PosPriceSnapshotDto = {
  snapshotId: string;
  pricingVersion?: 1;
  staffId: string;
  branch: BranchDto;
  deviceId: string;
  issuedAt: string;
  stockVersion: number;
  stockPause: StockPauseDto | null;
  restoreGeneration: number;
  restorePause: RestorePauseDto | null;
  includedOperationIds: string[];
  includedOperations: CompletedOperationProofDto[];
  deferredCompletionProofs: CompletedOperationProofDto[];
  couponAccountedOperations: CouponUsageProofDto[];
  products: CashierProductLookupDto[];
  automaticOffers: AutomaticOfferDto[];
  coupons: CouponDto[];
  /** Present only when this snapshot requested a till receipt registration. */
  receiptRegistration?: {
    registrationId: string;
    deviceId: string;
    prefix: string;
  };
};

export type CouponUsageProofDto = {
  couponId: string;
  sourceType: "physical_sale";
  sourceId: string;
  operationId: string;
  payloadFingerprint: string;
};

export type StockAvailabilityDto = {
  variantId: string;
  availableQuantity: number;
};

export type CompletedOperationProofDto = {
  operationId: string;
  saleId: string;
  contentDigest: string;
};

export type SaleAcknowledgementDto = {
  branchId?: string;
  acknowledgedOperationIds: string[];
  stockVersion: number;
  includedOperationIds: string[];
  includedOperations: CompletedOperationProofDto[];
  availability: StockAvailabilityDto[];
};

export type SalePaymentDto = {
  method: "cash" | "online" | "split";
  cashPiasters: number;
  onlinePiasters: number;
};

/** Optional staff receipt claim carried beside a sale write. It is not a financial fact. */
export type SaleReceiptClaimInput = {
  registrationId?: string;
  deviceId?: string;
  prefix?: string;
  sequence?: string;
  reference?: string;
};

export type SaleDto = {
  id: string;
  reference: string | null;
  /** Stored customer receipt text. Omitted when the sale has no receipt identity. */
  receiptReference?: string;
  /** True when numbering is a conflict or a later claim disagreed with an assigned number. */
  receiptNumberingConflict?: true;
  operationId: string;
  branch: BranchDto;
  soldByStaffId: string;
  soldByDisplayName: string;
  occurredAt: string;
  recordedAt: string | null;
  customerName: string | null;
  customerPhone: string | null;
  originalTotalPiasters: number;
  automaticOfferDiscountPiasters: number;
  appliedAutomaticOffer: AppliedAutomaticOfferDto | null;
  couponDiscountPiasters: number;
  appliedCoupon: AppliedCouponDto | null;
  employeeDiscountPiasters: number;
  discountReason: string | null;
  discountedByStaffId: string | null;
  finalTotalPiasters: number;
  exchangeCreditAppliedPiasters: number;
  cashReceivedPiasters: number;
  payment: SalePaymentDto;
  physicallyCompleted: boolean;
  discrepancy: SaleDiscrepancyDto | null;
  couponUsageDiscrepancy?: CouponUsageDiscrepancyDto | null;
  lines: SaleLineDto[];
};

export type ManagerSaleAllocationDto = {
  batchId: string;
  variantId: string;
  quantity: number;
  unitCostPiasters: number;
  effectiveUnitCostPiasters: number;
};

export type ManagerSaleDto = SaleDto & {
  allocations: ManagerSaleAllocationDto[];
  costsIncomplete: boolean;
  recoveredByStaffId: string | null;
  recoveredAt: string | null;
};

export type ExpenseCategoryDto = {
  id: string;
  nameAr: string;
  active: boolean;
  changedByStaffId: string;
  changedAt: string;
};

export type ExpenseValueDto = {
  amountPiasters: number;
  expenseDate: string;
  category: { id: string; nameAr: string };
  description: string;
};

export type ExpenseChangeDto = {
  id: string;
  operationId: string;
  type: "correction" | "cancellation";
  revision: number;
  reason: string;
  changedByStaffId: string;
  changedByDisplayName: string;
  changedAt: string;
  previous: ExpenseValueDto;
  effective: ExpenseValueDto | null;
};

export type ExpenseDto = {
  id: string;
  operationId: string;
  branch: BranchDto;
  createdByStaffId: string;
  createdByDisplayName: string;
  recordedAt: string;
  revision: number;
  status: "active" | "cancelled";
  original: ExpenseValueDto;
  effective: ExpenseValueDto | null;
  changes: ExpenseChangeDto[];
};

export type ExpenseTotalsDto = {
  totalPiasters: number;
  activeExpenseCount: number;
  byBranch: Array<{
    branch: BranchDto;
    totalPiasters: number;
    activeExpenseCount: number;
  }>;
};

export type ReturnSourceLineDto = {
  sourceLineId: string;
  /** Compatibility alias present only for physical-sale sources. */
  saleLineId?: string;
  variantId: string;
  variant: VariantIdentityDto;
  purchasedQuantity: number;
  returnedQuantity: number;
  remainingQuantity: number;
  paidPiasters: number;
  remainingSuggestedPiasters: number;
  availablePaidRanges: Array<{ quantity: number; paidUnitPiasters: number }>;
};

export type ReturnSourceKeyDto =
  | { kind: "physical_sale"; id: string }
  | { kind: "delivered_online_order"; id: string };

export type ReturnRefundBreakdownDto = {
  merchandisePiasters: number;
  checkoutChargePiasters: number;
  totalPiasters: number;
};

export type ReturnSourcePageDto = {
  items: ReturnSourceDto[];
  nextCursor: string | null;
};

export type ReturnSourceDto = {
  source: ReturnSourceKeyDto;
  /** Compatibility alias present only for physical-sale sources. */
  saleId?: string;
  reference: string;
  receiptReference?: string;
  receiptNumberingConflict?: true;
  channel: "physical" | "online";
  originalBranch: BranchDto | null;
  seller: { staffId: string; displayName: string } | null;
  /** Compatibility aliases present only for physical-sale sources. */
  soldByStaffId?: string;
  soldByDisplayName?: string;
  receivedAt: string;
  returnDeadlineAt: string;
  originalPayment: ReturnRefundBreakdownDto;
  availableCheckoutChargePiasters: number;
  finalTotalPiasters: number;
  customerName: string | null;
  customerPhone: string | null;
  lines: ReturnSourceLineDto[];
};

export type ReturnLineDto = {
  id: string;
  sourceLineId: string;
  /** Compatibility alias present only for physical-sale sources. */
  sourceSaleLineId?: string;
  variantId: string;
  variant: VariantIdentityDto;
  quantity: number;
  sellableQuantity: number;
  unsellableQuantity: number;
  suggestedRefundPiasters: number;
};

export type ReturnBatchRestorationDto = {
  batchId: string;
  variantId: string;
  quantity: number;
  unitCostPiasters: number;
  effectiveUnitCostPiasters: number;
};

export type ReturnRefundEventDto = {
  operationId: string;
  status: "paid";
  amountPiasters: number;
  actorStaffId: string;
  recordedAt: string;
};

export type ReturnExchangeDto = {
  id: string;
  operationId: string;
  replacementSaleId: string;
  replacementMerchandisePiasters: number;
  creditAppliedPiasters: number;
  cashCollectedPiasters: number;
  cashRefund: {
    acceptedStatus: "none" | "owed" | "paid";
    acceptedAmountPiasters: number;
    status: "none" | "owed" | "paid" | "cancelled";
    owedPiasters: number;
    paidPiasters: number;
  };
  allocations: ManagerSaleAllocationDto[];
  completedByStaffId: string;
  completedByDisplayName: string;
  completedAt: string;
};

export type ReturnExchangeQuoteDto = {
  id: string;
  returnId: string;
  returnRevision: number;
  correctionRevision: number;
  settlement: {
    exchangeId: string;
    operationId: string;
    replacementSaleId: string;
    replacementSaleOperationId: string;
  };
  replacementMerchandisePiasters: number;
  creditAvailablePiasters: number;
  creditAppliedPiasters: number;
  cashCollectedPiasters: number;
  cashRefundPiasters: number;
  appliedAutomaticOffer: AppliedAutomaticOfferDto | null;
  lines: Array<{
    variantId: string;
    quantity: number;
    listedUnitPricePiasters: number;
    paidPiasters: number;
  }>;
  quotedAt: string;
};

export type ReturnDto = {
  reason: string | null;
  id: string;
  reference: string;
  operationId: string;
  status: "draft" | "posted";
  revision: number;
  source: ReturnSourceDto;
  handlingBranch: BranchDto;
  suggestedRefund: ReturnRefundBreakdownDto;
  authorizedRefund: ReturnRefundBreakdownDto;
  originalAuthorizedRefund: ReturnRefundBreakdownDto;
  suggestedRefundPiasters: number;
  authorizedRefundPiasters: number;
  originalAuthorizedRefundPiasters: number;
  effectiveStatus: "active" | "cancelled";
  correctionRevision: number;
  createdByStaffId: string;
  createdAt: string;
  updatedByStaffId: string;
  updatedAt: string;
  postedByStaffId: string | null;
  postedAt: string | null;
  lines: ReturnLineDto[];
  restorations: ReturnBatchRestorationDto[];
  exchange: ReturnExchangeDto | null;
  refund: {
    status: "none" | "owed" | "paid" | "overpaid" | "cancelled";
    owedPiasters: number;
    overpaidPiasters: number;
    paidPiasters: number;
    recordedByStaffId: string | null;
    recordedByDisplayName: string | null;
    recordedAt: string | null;
    events: ReturnRefundEventDto[];
  };
};

export type ReturnListItemDto = {
  reason: string | null;
  products: Array<{ nameAr: string; sizeNameAr: string; colorNameAr: string; quantity: number }>;
  id: string;
  reference: string;
  customerName: string | null;
  status: "draft" | "posted";
  revision: number;
  source: ReturnSourceKeyDto;
  /** Compatibility alias present only for physical-sale sources. */
  sourceSaleId?: string;
  sourceReference: string;
  channel: "physical" | "online";
  originalBranch: BranchDto | null;
  handlingBranch: BranchDto;
  authorizedRefund: ReturnRefundBreakdownDto;
  authorizedRefundPiasters: number;
  originalAuthorizedRefundPiasters: number;
  effectiveStatus: "active" | "cancelled";
  correctionRevision: number;
  refundStatus: "none" | "owed" | "paid" | "overpaid" | "cancelled";
  createdAt: string;
  postedAt: string | null;
};

export type ReturnListPageDto = {
  items: ReturnListItemDto[];
  nextCursor: string | null;
};

export type CorrectionCashFactDto = {
  direction: "paid_out" | "recovered";
  amountPiasters: number;
};

export type CorrectionMerchandiseFactDto = {
  lineId: string;
  variantId: string;
  direction: "restore" | "deduct";
  quantity: number;
  batches: Array<{
    batchId: string;
    quantity: number;
    unitCostPiasters: number;
    effectiveUnitCostPiasters: number;
  }>;
};

export type SaleCorrectionLineDto = {
  saleLineId: string;
  variantId: string;
  variant: VariantIdentityDto;
  quantity: number;
  paidPiasters: number;
  paidRanges: Array<{ quantity: number; paidUnitPiasters: number }>;
};

export type ReturnCorrectionLineDto = {
  returnLineId: string;
  sourceLineId: string;
  /** Compatibility alias present only for physical-sale sources. */
  sourceSaleLineId?: string;
  variantId: string;
  variant: VariantIdentityDto;
  quantity: number;
  sellableQuantity: number;
};

export type CorrectionChangeDto = {
  id: string;
  operationId: string;
  type: "correction" | "cancellation";
  revision: number;
  reason: string;
  changedByStaffId: string;
  changedByDisplayName: string;
  changedAt: string;
  effectiveTotalPiasters: number | null;
  merchandise: CorrectionMerchandiseFactDto[];
  cash: CorrectionCashFactDto | null;
};

export type SaleCorrectionDetailDto = {
  targetType: "sale";
  id: string;
  reference: string;
  revision: number;
  status: "active" | "cancelled";
  original: { finalTotalPiasters: number; lines: SaleCorrectionLineDto[] };
  effective: { finalTotalPiasters: number; lines: SaleCorrectionLineDto[] } | null;
  relationships: {
    returns: Array<{ id: string; status: "draft" | "posted"; effectiveStatus: "active" | "cancelled"; refundPaidPiasters: number }>;
  };
  actual: {
    originalCashReceivedPiasters: number;
    correctionCashPaidOutPiasters: number;
    correctionCashRecoveredPiasters: number;
    netCashReceivedPiasters: number;
    merchandiseRestoredQuantity: number;
    merchandiseDeductedQuantity: number;
  };
  changes: CorrectionChangeDto[];
};

export type ReturnCorrectionDetailDto = {
  targetType: "return";
  id: string;
  reference: string;
  source: ReturnSourceKeyDto;
  /** Compatibility alias present only for physical-sale sources. */
  sourceSaleId?: string;
  revision: number;
  status: "active" | "cancelled";
  original: {
    authorizedRefund: ReturnRefundBreakdownDto;
    authorizedRefundPiasters: number;
    paidPiasters: number;
    lines: ReturnCorrectionLineDto[];
  };
  effective: {
    authorizedRefund: ReturnRefundBreakdownDto;
    authorizedRefundPiasters: number;
    paidPiasters: number;
    lines: ReturnCorrectionLineDto[];
  } | null;
  actual: {
    originalRefundPaidPiasters: number;
    exchangeCreditAppliedPiasters: number;
    correctionCashPaidOutPiasters: number;
    correctionCashRecoveredPiasters: number;
    netRefundPaidPiasters: number;
    merchandiseRestoredQuantity: number;
    merchandiseDeductedQuantity: number;
  };
  changes: CorrectionChangeDto[];
};

export type StaffChangeDto = {
  operation: "provision" | "reset_password" | "disable" | "replace_grants";
  actorStaffId: string | null;
  occurredAt: string;
};

export type StaffAccountDto = StaffSummaryDto & {
  grants: Array<StaffGrantDto & { branch: BranchDto }>;
  changedByStaffId: string | null;
  changedAt: string;
  changes: StaffChangeDto[];
};

export type OpeningImportFileName = "catalog.csv" | "opening-stock.csv" | "configuration.csv";

export type OpeningImportLineErrorDto = {
  file: OpeningImportFileName;
  line: number;
  column: string | null;
  code: string;
  messageAr: string;
};

export type OpeningImportCountsDto = {
  categories: number;
  sizes: number;
  colors: number;
  products: number;
  variants: number;
  batches: number;
  openingQuantity: number;
  expenseCategories: number;
  deliveryAreas: number;
  automaticOffers: number;
  coupons: number;
};

export type OpeningImportBatchPreviewDto = {
  key: string;
  branchCode: string;
  variantKey: string;
  quantity: number;
  unitCostPiasters: number;
  receiptDate: string;
  batchOrder: number;
};

export type OpeningImportConfigurationPreviewDto = {
  recordType: string;
  key: string;
  labelAr: string;
  proposedValue: string;
  currentValue: string | null;
};

export type OpeningImportCatalogPreviewDto = {
  categories: Array<{ key: string; nameAr: string; parentKey: string | null }>;
  sizes: Array<{ key: string; nameAr: string }>;
  colors: Array<{ key: string; nameAr: string }>;
  products: Array<{ key: string; code: string; nameAr: string; descriptionAr: string; categoryKey: string; defaultSellingPricePiasters: number; publication: PublicationStatus; imageRefs: string[]; sizeGuideAr: string | null }>;
  variants: Array<{ key: string; productKey: string; sizeKey: string; colorKey: string; sellingPricePiastersOverride: number | null }>;
};

export type OpeningImportConfigurationDetailsDto = {
  inventoryDefaultThreshold: number | null;
  variantThresholds: Array<{ key: string; variantKey: string; threshold: number }>;
  expenseCategories: Array<{ key: string; nameAr: string; active: boolean }>;
  deliveryAreas: Array<{ key: string; nameAr: string; feePiasters: number; active: boolean }>;
  contacts: { whatsappUrl: string | null; facebookUrl: string | null; instagramUrl: string | null; tiktokUrl: string | null } | null;
  onlineOrderSettings: { unreachableWaitHours: number; minimumContactAttempts: number } | null;
  offers: Array<{
    key: string; nameAr: string; discountType: AutomaticOfferDiscountType;
    percentageBasisPoints: number | null; fixedDiscountPiasters: number | null; bundlePricePiasters: number | null;
    bundleItems: Array<{ variantKey: string; requiredQuantity: number }>;
    buyQuantity: number | null; rewardQuantity: number | null; rewardPercentageBasisPoints: number | null;
    productKeys: string[]; categoryKeys: string[]; buyProductKeys: string[]; buyCategoryKeys: string[];
    rewardProductKeys: string[]; rewardCategoryKeys: string[];
    startsOn: string; endsOn: string; active: boolean; allowCoupon: boolean;
  }>;
  coupons: Array<{
    key: string; code: string; discountType: CouponDiscountType; percentageBasisPoints: number | null;
    fixedDiscountPiasters: number | null; startsOn: string; endsOn: string; active: boolean;
    allowAutomaticOffer: boolean; usageLimit: number; productKeys: string[]; categoryKeys: string[];
  }>;
};

export type OpeningImportPreviewDto = {
  id: string;
  operationId: string;
  status: "invalid" | "ready" | "accepted";
  inputFingerprint: string;
  previewFingerprint: string;
  counts: OpeningImportCountsDto;
  catalog: OpeningImportCatalogPreviewDto;
  batches: OpeningImportBatchPreviewDto[];
  configuration: OpeningImportConfigurationPreviewDto[];
  configurationDetails: OpeningImportConfigurationDetailsDto;
  errors: OpeningImportLineErrorDto[];
  createdAt: string;
  acceptedAt: string | null;
};

export type OpeningImportFilesDto = {
  catalog: string;
  stock: string;
  configuration: string;
};

export type OpeningImportPreviewRequest = {
  operationId: string;
  files: OpeningImportFilesDto;
};

export type OpeningImportAcceptRequest = {
  operationId: string;
  previewFingerprint: string;
};

export const BACKUP_SECTION_NAMES = [
  "identity",
  "catalog",
  "inventory",
  "receiving",
  "sales",
  "expenses",
  "pricing",
  "returns",
  "corrections",
  "online_orders",
  "storefront_configuration",
  "opening_import",
  "analytics",
] as const;

export type BackupSectionName = (typeof BACKUP_SECTION_NAMES)[number];

export type BackupCreateRequest = {
  password: string;
};

export type BackupKnownUnsynchronizedTillDto = {
  deviceId: string;
  staffId: string;
  latestSnapshotId: string;
  latestSnapshotAt: string;
  stockVersion: string | null;
  pendingOperationIds: string[];
  pendingOperationCount: number;
};

export type BackupReadinessDto = {
  knownUnsynchronizedTills: BackupKnownUnsynchronizedTillDto[];
  knownUnsynchronizedTillCount: number;
  includesUnsentBrowserRecords: false;
  imageBinariesIncluded: false;
  imageReferencesPreserved: true;
};

export type BackupTableSnapshot = {
  tableName: string;
  rows: Array<Record<string, unknown>>;
};

export type BackupSectionCounts = Record<BackupSectionName, number>;

export type RestoreStatus = "staged" | "paused" | "ready" | "activated" | "cancelled";

export type RestorePauseDto = {
  previewId: string;
  generation: number;
  pausedAt: string;
};

export type RestoreDeviceDto = {
  deviceId: string;
  staffId: string;
  knownSnapshotId: string;
  knownSnapshotAt: string;
  knownStockVersion: string | null;
  knownRestoreGeneration: number;
  pendingOperationIds: string[];
  custodiedOperationIds: string[];
  synchronizationComplete: boolean;
  acknowledgedSnapshotId: string | null;
  acknowledgedAt: string | null;
};

export type RestoreDifferenceDto = {
  section: BackupSectionName;
  archivedRecordCount: number;
  liveRecordCount: number;
  // Rows the activated database will hold after archive-only rows are added to the live rows.
  restoredRecordCount: number;
  archiveOnlyRecordCount: number;
  liveOnlyRecordCount: number;
  // Same stable key with different values on both sides; any conflict blocks activation.
  conflictingRecordCount: number;
  difference: number;
};

export type RestorePreviewDto = {
  id: string;
  resetSalesAndOrders?: true;
  operationId: string;
  status: RestoreStatus;
  backupId: string;
  archiveSha256: string;
  archiveSchemaVersion: string;
  sourceGeneration: number | null;
  expectedGeneration: number;
  previewFingerprint: string | null;
  totalRecordCount: number;
  differences: RestoreDifferenceDto[];
  blockingReasons: string[];
  devices: RestoreDeviceDto[];
  preRestoreBackupId: string | null;
  preRestoreArchiveSha256: string | null;
  preRestoreDownloadAcknowledgedAt: string | null;
  createdByStaffId: string;
  createdAt: string;
  pausedAt: string | null;
  activatedAt: string | null;
};

export type RestoreStateDto = {
  currentGeneration: number;
  canResetSalesAndOrders?: boolean;
  pause: RestorePauseDto | null;
};

export type RestoreDeferredSaleDto = {
  operationId: string;
  saleId: string;
  sourceGeneration: number;
  currentGeneration: number;
  sourceDeviceId: string | null;
  originalStaffId: string;
  branchId: string;
  occurredAt: string;
  retainedAt: string;
  status: "pending" | "reconciled";
  recoveryPayload: Record<string, unknown>;
};

export type RestorePreviewRequest = {
  operationId: string;
  archiveBase64: string;
  archivePassword: string;
  preRestoreBackupPassword: string;
};

export type SalesResetPreviewRequest = Pick<RestorePreviewRequest, "operationId" | "preRestoreBackupPassword">;

export type RestoreAcknowledgementRequest = {
  deviceId: string;
  snapshotId: string;
};

export type RestoreConfirmRequest = {
  operationId: string;
  previewFingerprint: string;
};

export type RestoreCheckpointAcknowledgementRequest = { archiveSha256: string };

export type AnalyticsMetricDto = {
  count: number;
  definitionAr: string;
};

export type AnalyticsSummaryDto = {
  period: {
    fromCairoDate: string;
    toCairoDateInclusive: string;
  };
  metrics: {
    visits: AnalyticsMetricDto;
    productViews: AnalyticsMetricDto;
    successfulCartAdditions: AnalyticsMetricDto;
    acceptedOrderSubmissions: AnalyticsMetricDto;
    completedOnlineSales: AnalyticsMetricDto;
  };
};

export type ManagementReportPeriodDto = {
  kind: "today" | "day" | "month";
  labelAr: string;
  fromCairoDate: string;
  toCairoDateInclusive: string;
};

export type ManagementReportFiltersDto = {
  branchId: string | null;
  channel: "all" | "physical" | "online";
  employeeId: string | null;
};

export type ReportCompletedSaleLineDto = {
  sourceLineId: string;
  variantId: string;
  productId: string;
  productCode: string;
  productNameAr: string;
  variant: VariantIdentityDto;
  quantity: number;
  paidPiasters: number;
};

export type ReportCompletedSaleDto = {
  source: {
    kind: "physical_sale" | "delivered_online_order";
    id: string;
    reference: string;
  };
  channel: "physical" | "online";
  occurredAt: string;
  branch: BranchDto | null;
  employee: { staffId: string; displayName: string } | null;
  effectiveStatus: "active" | "cancelled";
  correctionRevision: number;
  corrections: Array<{
    id: string;
    type: "correction" | "cancellation";
    revision: number;
    reason: string;
    changedByStaffId: string;
    changedByDisplayName: string;
    changedAt: string;
  }>;
  accepted: {
    originalPiasters: number;
    automaticOfferDiscountPiasters: number;
    couponDiscountPiasters: number;
    employeeDiscountPiasters: number;
    employeeDiscountedByStaffId: string | null;
    employeeDiscountReason: string | null;
  };
  effectiveMerchandisePiasters: number;
  deliveryChargePiasters: number;
  effectiveFinalPiasters: number;
  knownCostPiasters: number;
  unresolvedCostQuantity: number;
  costsIncomplete: boolean;
  lines: ReportCompletedSaleLineDto[];
};

export type ReportRefundDto = {
  reference: string;
  returnId: string;
  postedAt: string;
  source: ReturnSourceKeyDto;
  channel: "physical" | "online";
  originalBranchId: string | null;
  handlingBranchId: string;
  effectiveStatus: "active" | "cancelled";
  correctionRevision: number;
  corrections: Array<{
    id: string;
    type: "correction" | "cancellation";
    revision: number;
    reason: string;
    changedByStaffId: string;
    changedByDisplayName: string;
    changedAt: string;
  }>;
  authorizedRefund: ReturnRefundBreakdownDto;
  sellableRestoredCostPiasters: number;
  actualRefundPaidPiasters: number;
  cashRefundStatus: "none" | "owed" | "paid" | "overpaid" | "cancelled";
  cashRefundOwedPiasters: number;
  refundCashEvents: Array<{
    direction: "paid_out" | "recovered";
    amountPiasters: number;
    recordedAt: string;
  }>;
  exchange: {
    replacementSaleId: string;
    replacementMerchandisePiasters: number;
    creditAppliedPiasters: number;
    cashCollectedPiasters: number;
    cashRefundPaidPiasters: number;
    cashRefundOwedPiasters: number;
  } | null;
};

export type ReportPurchaseReceiptDto = {
  receiptId: string;
  receiptDate: string;
  receivedByStaffId: string;
  effectiveQuantity: number;
  effectiveCostPiasters: number;
  lines: Array<{
    lineId: string;
    variant: VariantIdentityDto;
    effectiveQuantity: number;
    effectiveUnitCostPiasters: number;
    effectiveCostPiasters: number;
  }>;
  corrections: Array<{
    id: string;
    revision: number;
    reason: string;
    changedByStaffId: string;
    changedByDisplayName: string;
    changedAt: string;
  }>;
};

export type ReportExpenseDto = {
  expenseId: string;
  branch: BranchDto;
  createdByStaffId: string;
  createdByDisplayName: string;
  expenseDate: string;
  amountPiasters: number;
  categoryNameAr: string;
  description: string;
  effectiveStatus: "active" | "cancelled";
  correctionRevision: number;
  corrections: Array<{
    id: string;
    type: "correction" | "cancellation";
    revision: number;
    reason: string;
    changedByStaffId: string;
    changedByDisplayName: string;
    changedAt: string;
  }>;
};

export type ReportBestSellerDto = {
  productId: string;
  productCode: string;
  productNameAr: string;
  grossEffectiveSoldQuantity: number;
  returnedQuantity: number;
};

export type ReportChannelBreakdownDto = {
  channel: "physical" | "online";
  completedCount: number;
  grossFinalSalesPiasters: number;
  grossMerchandiseSalesPiasters: number;
  merchandiseRefundPiasters: number;
  netMerchandiseSalesPiasters: number;
  knownNetMerchandiseCostPiasters: number;
  grossProfitPiasters: number | null;
  costsIncomplete: boolean;
};

export type ReportBranchBreakdownDto = Omit<ReportChannelBreakdownDto, "channel"> & {
  branch: BranchDto;
  effectiveExpensesPiasters: number;
  operatingProfitPiasters: number | null;
};

export type ReportEmployeeBreakdownDto = {
  staffId: string;
  displayName: string;
  completedCount: number;
  grossFinalSalesPiasters: number;
  grossMerchandiseSalesPiasters: number;
  employeeDiscountPiasters: number;
  merchandiseRefundPiasters: number;
  effectiveExpensesPiasters: number;
};

export type SalesReportPeriod = "today" | "week" | "month" | "year" | "custom";

export type SalesReportQuery = { branchId?: string } & (
  | { period: Exclude<SalesReportPeriod, "custom"> }
  | { period: "custom"; from: string; to: string }
);

export type SalesReportOverviewDto = {
  period: { kind: SalesReportPeriod; from: string; to: string };
  scope: { branchId: string | null; branches: BranchDto[]; canChooseAll: boolean };
  netSalesPiasters: number;
  transactions: number;
  refundsPiasters: number;
  unitsSold: number;
  chart: Array<{ key: string; label: string; netSalesPiasters: number }>;
  branchSales: Array<{ id: string; name: string; transactions: number; netSalesPiasters: number }>;
  products: Array<{ id: string; name: string; units: number; netSalesPiasters: number | null }>;
  lowStockCount: number;
};

export type ManagementReportDto = {
  period: ManagementReportPeriodDto;
  filters: ManagementReportFiltersDto;
  pageInfo: {
    page: number;
    pageSize: number;
    totalCompletedSales: number;
    totalRefunds: number;
    totalPurchases: number;
    totalOpeningReceipts: number;
    totalExpenses: number;
    hasMore: boolean;
  };
  summary: {
    completedCount: number;
    grossFinalSalesPiasters: number;
    grossMerchandiseSalesPiasters: number;
    deliveryChargesPiasters: number;
    merchandiseRefundPiasters: number;
    checkoutChargeRefundPiasters: number;
    netFinalSalesPiasters: number;
    netMerchandiseSalesPiasters: number;
    knownNetMerchandiseCostPiasters: number;
    merchandiseGrossProfitPiasters: number | null;
    effectiveExpensesPiasters: number;
    operatingProfitPiasters: number | null;
    purchaseCostPiasters: number;
    openingStockCostPiasters: number;
    costsIncomplete: boolean;
    unresolvedCostQuantity: number;
  };
  byChannel: ReportChannelBreakdownDto[];
  byBranch: ReportBranchBreakdownDto[];
  byEmployee: ReportEmployeeBreakdownDto[];
  completedSales: ReportCompletedSaleDto[];
  refunds: ReportRefundDto[];
  purchases: { totalPiasters: number; receipts: ReportPurchaseReceiptDto[] };
  openingStock: { totalPiasters: number; receipts: ReportPurchaseReceiptDto[] };
  expenses: { totalPiasters: number; items: ReportExpenseDto[] };
  bestSellers: ReportBestSellerDto[];
  inventory: {
    availableQuantity: number;
    availableValuePiasters: number;
    protectedQuantity: number;
    protectedValuePiasters: number;
    unresolvedCostQuantity: number;
    costsIncomplete: boolean;
  };
  onlineOrderOperations: {
    pendingCount: number;
    confirmedCount: number;
    shippedCount: number;
    deliveryFailedCount: number;
  };
  lowStock: LowStockVariantDto[];
};

export type ApiErrorCode =
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "VALIDATION"
  | "DUPLICATE_LOGIN_NAME"
  | "DUPLICATE_PRODUCT_CODE"
  | "BRANCH_NOT_AUTHORIZED"
  | "INVALID_RECOVERY"
  | "NOT_FOUND"
  | "ORIGIN_DENIED"
  | "CONFLICT"
  | "STOCK_MUTATION_PAUSED"
  | "COORDINATION_STALE"
  | "OPERATION_CONFLICT"
  | "OPENING_IMPORT_STALE"
  | "RESTORE_PAUSED"
  | "RESTORE_STALE"
  | "SALE_RETAINED_FOR_RESTORE"
  | "PUBLIC_ORDERING_DISABLED"
  | "RATE_LIMITED"
  | "VARIANT_REFERENCED";

export type ApiErrorBody = {
  error: {
    code: ApiErrorCode;
    messageAr: string;
  };
};

export const BRANCH_NAMES_AR: Record<BranchCode, string> = {
  abshway: "أبشواي",
  fayoum: "الفيوم",
};
