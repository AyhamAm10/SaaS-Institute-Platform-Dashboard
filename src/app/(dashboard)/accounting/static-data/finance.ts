export const actions: Record<string, string> = {
  OLD_DUE: 'راتب سابق لم يُدفع', OLD_ADVANCE: 'سلفة سابقة', RUN: 'تجهيز رواتب الشهر', SETUP: 'تجهيز الصندوق', WALLET: 'حساب جديد', RATE: 'تحديد سعر الدولار', OPENING: 'رصيد البداية',
  INCOME: 'دخل', EXPENSE: 'خرج', FUND: 'تمويل من المالك', DRAW: 'سحب المالك',
  TRANSFER: 'نقل بين حسابين', EXCHANGE: 'تصريف عملة', AGREEMENT: 'تحديد الأجر',
  SALARY: 'تسجيل راتب', ADVANCE: 'إعطاء سلفة', SETTLE: 'خصم سلفة سابقة', PAY: 'دفع راتب',
  BONUS: 'مكافأة', DEDUCT: 'حسم', COUNT: 'جرد الرصيد', CLOSE: 'إغلاق الفترة', REOPEN: 'إعادة فتح الفترات',
  REVERSE: 'عكس حركة', CATEGORY: 'تصنيف جديد', LOAN: 'قرض مستلَم', REPAY: 'تسديد قرض',
  BILL: 'فاتورة غير مدفوعة', VENDOR: 'دفع فاتورة', ASSET: 'شراء معدات', DEPRECIATE: 'انخفاض قيمة معدات',
  RECURRING: 'مصروف شهري', REQUEST: 'طلب صرف', APPROVE: 'اعتماد وصرف', SYNC: 'مطابقة دفعة',
  TUITION: 'قبض من طالب', REFUND: 'إلغاء قبض طالب', PENDING: 'دفعة للمطابقة', VOID: 'دفعة ملغاة',
};
export const accounts: Record<string, string> = {
  cash: 'الأموال المتاحة', opening: 'رصيد البداية', tuition: 'الرسوم المقبوضة', revenue: 'دخل آخر',
  expense: 'تكاليف التشغيل', wages: 'الأجور', payable: 'رواتب لم تُدفع', advance: 'سلف قائمة',
  loan: 'قروض', vendor: 'فواتير مستحقة', asset: 'معدات', capital: 'تمويل', draw: 'مسحوبات',
  exchange: 'مقابل تحويل العملة',
};
export const modes: Record<string, string> = {
  MONTH: 'راتب شهري', LESSON: 'لكل حصة', HOUR: 'لكل ساعة', FIXED: 'مبلغ مقطوع',
  PERCENT: 'نسبة من التحصيل', MIXED: 'راتب ونسبة', MANUAL: 'تحديد يدوي',
};
export const methods = { CASH: 'صندوق نقدي', BANK_TRANSFER: 'حساب بنكي', OTHER: 'محفظة أو وسيلة أخرى' };
export const currencies = { SYP: 'ليرة سورية', USD: 'دولار أمريكي' };
export const options = (data: Record<string, string>) => Object.entries(data).map(([value,label]) => ({ value, label }));
export const groups: Record<string, string[]> = {
  'الأموال': ['INCOME','EXPENSE','TRANSFER','EXCHANGE','FUND','DRAW','LOAN','REPAY'],
  'الرواتب والسلف': ['RUN','SALARY','PAY','ADVANCE','SETTLE','BONUS','DEDUCT','AGREEMENT'],
  'المصاريف والفواتير': ['REQUEST','RECURRING','APPROVE','BILL','VENDOR','ASSET','DEPRECIATE'],
  'إدارة الحسابات': ['WALLET','RATE','OPENING','OLD_DUE','OLD_ADVANCE','CATEGORY','COUNT','CLOSE','REOPEN','SYNC','REVERSE'],
};
export const restricted = ['OLD_DUE','OLD_ADVANCE','OPENING','RUN','SETUP','WALLET','RATE','AGREEMENT','APPROVE','CLOSE','REOPEN','SYNC','REVERSE'];
export const fields: Record<string,string> = {
  OLD_DUE: 'person period currency amount rate', OLD_ADVANCE: 'person currency amount rate', RUN: 'period rate', SETUP: 'category currency', WALLET: 'category method', RATE: 'rate', OPENING: 'wallet currency amount rate',
  INCOME: 'category wallet currency amount rate', EXPENSE: 'category wallet currency amount rate',
  FUND: 'wallet currency amount rate', DRAW: 'wallet currency amount rate',
  TRANSFER: 'wallet target currency amount rate', EXCHANGE: 'wallet target currency amount rate',
  AGREEMENT: 'person mode currency amount percent', SALARY: 'person period currency amount units rate',
  PAY: 'person period wallet currency amount rate', ADVANCE: 'person wallet currency amount rate',
  SETTLE: 'person period currency amount rate', BONUS: 'person period currency amount rate',
  DEDUCT: 'person period currency amount rate', COUNT: 'wallet currency amount',
  CLOSE: '', REOPEN: '', REVERSE: 'source', CATEGORY: 'category', APPROVE: 'source rate', SYNC: 'source',
  BILL: 'category currency amount rate', DEPRECIATE: 'category currency amount rate',
};
export const hints: Record<string, string> = {
  OLD_DUE: 'سجّل فقط المتبقي من شهر سابق دون إعادة احتساب المصروف.',
  OLD_ADVANCE: 'أدخل السلفة المتبقية عند بدء العمل. لا يخرج مال جديد.',
  RUN: 'يسجّل الرواتب الشهرية الثابتة للموظفين النشطين دون صرفها، ويتجاوز من سُجّل راتبه من قبل.',
  SETUP: 'ابدأ بتاريخ الجرد الفعلي. سننشئ صندوقاً وحساب بنك ووسيلة أخرى لهذا الفرع. أدخل أرصدة البداية بعدها لكل عملة.',
  OPENING: 'أدخل ما كان موجوداً عند البداية فقط. لا تجمع الدفعات السابقة مرة أخرى.',
  SALARY: 'سجّل ما يستحقه الشخص عن الشهر دون سحب مال. يُحسب الأجر حسب الاتفاق الساري إن وُجد.',
  PAY: 'يُخصم المبلغ من الحساب وتقلّ مستحقات الشهر المحدد.',
  ADVANCE: 'سيخرج المال الآن. عند تجهيز الراتب اختر خصم سلفة سابقة.',
  SETTLE: 'تخفيض السلفة والمستحق بنفس العملة دون سحب مال جديد.',
  TRANSFER: 'نقل مال بنفس العملة دون احتسابه دخلاً أو مصروفاً.',
  COUNT: 'أدخل ما وجدته فعلاً. عند وجود فرق وضّح السبب، ثم عالجه بحركة منفصلة قبل الإغلاق.',
  CLOSE: 'سيُمنع تعديل أي يوم حتى التاريخ المختار. طابق كل حساب وعملة أولاً.',
  REOPEN: 'سيُرفع قفل الفترات السابقة لهذا الفرع. اذكر السبب وأعد إغلاقها بعد التصحيح.',
  REVERSE: 'سيُسجّل سند معاكس. لإلغاء قسط طالب استخدم صفحة الدفعات.',
  RECURRING: 'احفظ المبلغ مرة واحدة ثم اعتمد صرفه يدوياً كل شهر.',
  REQUEST: 'لن يخرج المال حتى يوافق مدير المعهد.',
  SYNC: 'تسجيل دفعة حصلت أثناء توقف المحاسبة بتاريخ اليوم. راجع الرصيد قبل الاعتماد.',
  BILL: 'يُسجَّل المصروف الآن. لتسديده اختر دفع فاتورة بنفس التصنيف والعملة.',
};
export const money = (n: number, currency?: string) =>
  n.toLocaleString('en-US', { maximumFractionDigits: 2 }) + (currency === 'USD' ? ' $' : currency ? ' ل.س' : '');
