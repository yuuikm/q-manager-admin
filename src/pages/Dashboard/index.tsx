import { type FC, type ReactNode, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ADMIN_ENDPOINTS } from '@/constants/endpoints';
import { LINKS } from '@/constants/routes';
import { applicationsAPI, type Application } from '@/api/applications';
import { leadsAPI, type Lead } from '@/api/leads';
import { useAppSelector } from 'store/hooks';
import { quickActions, applicationStatusLabels, applicationTypeLabels } from './config';

interface DashboardStats {
  users: { total: number; admins: number };
  enrollments: { total: number; enrolled: number; in_progress: number; completed: number };
  certificates: { total: number };
  document_purchases: { total: number };
  courses: { total: number; active: number };
  documents: { total: number; active: number };
  news: { total: number; published: number };
}

async function fetchStats(): Promise<DashboardStats> {
  const token = localStorage.getItem('auth_token');
  const response = await fetch(ADMIN_ENDPOINTS.DASHBOARD_STATS, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error('Ошибка загрузки статистики');
  return response.json();
}

const formatNumber = (value: number) => new Intl.NumberFormat('ru-RU').format(value);

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 6) return 'Доброй ночи';
  if (hour < 12) return 'Доброе утро';
  if (hour < 18) return 'Добрый день';
  return 'Добрый вечер';
};

interface KpiCardProps {
  label: string;
  value: number;
  icon: string;
  accent: string;
  hint?: string;
  to?: string;
}

