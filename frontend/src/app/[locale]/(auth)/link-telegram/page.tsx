"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { usersApi } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Send, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

export default function LinkTelegramPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");
  
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleLink = async () => {
    if (!token) return;
    
    setStatus("loading");
    try {
      await usersApi.linkTelegram(token);
      setStatus("success");
      toast.success("¡Cuenta vinculada con éxito!");
    } catch (err: any) {
      console.error(err);
      setStatus("error");
      setErrorMsg(err.response?.data?.detail || "Hubo un error al vincular la cuenta.");
      toast.error("Error en la vinculación.");
    }
  };

  if (!token) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <CardTitle className="text-destructive">Acceso Inválido</CardTitle>
            <CardDescription>
              Falta el token de vinculación. Por favor, inicia este proceso desde el Bot de Telegram.
            </CardDescription>
          </CardHeader>
          <CardFooter className="flex justify-center">
            <Button asChild variant="outline">
              <Link href="/">Volver al Inicio</Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-[60vh] p-4">
      <Card className="w-full max-w-md overflow-hidden border-2 border-primary/20 shadow-2xl glass animate-in fade-in zoom-in duration-500">
        <div className="h-2 bg-gradient-to-r from-primary via-blue-500 to-primary animate-pulse" />
        
        <CardHeader className="text-center pb-2">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-primary/20">
            <Send className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-2xl font-black italic tracking-tighter">
            VINCULAR <span className="text-primary">TELEGRAM</span>
          </CardTitle>
          <CardDescription className="text-base">
            Conecta tu cuenta de Ozmar Sport con tu Telegram para recibir alertas premium.
          </CardDescription>
        </CardHeader>

        <CardContent className="py-6">
          {status === "idle" && (
            <div className="bg-muted/50 rounded-lg p-4 text-sm space-y-3 border border-muted-foreground/10">
              <div className="flex gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />
                <p>Recibe predicciones personalizadas al instante.</p>
              </div>
              <div className="flex gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />
                <p>Alertas de goles y marcadores en vivo de tus equipos.</p>
              </div>
              <div className="flex gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />
                <p>Acceso exclusivo a estrategias de apuestas de la IA.</p>
              </div>
            </div>
          )}

          {status === "success" && (
            <div className="text-center space-y-4 py-4 animate-in slide-in-from-bottom-2">
              <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8 text-green-500" />
              </div>
              <h3 className="text-xl font-bold">¡Vinculación Exitosa!</h3>
              <p className="text-muted-foreground">
                Tu Telegram ahora está conectado. Ya puedes volver al Bot para disfrutar de las nuevas funciones.
              </p>
            </div>
          )}

          {status === "error" && (
            <div className="text-center space-y-4 py-4">
              <div className="w-12 h-12 bg-destructive/20 rounded-full flex items-center justify-center mx-auto">
                <XCircle className="w-8 h-8 text-destructive" />
              </div>
              <h3 className="text-xl font-bold text-destructive">Error de Vinculación</h3>
              <p className="text-muted-foreground">{errorMsg}</p>
            </div>
          )}
        </CardContent>

        <CardFooter className="flex flex-col gap-3">
          {status === "idle" && (
            <Button 
              onClick={handleLink} 
              className="w-full h-12 text-lg font-bold shadow-lg shadow-primary/20"
            >
              Confirmar Vinculación
            </Button>
          )}

          {(status === "success" || status === "error") && (
            <Button asChild variant="outline" className="w-full h-12 font-bold">
              <Link href="/dashboard">Ir al Dashboard</Link>
            </Button>
          )}

          {status === "loading" && (
            <Button disabled className="w-full h-12 text-lg font-bold">
              <Loader2 className="w-5 h-5 animate-spin mr-2" />
              Procesando...
            </Button>
          )}

          <p className="text-[10px] text-center text-muted-foreground uppercase tracking-widest font-bold">
            Ozmar Sport Deportes © 2026
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
