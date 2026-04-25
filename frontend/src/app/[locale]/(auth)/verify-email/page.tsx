"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";

function VerifyContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");

  useEffect(() => {
    if (!token) { setStatus("error"); return; }
    // En producción: llamar a API para verificar
    setTimeout(() => setStatus("success"), 2000);
  }, [token]);

  return (
    <div className="text-center py-12 space-y-6">
      {status === "loading" && <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto" />}
      {status === "success" && (
        <>
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
          <h2 className="text-2xl font-bold">¡Cuenta Verificada!</h2>
          <p className="text-muted-foreground">Ya puedes acceder a todas las funciones Pro.</p>
          <button onClick={() => router.push("/dashboard")} className="px-8 py-3 bg-primary rounded-xl font-bold">Ir al Panel</button>
        </>
      )}
      {status === "error" && <XCircle className="w-16 h-16 text-red-500 mx-auto" />}
    </div>
  );
}

export default function VerifyEmailPage() {
  return <Suspense><VerifyContent /></Suspense>;
}
