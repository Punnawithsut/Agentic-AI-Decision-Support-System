import { and, desc, eq, isNull, ne } from "drizzle-orm";
import { db } from "../db/client";
import type {
  AddOrganizationMember,
  CreateBatch,
  CreateOrganization,
  CreateProduct,
  CreateStore,
  CreateStoreLocation,
  UpdateBatch,
  UpdateOrganization,
  UpdateOrganizationMember,
  UpdateProduct,
  UpdateStore,
  UpdateStoreLocation,
} from "../domain";
import {
  auditLogs,
  batch,
  organization,
  organizationMember,
  product,
  store,
  storeLocation,
  user,
} from "../schema";

function requireReturnedRow<T>(row: T | undefined): T {
  if (!row) {
    throw new Error("Database write did not return a row");
  }

  return row;
}

export class OrganizationRepository {
  async listOrganizations(userId: string) {
    return db
      .select({
        id: organization.id,
        name: organization.name,
        createdAt: organization.createdAt,
        updatedAt: organization.updatedAt,
      })
      .from(organization)
      .innerJoin(
        organizationMember,
        eq(organizationMember.organizationId, organization.id),
      )
      .where(
        and(
          eq(organizationMember.userId, userId),
          isNull(organization.deletedAt),
        ),
      );
  }

  async findOrganization(organizationId: string) {
    const [result] = await db
      .select({
        id: organization.id,
        name: organization.name,
        createdAt: organization.createdAt,
        updatedAt: organization.updatedAt,
      })
      .from(organization)
      .where(
        and(
          eq(organization.id, organizationId),
          isNull(organization.deletedAt),
        ),
      )
      .limit(1);

    return result;
  }

  async createOrganization(data: CreateOrganization, ownerId: string) {
    return db.transaction(async (tx) => {
      const [createdRow] = await tx
        .insert(organization)
        .values({
          id: crypto.randomUUID(),
          name: data.name,
          createdBy: ownerId,
        })
        .returning({
          id: organization.id,
          name: organization.name,
          createdAt: organization.createdAt,
          updatedAt: organization.updatedAt,
        });
      const created = requireReturnedRow(createdRow);

      await tx.insert(organizationMember).values({
        id: crypto.randomUUID(),
        organizationId: created.id,
        userId: ownerId,
        role: "owner",
      });

      return created;
    });
  }

  async updateOrganization(
    organizationId: string,
    actorId: string,
    data: UpdateOrganization,
  ) {
    const [updated] = await db
      .update(organization)
      .set({ ...data, updatedBy: actorId, updatedAt: new Date() })
      .where(
        and(
          eq(organization.id, organizationId),
          isNull(organization.deletedAt),
        ),
      )
      .returning({
        id: organization.id,
        name: organization.name,
        createdAt: organization.createdAt,
        updatedAt: organization.updatedAt,
      });

    return updated;
  }

  async softDeleteOrganization(organizationId: string, actorId: string) {
    const now = new Date();
    const [deleted] = await db
      .update(organization)
      .set({ deletedAt: now, deletedBy: actorId, updatedAt: now })
      .where(
        and(
          eq(organization.id, organizationId),
          isNull(organization.deletedAt),
        ),
      )
      .returning({ id: organization.id });

    return deleted;
  }

  async findMembership(organizationId: string, userId: string) {
    const [membership] = await db
      .select({
        id: organizationMember.id,
        role: organizationMember.role,
      })
      .from(organizationMember)
      .innerJoin(
        organization,
        eq(organization.id, organizationMember.organizationId),
      )
      .where(
        and(
          eq(organizationMember.organizationId, organizationId),
          eq(organizationMember.userId, userId),
          isNull(organization.deletedAt),
        ),
      )
      .limit(1);

    return membership;
  }

  async listMembers(organizationId: string) {
    return db
      .select({
        id: organizationMember.id,
        userId: organizationMember.userId,
        name: user.name,
        email: user.email,
        role: organizationMember.role,
        createdAt: organizationMember.createdAt,
        updatedAt: organizationMember.updatedAt,
      })
      .from(organizationMember)
      .innerJoin(user, eq(user.id, organizationMember.userId))
      .where(eq(organizationMember.organizationId, organizationId));
  }

  async findMember(organizationId: string, memberId: string) {
    const [member] = await db
      .select({
        id: organizationMember.id,
        userId: organizationMember.userId,
        name: user.name,
        email: user.email,
        role: organizationMember.role,
        createdAt: organizationMember.createdAt,
        updatedAt: organizationMember.updatedAt,
      })
      .from(organizationMember)
      .innerJoin(user, eq(user.id, organizationMember.userId))
      .where(
        and(
          eq(organizationMember.organizationId, organizationId),
          eq(organizationMember.id, memberId),
        ),
      )
      .limit(1);

    return member;
  }

