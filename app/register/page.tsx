export const dynamic = "force-dynamic";

import Image from "next/image";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import RegisterAccountForm from "@/components/forms/RegisterAccountForm";
import { getCurrentUserRole } from "@/lib/actions/auth.actions";

const Register = async () => {
  // Check the currently authenticated user's role
  const role = await getCurrentUserRole();

  // Only admins and doctors can register new patients
  if (role !== "admin" && role !== "doctor") {
    redirect("/login");
  }

  return (
    <main className="pulmocare-background login-page-background relative flex min-h-screen w-full items-center justify-center px-4 py-6 sm:px-6">
      {/* REGISTRATION CONTAINER */}
      <div className="relative grid w-full max-w-3xl grid-cols-1 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl dark:border-dark-500 dark:bg-dark-400 lg:grid-cols-2">

        {/* TOP RED GRADIENT ACCENT */}
        <div className="absolute left-0 top-0 z-20 h-1 w-full bg-gradient-to-r from-red-600 via-red-500 to-yellow-400" />

        {/* LEFT SIDE - IMAGE */}
        <div className="relative hidden min-h-[420px] lg:block">
          <Image
            src="/assets/images/register.jpg"
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 0px"
            alt="PulmoCare healthcare professional"
            className="object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-gray-950/80 via-gray-950/10 to-transparent" />

          <div className="absolute bottom-0 left-0 z-10 p-6 text-white">
            <h2 className="text-2xl font-bold leading-tight">
              Your Health,
              <br />
              Our Priority.
            </h2>

            <p className="mt-2 max-w-xs text-xs leading-5 text-white/80">
              Create your PulmoCare account and take the first step toward understanding your respiratory health.
            </p>
          </div>
        </div>

        {/* RIGHT SIDE - REGISTRATION FORM */}
        <div className="flex min-w-0 flex-col justify-center p-6 sm:p-7">
          <div className="mx-auto w-full max-w-xs">
            <Suspense
              fallback={
                <div className="flex min-h-[300px] items-center justify-center">
                  <div className="h-8 w-8 animate-spin rounded-full border-4 border-red-600 border-t-transparent" />
                </div>
              }
            >
              <RegisterAccountForm />
            </Suspense>
          </div>

          <p className="mt-6 text-center text-xs text-gray-400 dark:text-gray-500">
            © 2026 Naval Doctor Inc. All rights reserved.
          </p>
        </div>

      </div>
    </main>
  );
};

export default Register;
