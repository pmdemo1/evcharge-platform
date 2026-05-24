import { AppRouteRecord } from '@/types/router'
import { systemHomeRoutes } from './system-home'
import { organizationTemplateRoutes } from './organization-template'
import { permissionTemplateRoutes } from './permission-template'
import { systemConfigRoutes } from './system-config'
import { monitorRoutes } from './monitor'
import { operationRoutes } from './operation'
import { deviceStationRoutes } from './device-station'
import { userRoutes } from './user'
import { activityRoutes } from './activity'
import { reportRoutes } from './report'

export const routeModules: AppRouteRecord[] = [
  systemHomeRoutes,
  monitorRoutes,
  operationRoutes,
  ...deviceStationRoutes,
  userRoutes,
  activityRoutes,
  reportRoutes,
  organizationTemplateRoutes,
  permissionTemplateRoutes,
  systemConfigRoutes
]
