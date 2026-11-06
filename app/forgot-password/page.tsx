import ForgotPasswordForm from "@/components/ForgotPasswordForm";

export default function ForgotPasswordPage() {
  return (
    <main className="pulmocare-background login-page-background relative flex min-h-screen w-full items-center justify-center px-4 py-6 sm:px-6">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm dark:bg-gray-900">
        <ForgotPasswordForm />
      </div>
    </main>
  );
}