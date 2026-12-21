'use client';
import { Suspense } from 'react';
import { PrintablesController } from './PrintablesController';

export function RenderUi(){
  return <Suspense fallback={null}><PrintablesController /></Suspense>;
}
