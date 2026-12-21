import {Group,Image,Text} from '@mantine/core';
import {useAuth} from '@/src/core/auth';
import type {ReportDocument} from '@/src/core/api/reports.api';
import type {Options} from '../init/templates';
import styles from './MarkRegister.module.css';

export function MarkRegister({doc,o,scope}:{doc:ReportDocument;o:Options;scope:{label:string;value:string}[]}){
  const institute=useAuth().user?.institute;
  const table=doc.blocks[0];
  if(table.type!=='table') return null;
  const tests=table.columns.slice(3);
  return <section className={styles.register}>
    {o.header&&<Group justify="space-between" wrap="nowrap" gap="xs" mb={4}>
      <div><Text size="sm" fw={600}>{institute?.name}</Text><Text size="xs">{scope.find(item=>item.label==='الفرع')?.value}</Text></div>
      <div>
        <Text ta="center" fw={600} size="sm">لائحة بأسماء الطلاب المسجّلين في شعبة {doc.subtitle}</Text>
        <Text ta="center" size="xs">العام الدراسي {scope.find(item=>item.label==='السنة الدراسية')?.value??'........'}</Text>
      </div>
      {o.logo&&institute?.logoUrl?<Image src={institute.logoUrl} alt="" w={42} h={42} fit="contain"/>:<span/>}
    </Group>}
    <Group justify="space-between" gap={4} mb={4}>
      <Text size="sm" fw={600}>{doc.title}{!o.header&&' · '+doc.subtitle}</Text>
      {doc.meta.map(m=><Text key={m.label} size="xs">{m.label} {m.value}</Text>)}
      {o.caption&&<Text size="xs">{o.caption}</Text>}
    </Group>
    <table style={{'--line-height':Math.max(5,Math.min(24,o.height))+'mm'} as React.CSSProperties}>
      <colgroup><col style={{width:'4%'}}/><col style={{width:'22%'}}/><col style={{width:'8%'}}/>
        {tests.map(c=><col key={c.key}/>)}
      </colgroup>
      <thead>
        {['المادة','العنوان','التاريخ'].map((field,index)=><tr key={field}>
          {index===0&&<><th rowSpan={3}>م</th><th rowSpan={3}>أسماء الطلاب</th></>}
          <th>{field}</th>
          {tests.map(c=><th key={c.key} />)}
        </tr>)}
      </thead>
      <tbody>{table.rows.slice(2).map(row=><tr key={String(row.n)}>
        <td>{String(row.n)}</td><td colSpan={2}>{String(row.person)}</td>
        {tests.map(c=><td key={c.key}/>)}
      </tr>)}</tbody>
    </table>
    {o.sign&&<Group justify="space-around" mt="sm"><Text size="xs">المدرّس ................</Text><Text size="xs">الإدارة ................</Text></Group>}
  </section>;
}
