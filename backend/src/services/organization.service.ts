import { Error } from "../domain";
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
import { OrganizationRepository } from "../repo";

export class OrganizationService {
  constructor(private readonly repository: OrganizationRepository) {}

  private requireResult<T>(result: T | undefined, message: string): T {
    if (result === undefined) {
      throw new Error.NotFound(message);
    }

    return result;
  }

  private async authorize(
    organizationId: string,
    userId: string,
    write = false,
    ownerOnly = false,
  ) {
    const membership = await this.repository.findMembership(
      organizationId,
      userId,
    );

    if (!membership) {
      throw new Error.NotFound("Organization not found");
    }

    if (ownerOnly && membership.role !== "owner") {
      throw new Error.Forbidden("Organization owner access required");
    }

    if (write && membership.role === "staff") {
      throw new Error.Forbidden("Manager access required");
    }

    return membership;
  }

  private async recordAudit(
    organizationId: string,
    actorUserId: string,
    action: string,
    entityType: string,
    entityId: string,
    storeId?: string,
  ) {
    await this.repository.createAuditLog({
      organizationId,
      actorUserId,
      action,
      entityType,
      entityId,
      storeId,
    });
  }

  async listOrganizations(userId: string) {
    return this.repository.listOrganizations(userId);
  }

  async createOrganization(data: CreateOrganization, userId: string) {
    const created = await this.repository.createOrganization(data, userId);
    await this.recordAudit(
      created.id,
      userId,
      "create",
      "organization",
      created.id,
    );

    return created;
  }

  async getOrganization(organizationId: string, userId: string) {
    await this.authorize(organizationId, userId);
    return this.requireResult(
      await this.repository.findOrganization(organizationId),
      "Organization not found",
    );
  }

  async updateOrganization(
    organizationId: string,
    userId: string,
    data: UpdateOrganization,
  ) {
    await this.authorize(organizationId, userId, true);
    const updated = this.requireResult(
      await this.repository.updateOrganization(organizationId, userId, data),
      "Organization not found",
    );
    await this.recordAudit(
      organizationId,
      userId,
      "update",
      "organization",
      organizationId,
    );
    return updated;
  }

  async deleteOrganization(organizationId: string, userId: string) {
    await this.authorize(organizationId, userId, true, true);
    const deleted = this.requireResult(
      await this.repository.softDeleteOrganization(organizationId, userId),
      "Organization not found",
    );
    await this.recordAudit(
      organizationId,
      userId,
      "delete",
      "organization",
      deleted.id,
    );
    return { deleted: true };
  }

  async listMembers(organizationId: string, userId: string) {
    await this.authorize(organizationId, userId);
    return this.repository.listMembers(organizationId);
  }

  async getMember(
    organizationId: string,
    memberId: string,
    userId: string,
  ) {
    await this.authorize(organizationId, userId);
    return this.requireResult(
      await this.repository.findMember(organizationId, memberId),
      "Organization member not found",
    );
  }

  async addMember(
    organizationId: string,
    userId: string,
    data: AddOrganizationMember,
  ) {
    await this.authorize(
      organizationId,
      userId,
      true,
      data.role === "manager",
    );
    const created = await this.repository.addMember(organizationId, data);
    await this.recordAudit(
      organizationId,
      userId,
      "create",
      "organization_member",
      created.id,
    );
    return created;
  }

  async updateMember(
    organizationId: string,
    memberId: string,
    userId: string,
    data: UpdateOrganizationMember,
  ) {
    const actor = await this.authorize(organizationId, userId, true);
    const existing = this.requireResult(
      await this.repository.findMember(organizationId, memberId),
      "Organization member not found",
    );
    if (existing.role === "owner") {
      throw new Error.Forbidden("The organization owner cannot be modified");
    }
    if (
      (existing.role === "manager" || data.role === "manager") &&
      actor.role !== "owner"
    ) {
      throw new Error.Forbidden("Only the owner can manage manager roles");
    }
    const updated = this.requireResult(
      await this.repository.updateMember(organizationId, memberId, data),
      "Organization member not found",
    );
    await this.recordAudit(
      organizationId,
      userId,
      "update",
      "organization_member",
      memberId,
    );
    return updated;
  }

  async removeMember(
    organizationId: string,
    memberId: string,
    userId: string,
  ) {
    const actor = await this.authorize(organizationId, userId, true);
    const existing = this.requireResult(
      await this.repository.findMember(organizationId, memberId),
      "Organization member not found",
    );
    if (existing.role === "owner") {
      throw new Error.Forbidden("The organization owner cannot be removed");
    }
    if (existing.role === "manager" && actor.role !== "owner") {
      throw new Error.Forbidden("Only the owner can remove managers");
    }
    const removed = this.requireResult(
      await this.repository.removeMember(organizationId, memberId),
      "Organization member not found",
    );
    await this.recordAudit(
      organizationId,
      userId,
      "delete",
      "organization_member",
      removed.id,
    );
    return { deleted: true };
  }

