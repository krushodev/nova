import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Shield, Zap, Users } from 'lucide-react';
import { Formik, Form, Field } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-hot-toast';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { login, register, loginWithGoogle } from '@/features/auth/api/authApi';
import { Button } from '@/shared/ui/Button';
import { Input } from '@/shared/ui/Input';
import { ThemeToggle } from '@/components/ThemeToggle';
import { LanguageSelector } from '@/components/LanguageSelector';
import { cn } from '@/shared/lib/utils';

interface LoginFormValues {
  email: string;
  password: string;
  name?: string;
}

export const LoginPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { setToken, fetchUser } = useAuthStore();

  const loginSchema = Yup.object().shape({
    email: Yup.string()
      .email(t('auth.validation.emailInvalid') || 'Email inválido')
      .required(t('auth.validation.emailRequired') || 'Email es requerido'),
    password: Yup.string()
      .min(6, t('auth.validation.passwordMin') || 'La contraseña debe tener al menos 6 caracteres')
      .required(t('auth.validation.passwordRequired') || 'Contraseña es requerida')
  });

  const registerSchema = Yup.object().shape({
    name: Yup.string()
      .min(2, t('auth.validation.nameMin') || 'El nombre debe tener al menos 2 caracteres')
      .required(t('auth.validation.nameRequired') || 'Nombre es requerido'),
    email: Yup.string()
      .email(t('auth.validation.emailInvalid') || 'Email inválido')
      .required(t('auth.validation.emailRequired') || 'Email es requerido'),
    password: Yup.string()
      .min(6, t('auth.validation.passwordMin') || 'La contraseña debe tener al menos 6 caracteres')
      .required(t('auth.validation.passwordRequired') || 'Contraseña es requerida')
  });

  const handleSubmit = async (values: LoginFormValues, { setSubmitting, resetForm }: { setSubmitting: (isSubmitting: boolean) => void; resetForm: () => void }) => {
    try {
      if (isLogin) {
        const res = await login(values.email, values.password);
        if (res.token) {
          setToken(res.token);
          await fetchUser();
          toast.success(t('auth.loginSuccess') || '¡Bienvenido de nuevo!');
          navigate('/');
        }
      } else {
        const res = await register(values.email, values.password, values.name!);
        if (res.success) {
          toast.success(t('auth.accountCreated') || '¡Cuenta creada exitosamente!');
          resetForm();
        }
      }
    } catch (err: unknown) {
      const errorMessage = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || t('common.error') || 'Algo salió mal';
      toast.error(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = () => {
    loginWithGoogle();
  };

  const [isLogin, setIsLogin] = React.useState(true);

  const initialValues: LoginFormValues = {
    email: '',
    password: '',
    name: ''
  };

  const schema = isLogin ? loginSchema : registerSchema;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/30 flex">
      <div className="hidden lg:flex lg:flex-1 bg-gradient-to-br from-primary/10 via-transparent to-accent/10 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-accent/5"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-accent/10 rounded-full blur-3xl"></div>

        <div className="relative z-10 flex flex-col justify-center px-12 py-16 space-y-8">
          <div className="space-y-6">
            <div className="flex flex-col items-start gap-4">
              <img src="/logo-name.png" alt="Nova" className="h-40 w-auto object-contain" />
              <p className="text-sm text-muted-foreground font-medium tracking-wider uppercase">{t('common.tagline')}</p>
            </div>

            <div className="space-y-6 pt-4">
              <div>
                <h2 className="text-4xl font-bold text-foreground">{t('login.heroTitle')}</h2>
                <p className="text-lg text-muted-foreground mt-3 max-w-lg leading-relaxed">{t('login.heroDescription')}</p>
              </div>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Zap className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{t('login.feature1Title')}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{t('login.feature1Description')}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Shield className="w-5 h-5 text-accent" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{t('login.feature2Title')}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{t('login.feature2Description')}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-muted/50 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Users className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{t('login.feature3Title')}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{t('login.feature3Description')}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 lg:max-w-xl flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-sm space-y-8">
          <div className="text-center space-y-4">
            <div className="flex justify-center lg:hidden mb-6">
              <img src="/logo-name.png" alt="Nova" className="h-24 w-auto object-contain" />
            </div>
            <h3 className="text-2xl font-bold text-foreground">{isLogin ? t('auth.signIn') : t('auth.createAccount')}</h3>
            <p className="text-sm text-muted-foreground">{isLogin ? t('auth.welcomeBack') : t('auth.joinNova')}</p>
          </div>

          <div className="flex justify-center gap-2">
            <ThemeToggle />
            <LanguageSelector />
          </div>

          <Formik key={isLogin ? 'login' : 'register'} initialValues={initialValues} validationSchema={schema} onSubmit={handleSubmit} enableReinitialize>
            {({ isSubmitting }) => {
              return (
                <Form className="space-y-5">
                  {!isLogin && (
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">{t('auth.fullName')}</label>
                      <Field name="name">
                        {({ field, meta }: any) => (
                          <div>
                            <Input
                              {...field}
                              placeholder={t('auth.namePlaceholder')}
                              className={cn('h-11 rounded-xl border-border/50 bg-background/50 backdrop-blur-sm', meta.touched && meta.error && 'border-destructive focus-visible:ring-destructive')}
                            />
                            {meta.touched && meta.error && <p className="mt-1 text-xs text-destructive">{meta.error}</p>}
                          </div>
                        )}
                      </Field>
                    </div>
                  )}

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">{t('auth.emailAddress')}</label>
                    <Field name="email">
                      {({ field, meta }: any) => (
                        <div>
                          <Input
                            {...field}
                            type="email"
                            placeholder={t('auth.emailPlaceholder')}
                            className={cn('h-11 rounded-xl border-border/50 bg-background/50 backdrop-blur-sm', meta.touched && meta.error && 'border-destructive focus-visible:ring-destructive')}
                          />
                          {meta.touched && meta.error && <p className="mt-1 text-xs text-destructive">{meta.error}</p>}
                        </div>
                      )}
                    </Field>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">{t('auth.password')}</label>
                    <Field name="password">
                      {({ field, meta }: any) => (
                        <div>
                          <Input
                            {...field}
                            type="password"
                            placeholder={t('auth.passwordPlaceholder')}
                            className={cn('h-11 rounded-xl border-border/50 bg-background/50 backdrop-blur-sm', meta.touched && meta.error && 'border-destructive focus-visible:ring-destructive')}
                          />
                          {meta.touched && meta.error && <p className="mt-1 text-xs text-destructive">{meta.error}</p>}
                        </div>
                      )}
                    </Field>
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-11 rounded-xl bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-white border-0 shadow-lg shadow-primary/20 font-semibold"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? t('auth.pleaseWait') : isLogin ? t('auth.signIn') : t('auth.createAccount')}
                  </Button>

                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t border-border/50" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-background px-2 text-muted-foreground">{t('auth.or') || 'O'}</span>
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    className="w-full h-11 rounded-xl border-border/50 bg-background/50 backdrop-blur-sm hover:bg-muted/50 font-medium"
                    onClick={handleGoogleLogin}
                  >
                    <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                    </svg>
                    {t('auth.signInWithGoogle') || 'Continuar con Google'}
                  </Button>
                </Form>
              );
            }}
          </Formik>

          <div className="space-y-4">
            <div className="text-center text-sm">
              <span className="text-muted-foreground">{isLogin ? t('auth.noAccount') + ' ' : t('auth.hasAccount') + ' '}</span>
              <button
                type="button"
                onClick={() => {
                  setIsLogin(!isLogin);
                }}
                className="text-primary hover:text-primary/80 font-medium transition-colors"
              >
                {isLogin ? t('auth.signUp') : t('auth.signIn')}
              </button>
            </div>

            <div className="pt-4 border-t border-border/50">
              <Button variant="ghost" className="w-full h-10 rounded-xl border border-border/50 hover:bg-muted/50" onClick={() => navigate('/')}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                {t('auth.backToTrading')}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
