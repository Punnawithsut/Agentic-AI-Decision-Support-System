import { relations } from "drizzle-orm";
import { account, session, user } from "./auth.schema";
import {
  auditLogs,
  batch,
  organization,
  organizationMember,
  product,
  store,
  storeLocation,
} from "./organization.schema";

export * from './auth.schema';
export * from './organization.schema';

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
  organizationMemberships: many(organizationMember),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, {
    fields: [session.userId],
    references: [user.id],
  }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, {
    fields: [account.userId],
    references: [user.id],
  }),
}));

export const organizationRelations = relations(organization, ({ many }) => ({
  members: many(organizationMember),
  stores: many(store),
  products: many(product),
  batches: many(batch),
  auditLogs: many(auditLogs),
}));

export const organizationMemberRelations = relations(
  organizationMember,
  ({ one }) => ({
    organization: one(organization, {
      fields: [organizationMember.organizationId],
      references: [organization.id],
    }),
    user: one(user, {
      fields: [organizationMember.userId],
      references: [user.id],
    }),
  }),
);

export const storeRelations = relations(store, ({ one, many }) => ({
  organization: one(organization, {
    fields: [store.organizationId],
    references: [organization.id],
  }),
  locations: many(storeLocation),
  batches: many(batch),
  auditLogs: many(auditLogs),
}));

export const storeLocationRelations = relations(
  storeLocation,
  ({ one }) => ({
    organization: one(organization, {
      fields: [storeLocation.organizationId],
      references: [organization.id],
    }),
    store: one(store, {
      fields: [storeLocation.storeId],
      references: [store.id],
    }),
  }),
);

export const productRelations = relations(product, ({ one, many }) => ({
  organization: one(organization, {
    fields: [product.organizationId],
    references: [organization.id],
  }),
  batches: many(batch),
}));

export const batchRelations = relations(batch, ({ one }) => ({
  organization: one(organization, {
    fields: [batch.organizationId],
    references: [organization.id],
  }),
  store: one(store, {
    fields: [batch.storeId],
    references: [store.id],
  }),
  product: one(product, {
    fields: [batch.productId],
    references: [product.id],
  }),
}));

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  organization: one(organization, {
    fields: [auditLogs.organizationId],
    references: [organization.id],
  }),
  store: one(store, {
    fields: [auditLogs.storeId],
    references: [store.id],
  }),
  actor: one(user, {
    fields: [auditLogs.actorUserId],
    references: [user.id],
  }),
}));