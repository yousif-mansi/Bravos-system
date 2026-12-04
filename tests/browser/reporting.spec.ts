import { expect, test, type Locator, type Page } from "@playwright/test";
import type {
  CategoryDto,
  ColorDto,
  ExpenseCategoryDto,
  ExpenseDto,
  ManagementReportDto,
  ManagerProductDto,
  OpeningImportPreviewDto,
  ReceiptDto,
  ReturnDto,
  ReturnSourceDto,
  SaleDto,
  SalesReportOverviewDto,
  SizeDto,
  StaffAccountDto,
  WorkspaceDto,
} from "@bravos/contracts";

const internalOrigin = "http://127.0.0.1:5174";

test("manager filters a connected report and follows its real sale and Return provenance", async ({ page }, testInfo) => {
  const scenarioInstant = new Date();
  const today = cairoDate(scenarioInstant);
  test.skip(
    cairoDate(new Date(scenarioInstant.getTime() + testInfo.timeout + 30_000)) !== today,
    "The connected reporting scenario must stay within one Cairo business day.",
  );
  const suffix = crypto.randomUUID().slice(0, 8);
  const employeeLogin = `report.${suffix}`;
  const employeePassword = `Report-${suffix}-pass`;
  const employeeName = `موظف تقرير ${suffix}`;
  const productCode = `REPORT-${suffix}`;
  const productName = `منتج تقرير ${suffix}`;
  const expenseDescription = `مصروف تقرير ${suffix}`;
  const correctionReason = `تصحيح مصروف التقرير ${suffix}`;
  const discountReason = `خصم تقرير ${suffix}`;

  await signIn(page, "owner", "e2e-owner-pass");
  const workspace = await staffApi<WorkspaceDto>(page, "GET", "/api/internal/workspace");
  expect(workspace.status).toBe(200);
  if (!workspace.body.activeBranch) throw new Error("Expected the manager's selected branch.");
  const branchId = workspace.body.activeBranch.id;
  const branchName = workspace.body.activeBranch.nameAr;

  const employee = await staffApi<StaffAccountDto>(page, "POST", "/api/internal/staff", {
    loginName: employeeLogin,
    displayName: employeeName,
    password: employeePassword,
    grants: [{ branchId, cashier: true, orderRepresentative: false }],
  });
  expect(employee.status).toBe(201);

  const category = await staffApi<CategoryDto>(page, "POST", "/api/internal/catalog/categories", { nameAr: `تقارير ${suffix}` });
  const size = await staffApi<SizeDto>(page, "POST", "/api/internal/catalog/sizes", { nameAr: `مقاس ${suffix}` });
  const firstColor = await staffApi<ColorDto>(page, "POST", "/api/internal/catalog/colors", { nameAr: `أول ${suffix}` });
  const secondColor = await staffApi<ColorDto>(page, "POST", "/api/internal/catalog/colors", { nameAr: `ثان ${suffix}` });
  expect([category.status, size.status, firstColor.status, secondColor.status]).toEqual([201, 201, 201, 201]);

  async function createReportProduct(code: string, nameAr: string, price: number, colorId: string) {
    const product = await staffApi<ManagerProductDto>(page, "POST", "/api/internal/catalog/products", {
      code, nameAr, descriptionAr: "ربط تقرير الإدارة بسجل حقيقي",
      categoryId: category.body.id, defaultSellingPricePiasters: price,
      publication: "hidden", imageRefs: [],
      variants: [{ sizeId: size.body.id, colorId, sellingPricePiastersOverride: null }],
    });
    expect(product.status).toBe(201);
    return product.body;
  }
  const expensive = await createReportProduct(productCode, productName, 30_000, firstColor.body.id);
  const cheaper = await createReportProduct(`${productCode}-LOW`, `${productName} أقل`, 20_000, secondColor.body.id);
  const expensiveVariant = { id: expensive.operationalVariantId };
  const cheaperVariant = { id: cheaper.operationalVariantId };
  const warehouseId = "33333333-3333-4333-8333-333333333333";
  const receipt = await staffApi<ReceiptDto>(page, "POST", "/api/internal/receiving/receipts", {
    operationId: crypto.randomUUID(), branchId: warehouseId, receiptDate: today,
    lines: [
      { productId: expensive.id, quantity: 2, unitCostPiasters: 15_000 },
      { productId: cheaper.id, quantity: 2, unitCostPiasters: 9_000 },
    ],
  });
  expect(receipt.status).toBe(201);
  for (const product of [expensive, cheaper]) {
    const transfer = await staffApi(page, "POST", "/api/internal/inventory/transfers", {
      operationId: crypto.randomUUID(), sourceBranchId: warehouseId,
      destinationBranchId: branchId, productId: product.id, quantity: 2,
    });
    expect(transfer.status).toBe(201);
  }

  const expenseCategory = await staffApi<ExpenseCategoryDto>(page, "POST", "/api/internal/expense-categories", {
    nameAr: `مصروفات تقارير ${suffix}`,
  });
  expect(expenseCategory.status).toBe(201);

  await signOut(page);
  await signIn(page, employeeLogin, employeePassword, branchName);

  const saleId = crypto.randomUUID();
  const sale = await staffApi<SaleDto>(page, "POST", "/api/internal/sales", {
    saleId,
    operationId: crypto.randomUUID(),
    physicallyCompleted: true,
    occurredAt: scenarioInstant.toISOString(),
    employeeDiscountPiasters: 5_000,
    discountReason,
    lines: [
      { variantId: expensiveVariant.id, quantity: 1 },
      { variantId: cheaperVariant.id, quantity: 1 },
    ],
  });
  expect(sale.status).toBe(201);
  if (!sale.body.reference) throw new Error("Expected a readable sale reference.");
  expect(sale.body).toMatchObject({
    id: saleId,
    originalTotalPiasters: 50_000,
    employeeDiscountPiasters: 5_000,
    finalTotalPiasters: 45_000,
  });
  expect(sale.body.lines.map((line) => line.paidPiasters).sort((a, b) => a - b))
    .toEqual([17_500, 27_500]);

  const expense = await staffApi<ExpenseDto>(page, "POST", "/api/internal/expenses", {
    operationId: crypto.randomUUID(),
    amountPiasters: 3_000,
    expenseDate: today,
    categoryId: expenseCategory.body.id,
    description: expenseDescription,
  });
  expect(expense.status).toBe(201);

  await signOut(page);
  await signIn(page, "owner", "e2e-owner-pass", branchName);

  const sources = await staffApi<ReturnSourceDto[]>(page, "GET", `/api/internal/returns/sources?reference=${saleId}`);
  expect(sources.status).toBe(200);
  const source = sources.body.find((candidate) => candidate.saleId === saleId);
  if (!source) throw new Error("Expected the seeded sale in Return source search.");
  const returnedLine = source.lines.find((line) => line.variantId === expensiveVariant.id);
  if (!returnedLine) throw new Error("Expected the seeded high-price sale line.");

  const returnId = crypto.randomUUID();
  const draftedReturn = await staffApi<ReturnDto>(page, "POST", "/api/internal/returns", {
    returnId,
    operationId: crypto.randomUUID(),
    source: { kind: "physical_sale", id: saleId },
    handlingBranchId: branchId,
    authorizedRefund: { merchandisePiasters: 28_000, checkoutChargePiasters: 0 },
    lines: [{ sourceLineId: returnedLine.sourceLineId, quantity: 1, sellableQuantity: 1 }],
  });
  expect(draftedReturn.status).toBe(201);
  const postedReturn = await staffApi<ReturnDto>(page, "POST", `/api/internal/returns/${returnId}/post`, {
    receivedAndInspected: true,
    expectedRevision: draftedReturn.body.revision,
  });
  expect(postedReturn.status).toBe(201);

  const correctedExpense = await staffApi<ExpenseDto>(page, "POST", `/api/internal/expenses/${expense.body.id}/changes`, {
    operationId: crypto.randomUUID(),
    expectedRevision: expense.body.revision,
    type: "correction",
    reason: correctionReason,
    amountPiasters: 2_000,
    expenseDate: today,
    categoryId: expenseCategory.body.id,
    description: expenseDescription,
  });
  expect(correctedExpense.status).toBe(201);

  const reportRequest = page.waitForResponse((response) => {
    const url = new URL(response.url());
    return url.pathname === "/api/internal/reports/overview"
      && url.searchParams.get("period") === "today" && response.status() === 200;
  });
  await page.getByRole("link", { name: "التقارير", exact: true }).click();
  await expect(page.getByRole("heading", { name: "التقارير", exact: true })).toBeVisible();
  const displayed = await (await reportRequest).json() as SalesReportOverviewDto;
  const filters = page.getByRole("region", { name: "فلاتر التقارير" });
  await expect(filters.getByLabel("الفرع")).toHaveValue("");
  await expect(filters.getByRole("button", { name: "اليوم", exact: true })).toHaveAttribute("aria-pressed", "true");

  const legacyReport = await staffApi<ManagementReportDto>(page, "GET",
    `/api/internal/reports/management?period=today&branchId=${branchId}&channel=physical&employeeId=${employee.body.id}&detailPageSize=25`);
  expect(legacyReport.status).toBe(200);
  const report = legacyReport.body;

  expect(report.filters).toEqual({ branchId, channel: "physical", employeeId: employee.body.id });
  expect(report.pageInfo).toMatchObject({
    page: 1,
    pageSize: 25,
    totalCompletedSales: 1,
    totalRefunds: 1,
    totalExpenses: 1,
  });
  expect(report.summary).toMatchObject({
    completedCount: 1,
    grossFinalSalesPiasters: 45_000,
    grossMerchandiseSalesPiasters: 45_000,
    deliveryChargesPiasters: 0,
    merchandiseRefundPiasters: 28_000,
    checkoutChargeRefundPiasters: 0,
    netFinalSalesPiasters: 17_000,
    netMerchandiseSalesPiasters: 17_000,
    knownNetMerchandiseCostPiasters: 9_000,
    merchandiseGrossProfitPiasters: 8_000,
    effectiveExpensesPiasters: 2_000,
    operatingProfitPiasters: 6_000,
    costsIncomplete: false,
    unresolvedCostQuantity: 0,
  });
  expect(report.completedSales.map((row) => row.source.id)).toContain(saleId);
  expect(report.refunds).toEqual(expect.arrayContaining([
    expect.objectContaining({
      returnId,
      cashRefundStatus: "owed",
      cashRefundOwedPiasters: 28_000,
      actualRefundPaidPiasters: 0,
    }),
  ]));
  expect(report.expenses.items).toEqual(expect.arrayContaining([
    expect.objectContaining({ expenseId: expense.body.id, effectiveStatus: "active", amountPiasters: 2_000 }),
  ]));
  expect(report.bestSellers).toEqual(expect.arrayContaining([
    expect.objectContaining({ productCode, grossEffectiveSoldQuantity: 1, returnedQuantity: 1 }),
    expect.objectContaining({ productCode: `${productCode}-LOW`, grossEffectiveSoldQuantity: 1, returnedQuantity: 0 }),
  ]));

  const summary = page.getByTestId("report-summary");
  await expect(summary.locator("dt")).toHaveCount(4);
  const number = new Intl.NumberFormat("ar-EG");
  await expectMetric(summary, "صافي المبيعات", `${number.format(displayed.netSalesPiasters / 100)} ج.م.`);
  await expectMetric(summary, "عمليات البيع", number.format(displayed.transactions));
  await expectMetric(summary, "القطع المباعة", number.format(displayed.unitsSold));
  await expectMetric(summary, "المبالغ المستردة", `${number.format(displayed.refundsPiasters / 100)} ج.م.`);
  await expect(page.locator(".reports-chart-plot")).toHaveCount(1);
  expect(displayed.chart.reduce((sum, point) => sum + point.netSalesPiasters, 0)).toBe(displayed.netSalesPiasters);
  expect(displayed.scope.branches).toHaveLength(2);
  await expect(page.locator(".reports-page table")).toHaveCount(2);
  const branches = page.getByRole("table", { name: "مبيعات الفروع" });
  await expect(branches.getByRole("columnheader")).toHaveCount(3);
  await expect(branches.getByRole("row").filter({ hasText: branchName })).toHaveCount(1);
  const products = page.getByRole("table", { name: "المنتجات الأكثر مبيعًا" });
  await expect(products.getByRole("columnheader")).toHaveCount(3);
  expect(await products.locator("tbody tr").count()).toBeLessThanOrEqual(5);
  await expect(products.getByRole("row").filter({ hasText: productName }).filter({ hasNotText: `${productName} أقل` })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "عرض المخزون" })).toHaveAttribute("href", "/receiving?tab=low-stock");

  for (const width of [1440, 820, 375]) {
    await page.setViewportSize({ width, height: 900 });
    const main = page.locator(".reports-page");
    await expect(main).toHaveAttribute("dir", "rtl");
    expect(await main.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
    const columns = await summary.evaluate((element) => getComputedStyle(element).gridTemplateColumns.split(" ").length);
    expect(columns).toBe(width === 375 ? 2 : 4);
  }

  const branchResponse = page.waitForResponse((response) => {
    const url = new URL(response.url());
    return url.pathname === "/api/internal/reports/overview"
      && url.searchParams.get("branchId") === branchId && response.ok();
  });
  await filters.getByLabel("الفرع").selectOption(branchId);
  const branchReport = await (await branchResponse).json() as SalesReportOverviewDto;
  expect(branchReport.branchSales.map((row) => row.id)).toEqual([branchId]);
  await expect(branches.getByRole("row")).toHaveCount(2);

  const persistedReportIdentifiers = await page.evaluate(async (needles) => {
    const storageText = (storage: Storage) => Array.from(
      { length: storage.length },
      (_, index) => storage.getItem(storage.key(index) ?? "") ?? "",
    ).join("\n");
    const persistedText = [storageText(localStorage), storageText(sessionStorage)];
    for (const cacheName of await caches.keys()) {
      const cache = await caches.open(cacheName);
      for (const request of await cache.keys()) {
        const response = await cache.match(request);
        if (response) persistedText.push(await response.clone().text().catch(() => ""));
      }
    }
    const combined = persistedText.join("\n");
    return needles.filter((needle) => combined.includes(needle));
  }, [saleId, returnId, employee.body.id]);
  expect(persistedReportIdentifiers).toEqual([]);

  let replacementRequestReachedServer = false;
  await page.route("**/api/internal/reports/overview?**", async (route) => {
    const realResponse = await route.fetch();
    expect(realResponse.status()).toBe(200);
    replacementRequestReachedServer = true;
    await route.abort("connectionreset");
  }, { times: 1 });
  await filters.getByRole("button", { name: "الشهر", exact: true }).click();
  await expect.poll(() => replacementRequestReachedServer).toBe(true);
  await expect(page.getByRole("alert")).toContainText("تعذر تحميل التقرير");
  await expect(page.getByTestId("report-summary").locator("dd").first()).toHaveText("—");

  const retryResponse = page.waitForResponse((response) => {
    const url = new URL(response.url());
    return url.pathname === "/api/internal/reports/overview"
      && url.searchParams.get("period") === "month"
      && response.status() === 200;
  });
  await page.getByRole("button", { name: "إعادة المحاولة" }).click();
  const monthResponse = await retryResponse;
  const monthReport = await monthResponse.json() as SalesReportOverviewDto;
  expect(monthReport.period).toMatchObject({ kind: "month", from: `${today.slice(0, 7)}-01` });
  await expect(page.getByTestId("report-summary")).toBeVisible();

  const dayResponse = page.waitForResponse((response) => {
    const url = new URL(response.url());
    return url.pathname === "/api/internal/reports/overview"
      && url.searchParams.get("period") === "custom"
      && url.searchParams.get("from") === today
      && url.searchParams.get("to") === today
      && response.status() === 200;
  });
  await filters.getByRole("button", { name: "فترة مخصصة", exact: true }).click();
  const selectedDayResponse = await dayResponse;
  expect((await selectedDayResponse.json() as SalesReportOverviewDto).period).toEqual({
    kind: "custom", from: today, to: today,
  });
  await expect(filters.getByLabel("من")).toHaveValue(today);
  await expect(filters.getByLabel("إلى")).toHaveValue(today);
  await page.getByRole("link", { name: "عرض المخزون" }).click();
  await expect(page.getByRole("tab", { name: "المخزون المنخفض" })).toHaveAttribute("aria-selected", "true");
  await page.goto(`${internalOrigin}/sales?saleId=${saleId}`);
  const saleRow = page.getByTestId("sale-list").getByRole("row").filter({ hasText: sale.body.reference! });
  await expect(saleRow).toContainText(employeeName);
  await expect(saleRow).toContainText("450 ج.م.");
  await expect(page.getByTestId("sale-details")).toContainText(discountReason);

  await page.goto(`${internalOrigin}/returns?returnId=${returnId}`);
  await expect(page.getByTestId("return-details")).toContainText(sale.body.reference);
  await expect(page.getByTestId("return-details")).toContainText("280 ج.م.");
});

