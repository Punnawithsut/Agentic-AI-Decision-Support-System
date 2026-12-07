import {
  date,
  foreignKey,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { user } from "./auth.schema";

export const organization = pgTable(
  "organization",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    joinCodeHash: text("join_code_hash"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
    deletedAt: timestamp("deleted_at"),
    createdBy: text("created_by").references(() => user.id, {
      onDelete: "set null",
    }),
    updatedBy: text("updated_by").references(() => user.id, {
      onDelete: "set null",
    }),
    deletedBy: text("deleted_by").references(() => user.id, {
      onDelete: "set null",
    }),
  },
  (table) => [
    uniqueIndex("organization_join_code_hash_unique").on(table.joinCodeHash),
  ],
);

export const organizationMember = pgTable(
  "organization_member",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    role: text("role").$type<"owner" | "manager" | "staff">().notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    uniqueIndex("organization_member_organization_user_unique").on(
      table.organizationId,
      table.userId,
    ),
    index("organization_member_user_id_idx").on(table.userId),
  ],
);

export const store = pgTable(
  "store",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    code: text("code").notNull(),
    name: text("name").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
    deletedAt: timestamp("deleted_at"),
    createdBy: text("created_by").references(() => user.id, {
      onDelete: "set null",
    }),
    updatedBy: text("updated_by").references(() => user.id, {
      onDelete: "set null",
    }),
    deletedBy: text("deleted_by").references(() => user.id, {
      onDelete: "set null",
    }),
  },
  (table) => [
    uniqueIndex("store_organization_code_unique").on(
      table.organizationId,
      table.code,
    ),
    uniqueIndex("store_organization_id_unique").on(
      table.organizationId,
      table.id,
    ),
    index("store_organization_id_idx").on(table.organizationId),
  ],
);

export const storeLocation = pgTable(
  "store_location",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id").notNull(),
    storeId: text("store_id").notNull(),
    code: text("code").notNull(),
    name: text("name").notNull(),
    locationType: text("location_type"),
    storageType: text("storage_type"),
    capacityUnits: numeric("capacity_units", {
      precision: 12,
      scale: 3,
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    foreignKey({
      name: "store_location_organization_store_fk",
      columns: [table.organizationId, table.storeId],
      foreignColumns: [store.organizationId, store.id],
    }).onDelete("cascade"),
    uniqueIndex("store_location_store_code_unique").on(
      table.storeId,
      table.code,
    ),
    index("store_location_organization_store_idx").on(
      table.organizationId,
      table.storeId,
    ),
  ],
);

export const product = pgTable(
  "product",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    sku: text("sku").notNull(),
    barcode: text("barcode"),
    name: text("name").notNull(),
    category: text("category"),
    unit: text("unit"),
    storageType: text("storage_type"),
    shelfLifeDays: integer("shelf_life_days"),
    supplierCode: text("supplier_code"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
    deletedAt: timestamp("deleted_at"),
    createdBy: text("created_by").references(() => user.id, {
      onDelete: "set null",
    }),
    updatedBy: text("updated_by").references(() => user.id, {
      onDelete: "set null",
    }),
    deletedBy: text("deleted_by").references(() => user.id, {
      onDelete: "set null",
    }),
  },
  (table) => [
    uniqueIndex("product_organization_sku_unique").on(
      table.organizationId,
      table.sku,
    ),
    uniqueIndex("product_organization_barcode_unique").on(
      table.organizationId,
      table.barcode,
    ),
    uniqueIndex("product_organization_id_unique").on(
      table.organizationId,
      table.id,
    ),
    index("product_organization_category_idx").on(
      table.organizationId,
      table.category,
    ),
  ],
);

export const batch = pgTable(
  "batch",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    storeId: text("store_id").notNull(),
    productId: text("product_id").notNull(),
    batchCode: text("batch_code").notNull(),
    receivedDate: date("received_date").notNull(),
    expiryDate: date("expiry_date").notNull(),
    receivedQuantity: numeric("received_quantity", {
      precision: 12,
      scale: 3,
    })
      .notNull()
      .default("0"),
    remainingQuantity: numeric("remaining_quantity", {
      precision: 12,
      scale: 3,
    })
      .notNull()
      .default("0"),
    reservedQuantity: numeric("reserved_quantity", {
      precision: 12,
      scale: 3,
    })
      .notNull()
      .default("0"),
    damagedQuantity: numeric("damaged_quantity", {
      precision: 12,
      scale: 3,
    })
      .notNull()
      .default("0"),
    donatedQuantity: numeric("donated_quantity", {
      precision: 12,
      scale: 3,
    })
      .notNull()
      .default("0"),
    disposedQuantity: numeric("disposed_quantity", {
      precision: 12,
      scale: 3,
    })
      .notNull()
      .default("0"),
    status: text("status").notNull().default("active"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
    deletedAt: timestamp("deleted_at"),
  },
  (table) => [
    foreignKey({
      name: "batch_organization_store_fk",
      columns: [table.organizationId, table.storeId],
      foreignColumns: [store.organizationId, store.id],
    }).onDelete("restrict"),
    foreignKey({
      name: "batch_organization_product_fk",
      columns: [table.organizationId, table.productId],
      foreignColumns: [product.organizationId, product.id],
    }).onDelete("restrict"),
    uniqueIndex("batch_store_batch_code_unique").on(
      table.storeId,
      table.batchCode,
    ),
    index("batch_organization_expiry_idx").on(
      table.organizationId,
      table.expiryDate,
    ),
    index("batch_store_expiry_idx").on(table.storeId, table.expiryDate),
    index("batch_product_id_idx").on(table.productId),
  ],
);

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "restrict" }),
    storeId: text("store_id"),
    actorUserId: text("actor_user_id").references(() => user.id, {
      onDelete: "set null",
    }),
    action: text("action").notNull(),
    entityType: text("entity_type").notNull(),
    entityId: text("entity_id"),
    metadata: jsonb("metadata")
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    foreignKey({
      name: "audit_logs_organization_store_fk",
      columns: [table.organizationId, table.storeId],
      foreignColumns: [store.organizationId, store.id],
    }).onDelete("restrict"),
    index("audit_logs_organization_created_at_idx").on(
      table.organizationId,
      table.createdAt,
    ),
    index("audit_logs_store_created_at_idx").on(
      table.storeId,
      table.createdAt,
    ),
    index("audit_logs_actor_created_at_idx").on(
      table.actorUserId,
      table.createdAt,
    ),
    index("audit_logs_entity_idx").on(table.entityType, table.entityId),
  ],
);
