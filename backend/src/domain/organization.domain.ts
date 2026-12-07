import { t, type Static } from "elysia";

export const organizationParamsSchema = t.Object({
  organizationId: t.String({ minLength: 1 }),
});

export const memberParamsSchema = t.Object({
  organizationId: t.String({ minLength: 1 }),
  memberId: t.String({ minLength: 1 }),
});

export const storeParamsSchema = t.Object({
  organizationId: t.String({ minLength: 1 }),
  storeId: t.String({ minLength: 1 }),
});

export const locationParamsSchema = t.Object({
  organizationId: t.String({ minLength: 1 }),
  storeId: t.String({ minLength: 1 }),
  locationId: t.String({ minLength: 1 }),
});

export const productParamsSchema = t.Object({
  organizationId: t.String({ minLength: 1 }),
  productId: t.String({ minLength: 1 }),
});

export const batchParamsSchema = t.Object({
  organizationId: t.String({ minLength: 1 }),
  batchId: t.String({ minLength: 1 }),
});

export const createOrganizationSchema = t.Object({
  name: t.String({ minLength: 1, maxLength: 200 }),
});

export const updateOrganizationSchema = t.Partial(createOrganizationSchema);

export const addOrganizationMemberSchema = t.Object({
  userId: t.String({ minLength: 1 }),
  role: t.Union([t.Literal("manager"), t.Literal("staff")]),
});

export const updateOrganizationMemberSchema = t.Object({
  role: t.Union([t.Literal("manager"), t.Literal("staff")]),
});

export const createStoreSchema = t.Object({
  code: t.String({ minLength: 1, maxLength: 100 }),
  name: t.String({ minLength: 1, maxLength: 200 }),
});

export const updateStoreSchema = t.Partial(createStoreSchema);

export const createStoreLocationSchema = t.Object({
  code: t.String({ minLength: 1, maxLength: 100 }),
  name: t.String({ minLength: 1, maxLength: 200 }),
  locationType: t.Optional(t.String({ maxLength: 100 })),
  storageType: t.Optional(t.String({ maxLength: 100 })),
  capacityUnits: t.Optional(t.Number({ minimum: 0 })),
});

export const updateStoreLocationSchema = t.Partial(
  createStoreLocationSchema,
);

export const createProductSchema = t.Object({
  sku: t.String({ minLength: 1, maxLength: 100 }),
  barcode: t.Optional(t.String({ maxLength: 100 })),
  name: t.String({ minLength: 1, maxLength: 200 }),
  category: t.Optional(t.String({ maxLength: 100 })),
  unit: t.Optional(t.String({ maxLength: 50 })),
  storageType: t.Optional(t.String({ maxLength: 100 })),
  shelfLifeDays: t.Optional(t.Integer({ minimum: 0 })),
  supplierCode: t.Optional(t.String({ maxLength: 100 })),
});

export const updateProductSchema = t.Partial(createProductSchema);

export const createBatchSchema = t.Object({
  storeId: t.String({ minLength: 1 }),
  productId: t.String({ minLength: 1 }),
  batchCode: t.String({ minLength: 1, maxLength: 100 }),
  receivedDate: t.String({ format: "date" }),
  expiryDate: t.String({ format: "date" }),
  receivedQuantity: t.Optional(t.Number({ minimum: 0 })),
  remainingQuantity: t.Optional(t.Number({ minimum: 0 })),
  reservedQuantity: t.Optional(t.Number({ minimum: 0 })),
  damagedQuantity: t.Optional(t.Number({ minimum: 0 })),
  donatedQuantity: t.Optional(t.Number({ minimum: 0 })),
  disposedQuantity: t.Optional(t.Number({ minimum: 0 })),
  status: t.Optional(t.String({ minLength: 1, maxLength: 50 })),
});

export const updateBatchSchema = t.Object({
  batchCode: t.Optional(t.String({ minLength: 1, maxLength: 100 })),
  receivedDate: t.Optional(t.String({ format: "date" })),
  expiryDate: t.Optional(t.String({ format: "date" })),
  receivedQuantity: t.Optional(t.Number({ minimum: 0 })),
  remainingQuantity: t.Optional(t.Number({ minimum: 0 })),
  reservedQuantity: t.Optional(t.Number({ minimum: 0 })),
  damagedQuantity: t.Optional(t.Number({ minimum: 0 })),
  donatedQuantity: t.Optional(t.Number({ minimum: 0 })),
  disposedQuantity: t.Optional(t.Number({ minimum: 0 })),
  status: t.Optional(t.String({ minLength: 1, maxLength: 50 })),
});

export type CreateOrganization = Static<typeof createOrganizationSchema>;
export type UpdateOrganization = Static<typeof updateOrganizationSchema>;
export type AddOrganizationMember = Static<
  typeof addOrganizationMemberSchema
>;
export type UpdateOrganizationMember = Static<
  typeof updateOrganizationMemberSchema
>;
export type CreateStore = Static<typeof createStoreSchema>;
export type UpdateStore = Static<typeof updateStoreSchema>;
export type CreateStoreLocation = Static<typeof createStoreLocationSchema>;
export type UpdateStoreLocation = Static<typeof updateStoreLocationSchema>;
export type CreateProduct = Static<typeof createProductSchema>;
export type UpdateProduct = Static<typeof updateProductSchema>;
export type CreateBatch = Static<typeof createBatchSchema>;
export type UpdateBatch = Static<typeof updateBatchSchema>;
