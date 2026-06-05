import { FormEvent, useEffect, useState } from "react";
import { Eye, EyeOff, KeyRound, Mail, Save, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FieldLabel, InfoHint } from "./AdminFields";

type AccountTabProps = {
  currentEmail: string;
  savingKey: string;
  onUpdateAccount: (payload: { email?: string; password?: string }) => void;
  onCreateAdmin: (email: string) => void;
};

export function AccountTab({
  currentEmail,
  savingKey,
  onUpdateAccount,
  onCreateAdmin,
}: AccountTabProps) {
  const [email, setEmail] = useState(currentEmail);
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  useEffect(() => {
    setEmail(currentEmail);
  }, [currentEmail]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextEmail = email.trim();
    const nextPassword = password.trim();
    const payload: { email?: string; password?: string } = {};

    if (nextEmail && nextEmail !== currentEmail) {
      payload.email = nextEmail;
    }

    if (nextPassword) {
      if (nextPassword.length < 6) {
        window.alert("A nova senha precisa ter pelo menos 6 caracteres.");
        return;
      }

      if (nextPassword !== passwordConfirmation) {
        window.alert("A confirmação da senha não confere.");
        return;
      }

      payload.password = nextPassword;
    }

    onUpdateAccount(payload);
    setPassword("");
    setPasswordConfirmation("");
  }

  function handleCreateAdmin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextEmail = newAdminEmail.trim();

    if (!nextEmail) {
      window.alert("Informe o e-mail do novo administrador.");
      return;
    }

    onCreateAdmin(nextEmail);
    setNewAdminEmail("");
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
      <form onSubmit={handleSubmit} className="rounded-lg border border-slate-300 bg-slate-50 p-5 shadow-sm">
        <div className="mb-5 border-b border-slate-200 pb-4">
          <h2 className="text-lg font-black text-blue-950">Minha conta</h2>
          <p className="text-sm text-slate-500">
            Atualize o e-mail ou a senha do acesso que está logado agora.
          </p>
        </div>

        <div className="grid gap-4">
          <div>
            <FieldLabel
              htmlFor="account-email"
              help="Este é o e-mail usado para login. Ao trocar, o Supabase pode pedir confirmação no novo endereço."
            >
              E-mail de login
            </FieldLabel>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                id="account-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="rounded-md pl-9"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <FieldLabel
                htmlFor="account-password"
                help="Preencha apenas se quiser trocar a senha. Senhas curtas demais serão recusadas."
              >
                Nova senha
              </FieldLabel>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  id="account-password"
                  type={isPasswordVisible ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="rounded-md px-9"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setIsPasswordVisible((current) => !current)}
                  className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-200 hover:text-blue-950"
                  aria-label={isPasswordVisible ? "Ocultar senha" : "Mostrar senha"}
                >
                  {isPasswordVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <FieldLabel htmlFor="account-password-confirmation">
                Confirmar nova senha
              </FieldLabel>
              <Input
                id="account-password-confirmation"
                type={isPasswordVisible ? "text" : "password"}
                value={passwordConfirmation}
                onChange={(event) => setPasswordConfirmation(event.target.value)}
                className="rounded-md"
                autoComplete="new-password"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2 border-t border-slate-200 pt-4">
            <Button
              type="submit"
              disabled={savingKey === "account"}
              className="rounded-md bg-blue-950 text-white hover:bg-blue-900"
            >
              <Save className="mr-2 h-4 w-4" />
              Salvar conta
            </Button>
          </div>
        </div>
      </form>

      <form onSubmit={handleCreateAdmin} className="rounded-lg border border-slate-300 bg-slate-50 p-5 shadow-sm">
        <div className="mb-5 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-orange-500" />
            <h2 className="font-black text-blue-950">Cadastrar novo e-mail</h2>
            <InfoHint text="Cria outro acesso para entrar no painel. O servidor gera uma senha aleatória e envia os dados para o e-mail cadastrado. Limite: 3 administradores." />
          </div>
          <p className="mt-1 text-sm text-slate-500">
            O sistema gera a senha e envia o convite por e-mail. Limite: 3 administradores.
          </p>
        </div>

        <div className="grid gap-4">
          <div>
            <FieldLabel htmlFor="new-admin-email">
              Novo e-mail de acesso
            </FieldLabel>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                id="new-admin-email"
                type="email"
                value={newAdminEmail}
                onChange={(event) => setNewAdminEmail(event.target.value)}
                className="rounded-md pl-9"
                autoComplete="off"
              />
            </div>
          </div>

          <Button
            type="submit"
            disabled={savingKey === "admin-create"}
            className="rounded-md bg-blue-950 text-white hover:bg-blue-900"
          >
            <UserPlus className="mr-2 h-4 w-4" />
            {savingKey === "admin-create" ? "Enviando convite..." : "Gerar senha e enviar convite"}
          </Button>
        </div>
      </form>
    </div>
  );
}
