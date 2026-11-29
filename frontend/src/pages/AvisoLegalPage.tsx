function AvisoLegalPage() {
  return (
    <main className="mx-auto max-w-[900px] px-5 py-10 md:px-8 lg:py-16">
      <h1 className="mb-8 text-center text-[24px] font-bold uppercase md:text-[32px] lg:text-[40px]">
        Aviso legal
      </h1>
      <div className="flex flex-col gap-6 text-[14px] leading-7 md:text-[16px] md:leading-8 lg:text-[18px]">
        <section className="flex flex-col gap-2">
          <p>
            Kosmo Key FZ-LLC, en calidad de titular del sitio web{" "}
            <a
              href="https://www.kosmokey.es"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              www.kosmokey.es
            </a>
            , cumple con la legislación vigente referente a la sociedad de la
            información, protección de datos y comercio electrónico.
          </p>
          <p>
            El acceso y uso de esta web atribuye la condición de usuario e
            implica la aceptación plena y sin reservas del presente Aviso Legal,
            así como de las políticas de privacidad y cookies disponibles en el
            sitio.
          </p>
        </section>
        <section className="flex flex-col gap-2">
          <h2 className="text-[14px] font-bold md:text-[16px]">
            Datos identificativos del titular
          </h2>
          <div>
            <p>Kosmo Key FZ-LLC</p>
            <p>Número: 105174530300001</p>
            <p>
              Dirección: CWEP2184 Compass Building, Al Shohada Road, AL Hamra
              Industrial Zone-FZ, Ras Al Khaimah, Ras Al Khaimah, UAE
            </p>
          </div>
        </section>
        <section className="flex flex-col gap-2">
          <h2 className="text-[14px] font-bold md:text-[16px]">Objeto</h2>
          <p>
            Este sitio web informa sobre los servicios y actividades de
            KOSMOKEY, así como el contacto online.
          </p>
        </section>
        <section className="flex flex-col gap-2">
          <h2 className="text-[14px] font-bold md:text-[16px]">
            Condiciones de uso
          </h2>
          <p>
            El usuario debe hacer un uso lícito de la web y sus contenidos,
            absteniéndose de actividades ilegales, lesivas a derechos o
            intereses de terceros, o que puedan dañar, inutilizar, sobrecargar o
            impedir el normal funcionamiento del sitio.
          </p>
        </section>
        <section className="flex flex-col gap-2">
          <h2 className="text-[14px] font-bold md:text-[16px]">
            Propiedad intelectual e industrial
          </h2>
          <p>
            Todos los contenidos y elementos visuales del sitio son propiedad de
            Kosmokey o terceros autorizados. Queda prohibida la reproducción,
            distribución, comunicación pública y transformación, salvo
            autorización expresa.
          </p>
        </section>
        <section className="flex flex-col gap-2">
          <h2 className="text-[14px] font-bold md:text-[16px]">
            Enlaces externos
          </h2>
          <p>
            Este sitio puede contener enlaces a páginas gestionadas por
            terceros. Kosmokey no responde por los contenidos o funcionamiento
            de tales sitios.
          </p>
        </section>
        <section className="flex flex-col gap-2">
          <h2 className="text-[14px] font-bold md:text-[16px]">
            Exclusión de responsabilidad
          </h2>
          <p>
            El titular no se responsabiliza por el mal uso del portal, la
            existencia de virus, ni por daños causados por la interrupción o
            falta de disponibilidad del sitio.
          </p>
        </section>
        <section className="flex flex-col gap-2">
          <h2 className="text-[14px] font-bold md:text-[16px]">
            Resolución de controversias, ley aplicable y jurisdicción
          </h2>
          <p>
            Cualquier conflicto relacionado con el sitio se somete a los
            Juzgados y Tribunales de Barcelona, aplicando la legislación
            española.
          </p>
        </section>
        <section className="flex flex-col gap-2">
          <h2 className="text-[14px] font-bold md:text-[16px]">
            Normativa de aplicación
          </h2>
          <p>
            La web{" "}
            <a
              href="https://www.auranovatech.com"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              www.auranovatech.com
            </a>{" "}
            cumple con:
          </p>
          <ul className="list-disc pl-6">
            <li>
              Reglamento (UE) 2016/679, General de Protección de Datos (RGPD)
            </li>
            <li>
              Ley Orgánica 3/2018, de 5 de diciembre, de Protección de Datos y
              garantía de derechos digitales (LOPDGDD)
            </li>
            <li>
              Ley 34/2002, de Servicios de la Sociedad de la Información y
              Comercio Electrónico (LSSI-CE)
            </li>
            <li>
              Guía de Cookies de la Agencia Española de Protección de Datos
              (AEPD, 2024)
            </li>
          </ul>
        </section>
      </div>
    </main>
  );
}

export default AvisoLegalPage;
