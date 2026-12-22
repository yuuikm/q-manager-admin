import { type FC, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useAppDispatch, useAppSelector } from 'store/hooks';
import { login, clearError } from 'store/authSlice';

const validationSchema = Yup.object({
  email: Yup.string()
    .email('Введите корректный email')
    .required('Email обязателен'),
  password: Yup.string()
    .min(6, 'Пароль должен содержать минимум 6 символов')
    .required('Пароль обязателен'),
});

const Login: FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { isAuthenticated, user, isLoading, error } = useAppSelector((state: any) => state.auth);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'admin') {
        navigate('/dashboard');
      } else {
        setSubmitError('Доступ запрещен. Требуются права администратора.');
        dispatch(clearError());
      }
    }
  }, [isAuthenticated, user, navigate, dispatch]);

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const formik = useFormik({
    initialValues: {
      email: '',
      password: '',
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        setSubmitError(null);
        await dispatch(login(values)).unwrap();
      } catch (error) {
        setSubmitError(error instanceof Error ? error.message : 'Ошибка входа');
      }
    },
  });

  const fieldError = (name: 'email' | 'password') =>
    formik.touched[name] && formik.errors[name] ? formik.errors[name] : null;

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-brand-950 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-brand-600/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -left-20 h-[28rem] w-[28rem] rounded-full bg-brand-500/20 blur-3xl" />
        <div className="relative flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-600 text-white">
            <span className="material-symbols-outlined text-[22px]">verified</span>
          </div>
          <span className="text-lg font-bold tracking-tight text-white">Q-Manager</span>
        </div>
        <div className="relative max-w-md">
          <h1 className="text-4xl font-bold leading-tight tracking-tight text-white">
            Панель управления учебным центром
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-300">
            Курсы, база регламентов СМК, материалы для менеджеров, заявки и обращения клиентов в одном месте.
          </p>
          <div className="mt-8 grid grid-cols-3 gap-3">
            {[
              { icon: 'school', label: 'Курсы' },
              { icon: 'description', label: 'Документы' },
              { icon: 'assignment', label: 'Заявки' },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                <span className="material-symbols-outlined text-brand-300">{item.icon}</span>
                <p className="mt-2 text-sm font-semibold text-white">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
        <p className="relative text-xs text-slate-400">ТОО «ИнтерСерт Консалтинг ЦентрАзия»</p>
      </div>

      <div className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-700 text-white">
              <span className="material-symbols-outlined text-[20px]">verified</span>
            </div>
            <span className="text-lg font-bold tracking-tight text-gray-900">Q-Manager</span>
          </div>

          <h2 className="text-2xl font-bold tracking-tight text-gray-900">Вход в панель</h2>
          <p className="mt-1.5 text-sm text-gray-500">Доступ только для администраторов системы</p>

          <form className="mt-8 space-y-5" onSubmit={formik.handleSubmit} noValidate>
            <div>
              <label htmlFor="email" className="admin-label">Email</label>
              <div className="relative">
                <span className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[20px] text-gray-400">
                  mail
                </span>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  className={`admin-input pl-10 ${fieldError('email') ? '!border-red-400' : ''}`}
                  placeholder="admin@q-manager.kz"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.email}
                />
              </div>
              {fieldError('email') && (
                <p className="mt-1.5 text-xs font-medium text-red-600">{fieldError('email')}</p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="admin-label">Пароль</label>
              <div className="relative">
                <span className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[20px] text-gray-400">
                  lock
                </span>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className={`admin-input px-10 ${fieldError('password') ? '!border-red-400' : ''}`}
                  placeholder="Введите пароль"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.password}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                  className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-gray-400 hover:text-gray-700"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
              {fieldError('password') && (
                <p className="mt-1.5 text-xs font-medium text-red-600">{fieldError('password')}</p>
              )}
            </div>

            {(error || submitError) && (
              <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700">
                <span className="material-symbols-outlined text-[18px]">error</span>
                <span>{error || submitError}</span>
              </div>
            )}

            <button type="submit" disabled={isLoading} className="admin-button admin-button-primary w-full py-2.5">
              {isLoading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Вход...
                </>
              ) : (
                <>
                  Войти
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
