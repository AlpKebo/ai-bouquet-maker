// fal.ai görselleri başka bir domain'de durduğu için tarayıcıda <a download>
// doğrudan çalışmaz. Görseli burada proxy'leyip indirilebilir hale getiriyoruz.

const ALLOWED_HOSTS = ["fal.media", "fal.ai"];

function isAllowed(url: URL) {
  return ALLOWED_HOSTS.some(
    (host) => url.hostname === host || url.hostname.endsWith(`.${host}`)
  );
}

export async function GET(request: Request) {
  const raw = new URL(request.url).searchParams.get("url");
  if (!raw) {
    return Response.json({ error: "url parametresi eksik." }, { status: 400 });
  }

  let target: URL;
  try {
    target = new URL(raw);
  } catch {
    return Response.json({ error: "Geçersiz url." }, { status: 400 });
  }

  if (target.protocol !== "https:" || !isAllowed(target)) {
    return Response.json({ error: "İzin verilmeyen adres." }, { status: 400 });
  }

  const upstream = await fetch(target);
  if (!upstream.ok || !upstream.body) {
    return Response.json({ error: "Görsel indirilemedi." }, { status: 502 });
  }

  return new Response(upstream.body, {
    headers: {
      "Content-Type": upstream.headers.get("content-type") ?? "image/jpeg",
      "Content-Disposition": 'attachment; filename="buket.jpg"',
    },
  });
}
