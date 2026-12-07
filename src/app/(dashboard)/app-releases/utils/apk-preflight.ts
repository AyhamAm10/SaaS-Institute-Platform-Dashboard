import type { ReleaseDraft } from '@/src/core/api/app-distribution.api';

const packages = {
  parents: 'me.ayhamashram.jil.parents',
  teacher: 'me.ayhamashram.jil.teacher',
  'institute-parents': 'me.ayhamashram.institute.parents',
  'institute-teacher': 'me.ayhamashram.institute.teacher',
};

const read = async (file: Blob, start: number, length: number) =>
  new DataView(await file.slice(start, start + length).arrayBuffer());

async function readManifest(file: File): Promise<DataView> {
  const tail = await read(file, Math.max(0, file.size - 65557), 65557);
  for (let end = tail.byteLength - 22; end >= 0; end--) {
    if (tail.getUint32(end, true) !== 0x06054b50 || end + 22 + tail.getUint16(end + 20, true) !== tail.byteLength) continue;
    const directorySize = tail.getUint32(end + 12, true);
    if (directorySize > 16 * 1024 * 1024) break;
    const directory = await read(file, tail.getUint32(end + 16, true), directorySize);
    const decoder = new TextDecoder();
    for (let offset = 0; offset + 46 <= directory.byteLength;) {
      if (directory.getUint32(offset, true) !== 0x02014b50) break;
      const nameSize = directory.getUint16(offset + 28, true);
      const name = decoder.decode(new Uint8Array(directory.buffer, offset + 46, nameSize));
      if (name === 'AndroidManifest.xml') {
        const start = directory.getUint32(offset + 42, true);
        const header = await read(file, start, 30);
        const size = directory.getUint32(offset + 20, true);
        const method = directory.getUint16(offset + 10, true);
        if (header.getUint32(0, true) !== 0x04034b50 || size > 1024 * 1024) break;
        const data = start + 30 + header.getUint16(26, true) + header.getUint16(28, true);
        const blob = file.slice(data, data + size);
        if (method === 0) return new DataView(await blob.arrayBuffer());
        if (method === 8 && directory.getUint32(offset + 24, true) <= 1024 * 1024) {
          const stream = blob.stream().pipeThrough(new DecompressionStream('deflate-raw'));
          return new DataView(await new Response(stream).arrayBuffer());
        }
        break;
      }
      offset += 46 + nameSize + directory.getUint16(offset + 30, true) + directory.getUint16(offset + 32, true);
    }
    break;
  }
  throw new Error('Missing APK manifest');
}

function manifestValues(xml: DataView) {
  const u16 = (offset: number) => xml.getUint16(offset, true);
  const u32 = (offset: number) => xml.getUint32(offset, true);
  const values = new Map<string, string>();
  let stringAt = (_index: number): string => '';
  for (let offset = 8; offset + 8 <= xml.byteLength;) {
    const start = offset;
    const size = u32(start + 4);
    if (size < 8 || start + size > xml.byteLength) break;
    if (u16(start) === 1) {
      const utf8 = Boolean(u32(start + 16) & 256);
      const decoder = new TextDecoder(utf8 ? 'utf-8' : 'utf-16le');
      stringAt = (index) => {
        if (index >= u32(start + 8)) return '';
        let cursor = start + u32(start + 20) + u32(start + u16(start + 2) + index * 4);
        if (utf8) {
          cursor += xml.getUint8(cursor) & 128 ? 2 : 1;
          const first = xml.getUint8(cursor++);
          const length = first & 128 ? ((first & 127) << 8) | xml.getUint8(cursor++) : first;
          return decoder.decode(new Uint8Array(xml.buffer, cursor, length));
        }
        const first = u16(cursor);
        const extended = Boolean(first & 32768);
        const length = extended ? ((first & 32767) << 16) | u16(cursor + 2) : first;
        return decoder.decode(new Uint8Array(xml.buffer, cursor + (extended ? 4 : 2), length * 2));
      };
    }
    if (u16(start) === 258 && stringAt(u32(start + 20)) === 'manifest') {
      for (let index = 0; index < u16(start + 28); index++) {
        const attribute = start + 16 + u16(start + 24) + index * u16(start + 26);
        const value = u32(attribute + 16);
        values.set(stringAt(u32(attribute + 4)), xml.getUint8(attribute + 15) === 3 ? stringAt(value) : String(value));
      }
      break;
    }
    offset += size;
  }
  return values;
}

export async function validateApkDraft(file: File, draft: ReleaseDraft): Promise<string | null> {
  try {
    const values = manifestValues(await readManifest(file));
    const version = values.get('versionName');
    const code = values.get('versionCode');
    if (!version || !code) return 'تعذّر قراءة بيانات الإصدار من ملف APK.';
    if (values.get('package') !== packages[draft.app]) return 'ملف APK لا يطابق التطبيق المختار.';
    if (version !== draft.version.trim() || Number(code) !== Number(draft.versionCode)) {
      return `بيانات الملف لا تطابق الحقول. أدخل الإصدار ${version} ورقم البناء ${code}.`;
    }
    return null;
  } catch {
    return 'تعذّر قراءة ملف APK. اختر ملف تطبيق أندرويد صالحًا.';
  }
}
