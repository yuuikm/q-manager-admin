import { LINKS } from '@/constants/routes';

export interface LayoutMenuItem {
  path: string;
  label: string;
  icon: string;
  isActive?: (pathname: string) => boolean;
}

export interface LayoutMenuGroup {
  id: string;
  label: string;
  items: LayoutMenuItem[];
}

const startsWith = (link: string) => (pathname: string) => pathname.startsWith(link);

export const layoutMenuGroups: LayoutMenuGroup[] = [
  {
    id: 'overview',
    label: 'Обзор',
    items: [
      {
        path: LINKS.dashboardLink,
        label: 'Дашборд',
        icon: 'space_dashboard',
        isActive: (pathname: string) => pathname === LINKS.dashboardLink,
      },
    ],
  },
  {
    id: 'content',
    label: 'Контент',
    items: [
      {
        path: LINKS.documentsLink,
        label: 'Платная документация',
        icon: 'description',
        isActive: startsWith(LINKS.documentsLink),
      },
      {
        path: LINKS.coursesLink,
        label: 'Курсы и семинары',
        icon: 'school',
        isActive: startsWith(LINKS.coursesLink),
      },
      {
        path: LINKS.testsLink,
        label: 'Тестирование',
        icon: 'quiz',
        isActive: (pathname: string) => pathname === LINKS.testsLink,
      },
      {
        path: LINKS.managerHelpLink,
        label: 'В помощь менеджеру',
        icon: 'checklist',
        isActive: startsWith(LINKS.managerHelpLink),
      },
      {
        path: LINKS.newsLink,
        label: 'Новости',
        icon: 'newspaper',
        isActive: startsWith(LINKS.newsLink),
      },
      {
        path: LINKS.sliderLink,
        label: 'Слайдер',
        icon: 'view_carousel',
        isActive: startsWith(LINKS.sliderLink),
      },
    ],
  },
  {
    id: 'clients',
    label: 'Работа с клиентами',
    items: [
      {
        path: LINKS.applicationsLink,
        label: 'Заявки',
        icon: 'assignment',
        isActive: startsWith(LINKS.applicationsLink),
      },
      {
        path: LINKS.leadsLink,
        label: 'Лиды',
        icon: 'contact_phone',
        isActive: startsWith(LINKS.leadsLink),
      },
      {
        path: LINKS.faqsLink,
        label: 'Вопросы и ответы',
        icon: 'forum',
        isActive: startsWith(LINKS.faqsLink),
      },
    ],
  },
  {
    id: 'system',
    label: 'Система',
    items: [
      {
        path: LINKS.usersLink,
        label: 'Пользователи',
        icon: 'group',
        isActive: startsWith(LINKS.usersLink),
      },
      {
        path: LINKS.internalDocumentsLink,
        label: 'Внутренние документы',
        icon: 'folder_shared',
        isActive: startsWith(LINKS.internalDocumentsLink),
      },
      {
        path: LINKS.mediaFilesLink,
        label: 'Медиафайлы',
        icon: 'perm_media',
        isActive: startsWith(LINKS.mediaFilesLink),
      },
    ],
  },
];

export const layoutMenuItems: LayoutMenuItem[] = layoutMenuGroups.flatMap((group) => group.items);

export const SITE_URL = 'https://q-manager.kz';
