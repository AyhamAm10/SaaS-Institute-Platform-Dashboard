'use client';
import {useState} from 'react';
import {PrintContext,createPrintStore} from './store/printables.store';
import {WorksheetQuerySync} from './WorksheetQuerySync';
import {initial} from './init/templates';
export function WorksheetController(props:Parameters<typeof WorksheetQuerySync>[0]){
  const [store]=useState(()=>createPrintStore(({...initial(props.template.key),sections:props.params.sectionId?[String(props.params.sectionId)]:[],
    students:props.params.studentId&&!['ranking','receipt','payroll','first-term','year-end'].includes(props.template.key)?[String(props.params.studentId)]:[],
    exam:['exam','review','delivery'].includes(props.template.key)&&props.params.examId?String(props.params.examId):'',bus:props.template.group===5&&props.params.busId?String(props.params.busId):'',
    teacher:props.params.teacherId?String(props.params.teacherId):''})));
  return <PrintContext.Provider value={store}><WorksheetQuerySync {...props}/></PrintContext.Provider>;
}
