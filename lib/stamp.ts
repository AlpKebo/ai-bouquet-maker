// İndirilen görselin altına kullanıcının kendi notunu basar.
// Tarayıcıda canvas ile yapıyoruz: fal.media görselini zaten /api/download
// proxy'sinden aynı origin üzerinden aldığımız için canvas kirlenmiyor.

type StampOptions = {
  /** Kullanıcının sevgilisine yazdığı not. Boşsa yazı bloğu atlanır. */
  message: string;
  /** Alt satır, örn. "ELIF · TANIŞTIĞIMIZ GÜN · 12.03.2024". Boş olabilir. */
  metaLine: string;
  /** next/font'un ürettiği serif aile adı; yoksa Georgia'ya düşer. */
  serif?: string;
};

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (current && ctx.measureText(candidate).width > maxWidth) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);

  return lines;
}

export function stampGiftMessage(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  { message, metaLine, serif }: StampOptions
) {
  const note = message.trim();
  const meta = metaLine.trim();
  if (!note && !meta) return;

  const family = serif ? `${serif}, Georgia, serif` : "Georgia, serif";
  // Uzun notlarda yazı görselin yarısını kaplamasın diye punto biraz küçülüyor.
  const messageSize = Math.round(width * (note.length > 120 ? 0.04 : 0.052));
  const metaSize = Math.round(width * 0.026);
  const maxTextWidth = width * 0.82;

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  ctx.font = `italic 400 ${messageSize}px ${family}`;
  const lines = note ? wrapLines(ctx, note, maxTextWidth) : [];

  const lineHeight = messageSize * 1.32;
  const blockHeight = lines.length * lineHeight + metaSize * 3.4;
  const scrimHeight = Math.max(blockHeight + height * 0.1, height * 0.3);

  // Metnin okunması için alta doğru koyulaşan bir perde.
  const scrim = ctx.createLinearGradient(0, height - scrimHeight, 0, height);
  scrim.addColorStop(0, "rgba(8, 11, 16, 0)");
  scrim.addColorStop(0.45, "rgba(8, 11, 16, 0.6)");
  scrim.addColorStop(1, "rgba(8, 11, 16, 0.9)");
  ctx.fillStyle = scrim;
  ctx.fillRect(0, height - scrimHeight, width, scrimHeight);

  const bottomPadding = height * 0.075;
  const metaBaseline = height - bottomPadding;

  if (lines.length > 0) {
    const firstLineBaseline =
      metaBaseline - metaSize * 2.6 - (lines.length - 1) * lineHeight;

    ctx.font = `italic 400 ${messageSize}px ${family}`;
    ctx.fillStyle = "rgba(242, 236, 225, 0.96)";
    ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
    ctx.shadowBlur = messageSize * 0.35;
    lines.forEach((line, i) => {
      ctx.fillText(line, width / 2, firstLineBaseline + i * lineHeight);
    });
    ctx.shadowBlur = 0;
  }

  if (!meta) return;

  // Altın ince çizgi
  const ruleY = metaBaseline - metaSize * 1.75;
  const ruleWidth = width * 0.24;
  const rule = ctx.createLinearGradient(
    width / 2 - ruleWidth / 2,
    0,
    width / 2 + ruleWidth / 2,
    0
  );
  rule.addColorStop(0, "rgba(217, 185, 107, 0)");
  rule.addColorStop(0.5, "rgba(217, 185, 107, 0.85)");
  rule.addColorStop(1, "rgba(217, 185, 107, 0)");
  ctx.fillStyle = rule;
  ctx.fillRect(width / 2 - ruleWidth / 2, ruleY, ruleWidth, Math.max(1, width * 0.001));

  // letterSpacing her tarayıcıda/TS lib'inde yok, varsa kullan.
  const spaced = ctx as CanvasRenderingContext2D & { letterSpacing?: string };
  const hasLetterSpacing = "letterSpacing" in ctx;

  ctx.font = `400 ${metaSize}px ${family}`;
  ctx.fillStyle = "rgba(217, 185, 107, 0.9)";
  if (hasLetterSpacing) spaced.letterSpacing = `${metaSize * 0.22}px`;
  ctx.fillText(meta, width / 2, metaBaseline);
  if (hasLetterSpacing) spaced.letterSpacing = "0px";
}