test("cashier cannot discover or request management reporting", async ({ page }) => {
  let browserReportRequests = 0;
  page.on("request", (request) => {
    if (new URL(request.url()).pathname === "/api/internal/reports/overview") browserReportRequests += 1;
  });

  await signIn(page, "cashier", "e2e-cashier-pass");
  await expect(page.getByRole("link", { name: "التقارير" })).toHaveCount(0);
  await page.goto(`${internalOrigin}/reports`);
  await expect(page).toHaveURL(/\/workspace$/);
  await expect(page.getByRole("heading", { name: "مساحة العمل" })).toBeVisible();
  expect(browserReportRequests).toBe(0);

  const forbidden = await page.request.get(`${internalOrigin}/api/internal/reports/management?period=today`, {
    headers: { origin: internalOrigin },
  });
  expect(forbidden.status()).toBe(403);
  expect(await forbidden.json()).toMatchObject({ error: { code: "FORBIDDEN" } });
});

test("manager sees accepted opening stock apart from purchases", async ({ page }) => {
  const today = cairoDate(new Date());
  const suffix = crypto.randomUUID().slice(0, 8);
  const reason = `تصحيح كمية المخزون الافتتاحي ${suffix}`;
  await signIn(page, "owner", "e2e-owner-pass");
  const workspace = await staffApi<WorkspaceDto>(page, "GET", "/api/internal/workspace");
  expect(workspace.status).toBe(200);
  const abshway = workspace.body.authorizedBranches.find((branch) => branch.code === "abshway");
  const fayoum = workspace.body.authorizedBranches.find((branch) => branch.code === "fayoum");
  if (!abshway || !fayoum || !workspace.body.staff) throw new Error("Expected both seeded branches.");
  const baseline = await staffApi<ManagementReportDto>(page, "GET", "/api/internal/reports/management?period=today");
  expect(baseline.status, JSON.stringify(baseline.body)).toBe(200);
  const baselineOpening = baseline.body.summary.openingStockCostPiasters;
  const baselinePurchase = baseline.body.summary.purchaseCostPiasters;

  const operationId = crypto.randomUUID();
  const preview = await staffApi<OpeningImportPreviewDto>(page, "POST", "/api/internal/opening-import/previews", {
    operationId,
    files: {
      catalog: [
        "record_type,key,name_ar,parent_key,product_code,description_ar,category_key,default_price_egp,publication,image_refs,size_guide_ar,product_key,size_key,color_key,price_override_egp",
        `category,shirts-${suffix},قمصان ${suffix},,,,,,,,,,,,`,
        `size,l-${suffix},كبير ${suffix},,,,,,,,,,,,`,
        `color,black-${suffix},أسود ${suffix},,,,,,,,,,,,`,
        `product,osp-${suffix},قميص افتتاح ${suffix},,OS-${suffix},قطن,shirts-${suffix},500.00,hidden,,,,,,`,
        `variant,osv-${suffix},,,,,,,,,,osp-${suffix},l-${suffix},black-${suffix},`,
      ].join("\n"),
      stock: [
        "batch_key,branch_code,variant_key,quantity,unit_cost_egp,receipt_date,batch_order",
        `old-${suffix},abshway,osv-${suffix},2,200.00,2026-08-01,1`,
        `new-${suffix},fayoum,osv-${suffix},3,240.00,2026-09-01,2`,
      ].join("\n"),
      configuration: openingConfiguration(),
    },
  });
  expect(preview.status, JSON.stringify(preview.body)).toBe(201);
  expect(preview.body.status, previewErrorDiagnostics(preview.body)).toBe("ready");
  expect(preview.body.errors, previewErrorDiagnostics(preview.body)).toEqual([]);
  const accepted = await staffApi<OpeningImportPreviewDto>(page, "POST", `/api/internal/opening-import/previews/${preview.body.id}/accept`, {
    operationId,
    previewFingerprint: preview.body.previewFingerprint,
  });
  expect(accepted.status, JSON.stringify(accepted.body)).toBe(201);

  const products = await staffApi<ManagerProductDto[]>(page, "GET", "/api/internal/catalog/products");
  const product = products.body.find((item) => item.code === `OS-${suffix}`);
  const variantId = product?.variants[0]?.id;
  if (!variantId) throw new Error("Expected the opening-import variant.");
  const purchase = await staffApi<ReceiptDto>(page, "POST", "/api/internal/receiving/receipts", {
    operationId: crypto.randomUUID(),
    branchId: abshway.id,
    receiptDate: today,
    lines: [{ variantId, quantity: 1, unitCostPiasters: 7_500 }],
  });
  expect(purchase.status, JSON.stringify(purchase.body)).toBe(201);
  const receipts = await staffApi<ReceiptDto[]>(page, "GET", "/api/internal/receiving/receipts");
  const openingReceipts = receipts.body.filter((receipt) => receipt.operationId === operationId);
  const openingReceipt = openingReceipts.find((receipt) => receipt.branchId === abshway.id);
  const fayoumOpening = openingReceipts.find((receipt) => receipt.branchId === fayoum.id);
  if (!openingReceipt || !fayoumOpening) throw new Error("Expected both opening receipts for this import.");
  const corrected = await staffApi<ReceiptDto>(page, "POST", `/api/internal/receiving/receipts/${openingReceipt.id}/corrections`, {
    operationId: crypto.randomUUID(),
    expectedRevision: 0,
    reason,
    lines: [{ lineId: openingReceipt.lines[0]?.id, quantity: 1, unitCostPiasters: 20_000 }],
  });
  expect(corrected.status, JSON.stringify(corrected.body)).toBe(201);
  expect(corrected.body.lines[0]).toMatchObject({ effectiveQuantity: 1, effectiveUnitCostPiasters: 20_000 });
  const fayoumLine = fayoumOpening.lines[0];
  if (!fayoumLine) throw new Error("Expected the Fayoum opening line.");
  expect(fayoumLine).toMatchObject({ effectiveQuantity: 3, effectiveUnitCostPiasters: 24_000 });
  expect(fayoumLine.effectiveQuantity * fayoumLine.effectiveUnitCostPiasters).toBe(72_000);
  expect(purchase.body.lines[0]).toMatchObject({ effectiveQuantity: 1, effectiveUnitCostPiasters: 7_500 });
  const expectedOpening = baselineOpening + 92_000;
  const expectedPurchase = baselinePurchase + 7_500;
  const linked = await linkedReportReceipts(page, [openingReceipt.id, fayoumOpening.id, purchase.body.id]);
  expect(linked.missing, JSON.stringify({ missing: linked.missing, opening: [...linked.opening.keys()], purchases: [...linked.purchases.keys()] })).toEqual([]);
  expect(linked.opening.get(openingReceipt.id)?.effectiveCostPiasters).toBe(20_000);
  expect(linked.opening.get(fayoumOpening.id)?.effectiveCostPiasters).toBe(72_000);
  expect(linked.purchases.get(purchase.body.id)?.effectiveCostPiasters).toBe(7_500);
  expect(linked.purchases.has(openingReceipt.id)).toBe(false);
  expect(linked.purchases.has(fayoumOpening.id)).toBe(false);
  expect(linked.opening.has(purchase.body.id)).toBe(false);

  const result = await staffApi<ManagementReportDto>(page, "GET", "/api/internal/reports/management?period=today");
  expect(result.status).toBe(200);
  const report = result.body;
  await page.getByRole("link", { name: "التقارير", exact: true }).click();
  expect(report.summary.openingStockCostPiasters).toBe(expectedOpening);
  expect(report.summary.openingStockCostPiasters - baselineOpening).toBe(92_000);
  expect(report.summary.effectiveExpensesPiasters).not.toBe(report.summary.openingStockCostPiasters);
  expect(report.openingStock.totalPiasters).toBe(expectedOpening);
  expect(report.summary.purchaseCostPiasters).toBe(expectedPurchase);
  expect(report.summary.purchaseCostPiasters - baselinePurchase).toBe(7_500);
  expect(report.summary.purchaseCostPiasters).toBe(report.purchases.totalPiasters);
  expect(report.summary.effectiveExpensesPiasters).not.toBe(expectedOpening);

  await expect(page.getByTestId("opening-stock")).toHaveCount(0);
  await expect(page.locator(".reports-page table")).toHaveCount(2);
});

