import { Router } from 'express';
import { validatePlacement } from '../services/validationEngine';

export const validationRoutes = Router();

validationRoutes.post('/validate-placement', async (req, res) => {
  const { truckModelId, equipmentId, positionX, positionZ, existingPlacements } = req.body;
  const result = await validatePlacement(
    truckModelId, equipmentId, positionX, positionZ, existingPlacements || []
  );
  res.json(result);
});