  async listStores(organizationId: string, userId: string) {
    await this.authorize(organizationId, userId);
    return this.repository.listStores(organizationId);
  }

  async createStore(
    organizationId: string,
    userId: string,
    data: CreateStore,
  ) {
    await this.authorize(organizationId, userId, true);
    const created = await this.repository.createStore(
      organizationId,
      userId,
      data,
    );
    await this.recordAudit(
      organizationId,
      userId,
      "create",
      "store",
      created.id,
    );
    return created;
  }

  async getStore(
    organizationId: string,
    storeId: string,
    userId: string,
  ) {
    await this.authorize(organizationId, userId);
    return this.requireResult(
      await this.repository.findStore(organizationId, storeId),
      "Store not found",
    );
  }

  async updateStore(
    organizationId: string,
    storeId: string,
    userId: string,
    data: UpdateStore,
  ) {
    await this.authorize(organizationId, userId, true);
    const updated = this.requireResult(
      await this.repository.updateStore(
        organizationId,
        storeId,
        userId,
        data,
      ),
      "Store not found",
    );
    await this.recordAudit(
      organizationId,
      userId,
      "update",
      "store",
      storeId,
    );
    return updated;
  }

  async deleteStore(organizationId: string, storeId: string, userId: string) {
    await this.authorize(organizationId, userId, true);
    const deleted = this.requireResult(
      await this.repository.softDeleteStore(
        organizationId,
        storeId,
        userId,
      ),
      "Store not found",
    );
    await this.recordAudit(
      organizationId,
      userId,
      "delete",
      "store",
      deleted.id,
      storeId,
    );
    return { deleted: true };
  }

  async listLocations(
    organizationId: string,
    storeId: string,
    userId: string,
  ) {
    await this.authorize(organizationId, userId);
    await this.getStore(organizationId, storeId, userId);
    return this.repository.listLocations(organizationId, storeId);
  }

  async createLocation(
    organizationId: string,
    storeId: string,
    userId: string,
    data: CreateStoreLocation,
  ) {
    await this.authorize(organizationId, userId, true);
    await this.getStore(organizationId, storeId, userId);
    const created = await this.repository.createLocation(
      organizationId,
      storeId,
      data,
    );
    await this.recordAudit(
      organizationId,
      userId,
      "create",
      "store_location",
      created.id,
      storeId,
    );
    return created;
  }

  async getLocation(
    organizationId: string,
    storeId: string,
    locationId: string,
    userId: string,
  ) {
    await this.authorize(organizationId, userId);
    await this.getStore(organizationId, storeId, userId);
    return this.requireResult(
      await this.repository.findLocation(organizationId, storeId, locationId),
      "Store location not found",
    );
  }

  async updateLocation(
    organizationId: string,
    storeId: string,
    locationId: string,
    userId: string,
    data: UpdateStoreLocation,
  ) {
    await this.authorize(organizationId, userId, true);
    await this.getStore(organizationId, storeId, userId);
    const updated = this.requireResult(
      await this.repository.updateLocation(
        organizationId,
        storeId,
        locationId,
        data,
      ),
      "Store location not found",
    );
    await this.recordAudit(
      organizationId,
      userId,
      "update",
      "store_location",
      locationId,
      storeId,
    );
    return updated;
  }

  async deleteLocation(
    organizationId: string,
    storeId: string,
    locationId: string,
    userId: string,
  ) {
    await this.authorize(organizationId, userId, true);
    await this.getStore(organizationId, storeId, userId);
    const deleted = this.requireResult(
      await this.repository.deleteLocation(
        organizationId,
        storeId,
        locationId,
      ),
      "Store location not found",
    );
    await this.recordAudit(
      organizationId,
      userId,
      "delete",
      "store_location",
      deleted.id,
      storeId,
    );
    return { deleted: true };
  }

  async listProducts(organizationId: string, userId: string) {
    await this.authorize(organizationId, userId);
    return this.repository.listProducts(organizationId);
  }

  async createProduct(
    organizationId: string,
    userId: string,
    data: CreateProduct,
  ) {
    await this.authorize(organizationId, userId, true);
    const created = await this.repository.createProduct(
      organizationId,
      userId,
      data,
    );
    await this.recordAudit(
      organizationId,
      userId,
      "create",
      "product",
      created.id,
    );
    return created;
  }

