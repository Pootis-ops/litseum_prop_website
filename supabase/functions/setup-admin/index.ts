const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Метод не поддерживается" }),
      { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }

  try {
    const adminKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const projectUrl = Deno.env.get("SUPABASE_URL");
    if (!adminKey || !projectUrl) {
      return new Response(
        JSON.stringify({ error: "Сервер не настроен" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    let body: { email?: string; password?: string };
    try {
      body = await req.json();
    } catch {
      return new Response(
        JSON.stringify({ error: "Неверный запрос" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const email = (body.email ?? "").trim().toLowerCase();
    const password = body.password ?? "";

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return new Response(
        JSON.stringify({ error: "Введите корректную почту" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }
    if (password.length < 6) {
      return new Response(
        JSON.stringify({ error: "Пароль должен быть не короче 6 символов" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const authHeaders = {
      Authorization: `Bearer ${adminKey}`,
      apikey: adminKey,
      "Content-Type": "application/json",
    };

    // Refuse if an administrator already exists (checked with service rights).
    const usersResp = await fetch(`${projectUrl}/auth/v1/admin/users?per_page=1`, {
      headers: authHeaders,
    });
    if (usersResp.ok) {
      const usersData = await usersResp.json();
      const total = typeof usersData?.total === "number"
        ? usersData.total
        : (usersData?.users?.length ?? 0);
      if (total > 0) {
        return new Response(
          JSON.stringify({ error: "Аккаунт администратора уже создан" }),
          { status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
    }

    // Create the admin with a flag in app_metadata (server-managed, user-immutable).
    const createResp = await fetch(`${projectUrl}/auth/v1/admin/users`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        email,
        password,
        email_confirm: true,
        app_metadata: { site_admin: true },
      }),
    });

    if (!createResp.ok) {
      const errText = await createResp.text();
      console.error("Create admin failed:", errText);
      return new Response(
        JSON.stringify({ error: "Не получилось создать аккаунт. Возможно, аккаунт уже создан." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    return new Response(
      JSON.stringify({ ok: true }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    console.error("setup-admin error:", err);
    return new Response(
      JSON.stringify({ error: "Внутренняя ошибка сервера" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
