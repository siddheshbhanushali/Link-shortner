import LoginForm from "@/components/auth/LoginForm";

export default function LoginPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-2">Welcome back</h1>
      <p className="text-zinc-400 mb-8">Sign in to your account to continue</p>
      <LoginForm />
    </div>
  );
}
