import { Link } from 'react-router-dom'
import { IconEscudo } from '../components/Icons'

export default function Privacidad() {
  return (
    <article className="card p-6 sm:p-10 max-w-3xl mx-auto space-y-6 bg-white border border-ln shadow-soft text-sm text-ink/90 leading-relaxed">
      <div className="space-y-2 pb-4 border-b border-ln">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sf border border-ln text-xs font-bold text-ink">
          <IconEscudo className="w-4 h-4 text-acc" />
          <span>Cumplimiento Normativo y Protección de Datos</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-ink tracking-tight">
          Política de Privacidad y Tratamiento de Datos Personales
        </h1>
        <p className="text-xs text-mut">
          Plataforma EcoRed Huancayo · Conforme a la Ley N.° 29733 de la República del Perú
        </p>
      </div>

      <section className="space-y-2">
        <h2 className="text-base font-extrabold text-ink">1. Marco Legal y Finalidad</h2>
        <p>
          En estricto cumplimiento de la <b>Ley N.° 29733 (Ley de Protección de Datos Personales)</b> y su Reglamento aprobado mediante Decreto Supremo N.° 003-2013-JUS, se informa a los usuarios que la plataforma web <b>EcoRed Huancayo</b> es una solución digital colaborativa de gestión y valorización de residuos sólidos reciclables para la provincia de Huancayo.
        </p>
        <p>
          Los datos personales recopilados tienen como única finalidad conectar de forma transparente a los ciudadanos con centros de acopio autorizados y recicladores formalizados, así como registrar el impacto ambiental positivo de las entregas voluntarias en la ciudad.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-extrabold text-ink">2. Principios de Tratamiento de la Información</h2>
        <ul className="list-disc list-inside space-y-1 text-xs text-mut">
          <li><b>Principio de Consentimiento:</b> El registro y la coordinación de entregas son voluntarios y requieren la aceptación previa de esta política.</li>
          <li><b>Principio de Proporcionalidad y Minimización:</b> Solo se solicitan los datos indispensables (nombre, correo y volumen declarado de residuos). No se recopilan datos bancarios ni información sensible.</li>
          <li><b>Principio de Finalidad:</b> La información nunca será comercializada ni cedida a terceros con fines de lucro o publicidad no autorizada.</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-extrabold text-ink">3. Protección de Datos de Recicladores y Centros de Acopio</h2>
        <p>
          La publicación de nombres de encargados, números de teléfono o canales de contacto de asociaciones de recicladores formalizados se realiza en concordancia con los programas ambientales locales y la <b>Ley N.° 32212</b> para garantizar la trazabilidad y seguridad comunitaria.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-extrabold text-ink">4. Ejercicio de Derechos ARCO</h2>
        <p>
          Todo usuario titular de datos personales registrados en el sistema tiene derecho a solicitar en cualquier momento el acceso, rectificación, cancelación u oposición (derechos ARCO) respecto a sus datos personales o historial de entregas desde la sección "Mi Perfil" o comunicándose con el soporte oficial de la red al correo{' '}
          <a
            href="mailto:joelrh2731@gmail.com?subject=Derechos%20ARCO%20-%20EcoRed%20Huancayo"
            className="underline font-bold text-acc"
          >
            joelrh2731@gmail.com
          </a>.
        </p>
      </section>

      <div className="pt-4 border-t border-ln flex items-center justify-between text-xs">
        <span className="text-mut">EcoRed Huancayo · Junín, Perú</span>
        <Link to="/" className="btn text-xs !py-2">
          Volver al Inicio
        </Link>
      </div>
    </article>
  )
}
