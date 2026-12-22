import { LINKS } from '@/constants/routes';

export interface QuickAction {
  id: string;
  title: string;
  description: string;
  path: string;
  icon: string;
}

export const quickActions: QuickAction[] = [
  {
    id: 'document',
    title: 'Загрузить документ',
    description: 'Новый регламент или шаблон СМК',
    path: LINKS.documentsUploadLink,
    icon: 'upload_file',
  },
  {
    id: 'course',
    title: 'Создать курс',
    description: 'Онлайн, очный или дистанционный',
    path: LINKS.coursesUploadLink,
    icon: 'add_box',
  },
  {
    id: 'news',
    title: 'Опубликовать новость',
    description: 'Анонс, статья или событие',
    path: LINKS.newsUploadLink,
    icon: 'edit_note',
  },
  {
    id: 'manager-help',
    title: 'Добавить материал',
    description: 'Раздел «В помощь менеджеру»',
    path: LINKS.managerHelpUploadLink,
    icon: 'library_add',
  },
];

export const applicationStatusLabels: Record<string, { label: string; className: string }> = {
  created: { label: 'Новая', className: 'bg-brand-50 text-brand-700' },
  new: { label: 'Новая', className: 'bg-brand-50 text-brand-700' },
  contract: { label: 'Договор', className: 'bg-amber-50 text-amber-700' },
  in_progress: { label: 'В работе', className: 'bg-amber-50 text-amber-700' },
  contacted: { label: 'Связались', className: 'bg-violet-50 text-violet-700' },
  paid: { label: 'Оплачено', className: 'bg-emerald-50 text-emerald-700' },
  closed: { label: 'Закрыто', className: 'bg-gray-100 text-gray-600' },
};

export const applicationTypeLabels: Record<string, { label: string; icon: string }> = {
  course: { label: 'Курс', icon: 'school' },
  document: { label: 'Документ', icon: 'description' },
  lead: { label: 'Заявка', icon: 'contact_phone' },
};
