'use client';

import {Preview} from '../../../printables/ui/Preview';
import {LayoutFields} from '../../../printables/ui/LayoutFields';
import {usePrintMirror} from '../../../printables/store/printables.store';
import {formattedPages,layoutValues} from '../../../printables/utils/print-layout';
import { Alert, Checkbox, Group, Box, Center, Loader, Stack, Text } from '@mantine/core';
import { IconAlertCircle, IconFileDescription } from '@tabler/icons-react';
import { AppButton, AppEmptyState, AppReport } from '@/src/components/controllers';
import { useAuth } from '@/src/core/auth';
import { useWorkspaceMirror } from '../store/report-workspace.store';
import { reportsLabels as labels } from '../../static-data/reports.data';

/** The paper preview: waiting hint, loader, server error, or the document. ZERO useState hooks. */
export function ReportPreview() {
  const document = useWorkspaceMirror('document');
  const isBuilding = useWorkspaceMirror('isBuilding');
  const buildError = useWorkspaceMirror('buildError');
  const submitted = useWorkspaceMirror('submitted');
  const user=useAuth().user;
  const institute=user?.institute??null;
  const options=usePrintMirror('options'),change=usePrintMirror('change');
  const message=usePrintMirror('message'),notify=usePrintMirror('notify');
  const storage='report-layout-'+user?.id+'-'+document?.key;
  function save(){
    try{localStorage.setItem(storage,JSON.stringify(layoutValues(options)));notify('تم حفظ التنسيق');}
    catch{notify('تعذّر حفظ التنسيق');}
  }
  function restore(){
    try{
      const data=localStorage.getItem(storage);
      if(!data){notify('لا يوجد تنسيق محفوظ');return;}
      const saved=JSON.parse(data);
      change({...Object.fromEntries(Object.keys(layoutValues(options)).map(k=>[k,saved[k]])),customLayout:true});
    }catch{notify('تعذّرت استعادة التنسيق');}
  }

  if (!submitted) {
    return <AppEmptyState icon={<IconFileDescription size={26} />} title={labels.pickParams} compact />;
  }
  if (isBuilding) {
    return (
      <Center py={80}>
        <Stack align="center" gap="xs">
          <Loader size="sm" color="primary" />
          <Text size="sm" c="var(--app-text-muted)">
            جاري إنشاء التقرير...
          </Text>
        </Stack>
      </Center>
    );
  }
  if (buildError) {
    return (
      <Alert icon={<IconAlertCircle size={16} />} color="red" variant="light" radius="md">
        {buildError}
      </Alert>
    );
  }
  if (!document) return null;
  return (
    <Box py="md" px={{ base: 0, sm: 'md' }} style={{ background: 'var(--app-sidebar-subtle)', borderRadius: 'var(--app-radius-lg)' }}>
      <Stack>
        <Group>
          <Checkbox label="تخصيص الطباعة" checked={options.customLayout} onChange={e=>change({customLayout:e.currentTarget.checked})}/>
          {options.customLayout&&<AppButton variant="outline" onClick={save}>حفظ التنسيق</AppButton>}
          <AppButton variant="outline" onClick={restore}>استعادة التنسيق</AppButton>
        </Group>
        {message&&<Text size="sm">{message}</Text>}
        {options.customLayout?<><LayoutFields/><Preview pages={formattedPages(document,options)} o={options}/></>:<AppReport document={document} institute={institute}/>}
      </Stack>
    </Box>
  );
}
