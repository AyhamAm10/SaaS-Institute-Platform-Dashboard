'use client';

import { SuperAdminGuard } from '@/src/core/auth';
import { AppReleasesController } from './AppReleasesController';

export function RenderUi() {
  return <SuperAdminGuard><AppReleasesController /></SuperAdminGuard>;
}
