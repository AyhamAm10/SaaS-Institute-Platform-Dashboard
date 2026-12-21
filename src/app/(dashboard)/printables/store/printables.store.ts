import {createContext,useContext} from 'react';
import {useStore} from 'zustand';
import {createControllerStore} from '@/src/core/mirror';
import {initial,type Options} from '../init/templates';

type PrintState={
  filter:string;setFilter:(filter:string)=>void;
  favorites:string[]|null;setFavorites:(favorites:string[])=>void;
  options:Options;change:(patch:Partial<Options>)=>void;
  message:string;notify:(message:string)=>void;
};
export function createPrintStore(options=initial('')){
  return createControllerStore<PrintState>(set=>({
    options,filter:'',favorites:null,message:'',
    setFilter:filter=>set({filter}),setFavorites:favorites=>set({favorites}),
    notify:message=>set({message}),change:patch=>set(s=>({message:'',options:{...s.options,...patch}})),
  }));
}
export const PrintContext=createContext<ReturnType<typeof createPrintStore>|null>(null);
export function usePrintMirror<K extends keyof PrintState>(key:K){
  const store=useContext(PrintContext);
  if(!store) throw Error('PrintContext required');
  return useStore(store,s=>s[key]);
}