function previewErrorDiagnostics(preview: OpeningImportPreviewDto) {
  const errors = preview.errors.map((error) => (
    `${error.file}:${error.line}:${error.column ?? ""}:${error.code}:${error.messageAr}`
  ));
  return [`status=${preview.status}`, ...errors].join("\n");
}

async function linkedReportReceipts(page: Page, receiptIds: string[]) {
  const opening = new Map<string, ManagementReportDto["openingStock"]["receipts"][number]>();
  const purchases = new Map<string, ManagementReportDto["purchases"]["receipts"][number]>();
  const wanted = new Set(receiptIds);
  let detailPage = 1;
  let hasMore = true;
  while (wanted.size > 0 && hasMore) {
    const response = await staffApi<ManagementReportDto>(
      page,
      "GET",
      `/api/internal/reports/management?period=today&detailPage=${detailPage}&detailPageSize=100`,
    );
    expect(response.status, JSON.stringify(response.body)).toBe(200);
    for (const receipt of response.body.openingStock.receipts) {
      if (wanted.has(receipt.receiptId)) opening.set(receipt.receiptId, receipt);
    }
    for (const receipt of response.body.purchases.receipts) {
      if (wanted.has(receipt.receiptId)) purchases.set(receipt.receiptId, receipt);
    }
    for (const id of [...wanted]) {
      if (opening.has(id) || purchases.has(id)) wanted.delete(id);
    }
    hasMore = response.body.pageInfo.hasMore;
    detailPage += 1;
  }
  return { opening, purchases, missing: [...wanted] };
}

