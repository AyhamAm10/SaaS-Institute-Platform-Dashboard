'use client';
import {MarkRegister} from './MarkRegister';
import { Group,Image,Text } from '@mantine/core';
import { AppReport } from '@/src/components/controllers';
import { useQrDataUri } from '@/src/components/controllers/report/useQrDataUri';
import {useReportScope} from '@/src/components/controllers/report/useReportScope';
import { useAuth } from '@/src/core/auth';
import type { ReportDocument } from '@/src/core/api/reports.api';
import type { Options } from '../init/templates';

export function Preview({pages,o}:{pages:ReportDocument[];o:Options}){
  const scope=useReportScope();
  const institute=useAuth().user?.institute??null;
  const qr=useQrDataUri(o.exam&&typeof window!=='undefined'?window.location.origin+'/exams/'+Number(o.exam)+'/results':null);
  const height=Math.min(24,Math.max(7,o.height));
  return <div className="worksheet-pages" dir="rtl">
    {pages.map((doc,i)=><article key={i}>
      <AppReport document={doc} institute={institute&&!o.logo?{...institute,logoUrl:null}:institute}>
        <AppReport.Paper>
          {doc.key==='blank-register'?<MarkRegister doc={doc} o={o} scope={scope} />:<>
          {(o.header||doc.verification)?<AppReport.Header/>:<Text fw={600}>{doc.title} · {doc.subtitle}</Text>}
          <Text size="xs" mb={6}>{scope.map(item=>item.label+' · '+item.value).join('   /   ')}</Text>
          <Group justify="space-between"><AppReport.Meta/>
            {qr&&<Group gap={4}><Text size="xs">إدخال العلامات</Text><Image src={qr} alt="رابط الاختبار" w={60} h={60}/></Group>}
          </Group>
          <AppReport.Body/>
          {doc.verification&&<AppReport.Footer/>}
          </>}
          <Text size="xs" ta="end" mt="xs">{i+1} / {pages.length}</Text>
        </AppReport.Paper>
      </AppReport>
    </article>)}
    <style>{`
      .worksheet-pages article+article {margin-top:24px}
      .worksheet-pages td {height:${height}mm;padding:2px 6px!important;overflow-wrap:anywhere;border-color:var(--mantine-color-gray-5)!important}
      .worksheet-pages tbody tr:nth-child(even){background:var(--mantine-color-gray-0)}
      .worksheet-pages th {overflow-wrap:anywhere}
      @media print {
        body:has(.worksheet-pages) > :not(:has(.worksheet-pages)):not(.worksheet-pages),body :has(.worksheet-pages) > :not(:has(.worksheet-pages)):not(.worksheet-pages) {display:none!important}
        body:has(.worksheet-pages) *:has(.worksheet-pages),html:has(.worksheet-pages),body:has(.worksheet-pages) {display:block!important;position:static!important;height:auto!important;max-height:none!important;overflow:visible!important;margin:0!important;padding:0!important;transform:none!important;background:white!important}
        .worksheet-pages article+article {break-before:page;margin:0}
        .worksheet-pages .report-paper {max-width:none!important}
      }
      @page {size:${o.paper==='A3'?'A3':'A4'} ${pages.some(p=>p.orientation==='landscape')?'landscape':'portrait'}}
    `}</style>
  </div>;
}
