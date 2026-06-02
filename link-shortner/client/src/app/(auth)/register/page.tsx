import RegisterForm from "@/components/auth/RegisterForm";

export default function RegisterPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-2">Create an account</h1>
      <p className="text-zinc-400 mb-8">
        Start shortening links and tracking analytics
      </p>
      <RegisterForm />
    </div>
  );
}