  async addMember(organizationId: string, data: AddOrganizationMember) {
    const [memberRow] = await db
      .insert(organizationMember)
      .values({
        id: crypto.randomUUID(),
        organizationId,
        userId: data.userId,
        role: data.role,
      })
      .returning();

    return requireReturnedRow(memberRow);
  }

  async updateMember(
    organizationId: string,
    memberId: string,
    data: UpdateOrganizationMember,
  ) {
    const [member] = await db
      .update(organizationMember)
      .set({ ...data, updatedAt: new Date() })
      .where(
        and(
          eq(organizationMember.organizationId, organizationId),
          eq(organizationMember.id, memberId),
          ne(organizationMember.role, "owner"),
        ),
      )
      .returning();

    return member;
  }

  async removeMember(organizationId: string, memberId: string) {
    const [member] = await db
      .delete(organizationMember)
      .where(
        and(
          eq(organizationMember.organizationId, organizationId),
          eq(organizationMember.id, memberId),
          ne(organizationMember.role, "owner"),
        ),
      )
      .returning({ id: organizationMember.id });

    return member;
  }

  async listStores(organizationId: string) {
    return db
      .select()
      .from(store)
      .where(
        and(
          eq(store.organizationId, organizationId),
          isNull(store.deletedAt),
        ),
      );
  }

  async findStore(organizationId: string, storeId: string) {
    const [result] = await db
      .select()
      .from(store)
      .where(
        and(
          eq(store.organizationId, organizationId),
          eq(store.id, storeId),
          isNull(store.deletedAt),
        ),
      )
      .limit(1);

    return result;
  }

  async createStore(
    organizationId: string,
    actorId: string,
    data: CreateStore,
  ) {
    const [createdRow] = await db
      .insert(store)
      .values({
        id: crypto.randomUUID(),
        organizationId,
        ...data,
        createdBy: actorId,
      })
      .returning();

    return requireReturnedRow(createdRow);
  }

  async updateStore(
    organizationId: string,
    storeId: string,
    actorId: string,
    data: UpdateStore,
  ) {
    const [updated] = await db
      .update(store)
      .set({ ...data, updatedBy: actorId, updatedAt: new Date() })
      .where(
        and(
          eq(store.organizationId, organizationId),
          eq(store.id, storeId),
          isNull(store.deletedAt),
        ),
      )
      .returning();

    return updated;
  }

  async softDeleteStore(
    organizationId: string,
    storeId: string,
    actorId: string,
  ) {
    const now = new Date();
    const [deleted] = await db
      .update(store)
      .set({ deletedAt: now, deletedBy: actorId, updatedAt: now })
      .where(
        and(
          eq(store.organizationId, organizationId),
          eq(store.id, storeId),
          isNull(store.deletedAt),
        ),
      )
      .returning({ id: store.id });

    return deleted;
  }

  async listLocations(organizationId: string, storeId: string) {
    return db
      .select()
      .from(storeLocation)
      .where(
        and(
          eq(storeLocation.organizationId, organizationId),
          eq(storeLocation.storeId, storeId),
        ),
      );
  }

  async findLocation(
    organizationId: string,
    storeId: string,
    locationId: string,
  ) {
    const [result] = await db
      .select()
      .from(storeLocation)
      .where(
        and(
          eq(storeLocation.organizationId, organizationId),
          eq(storeLocation.storeId, storeId),
          eq(storeLocation.id, locationId),
        ),
      )
      .limit(1);

    return result;
  }

  async createLocation(
    organizationId: string,
    storeId: string,
    data: CreateStoreLocation,
  ) {
    const [createdRow] = await db
      .insert(storeLocation)
      .values({
        id: crypto.randomUUID(),
        organizationId,
        storeId,
        ...data,
        capacityUnits: data.capacityUnits?.toString(),
      })
      .returning();

    return requireReturnedRow(createdRow);
  }

  async updateLocation(
    organizationId: string,
    storeId: string,
    locationId: string,
    data: UpdateStoreLocation,
  ) {
    const [updated] = await db
      .update(storeLocation)
      .set({
        ...data,
        capacityUnits: data.capacityUnits?.toString(),
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(storeLocation.organizationId, organizationId),
          eq(storeLocation.storeId, storeId),
          eq(storeLocation.id, locationId),
        ),
      )
      .returning();

    return updated;
  }

  async deleteLocation(
    organizationId: string,
    storeId: string,
    locationId: string,
  ) {
    const [deleted] = await db
      .delete(storeLocation)
      .where(
        and(
          eq(storeLocation.organizationId, organizationId),
          eq(storeLocation.storeId, storeId),
          eq(storeLocation.id, locationId),
        ),
      )
      .returning({ id: storeLocation.id });

    return deleted;
  }