  async getProduct(
    organizationId: string,
    productId: string,
    userId: string,
  ) {
    await this.authorize(organizationId, userId);
    return this.requireResult(
      await this.repository.findProduct(organizationId, productId),
      "Product not found",
    );
  }

  async updateProduct(
    organizationId: string,
    productId: string,
    userId: string,
    data: UpdateProduct,
  ) {
    await this.authorize(organizationId, userId, true);
    const updated = this.requireResult(
      await this.repository.updateProduct(
        organizationId,
        productId,
        userId,
        data,
      ),
      "Product not found",
    );
    await this.recordAudit(
      organizationId,
      userId,
      "update",
      "product",
      productId,
    );
    return updated;
  }

  async deleteProduct(
    organizationId: string,
    productId: string,
    userId: string,
  ) {
    await this.authorize(organizationId, userId, true);
    const deleted = this.requireResult(
      await this.repository.softDeleteProduct(
        organizationId,
        productId,
        userId,
      ),
      "Product not found",
    );
    await this.recordAudit(
      organizationId,
      userId,
      "delete",
      "product",
      deleted.id,
    );
    return { deleted: true };
  }

  async listBatches(organizationId: string, userId: string) {
    await this.authorize(organizationId, userId);
    return this.repository.listBatches(organizationId);
  }

  async createBatch(
    organizationId: string,
    userId: string,
    data: CreateBatch,
  ) {
    await this.authorize(organizationId, userId, true);
    this.validateBatchDates(data.receivedDate, data.expiryDate);
    if (
      (data.remainingQuantity ?? 0) > (data.receivedQuantity ?? 0) ||
      (data.reservedQuantity ?? 0) > (data.remainingQuantity ?? 0)
    ) {
      throw new Error.BadRequest(
        "Batch quantities must satisfy reserved <= remaining <= received",
      );
    }
    await this.getStore(organizationId, data.storeId, userId);
    await this.getProduct(organizationId, data.productId, userId);
    const created = await this.repository.createBatch(organizationId, data);
    await this.recordAudit(
      organizationId,
      userId,
      "create",
      "batch",
      created.id,
      data.storeId,
    );
    return created;
  }

  async getBatch(
    organizationId: string,
    batchId: string,
    userId: string,
  ) {
    await this.authorize(organizationId, userId);
    return this.requireResult(
      await this.repository.findBatch(organizationId, batchId),
      "Batch not found",
    );
  }

  async updateBatch(
    organizationId: string,
    batchId: string,
    userId: string,
    data: UpdateBatch,
  ) {
    await this.authorize(organizationId, userId, true);
    const existing = await this.getBatch(organizationId, batchId, userId);
    const receivedDate = data.receivedDate ?? existing.receivedDate;
    const expiryDate = data.expiryDate ?? existing.expiryDate;
    this.validateBatchDates(receivedDate, expiryDate);
    const receivedQuantity =
      data.receivedQuantity ?? Number(existing.receivedQuantity);
    const remainingQuantity =
      data.remainingQuantity ?? Number(existing.remainingQuantity);
    const reservedQuantity =
      data.reservedQuantity ?? Number(existing.reservedQuantity);
    if (
      remainingQuantity > receivedQuantity ||
      reservedQuantity > remainingQuantity
    ) {
      throw new Error.BadRequest(
        "Batch quantities must satisfy reserved <= remaining <= received",
      );
    }
    const updated = this.requireResult(
      await this.repository.updateBatch(organizationId, batchId, data),
      "Batch not found",
    );
    await this.recordAudit(
      organizationId,
      userId,
      "update",
      "batch",
      batchId,
      existing.storeId,
    );
    return updated;
  }

  async deleteBatch(
    organizationId: string,
    batchId: string,
    userId: string,
  ) {
    await this.authorize(organizationId, userId, true);
    const existing = await this.getBatch(organizationId, batchId, userId);
    const deleted = this.requireResult(
      await this.repository.softDeleteBatch(organizationId, batchId),
      "Batch not found",
    );
    await this.recordAudit(
      organizationId,
      userId,
      "delete",
      "batch",
      deleted.id,
      existing.storeId,
    );
    return { deleted: true };
  }

  async listAuditLogs(organizationId: string, userId: string) {
    await this.authorize(organizationId, userId);
    return this.repository.listAuditLogs(organizationId);
  }

  private validateBatchDates(receivedDate: string, expiryDate: string) {
    if (expiryDate < receivedDate) {
      throw new Error.BadRequest("Expiry date cannot be before received date");
    }
  }
}
