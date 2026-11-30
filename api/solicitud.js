export default async function handler(req, res) {

  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Método no permitido"
    });
  }

  const webhook = process.env.DISCORD_WEBHOOK_URL;

  if (!webhook) {
    return res.status(500).json({
      error: "Webhook no configurado"
    });
  }

  const {
    nombre,
    tipo,
    area,
    experiencia,
    motivo,
    website
  } = req.body || {};

  // Protección básica contra bots
  if (website) {
    return res.status(400).json({
      error: "Solicitud inválida"
    });
  }

  if (!nombre || !tipo || !area || !motivo) {
    return res.status(400).json({
      error: "Faltan campos"
    });
  }

  const clean = (text, max = 1000) =>
    String(text || "No especificado")
      .replace(/@everyone/g, "@ everyone")
      .replace(/@here/g, "@ here")
      .slice(0, max);

  const embed = {
    title: "📋 NUEVA SOLICITUD FAM",
    color: 0x31563A,
    fields: [
      {
        name: "👤 Usuario",
        value: clean(nombre, 80),
        inline: true
      },
      {
        name: "📑 Solicitud",
        value: clean(tipo, 100),
        inline: true
      },
      {
        name: "✈️ Área",
        value: clean(area, 100),
        inline: true
      },
      {
        name: "📚 Experiencia",
        value: clean(experiencia)
      },
      {
        name: "📝 Motivo",
        value: clean(motivo)
      }
    ],
    footer: {
      text: "FAM Portal · Sistema de solicitudes RP"
    },
    timestamp: new Date().toISOString()
  };

  try {

    const discord = await fetch(webhook, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        embeds: [embed],
        allowed_mentions: {
          parse: []
        }
      })
    });

    if (!discord.ok) {
      return res.status(502).json({
        error: "Discord rechazó el mensaje"
      });
    }

    return res.status(200).json({
      success: true
    });

  } catch (error) {

    return res.status(500).json({
      error: "Error interno"
    });

  }
}
