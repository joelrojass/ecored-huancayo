// Servicio de correos transaccionales HTML de EcoRed Huancayo vía Google Apps Script (HTTPS)

const SYNTHETIC_EMAIL_RE = /(@piloto\.ecored$|@example\.(com|org|net)$|\.(example|local|invalid|test)$)/i

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

export function isSyntheticEmail(email) {
  return !email || SYNTHETIC_EMAIL_RE.test(String(email).trim().toLowerCase())
}

export function getAppPublicUrl() {
  const explicit = process.env.APP_PUBLIC_URL?.trim()
  if (explicit) return explicit.replace(/\/+$/, '')

  const cors = process.env.CORS_ORIGIN?.split(',')[0]?.trim()
  if (cors && /^https?:\/\//i.test(cors) && !cors.includes('localhost')) {
    return cors.replace(/\/+$/, '')
  }
  return 'https://ecored-huancayo.vercel.app'
}

function buildEcoRedEmail({
  preheader,
  badge,
  title,
  greeting,
  introHtml,
  detailsRows = [],
  primaryCta,
  secondaryCta,
  footnote
}) {
  const detailsHtml = detailsRows.length
    ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:18px 0;background-color:#F6F9F2;border:1px solid #C8D3BF;border-radius:14px;border-collapse:separate;">
        ${detailsRows
          .map(
            ([label, val], idx) => `
          <tr>
            <td style="padding:10px 14px;font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:bold;color:#4F6041;width:38%;${
              idx > 0 ? 'border-top:1px solid #E1E8DA;' : ''
            }">${escapeHtml(label)}</td>
            <td style="padding:10px 14px;font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:bold;color:#1A2810;${
              idx > 0 ? 'border-top:1px solid #E1E8DA;' : ''
            }">${escapeHtml(val)}</td>
          </tr>`
          )
          .join('')}
      </table>`
    : ''

  const secondaryHtml = secondaryCta
    ? `<p style="margin:14px 0 0 0;text-align:center;">
         <a href="${escapeHtml(secondaryCta.url)}" style="font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:bold;color:#386A20;text-decoration:underline;">
           ${escapeHtml(secondaryCta.label)}
         </a>
       </p>`
    : ''

  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#EEF3E8;font-family:Arial,Helvetica,sans-serif;color:#1A2810;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#EEF3E8;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;background-color:#FFFFFF;border:1px solid #C8D3BF;border-radius:20px;overflow:hidden;">
          <tr>
            <td style="background-color:#1A2810;padding:22px 26px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td>
                    <span style="display:inline-block;padding:4px 10px;border-radius:999px;background-color:#86C232;color:#1A2810;font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:bold;letter-spacing:0.6px;text-transform:uppercase;">
                      ${escapeHtml(badge)}
                    </span>
                    <h1 style="margin:10px 0 2px 0;font-family:Arial,Helvetica,sans-serif;font-size:20px;font-weight:bold;color:#F3F7ED;letter-spacing:-0.2px;">
                      EcoRed Huancayo
                    </h1>
                    <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:11px;color:#C8D3BF;">
                      Red Colaborativa de Reciclaje · Valle del Mantaro
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:26px;">
              <h2 style="margin:0 0 12px 0;font-family:Arial,Helvetica,sans-serif;font-size:18px;font-weight:bold;color:#1A2810;">
                ${escapeHtml(title)}
              </h2>
              <p style="margin:0 0 12px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.55;color:#2D3A24;">
                ${escapeHtml(greeting)}
              </p>
              <p style="margin:0 0 14px 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.6;color:#4F6041;">
                ${introHtml}
              </p>
              ${detailsHtml}
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:22px 0 6px 0;">
                <tr>
                  <td align="center">
                    <a href="${escapeHtml(primaryCta.url)}" style="display:inline-block;padding:12px 24px;border-radius:999px;background-color:#1A2810;color:#F3F7ED;font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:bold;text-decoration:none;">
                      ${escapeHtml(primaryCta.label)}
                    </a>
                  </td>
                </tr>
              </table>
              ${secondaryHtml}
            </td>
          </tr>
          <tr>
            <td style="background-color:#F6F9F2;border-top:1px solid #E1E8DA;padding:16px 26px;">
              <p style="margin:0 0 6px 0;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:1.5;color:#4F6041;">
                ${escapeHtml(footnote)}
              </p>
              <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:10px;color:#6E7D63;">
                Notificación automática generada por EcoRed Huancayo conforme a la Ley N.° 29733 de Protección de Datos Personales.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

export function renderPlantillaBienvenida({ nombre, zona }) {
  const appUrl = getAppPublicUrl()
  const mapaUrl = `${appUrl}/mapa`
  const subject = 'Bienvenido(a) a EcoRed Huancayo · Registro confirmado'
  const html = buildEcoRedEmail({
    preheader: 'Tu cuenta ciudadana en EcoRed Huancayo ya está activa.',
    badge: 'Registro confirmado',
    title: '¡Tu cuenta en EcoRed Huancayo está activa!',
    greeting: `Hola, ${nombre}:`,
    introHtml:
      'Gracias por sumarte a nuestra red colaborativa de reciclaje en Huancayo Metropolitano. Ya puedes consultar centros de acopio verificados, registrar tus entregas de residuos y calcular tu aporte en kg de CO₂ evitado.',
    detailsRows: [
      ['Titular registrado', nombre],
      ['Sector / Zona', zona || 'Huancayo Metropolitano'],
      ['Perfil asignado', 'Ciudadano participante'],
      ['Plataforma web', appUrl]
    ],
    primaryCta: {
      label: 'Explorar Puntos de Acopio →',
      url: mapaUrl
    },
    secondaryCta: {
      label: 'Consultar guía técnica de separación',
      url: `${appUrl}/guia`
    },
    footnote: 'Si no reconoces este registro, puedes ignorar este mensaje o escribir al equipo coordinador del proyecto.'
  })
  const text = `Hola, ${nombre}. Tu cuenta en EcoRed Huancayo (zona: ${zona || 'Huancayo'}) está activa. Explora los puntos verificados en ${mapaUrl}`
  return { subject, html, text }
}

export function renderPlantillaEntrega({
  nombre,
  puntoId,
  puntoNombre,
  materialNombre,
  kg,
  co2EvitadoKg,
  fecha
}) {
  const appUrl = getAppPublicUrl()
  const valorarUrl = `${appUrl}/punto/${puntoId}#valorar`
  const subject = `Entrega registrada (${kg} kg) · Valora tu atención en ${puntoNombre}`
  const html = buildEcoRedEmail({
    preheader: `Registramos tu entrega de ${kg} kg en ${puntoNombre}. Califica tu experiencia.`,
    badge: 'Entrega confirmada',
    title: '¡Gracias por tu aporte ambiental en EcoRed!',
    greeting: `Hola, ${nombre}:`,
    introHtml:
      `Tu entrega de material reciclable en <strong>${escapeHtml(
        puntoNombre
      )}</strong> fue registrada correctamente. Tu opinión sobre la atención, horarios y pesaje ayuda a mantener confiable la red para otros vecinos.`,
    detailsRows: [
      ['Centro de acopio', puntoNombre],
      ['Material valorizado', materialNombre],
      ['Peso registrado', `${kg} kg`],
      ['CO₂ evitado estimado', `${co2EvitadoKg} kg CO₂ eq`],
      ['Fecha de registro', fecha]
    ],
    primaryCta: {
      label: 'Valorar este punto de acopio →',
      url: valorarUrl
    },
    secondaryCta: {
      label: 'Ver mi historial y entregas acumuladas',
      url: `${appUrl}/cuenta`
    },
    footnote: 'Tu calificación ciudadana se publica de forma anonimizada (nombre e inicial de apellido) conforme a la Ley N.° 29733.'
  })
  const text = `Hola, ${nombre}. Registramos ${kg} kg de ${materialNombre} en ${puntoNombre} (${co2EvitadoKg} kg CO2 evitado, fecha ${fecha}). Valora el punto en: ${valorarUrl}`
  return { subject, html, text }
}

