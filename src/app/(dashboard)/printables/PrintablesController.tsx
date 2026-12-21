'use client';
import {useState} from 'react';
import {PrintContext,createPrintStore} from './store/printables.store';
import {PrintablesQuerySync} from './PrintablesQuerySync';

export function PrintablesController(){
  const [store]=useState(()=>createPrintStore());
  return <PrintContext.Provider value={store}><PrintablesQuerySync /></PrintContext.Provider>;
}
