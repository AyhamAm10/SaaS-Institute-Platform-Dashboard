import type {ReportDocument,ReportBlock} from '@/src/core/api/reports.api';
import {defaultLayout, type Options} from '../init/templates';
import {chunks} from './paper';

export function layoutValues(o:Options){
  const keys=Object.keys(defaultLayout) as (keyof typeof defaultLayout)[];
  return Object.fromEntries(keys.map(k=>[k,o[k]]));
}

export function formattedPages(doc:ReportDocument,o:Options){
  const orientation=o.orientation==='landscape'||o.orientation==='portrait'?o.orientation:doc.orientation;
  const pages:ReportDocument[]=[];
  let blocks:ReportBlock[]=[];
  const flush=()=>{
    if(blocks.length) pages.push({...doc,orientation,blocks});
    blocks=[];
  };
  for(const block of doc.blocks){
    if(block.type==='signatures'&&!o.sign) continue;
    if(block.type==='table'&&block.rows.length>o.count){
      const parts=chunks(block.rows,Math.max(1,Math.floor(o.count)));
      parts.forEach((rows,i)=>{
        if(i) flush();
        blocks.push({...block,rows,totals:i===parts.length-1?block.totals:undefined});
      });
    }else blocks.push(block);
  }
  flush();
  return pages;
}
