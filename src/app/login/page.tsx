import { LoginForm } from '@/components/auth/login-form'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Login | SECTI EDU CRM',
  description: 'Entre no Sistema de Gestão do Eixo Educação',
}

export default function LoginPage() {
  return <LoginForm />
}
