# Genera las plantillas de correo de Supabase Auth (JSON para PATCH /v1/projects/{ref}/config/auth).
# Uso: python3 supabase/email-templates/generar.py > plantillas.json
import json, sys
LOGO = sys.argv[1] if len(sys.argv) > 1 else "https://masquedf.es/email/logo.png"
FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif"

def email(pre, title, paras, btn=None, url="{{ .ConfirmationURL }}", note=None, extra=""):
    body = "".join(f'<p style="margin:0 0 14px;font-size:16px;line-height:1.6;color:#374151">{p}</p>' for p in paras)
    button = ""
    if btn:
        button = f'''<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:26px 0 8px"><tr><td align="center" bgcolor="#4f46e5" style="border-radius:12px;background:#4f46e5;background-image:linear-gradient(135deg,#6366f1 0%,#4f46e5 50%,#a21caf 100%)">
<a href="{url}" target="_blank" style="display:inline-block;padding:15px 30px;font-family:{FONT};font-size:16px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:12px">{btn}</a></td></tr></table>
<p style="margin:18px 0 0;font-size:13px;line-height:1.6;color:#6b7280">¿No funciona el botón? Copia y pega este enlace en tu navegador:<br><a href="{url}" style="color:#4f46e5;word-break:break-all">{url}</a></p>'''
    notehtml = f'<tr><td style="padding:18px 40px 0"><p style="margin:0;padding:14px 16px;background:#f5f3ff;border-radius:10px;font-size:13px;line-height:1.5;color:#4c1d95">{note}</p></td></tr>' if note else ""
    return f'''<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>{title}</title></head>
<body style="margin:0;padding:0;background:#f4f4f7">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">{pre}&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f4f4f7" style="background:#f4f4f7"><tr><td align="center" style="padding:32px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;font-family:{FONT}">
<tr><td style="padding:0 8px 22px"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td style="vertical-align:middle"><img src="{LOGO}" width="40" height="40" alt="Masquedf" style="display:block;border:0;border-radius:10px"></td>
<td style="vertical-align:middle;padding-left:12px;font-size:21px;font-weight:800;letter-spacing:-0.3px;color:#1e1b4b">Masquedf</td></tr></table></td></tr>
<tr><td bgcolor="#ffffff" style="background:#ffffff;border-radius:18px;box-shadow:0 1px 3px rgba(17,24,39,0.06)">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
<tr><td height="6" style="height:6px;line-height:6px;font-size:0;border-radius:18px 18px 0 0;background:#6366f1;background-image:linear-gradient(90deg,#6366f1,#7c3aed,#c026d3)">&nbsp;</td></tr>
<tr><td style="padding:36px 40px 4px"><h1 style="margin:0 0 16px;font-size:24px;line-height:1.3;font-weight:800;color:#111827">{title}</h1>{body}{extra}{button}</td></tr>
{notehtml}
<tr><td style="padding:28px 40px 34px"><p style="margin:0;font-size:14px;line-height:1.6;color:#374151">Un saludo,<br><strong>El equipo de Masquedf</strong></p></td></tr>
</table></td></tr>
<tr><td align="center" style="padding:26px 20px 0;font-size:12px;line-height:1.7;color:#9ca3af">
<strong style="color:#6b7280">Masquedf</strong> · tu oficina de autónomo en un solo sitio<br>Málaga, España<br>
<a href="https://masquedf.es" style="color:#6366f1;text-decoration:none">masquedf.es</a> &nbsp;·&nbsp; <a href="https://masquedf.es/contacto" style="color:#6366f1;text-decoration:none">Contacto</a> &nbsp;·&nbsp; <a href="https://masquedf.es/privacidad" style="color:#6366f1;text-decoration:none">Privacidad</a><br>
<span style="color:#b0b4bd">Este es un correo automático relacionado con tu cuenta. No respondas a este mensaje.</span></td></tr>
</table></td></tr></table></body></html>'''

IGN = "Si no has sido tú, puedes ignorar este correo con tranquilidad: no se hará ningún cambio."
SEC = "Si no has sido tú, cambia tu contraseña cuanto antes y escríbenos desde masquedf.es/contacto."
cfg = {
 "mailer_subjects_confirmation": "Confirma tu correo para empezar en Masquedf",
 "mailer_templates_confirmation_content": email("Un clic y tu cuenta estará lista.", "¡Bienvenido a Masquedf!",
   ["Gracias por registrarte. Solo falta un paso: confirma tu dirección de correo para activar tu cuenta.",
    "Después podrás empezar tu <strong>prueba gratis de 3 días</strong> y tener facturas, gastos, tareas y tu asistente con IA en un solo sitio."],
   "Confirmar mi correo", note=IGN),
 "mailer_subjects_recovery": "Restablece tu contraseña de Masquedf",
 "mailer_templates_recovery_content": email("Elige una contraseña nueva para tu cuenta.", "Restablece tu contraseña",
   ["Hemos recibido una solicitud para cambiar la contraseña de tu cuenta de Masquedf.", "Pulsa el botón para elegir una nueva. El enlace caduca en 1 hora y solo se puede usar una vez."],
   "Elegir nueva contraseña", note="Si no lo has pedido tú, ignora este correo: tu contraseña actual seguirá funcionando."),
 "mailer_subjects_email_change": "Confirma tu nuevo correo en Masquedf",
 "mailer_templates_email_change_content": email("Confirma el cambio de correo de tu cuenta.", "Confirma tu nuevo correo",
   ["Has pedido usar <strong>{{ .NewEmail }}</strong> como nuevo correo de tu cuenta de Masquedf.", "Pulsa el botón para confirmar el cambio."],
   "Confirmar nuevo correo", note=IGN),
 "mailer_subjects_magic_link": "Tu enlace para entrar en Masquedf",
 "mailer_templates_magic_link_content": email("Entra en tu cuenta con un clic.", "Tu enlace para entrar",
   ["Pulsa el botón para entrar en tu cuenta de Masquedf. El enlace caduca pronto y solo se puede usar una vez."],
   "Entrar en Masquedf", note=IGN),
 "mailer_subjects_invite": "Te han invitado a Masquedf",
 "mailer_templates_invite_content": email("Acepta la invitación y crea tu cuenta.", "Te han invitado a Masquedf",
   ["Pulsa el botón para aceptar la invitación y crear tu cuenta."], "Aceptar invitación"),
 "mailer_subjects_reauthentication": "{{ .Token }} es tu código de Masquedf",
 "mailer_templates_reauthentication_content": email("Tu código de verificación.", "Tu código de verificación",
   ["Usa este código para confirmar que eres tú. Caduca en unos minutos."],
   extra='<p style="margin:22px 0 6px;font-size:34px;font-weight:800;letter-spacing:8px;color:#312e81;font-family:Menlo,Consolas,monospace">{{ .Token }}</p>', note=IGN),
 "mailer_subjects_password_changed_notification": "Tu contraseña de Masquedf ha cambiado",
 "mailer_templates_password_changed_notification_content": email("Aviso de seguridad de tu cuenta.", "Tu contraseña ha cambiado",
   ["Te confirmamos que la contraseña de tu cuenta de Masquedf se ha cambiado correctamente."], note=SEC),
 "mailer_subjects_email_changed_notification": "El correo de tu cuenta de Masquedf ha cambiado",
 "mailer_templates_email_changed_notification_content": email("Aviso de seguridad de tu cuenta.", "Tu correo ha cambiado",
   ["El correo de tu cuenta de Masquedf ha pasado de <strong>{{ .OldEmail }}</strong> a <strong>{{ .Email }}</strong>."], note=SEC),
}
print(json.dumps(cfg))