  async listProducts(organizationId: string) {
    return db
      .select()
      .from(product)
      .where(
        and(
          eq(product.organizationId, organizationId),
          isNull(product.deletedAt),
        ),
      );
  }

  async findProduct(organizationId: string, productId: string) {
    const [result] = await db
      .select()
      .from(product)
      .where(
        and(
          eq(product.organizationId, organizationId),
          eq(product.id, productId),
          isNull(product.deletedAt),
        ),
      )
      .limit(1);

    return result;
  }

  async createProduct(
    organizationId: string,
    actorId: string,
    data: CreateProduct,
  ) {
    const [createdRow] = await db
      .insert(product)
      .values({
        id: crypto.randomUUID(),
        organizationId,
        ...data,
        createdBy: actorId,
      })
      .returning();

    return requireReturnedRow(createdRow);
  }

  async updateProduct(
    organizationId: string,
    productId: string,
    actorId: string,
    data: UpdateProduct,
  ) {
    const [updated] = await db
      .update(product)
      .set({ ...data, updatedBy: actorId, updatedAt: new Date() })
      .where(
        and(
          eq(product.organizationId, organizationId),
          eq(product.id, productId),
          isNull(product.deletedAt),
        ),
      )
      .returning();

    return updated;
  }

  async softDeleteProduct(
    organizationId: string,
    productId: string,
    actorId: string,
  ) {
    const now = new Date();
    const [deleted] = await db
      .update(product)
      .set({ deletedAt: now, deletedBy: actorId, updatedAt: now })
      .where(
        and(
          eq(product.organizationId, organizationId),
          eq(product.id, productId),
          isNull(product.deletedAt),
        ),
      )
      .returning({ id: product.id });

    return deleted;
  }

  async listBatches(organizationId: string) {
    return db
      .select()
      .from(batch)
      .where(
        and(
          eq(batch.organizationId, organizationId),
          isNull(batch.deletedAt),
        ),
      );
  }

  async findBatch(organizationId: string, batchId: string) {
    const [result] = await db
      .select()
      .from(batch)
      .where(
        and(
          eq(batch.organizationId, organizationId),
          eq(batch.id, batchId),
          isNull(batch.deletedAt),
        ),
      )
      .limit(1);

    return result;
  }

  async createBatch(
    organizationId: string,
    data: CreateBatch,
  ) {
    const [createdRow] = await db
      .insert(batch)
      .values({
        id: crypto.randomUUID(),
        organizationId,
        storeId: data.storeId,
        productId: data.productId,
        batchCode: data.batchCode,
        receivedDate: data.receivedDate,
        expiryDate: data.expiryDate,
        receivedQuantity: data.receivedQuantity?.toString(),
        remainingQuantity: data.remainingQuantity?.toString(),
        reservedQuantity: data.reservedQuantity?.toString(),
        damagedQuantity: data.damagedQuantity?.toString(),
        donatedQuantity: data.donatedQuantity?.toString(),
        disposedQuantity: data.disposedQuantity?.toString(),
        status: data.status,
      })
      .returning();

    return requireReturnedRow(createdRow);
  }

  async updateBatch(
    organizationId: string,
    batchId: string,
    data: UpdateBatch,
  ) {
    const [updated] = await db
      .update(batch)
      .set({
        ...data,
        receivedQuantity: data.receivedQuantity?.toString(),
        remainingQuantity: data.remainingQuantity?.toString(),
        reservedQuantity: data.reservedQuantity?.toString(),
        damagedQuantity: data.damagedQuantity?.toString(),
        donatedQuantity: data.donatedQuantity?.toString(),
        disposedQuantity: data.disposedQuantity?.toString(),
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(batch.organizationId, organizationId),
          eq(batch.id, batchId),
          isNull(batch.deletedAt),
        ),
      )
      .returning();

    return updated;
  }

  async softDeleteBatch(organizationId: string, batchId: string) {
    const [deleted] = await db
      .update(batch)
      .set({ deletedAt: new Date(), updatedAt: new Date() })
      .where(
        and(
          eq(batch.organizationId, organizationId),
          eq(batch.id, batchId),
          isNull(batch.deletedAt),
        ),
      )
      .returning({ id: batch.id });

    return deleted;
  }

  async listAuditLogs(organizationId: string) {
    return db
      .select()
      .from(auditLogs)
      .where(eq(auditLogs.organizationId, organizationId))
      .orderBy(desc(auditLogs.createdAt))
      .limit(100);
  }

  async createAuditLog(input: {
    organizationId: string;
    storeId?: string;
    actorUserId: string;
    action: string;
    entityType: string;
    entityId?: string;
    metadata?: Record<string, unknown>;
  }) {
    const [created] = await db
      .insert(auditLogs)
      .values({
        id: crypto.randomUUID(),
        ...input,
      })
      .returning();

    return created;
  }
}
