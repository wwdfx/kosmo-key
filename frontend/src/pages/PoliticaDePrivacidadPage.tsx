function PoliticaDePrivacidadPage() {
  return (
    <main className="mx-auto max-w-[900px] px-5 py-10 md:px-8 lg:py-16">
      <h1 className="mb-8 text-center text-[24px] font-bold uppercase md:text-[32px] lg:text-[40px]">
        Política de privacidad
      </h1>
      <div className="flex flex-col gap-6 text-[14px] leading-7 md:text-[16px] md:leading-8 lg:text-[18px]">
        <section className="flex flex-col gap-2">
          <h2 className="text-[14px] font-bold uppercase md:text-[16px]">
            1. Responsable del tratamiento
          </h2>
          <div>
            <p>Kosmo Key FZ-LLC</p>
            <p>Número: 105174530300001</p>
            <p>
              Dirección: CWEP2184 Compass Building, Al Shohada Road, AL Hamra
              Industrial Zone-FZ, Ras Al Khaimah, Ras Al Khaimah, UAE
            </p>
            <p>
              Mail:{" "}
              <a href="mailto:info@kosmokey.es" className="underline">
                info@kosmokey.es
              </a>
            </p>
          </div>
        </section>
        <section className="flex flex-col gap-2">
          <h2 className="text-[14px] font-bold uppercase md:text-[16px]">
            2. Datos tratados y finalidades
          </h2>
          <p>
            Los datos personales se recogen a través de formularios de contacto
            o correos enviados a Kosmokey, con la finalidad de atender
            solicitudes de información, gestionar contratos de productos y
            servicios y enviar información relacionada con los servicios
            ofrecidos, facturación, el envío de comunicaciones comerciales
            (previo consentimiento del interesado) y el cumplimiento de
            obligaciones legales, así como la personalización de la experiencia
            del cliente.
          </p>
        </section>
        <section className="flex flex-col gap-2">
          <h2 className="text-[14px] font-bold uppercase md:text-[16px]">
            3. Base legal del tratamiento
          </h2>
          <p>
            El tratamiento de los datos se basa en el consentimiento del
            interesado o en la ejecución de un contrato del que el interesado es
            parte (artículos 6.1.a y 6.1.b RGPD).
          </p>
        </section>
        <section className="flex flex-col gap-2">
          <h2 className="text-[14px] font-bold uppercase md:text-[16px]">
            4. Comunicación de datos a terceros
          </h2>
          <p>
            No se prevén cesiones de datos a terceros salvo obligación legal o
            prestación de servicios por encargo de tratamiento (como proveedores
            técnicos).
          </p>
        </section>
        <section className="flex flex-col gap-2">
          <h2 className="text-[14px] font-bold uppercase md:text-[16px]">
            5. Conservación de los datos
          </h2>
          <p>
            Los datos personales proporcionados se conservarán mientras se
            mantenga la relación comercial y durante los plazos exigidos por la
            normativa aplicable (por ejemplo, obligaciones legales, fiscales y
            de registro de viajeros). En el caso de datos recogidos para el
            cumplimiento de obligaciones legales, se conservarán, como regla
            general, durante un plazo máximo de cuatro años tras la finalización
            del servicio o relación contractual, o durante el tiempo establecido
            según la legislación vigente. Transcurridos dichos plazos, los datos
            serán suprimidos de forma segura.
          </p>
        </section>
        <section className="flex flex-col gap-2">
          <h2 className="text-[14px] font-bold uppercase md:text-[16px]">
            6. Derechos de los interesados
          </h2>
          <p>
            Podrá ejercer sus derechos de acceso, rectificación, supresión,
            oposición, portabilidad y limitación del tratamiento y a no ser
            objeto de decisiones individuales automatizadas mediante solicitud
            escrita al correo{" "}
            <a href="mailto:info@kosmokey.es" className="underline">
              info@kosmokey.es
            </a>
            , en caso de resultar preciso y no existiendo otros medios más
            adecuados, se podrá solicitar el documento de identidad al
            interesado.
          </p>
          <p>
            En caso de desacuerdo, puede presentar reclamación ante la Agencia
            Española de Protección de Datos (
            <a
              href="https://www.aepd.es"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              www.aepd.es
            </a>
            ).
          </p>
        </section>
        <section className="flex flex-col gap-2">
          <h2 className="text-[14px] font-bold uppercase md:text-[16px]">
            7. Retirada del consentimiento
          </h2>
          <p>
            El consentimiento otorgado para el tratamiento de sus datos
            personales podrá ser retirado en cualquier momento por el interesado
            sin que ello afecte a la licitud del tratamiento basado en el
            consentimiento previo a su retirada. Se informa expresamente que la
            retirada del consentimiento puede solicitarse en cualquier momento
            mediante comunicación al correo electrónico{" "}
            <a href="mailto:info@kosmokey.es" className="underline">
              info@kosmokey.es
            </a>
            .
          </p>
        </section>
        <section className="flex flex-col gap-2">
          <h2 className="text-[14px] font-bold uppercase md:text-[16px]">
            8. Seguridad
          </h2>
          <p>
            Kosmokey aplica medidas técnicas y organizativas para garantizar la
            protección y confidencialidad de los datos personales tratados.
          </p>
        </section>
      </div>
    </main>
  );
}

export default PoliticaDePrivacidadPage;
