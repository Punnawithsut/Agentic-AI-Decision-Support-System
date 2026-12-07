import { Elysia } from "elysia";
import {
  addOrganizationMemberSchema,
  batchParamsSchema,
  createBatchSchema,
  createOrganizationSchema,
  createProductSchema,
  createStoreLocationSchema,
  createStoreSchema,
  locationParamsSchema,
  memberParamsSchema,
  organizationParamsSchema,
  productParamsSchema,
  storeParamsSchema,
  updateBatchSchema,
  updateOrganizationMemberSchema,
  updateOrganizationSchema,
  updateProductSchema,
  updateStoreLocationSchema,
  updateStoreSchema,
} from "../domain";
import { sessionMiddleware } from "../middleware/auth.middleware";
import { organizationService } from "../service-di";

export const organizationRoutes = new Elysia({
  prefix: "/organizations",
  tags: ["Organizations"],
})
  .use(sessionMiddleware)
  .get("/", ({ user }) => organizationService.listOrganizations(user.id))
  .post(
    "/",
    ({ body, user }) => organizationService.createOrganization(body, user.id),
    { body: createOrganizationSchema },
  )
  .get(
    "/:organizationId",
    ({ params, user }) =>
      organizationService.getOrganization(params.organizationId, user.id),
    { params: organizationParamsSchema },
  )
  .patch(
    "/:organizationId",
    ({ params, body, user }) =>
      organizationService.updateOrganization(
        params.organizationId,
        user.id,
        body,
      ),
    { params: organizationParamsSchema, body: updateOrganizationSchema },
  )
  .delete(
    "/:organizationId",
    ({ params, user }) =>
      organizationService.deleteOrganization(params.organizationId, user.id),
    { params: organizationParamsSchema },
  )
  .get(
    "/:organizationId/members",
    ({ params, user }) =>
      organizationService.listMembers(params.organizationId, user.id),
    { params: organizationParamsSchema },
  )
  .post(
    "/:organizationId/members",
    ({ params, body, user }) =>
      organizationService.addMember(params.organizationId, user.id, body),
    { params: organizationParamsSchema, body: addOrganizationMemberSchema },
  )
  .get(
    "/:organizationId/members/:memberId",
    ({ params, user }) =>
      organizationService.getMember(
        params.organizationId,
        params.memberId,
        user.id,
      ),
    { params: memberParamsSchema },
  )
  .patch(
    "/:organizationId/members/:memberId",
    ({ params, body, user }) =>
      organizationService.updateMember(
        params.organizationId,
        params.memberId,
        user.id,
        body,
      ),
    {
      params: memberParamsSchema,
      body: updateOrganizationMemberSchema,
    },
  )
  .delete(
    "/:organizationId/members/:memberId",
    ({ params, user }) =>
      organizationService.removeMember(
        params.organizationId,
        params.memberId,
        user.id,
      ),
    { params: memberParamsSchema },
  )
  .get(
    "/:organizationId/stores",
    ({ params, user }) =>
      organizationService.listStores(params.organizationId, user.id),
    { params: organizationParamsSchema },
  )
  .post(
    "/:organizationId/stores",
    ({ params, body, user }) =>
      organizationService.createStore(params.organizationId, user.id, body),
    { params: organizationParamsSchema, body: createStoreSchema },
  )
  .get(
    "/:organizationId/stores/:storeId",
    ({ params, user }) =>
      organizationService.getStore(
        params.organizationId,
        params.storeId,
        user.id,
      ),
    { params: storeParamsSchema },
  )
  .patch(
    "/:organizationId/stores/:storeId",
    ({ params, body, user }) =>
      organizationService.updateStore(
        params.organizationId,
        params.storeId,
        user.id,
        body,
      ),
    { params: storeParamsSchema, body: updateStoreSchema },
  )
  .delete(
    "/:organizationId/stores/:storeId",
    ({ params, user }) =>
      organizationService.deleteStore(
        params.organizationId,
        params.storeId,
        user.id,
      ),
    { params: storeParamsSchema },
  )
  .get(
    "/:organizationId/stores/:storeId/locations",
    ({ params, user }) =>
      organizationService.listLocations(
        params.organizationId,
        params.storeId,
        user.id,
      ),
    { params: storeParamsSchema },
  )
  .post(
    "/:organizationId/stores/:storeId/locations",
    ({ params, body, user }) =>
      organizationService.createLocation(
        params.organizationId,
        params.storeId,
        user.id,
        body,
      ),
    { params: storeParamsSchema, body: createStoreLocationSchema },
  )
  .get(
    "/:organizationId/stores/:storeId/locations/:locationId",
    ({ params, user }) =>
      organizationService.getLocation(
        params.organizationId,
        params.storeId,
        params.locationId,
        user.id,
      ),
    { params: locationParamsSchema },
  )
  .patch(
    "/:organizationId/stores/:storeId/locations/:locationId",
    ({ params, body, user }) =>
      organizationService.updateLocation(
        params.organizationId,
        params.storeId,
        params.locationId,
        user.id,
        body,
      ),
    { params: locationParamsSchema, body: updateStoreLocationSchema },
  )
  .delete(
    "/:organizationId/stores/:storeId/locations/:locationId",
    ({ params, user }) =>
      organizationService.deleteLocation(
        params.organizationId,
        params.storeId,
        params.locationId,
        user.id,
      ),
    { params: locationParamsSchema },
  )
  .get(
    "/:organizationId/products",
    ({ params, user }) =>
      organizationService.listProducts(params.organizationId, user.id),
    { params: organizationParamsSchema },
  )
  .post(
    "/:organizationId/products",
    ({ params, body, user }) =>
      organizationService.createProduct(params.organizationId, user.id, body),
    { params: organizationParamsSchema, body: createProductSchema },
  )
  .get(
    "/:organizationId/products/:productId",
    ({ params, user }) =>
      organizationService.getProduct(
        params.organizationId,
        params.productId,
        user.id,
      ),
    { params: productParamsSchema },
  )
  .patch(
    "/:organizationId/products/:productId",
    ({ params, body, user }) =>
      organizationService.updateProduct(
        params.organizationId,
        params.productId,
        user.id,
        body,
      ),
    { params: productParamsSchema, body: updateProductSchema },
  )
  .delete(
    "/:organizationId/products/:productId",
    ({ params, user }) =>
      organizationService.deleteProduct(
        params.organizationId,
        params.productId,
        user.id,
      ),
    { params: productParamsSchema },
  )
  .get(
    "/:organizationId/batches",
    ({ params, user }) =>
      organizationService.listBatches(params.organizationId, user.id),
    { params: organizationParamsSchema },
  )
  .post(
    "/:organizationId/batches",
    ({ params, body, user }) =>
      organizationService.createBatch(params.organizationId, user.id, body),
    { params: organizationParamsSchema, body: createBatchSchema },
  )
  .get(
    "/:organizationId/batches/:batchId",
    ({ params, user }) =>
      organizationService.getBatch(
        params.organizationId,
        params.batchId,
        user.id,
      ),
    { params: batchParamsSchema },
  )
  .patch(
    "/:organizationId/batches/:batchId",
    ({ params, body, user }) =>
      organizationService.updateBatch(
        params.organizationId,
        params.batchId,
        user.id,
        body,
      ),
    { params: batchParamsSchema, body: updateBatchSchema },
  )
  .delete(
    "/:organizationId/batches/:batchId",
    ({ params, user }) =>
      organizationService.deleteBatch(
        params.organizationId,
        params.batchId,
        user.id,
      ),
    { params: batchParamsSchema },
  )
  .get(
    "/:organizationId/audit-logs",
    ({ params, user }) =>
      organizationService.listAuditLogs(params.organizationId, user.id),
    { params: organizationParamsSchema },
  );
