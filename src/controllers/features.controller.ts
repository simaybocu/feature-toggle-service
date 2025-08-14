import { Router, Response, NextFunction } from "express";
import { FeaturesService } from "../services/features.service";
import { AuthRequest } from "../middleware/authJwt";
import { FeatureReqDto } from "./dtos/feature.req.dto";
import { tenantOwnershipGuard } from "../middleware/tenantOwnershipGuard";
import { AuditService } from "../services/audit.service";

const featureService = new FeaturesService();
export const featuresRouter = Router();

const auditService = new AuditService();

/**
 * GET /features - Retrieves a paginated list of feature flags for a specific tenant and environment
 * Validates query parameters and returns features with pagination support
 * Requires authentication
 */
featuresRouter.get('/', tenantOwnershipGuard, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { tenant, env, page, limit } = req.query;

    const dto = new FeatureReqDto({
      tenant: tenant as string,
      env: env as string,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 20,
    });
    const validationErrors = dto.validate();
    if (validationErrors.length > 0) {
      return res.status(400).json({ errors: validationErrors });
    }

    const data = await featureService.list(dto);

    if (data.length === 0) {
      return res.status(404).json({ message: 'No features found for the given parameters.' });
    }

    res.json(data);
  } catch (err) {
    next(err);
  }
});

/**
 * POST /features - Creates a new feature flag
 * Requires authentication
 * Uses assertUser to ensure users can only create features for their own tenant
 */
featuresRouter.post("/", async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    assertUser(req);
    const flag = await featureService.createOrUpdate(req.body, req.user.tenantId);

    await auditService.log(
      req.user.tenantId.toString(),
      "create",
      "FeatureFlag",
      flag.id,
      null,
      flag
    );
    res.status(201).json(flag);
  } catch (err) {
    next(err);
  }
}
);

/**
 * DELETE /features/:id - Deletes a specific feature flag by ID
 * Requires authentication
 * Users can only delete their own features within their tenant
 */
featuresRouter.delete("/:id", async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      assertUser(req);
      const result = await featureService.delete(+req.params.id, req.user.tenantId);

      await auditService.log(
        req.user.tenantId.toString(),
        "delete",
        "FeatureFlag",
        +req.params.id,
        result,
        null
      );
      res.status(200).json({ message: "Successfully deleted." });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * Function to assert that the request contains a valid authenticated user
 * Throws an error if user is not present in the request object
 */
function assertUser(req: AuthRequest): asserts req is AuthRequest  & { user: { tenantId: number; tenantName: string; iat: number; exp: number }} {
  if (!req.user) {
    throw new Error("User not authenticated");
  }
}
