export async function inviteAdmin(email: string, accessToken?: string | null) {
  const response = await fetch("/api/admin-invite.php", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken || ""}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email }),
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(payload?.error || "Não foi possível cadastrar o novo e-mail.");
  }

  return payload as {
    message: string;
    admins_count: number;
    admins_limit: number;
  };
}