export function renderPlantillaReporte({ nombre, puntoId, puntoNombre, motivo, fecha }) {
  const appUrl = getAppPublicUrl()
  const puntoUrl = `${appUrl}/punto/${puntoId}`
  const subject = `Reporte ciudadano recibido · ${puntoNombre}`
  const html = buildEcoRedEmail({
    preheader: `Recibimos tu reporte sobre ${puntoNombre}. Nuestro equipo lo revisará pronto.`,
    badge: 'Reporte recibido',
    title: 'Confirmación de reporte ciudadano',
    greeting: `Hola, ${nombre || 'Ciudadano(a)'}:`,
    introHtml:
      `Hemos registrado tu aviso de actualización sobre <strong>${escapeHtml(
        puntoNombre
      )}</strong>. El equipo administrador revisará la ficha del punto para validar los datos en campo.`,
    detailsRows: [
      ['Punto reportado', puntoNombre],
      ['Motivo informado', motivo],
      ['Fecha de aviso', fecha],
      ['Estado inicial', 'Pendiente de verificación']
    ],
    primaryCta: {
      label: 'Revisar ficha del punto →',
      url: puntoUrl
    },
    footnote: 'Gracias por colaborar en la actualización continua de la red de acopio de Huancayo.'
  })
  const text = `Hola, ${nombre || 'Ciudadano(a)'}. Recibimos tu reporte sobre "${puntoNombre}" (${motivo}, ${fecha}). Ver ficha en: ${puntoUrl}`
  return { subject, html, text }
}

async function dispatchMail({ to, subject, html, text }) {
  const webhookUrl = process.env.MAIL_WEBHOOK_URL?.trim()
  const webhookToken = process.env.MAIL_WEBHOOK_TOKEN?.trim()
  if (!webhookUrl || !webhookToken) {
    return { skipped: true, reason: 'unconfigured' }
  }
  if (isSyntheticEmail(to)) {
    return { skipped: true, reason: 'synthetic_email' }
  }

  try {
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      redirect: 'follow',
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({ token: webhookToken, to, subject, html, text })
    })
    const payload = await res.json().catch(() => null)
    if (!res.ok || payload?.ok === false) {
      console.warn('[mailer] Respuesta no satisfactoria del webhook:', res.status, payload?.error || '')
      return { ok: false, status: res.status }
    }
    return { ok: true }
  } catch (err) {
    console.warn('[mailer] Error enviando correo por webhook:', err.message)
    return { ok: false, error: err.message }
  }
}

export async function enviarCorreoBienvenida({ nombre, email, zona }) {
  const tpl = renderPlantillaBienvenida({ nombre, zona })
  return dispatchMail({ to: email, ...tpl })
}

export async function enviarCorreoEntrega(datos) {
  const tpl = renderPlantillaEntrega(datos)
  return dispatchMail({ to: datos.email, ...tpl })
}

export async function enviarCorreoReporte(datos) {
  const tpl = renderPlantillaReporte(datos)
  return dispatchMail({ to: datos.email, ...tpl })
}
