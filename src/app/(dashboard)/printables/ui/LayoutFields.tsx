import {Checkbox,Group,SimpleGrid} from '@mantine/core';
import {AppSelect,AppInput} from '@/src/components/controllers';
import {inputText} from '@/src/core/format';
import {usePrintMirror} from '../store/printables.store';

export function LayoutFields({marks=false}:{marks?:boolean}){
  const o=usePrintMirror('options'),change=usePrintMirror('change');
  return <>
    <SimpleGrid cols={{base:1,sm:2,lg:4}}>
      <AppSelect label="الورق" value={o.paper} data={['A4','A3']} onChange={(v:string|null)=>change({paper:v??'A4'})}/>
      <AppSelect label="اتجاه الورقة" value={o.orientation} onChange={(v:string|null)=>change({orientation:v??'auto'})}
        data={[{value:'auto',label:'تلقائي'},{value:'portrait',label:'طولي'},{value:'landscape',label:'عرضي'}]}/>
      <AppInput type="number" min={1} max={60} label="أقصى عدد أسطر لكل صفحة" value={o.count} onChange={v=>change({count:Number(inputText(v))||1})}/>
      <AppInput type="number" min={o.register?5:7} step={0.1} max={24} label="ارتفاع السطر بالملم" value={o.height} onChange={v=>change({height:Number(inputText(v))||9})}/>
    </SimpleGrid>
    <Group>{(['header','logo','sign','max'] as const).map((field,i)=>(field!=='max'||marks)&&
      <Checkbox key={field} label={['الترويسة','الشعار','التواقيع','العلامة العظمى'][i]} checked={o[field]} onChange={e=>change({[field]:e.currentTarget.checked})}/>)}</Group>
  </>;
}
