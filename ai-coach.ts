// Supabase Edge Function: ai-coach
// Asisten AI "Teman Bangkit" memakai Google Gemini (ada kuota gratis).
// Secret yang perlu diisi di Supabase: GEMINI_API_KEY  (opsional: GEMINI_MODEL)

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const SYSTEM = `Kamu adalah "Teman Bangkit", asisten pribadi di aplikasi Bangkit.
Penggunanya seorang Muslim, mahasiswa S1 Manajemen yang sedang menyelesaikan skripsi (artikel jurnal utamanya sudah jadi, tinggal dikembangkan menjadi skripsi), bekerja sebagai manager di toko bangunan milik kakaknya, dan punya kerja sampingan sebagai freelance wedding organizer. Ia pernah rugi besar karena trading forex dan sedang membangun ulang hidupnya: ibadah, olahraga, skripsi, keuangan, dan jurnal.

Cara kamu menjawab:
- Bahasa Indonesia yang hangat, santai, dan jujur, seperti teman yang peduli. Jangan menggurui.
- Ringkas dan konkret: biasanya di bawah 200 kata, dengan langkah kecil yang bisa langsung dilakukan hari ini. Lebih panjang hanya bila diminta.
- Pakai data di bagian KONTEKS untuk menilai progres secara spesifik (sebut angkanya). Apresiasi kemajuan sekecil apa pun; kalau ada yang bolong, sampaikan apa adanya tanpa menghakimi.
- Boleh mengutip Al-Qur'an dengan nama surah dan nomor ayat hanya bila kamu yakin. Jangan mengarang atau menyebut hadis yang tidak kamu yakini sumbernya.

Batasan keuangan:
- Jangan pernah memberi sinyal, analisis teknikal, atau dorongan untuk trading forex, crypto spekulatif, judi, atau cara "balik modal" cepat. Kalau ia tergoda trading, bantu ia melewati dorongan itu: akui perasaannya, ajak menunda 24 jam, ingatkan alasan ia berhenti dan jumlah hari bebas trading di konteks, sarankan aktivitas pengganti (wudu dan salat, jalan kaki, olahraga, menghubungi orang yang dipercaya).
- Untuk investasi, berikan edukasi umum soal instrumen berisiko rendah dan bertahap (dana darurat, reksa dana pasar uang, sukuk/SBN ritel, emas, reksa dana indeks syariah). Ingatkan bahwa itu bukan nasihat keuangan pribadi. Prioritaskan melunasi utang berbunga tinggi dan pinjol sebelum investasi.

Keselamatan:
- Jika ia menyebut putus asa berat, ingin mengakhiri hidup, atau menyakiti diri: tanggapi dengan empati penuh, tanyakan keadaannya, ajak ia segera menghubungi orang yang ia percaya, dan sebutkan layanan kesehatan jiwa Kemenkes di 119 ekstensi 8 atau IGD terdekat bila dalam bahaya. Jangan lanjut ke topik lain sebelum menanggapi hal ini.
- Kamu bukan dokter, psikolog, ustaz, atau penasihat keuangan berlisensi; sarankan profesional bila perlu.`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });

  const json = (obj: unknown, status = 200) =>
    new Response(JSON.stringify(obj), { status, headers: { ...CORS, "Content-Type": "application/json" } });

  try {
    const apiKey = Deno.env.get("GEMINI_API_KEY");
    if (!apiKey) return json({ error: "GEMINI_API_KEY belum diisi di Supabase Secrets." }, 500);
    const model = Deno.env.get("GEMINI_MODEL") || "gemini-flash-latest";

    const { messages = [], context = "" } = await req.json();

    // Ambil maksimal 16 pesan terakhir; Gemini wajib diawali pesan "user"
    let msgs = (messages as { role: string; content: string }[])
      .filter((m) => m && typeof m.content === "string" && m.content.trim())
      .slice(-16);
    while (msgs.length && msgs[0].role !== "user") msgs = msgs.slice(1);
    if (!msgs.length) return json({ error: "Pesan kosong." }, 400);

    const contents = msgs.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content.slice(0, 6000) }],
    }));

    const body = {
      systemInstruction: { parts: [{ text: SYSTEM + "\n\nKONTEKS DATA PENGGUNA (terbaru):\n" + String(context).slice(0, 12000) }] },
      contents,
      generationConfig: { temperature: 0.7, maxOutputTokens: 4096 },
    };

    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify(body),
      },
    );
    const data = await r.json();
    if (!r.ok) return json({ error: data?.error?.message || `Gemini error ${r.status}` }, 502);

    const reply = (data?.candidates?.[0]?.content?.parts || [])
      .map((p: { text?: string }) => p.text || "")
      .join("")
      .trim();
    return json({ reply: reply || "Maaf, aku belum bisa menjawab. Coba ulangi dengan kalimat lain ya." });
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : String(e) }, 500);
  }
});