const KpiCard: FC<KpiCardProps> = ({ label, value, icon, accent, hint, to }) => {
  const body = (
    <div className="group h-full rounded-2xl border border-gray-200 bg-white p-5 shadow-xs transition-all hover:border-gray-300 hover:shadow-md">
      <div className="flex items-start justify-between">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${accent}`}>
          <span className="material-symbols-outlined text-[22px]">{icon}</span>
        </div>
        {to && (
          <span className="material-symbols-outlined text-[18px] text-gray-300 transition-colors group-hover:text-brand-600">
            arrow_outward
          </span>
        )}
      </div>
      <p className="mt-4 text-3xl font-bold tracking-tight text-gray-900">{formatNumber(value)}</p>
      <p className="mt-1 text-sm font-medium text-gray-600">{label}</p>
      {hint && <p className="mt-2 text-xs text-gray-400">{hint}</p>}
    </div>
  );

  return to ? <Link to={to} className="block h-full">{body}</Link> : body;
};

const SectionCard: FC<{ title: string; action?: { label: string; to: string }; children: ReactNode }> = ({
  title,
  action,
  children,
}) => (
  <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs">
    <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
      <h3 className="text-sm font-bold text-gray-900">{title}</h3>
      {action && (
        <Link to={action.to} className="flex items-center gap-1 text-xs font-semibold text-brand-700 hover:text-brand-800">
          {action.label}
          <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
        </Link>
      )}
    </div>
    {children}
  </section>
);

const EmptyRow: FC<{ icon: string; text: string }> = ({ icon, text }) => (
  <div className="flex flex-col items-center justify-center px-5 py-10 text-center">
    <span className="material-symbols-outlined mb-2 text-gray-300">{icon}</span>
    <p className="text-sm text-gray-500">{text}</p>
  </div>
);

const Dashboard: FC = () => {
  const { user } = useAppSelector((state) => state.auth);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState<string | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [leadsTotal, setLeadsTotal] = useState(0);
  const [newLeadsCount, setNewLeadsCount] = useState(0);
  const [activityLoading, setActivityLoading] = useState(true);

  useEffect(() => {
    fetchStats()
      .then(setStats)
      .catch((err) => setStatsError(err.message))
      .finally(() => setStatsLoading(false));

    Promise.allSettled([applicationsAPI.getApplications({ per_page: 6 }), leadsAPI.getLeads({ per_page: 5 })])
      .then(([applicationsResult, leadsResult]) => {
        if (applicationsResult.status === 'fulfilled') {
          setApplications(applicationsResult.value.data ?? []);
        }
        if (leadsResult.status === 'fulfilled') {
          const { data, total, counts } = leadsResult.value;
          setLeads(data ?? []);
          setLeadsTotal(total ?? 0);
          setNewLeadsCount(Object.values(counts ?? {}).reduce((sum, item) => sum + (item?.new ?? 0), 0));
        }
      })
      .finally(() => setActivityLoading(false));
  }, []);

  const enrollments = stats?.enrollments;
  const enrollmentTotal = enrollments?.total || 0;
  const funnel = enrollments
    ? [
        { label: 'Записаны', value: enrollments.enrolled, color: 'bg-brand-500' },
        { label: 'Проходят обучение', value: enrollments.in_progress, color: 'bg-amber-400' },
        { label: 'Завершили', value: enrollments.completed, color: 'bg-emerald-500' },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">
            {new Date().toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-gray-900">
            {getGreeting()}, {user?.first_name || user?.username || 'администратор'}
          </h2>
          <p className="mt-1 text-sm text-gray-500">Сводка по платформе Q-Manager и последние обращения клиентов.</p>
        </div>
        {newLeadsCount > 0 && (
          <Link
            to={LINKS.leadsLink}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-800 hover:bg-amber-100 md:self-auto"
          >
            <span className="material-symbols-outlined text-[18px]">notifications_active</span>
            Новых лидов: {newLeadsCount}
          </Link>
        )}
      </div>

      {statsError && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span className="material-symbols-outlined text-[18px]">error</span>
          {statsError}
        </div>
      )}

      {statsLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-40 animate-pulse rounded-2xl border border-gray-200 bg-white p-5">
              <div className="h-10 w-10 rounded-xl bg-gray-100" />
              <div className="mt-5 h-7 w-1/3 rounded bg-gray-100" />
              <div className="mt-2 h-3 w-2/3 rounded bg-gray-100" />
            </div>
          ))}
        </div>
      ) : (
        stats && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              label="Пользователей"
              value={stats.users.total}
              icon="group"
              accent="bg-brand-50 text-brand-700"
              hint={`Администраторов: ${stats.users.admins}`}
              to={LINKS.usersLink}
            />
            <KpiCard
              label="Записей на курсы"
              value={stats.enrollments.total}
              icon="how_to_reg"
              accent="bg-emerald-50 text-emerald-700"
              hint={`Завершили: ${stats.enrollments.completed}`}
              to={LINKS.applicationsLink}
            />
            <KpiCard
              label="Покупок документов"
              value={stats.document_purchases.total}
              icon="shopping_bag"
              accent="bg-violet-50 text-violet-700"
              to={LINKS.applicationsLink}
            />
            <KpiCard
              label="Сертификатов выдано"
              value={stats.certificates.total}
              icon="workspace_premium"
              accent="bg-amber-50 text-amber-700"
            />
            <KpiCard
              label="Курсов"
              value={stats.courses.total}
              icon="school"
              accent="bg-sky-50 text-sky-700"
              hint={`Опубликовано: ${stats.courses.active}`}
              to={LINKS.coursesLink}
            />
            <KpiCard
              label="Документов в базе"
              value={stats.documents.total}
              icon="description"
              accent="bg-indigo-50 text-indigo-700"
              hint={`Активных: ${stats.documents.active}`}
              to={LINKS.documentsLink}
            />
            <KpiCard
              label="Новостей"
              value={stats.news.total}
              icon="newspaper"
              accent="bg-rose-50 text-rose-700"
              hint={`Опубликовано: ${stats.news.published}`}
              to={LINKS.newsLink}
            />
            <KpiCard
              label="Лидов"
              value={leadsTotal}
              icon="contact_phone"
              accent="bg-teal-50 text-teal-700"
              hint={`Новых: ${newLeadsCount}`}
              to={LINKS.leadsLink}
            />
          </div>
        )
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <SectionCard title="Последние заявки" action={{ label: 'Все заявки', to: LINKS.applicationsLink }}>
            {activityLoading ? (
              <div className="divide-y divide-gray-100">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex animate-pulse items-center gap-3 px-5 py-3.5">
                    <div className="h-9 w-9 rounded-lg bg-gray-100" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 w-1/3 rounded bg-gray-100" />
                      <div className="h-3 w-1/2 rounded bg-gray-100" />
                    </div>
                  </div>
                ))}
              </div>
            ) : applications.length === 0 ? (
              <EmptyRow icon="inbox" text="Заявок пока нет" />
            ) : (
              <ul className="divide-y divide-gray-100">
                {applications.slice(0, 6).map((application) => {
                  const type = applicationTypeLabels[application.type] ?? { label: application.type, icon: 'assignment' };
                  const status = applicationStatusLabels[application.payment_status] ?? {
                    label: application.payment_status,
                    className: 'bg-gray-100 text-gray-600',
                  };
                  return (
                    <li key={`${application.type}-${application.id}`} className="flex items-center gap-3 px-5 py-3.5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-500">
                        <span className="material-symbols-outlined text-[20px]">{type.icon}</span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-gray-900">
                          {[application.first_name, application.last_name].filter(Boolean).join(' ') || application.email}
                        </p>
                        <p className="truncate text-xs text-gray-500">
                          {type.label}: {application.item_title}
                        </p>
                      </div>
                      <div className="hidden shrink-0 text-right sm:block">
                        <span className={`admin-badge ${status.className}`}>{status.label}</span>
                        <p className="mt-1 text-[11px] text-gray-400">{formatDate(application.created_at)}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </SectionCard>
        </div>

        <div className="space-y-6">
          <SectionCard title="Быстрые действия">
            <div className="grid grid-cols-1 gap-1 p-2">
              {quickActions.map((action) => (
                <Link
                  key={action.id}
                  to={action.path}
                  className="group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-gray-50"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                    <span className="material-symbols-outlined text-[20px]">{action.icon}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-gray-900">{action.title}</p>
                    <p className="truncate text-xs text-gray-500">{action.description}</p>
                  </div>
                  <span className="material-symbols-outlined text-[18px] text-gray-300 group-hover:text-brand-600">
                    chevron_right
                  </span>
                </Link>
              ))}
            </div>
          </SectionCard>

          {enrollmentTotal > 0 && (
            <SectionCard title="Прогресс обучения">
              <div className="space-y-4 p-5">
                <div className="flex h-2.5 overflow-hidden rounded-full bg-gray-100">
                  {funnel.map((step) => (
                    <div
                      key={step.label}
                      className={step.color}
                      style={{ width: `${(step.value / enrollmentTotal) * 100}%` }}
                    />
                  ))}
                </div>
                <ul className="space-y-2.5">
                  {funnel.map((step) => (
                    <li key={step.label} className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 text-gray-600">
                        <span className={`h-2.5 w-2.5 rounded-full ${step.color}`} />
                        {step.label}
                      </span>
                      <span className="font-semibold text-gray-900">
                        {step.value}
                        <span className="ml-1.5 text-xs font-medium text-gray-400">
                          {Math.round((step.value / enrollmentTotal) * 100)}%
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </SectionCard>
          )}
        </div>
      </div>

      <SectionCard title="Обращения из чата и форм" action={{ label: 'Все лиды', to: LINKS.leadsLink }}>
        {activityLoading ? (
          <div className="h-32 animate-pulse" />
        ) : leads.length === 0 ? (
          <EmptyRow icon="forum" text="Обращений пока нет" />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50/70 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                  <th className="px-5 py-3">Контакт</th>
                  <th className="px-5 py-3">Вопрос</th>
                  <th className="px-5 py-3">Статус</th>
                  <th className="px-5 py-3 text-right">Дата</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {leads.slice(0, 5).map((lead) => {
                  const status = applicationStatusLabels[lead.status] ?? {
                    label: lead.status,
                    className: 'bg-gray-100 text-gray-600',
                  };
                  return (
                    <tr key={lead.id} className="text-sm">
                      <td className="whitespace-nowrap px-5 py-3.5">
                        <p className="font-semibold text-gray-900">{lead.name || 'Без имени'}</p>
                        <p className="text-xs text-gray-500">{lead.phone}</p>
                      </td>
                      <td className="max-w-md px-5 py-3.5">
                        <p className="line-clamp-2 text-gray-600">{lead.question}</p>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5">
                        <span className={`admin-badge ${status.className}`}>{status.label}</span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-right text-xs text-gray-400">
                        {formatDate(lead.created_at)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>
    </div>
  );
};

export default Dashboard;