function openingConfiguration() {
  const headers = ["record_type", "key", "name_ar", "value", "variant_key", "fee_egp", "active", "discount_type", "percentage", "amount_egp", "starts_on", "ends_on", "allow_combination", "usage_limit", "product_keys", "category_keys", "buy_quantity", "reward_quantity", "reward_percentage", "bundle_total_egp", "offer_key", "required_quantity", "buy_product_keys", "buy_category_keys", "reward_product_keys", "reward_category_keys"];
  return [
    headers.join(","),
    ["inventory_default_threshold", "default", "", "3", ...headers.slice(4).map(() => "")].join(","),
  ].join("\n");
}

async function expectMetric(container: Locator, label: string, value: string) {
  await expect(container.locator(":scope > div").filter({ hasText: label })).toContainText(value);
}

async function signIn(page: Page, username: string, password: string, branchName = "أبشواي") {
  await page.goto(`${internalOrigin}/login`);
  await page.getByLabel("اسم الدخول").fill(username);
  await page.getByLabel("كلمة المرور").fill(password);
  await page.getByRole("button", { name: "دخول" }).click();
  await expect(page.getByRole("heading", { name: "اختيار الفرع النشط" })).toBeVisible();
  await page.getByRole("button", { name: branchName, exact: true }).click();
  await expect(page).toHaveURL(/\/workspace$/);
}

async function signOut(page: Page) {
  if (await page.getByRole("button", { name: "تسجيل الخروج" }).count() === 0) {
    await page.goto(`${internalOrigin}/workspace`);
  }
  await page.getByRole("button", { name: "تسجيل الخروج" }).click();
  await expect(page).toHaveURL(/\/login$/);
}

async function staffApi<T>(page: Page, method: "GET" | "POST", url: string, payload?: unknown) {
  const response = await page.request.fetch(`${internalOrigin}${url}`, {
    method,
    headers: { origin: internalOrigin, ...(payload ? { "content-type": "application/json" } : {}) },
    data: payload,
  });
  return { status: response.status(), body: await response.json() as T };
}

function cairoDate(now: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (type: "year" | "month" | "day") => parts.find((part) => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}
