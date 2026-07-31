export type EvidenceKind =
  | "Documentado"
  | "Recomendación"
  | "Heurística"
  | "Convención local";

export type EvidenceItem = {
  id: string;
  claim: string;
  kind: EvidenceKind;
  conclusion: string;
  boundary: string;
  sourceLabel: string;
  source: string;
};

export const evidenceLedger: EvidenceItem[] = [
  {
    id: "release",
    claim: "Baseline técnico OpenShift 4.20",
    kind: "Documentado",
    conclusion:
      "OCP 4.20 usa Kubernetes 1.33, RHCOS y CRI-O. Al 30 de julio de 2026, la última z-stream publicada y verificada en las release notes es 4.20.30.",
    boundary:
      "La z-stream recomendada para un clúster real se decide con Cincinnati, los riesgos conocidos y la ventana de cambio; no se instala una versión sólo porque sea la más reciente.",
    sourceLabel: "Release notes OCP 4.20",
    source:
      "https://docs.redhat.com/en/documentation/openshift_container_platform/4.20/html/release_notes/ocp-4-20-release-notes",
  },
  {
    id: "control-plane",
    claim: "Cantidad de nodos de control",
    kind: "Documentado",
    conclusion:
      "Los despliegues productivos usan exactamente tres nodos de control; en bare metal se puede escalar hasta cinco.",
    boundary:
      "Tener tres VMs no garantiza alta disponibilidad: deben separarse dominios de falla, latencia, datastore, DNS y balanceo.",
    sourceLabel: "Control plane architecture",
    source:
      "https://docs.redhat.com/en/documentation/openshift_container_platform/4.20/html/architecture/control-plane",
  },
  {
    id: "lifecycle",
    claim: "4.20 es una release EUS",
    kind: "Documentado",
    conclusion:
      "Las versiones menores pares son EUS. La cobertura concreta depende de la suscripción y de los términos EUS contratados.",
    boundary:
      "ODF, Quay, Logging, Dynatrace y otros productos por capas tienen ciclos y matrices independientes; EUS de OCP no los congela automáticamente.",
    sourceLabel: "OpenShift life cycle",
    source:
      "https://access.redhat.com/support/policy/updates/openshift",
  },
  {
    id: "vsphere",
    claim: "Requisitos mínimos de OCP 4.20 sobre VMware",
    kind: "Documentado",
    conclusion:
      "OCP 4.20 requiere vSphere 8.0 Update 1+ o VCF 5+, o vSphere Foundation/VCF 9+, hardware virtual 15+ y CPU x86-64-v2 o superior.",
    boundary:
      "Broadcom end-of-support y los componentes usados también aplican. La versión compatible no demuestra capacidad, latencia, privilegios, anti-affinity ni resiliencia.",
    sourceLabel: "vSphere installation requirements",
    source:
      "https://docs.redhat.com/en/documentation/openshift_container_platform/4.20/html/installing_on_vmware_vsphere/installer-provisioned-infrastructure",
  },
  {
    id: "ceph-interfaces",
    claim: "Ceph ofrece block, file y object",
    kind: "Documentado",
    conclusion:
      "ODF/Ceph expone RBD mediante PVC para block, CephFS mediante PVC para file y object storage mediante OBC sobre MCG o RGW.",
    boundary:
      "La interfaz se elige por semántica de acceso, consistencia, patrón I/O y protección; no por una etiqueta genérica de «storage».",
    sourceLabel: "ODF 4.20 storage resources",
    source:
      "https://docs.redhat.com/en/documentation/red_hat_openshift_data_foundation/4.20/html-single/managing_and_allocating_storage_resources/index",
  },
  {
    id: "id-11",
    claim: "«ID 11» representa un bucket S3",
    kind: "Convención local",
    conclusion:
      "Puede ser un código válido en el catálogo interno de la organización, pero OpenShift y ODF no definen «ID 11» como tipo de PVC ni bucket.",
    boundary:
      "El catálogo debe mapear ID 11 → StorageClass OBC → endpoint RGW/MCG → clase de servicio, owner, cuota, lifecycle y backup.",
    sourceLabel: "OBC en ODF 4.20",
    source:
      "https://docs.redhat.com/en/documentation/red_hat_openshift_data_foundation/4.20/html-single/managing_hybrid_and_multicloud_resources/managing_hybrid_and_multicloud_resources",
  },
  {
    id: "registry",
    claim: "Registry integrado en vSphere",
    kind: "Documentado",
    conclusion:
      "El registry integrado necesita storage persistente. Con RWO se limita a una réplica y estrategia Recreate; para réplicas múltiples necesita RWX.",
    boundary:
      "Su foco es el clúster e ImageStreams. No reemplaza por sí solo un registry corporativo, un mirror de releases ni la promoción entre entornos.",
    sourceLabel: "Configuring the registry",
    source:
      "https://docs.redhat.com/en/documentation/openshift_container_platform/4.20/html-single/registry/registry",
  },
  {
    id: "node-cache",
    claim: "Las imágenes guardadas en workers son un registry",
    kind: "Documentado",
    conclusion:
      "CRI-O mantiene capas locales para ejecutar contenedores, pero esa caché es derivada, por nodo y no constituye una fuente de verdad durable.",
    boundary:
      "La continuidad debe diseñarse alrededor del registry, sus blobs, metadata, credenciales, DNS y disponibilidad; nunca alrededor de la caché local.",
    sourceLabel: "Registry overview",
    source:
      "https://docs.redhat.com/en/documentation/openshift_container_platform/4.20/html/registry/registry-overview",
  },
  {
    id: "quay",
    claim: "Quay productivo puede usar disco local",
    kind: "Documentado",
    conclusion:
      "El almacenamiento local de Quay es sólo para prueba o PoC. Una topología productiva requiere object storage HA, base de datos y endpoint operables.",
    boundary:
      "Con Ceph se usa RGW/ODF como backend de blobs; PostgreSQL conserva metadata. El sizing se valida con carga, concurrencia, scanning y mirroring.",
    sourceLabel: "Red Hat Quay 3.15 architecture",
    source:
      "https://docs.redhat.com/en/documentation/red_hat_quay/3.15/html-single/red_hat_quay_architecture/red_hat_quay_architecture",
  },
  {
    id: "disconnected",
    claim: "El mirror es sólo necesario al instalar",
    kind: "Documentado",
    conclusion:
      "En un entorno desconectado el mirror debe estar disponible mientras opera el clúster; instalación, updates, Operators y reubicación de workloads dependen de él.",
    boundary:
      "oc-mirror v2 es el camino preferido para contenido declarativo. El registry integrado no es el destino para mirror de release payloads.",
    sourceLabel: "Disconnected environments",
    source:
      "https://docs.redhat.com/en/documentation/openshift_container_platform/4.20/html-single/disconnected_environments/disconnected_environments",
  },
  {
    id: "loki",
    claim: "LokiStack es un archivo histórico ilimitado",
    kind: "Documentado",
    conclusion:
      "LokiStack en OpenShift Logging está optimizado para troubleshooting reciente; el sizing soportado se prueba para retención de hasta 30 días sobre object storage.",
    boundary:
      "Cumplimiento o búsquedas históricas requieren un store externo o una estrategia de archivo. Sin lifecycle/retención, el bucket puede llenarse.",
    sourceLabel: "LokiStack storage",
    source:
      "https://docs.redhat.com/en/documentation/red_hat_openshift_logging/6.4/html/configuring_logging/configuring-lokistack-storage",
  },
  {
    id: "logging",
    claim: "Rate limit de logs preserva todos los eventos",
    kind: "Documentado",
    conclusion:
      "ClusterLogForwarder puede limitar inputs y outputs, pero descarta registros que exceden el límite e incrementa una métrica de drops.",
    boundary:
      "Antes de limitar hay que clasificar logs, definir qué pérdida es aceptable y monitorizar drops. Los permisos del service account se aplican antes de agregar tipos de log.",
    sourceLabel: "ClusterLogForwarder 6.4",
    source:
      "https://docs.redhat.com/en/documentation/red_hat_openshift_logging/6.4/html/configuring_logging/configuring-log-forwarding",
  },
  {
    id: "dynatrace",
    claim: "Dynatrace full-stack es sólo un DaemonSet",
    kind: "Documentado",
    conclusion:
      "La arquitectura incluye Dynatrace Operator, DynaKube, OneAgent, ActiveGate y, según el modo, CSI. OpenShift exige revisar SCC y SELinux.",
    boundary:
      "La instrumentación se elige por necesidad y soporte; se separan métricas de plataforma, APM, logs y ownership para evitar costo y señales duplicadas.",
    sourceLabel: "Dynatrace on OpenShift",
    source:
      "https://docs.dynatrace.com/docs/ingest-from/setup-on-k8s/deployment/supported-technologies",
  },
  {
    id: "network-policy",
    claim: "ANP/BANP puede aplicarse a namespaces de sistema",
    kind: "Documentado",
    conclusion:
      "Aplicar AdminNetworkPolicy o BaselineAdminNetworkPolicy a namespaces de sistema no está soportado y puede dejar el clúster inoperable.",
    boundary:
      "El diseño multi-tenant combina prioridades, Pass/Deny, selectores no solapados y NetworkPolicy de cada tenant; se prueba antes de ampliar alcance.",
    sourceLabel: "AdminNetworkPolicy best practices",
    source:
      "https://docs.redhat.com/en/documentation/openshift_container_platform/4.20/html/network_security/admin-network-policy",
  },
  {
    id: "oadp",
    claim: "OADP restaura un clúster completo",
    kind: "Documentado",
    conclusion:
      "OADP protege aplicaciones, recursos, PVs, imágenes internas y VMs, pero no es DR de etcd u Operators y no soporta full-cluster backup/restore.",
    boundary:
      "El diseño de DR combina snapshot de etcd, protección de workloads, backup consistente de datos, object storage fuera del dominio de falla y pruebas de restore.",
    sourceLabel: "OADP application backup",
    source:
      "https://docs.redhat.com/en/documentation/openshift_container_platform/4.20/html/backup_and_restore/oadp-application-backup-and-restore",
  },
  {
    id: "mtv",
    claim: "MTV ofrece live migration desde VMware",
    kind: "Documentado",
    conclusion:
      "MTV admite cold desde múltiples orígenes y warm desde vSphere/RHV. La live migration 2.10 es Technology Preview y sólo aplica entre clústeres o namespaces OpenShift Virtualization.",
    boundary:
      "Para VMware se promete una ventana medida mediante cold/warm y rehearsal; no «cero downtime» sin evidencia.",
    sourceLabel: "MTV 2.10 planning",
    source:
      "https://docs.redhat.com/en/documentation/migration_toolkit_for_virtualization/2.10/html/planning_your_migration_to_red_hat_openshift_virtualization/assembly_live-migration_mtv",
  },
  {
    id: "mtc",
    claim: "MTC puede usar versiones distintas en origen y destino",
    kind: "Documentado",
    conclusion:
      "Para que la migración sea soportada y tenga éxito, origen y destino deben usar la misma versión de MTC y una versión compatible con cada OCP.",
    boundary:
      "MTC mueve workloads a granularidad de namespace; recursos cluster-scoped, Operators, identidad y dependencias externas todavía requieren assessment.",
    sourceLabel: "Installing MTC 4.20",
    source:
      "https://docs.redhat.com/en/documentation/openshift_container_platform/4.20/html/migration_toolkit_for_containers/installing-mtc",
  },
  {
    id: "burn-rate",
    claim: "14,4× es el umbral universal",
    kind: "Recomendación",
    conclusion:
      "Google SRE propone 14,4× en ventanas 1 h/5 m y 6× en 6 h/30 m como punto de partida para un SLO de 99,9% a 30 días.",
    boundary:
      "Se recalcula para cada SLO y tráfico. En servicios de bajo volumen, una sola falla puede distorsionar el burn rate.",
    sourceLabel: "Google SRE Workbook",
    source: "https://sre.google/workbook/alerting-on-slos/",
  },
  {
    id: "thresholds",
    claim: "CPU 75/85% y PVC 75/85% son defaults de OpenShift",
    kind: "Heurística",
    conclusion:
      "Son perfiles iniciales de taller para practicar capacidad y escalación; no son defaults universales ni garantías de impacto.",
    boundary:
      "Se calibran con baseline, saturación, runway, throttling, latencia, SLO, ventana, estacionalidad y runbook.",
    sourceLabel: "Monitoring stack 4.20",
    source:
      "https://docs.redhat.com/en/documentation/monitoring_stack_for_red_hat_openshift/4.20/html-single/about_monitoring/about_monitoring",
  },
];

export type DiscoveryDomain = {
  id: string;
  title: string;
  owner: string;
  evidence: string;
  questions: string[];
};

export const discoveryDomains: DiscoveryDomain[] = [
  {
    id: "business",
    title: "Negocio, servicio y riesgo",
    owner: "Sponsor + service owner",
    evidence: "SLA/SLO, BIA, criticidad, costo de indisponibilidad",
    questions: [
      "¿Qué resultado de negocio justifica la migración y cómo se medirá?",
      "¿Cuál es el journey crítico y qué SLI representa disponibilidad real?",
      "¿Cuáles son RTO, RPO, MTD y ventanas regulatorias aprobadas?",
      "¿Qué degradación es tolerable y qué evento obliga a rollback?",
      "¿Quién acepta el riesgo residual y firma cada go/no-go?",
    ],
  },
  {
    id: "operating-model",
    title: "Operating model y ownership",
    owner: "Platform owner + operaciones",
    evidence: "RACI, catálogo, guardias, modelo de soporte",
    questions: [
      "¿Quién opera control plane, workers, storage y productos por capas en día 2?",
      "¿Qué responsabilidades quedan en Red Hat, VMware, cloud y equipos internos?",
      "¿Existe guardia 24×7 con acceso y capacidad de recuperación probada?",
      "¿Cómo ingresan excepciones al catálogo y cuándo caducan?",
      "¿Qué artefactos debe entregar un equipo antes de recibir producción?",
    ],
  },
  {
    id: "platform",
    title: "Plataforma y topología",
    owner: "Arquitectura de plataforma",
    evidence: "HLD/LLD, dominios de falla, BOM, capacity model",
    questions: [
      "¿Qué restricción hace necesario on-prem, cloud administrado o híbrido?",
      "¿Cuántos clústeres reducen blast radius sin multiplicar operación?",
      "¿Qué topología soporta los dominios de falla y el N+1 requerido?",
      "¿IPI, Agent-based o UPI es compatible con la plataforma y restricciones?",
      "¿Qué productos por capas están certificados en la release objetivo?",
    ],
  },
  {
    id: "vmware",
    title: "VMware y virtualización",
    owner: "vSphere + OpenShift Virtualization",
    evidence: "Inventario RVTools, afinidad, datastores, guest matrix",
    questions: [
      "¿La versión de vSphere/VCF está soportada por OCP 4.20+?",
      "¿Masters y storage están separados entre hosts, datastores y fallas?",
      "¿Qué VMs se retienen, rehostean, refactorizan, reemplazan o retiran?",
      "¿Qué guests, drivers, snapshots y CBT condicionan MTV warm migration?",
      "¿La capacidad destino tolera migración, evacuación y falla simultánea?",
    ],
  },
  {
    id: "network",
    title: "Red, DNS y conectividad",
    owner: "Networking + seguridad",
    evidence: "Flujos L3/L4/L7, DNS/IPAM, LB, proxy, latencia",
    questions: [
      "¿Qué CIDR de pods/servicios evita solapamientos presentes y futuros?",
      "¿Quién opera DNS, API/Ingress VIP, certificados y balanceadores?",
      "¿Qué egress debe permitirse, inspeccionarse o pasar por proxy?",
      "¿Cómo se segmentan tenants sin aplicar ANP/BANP a namespaces de sistema?",
      "¿Qué latencia y pérdida existen hacia vCenter, Ceph, IdP y dependencias?",
    ],
  },
  {
    id: "identity",
    title: "Identidad, RBAC y seguridad",
    owner: "IAM + CISO + platform security",
    evidence: "Matriz de roles, IdP, SCC, secretos, break-glass",
    questions: [
      "¿Qué IdP, MFA, grupos y ciclo de altas/bajas gobiernan el acceso?",
      "¿Qué tareas requieren cluster-admin y cómo se reduce su uso?",
      "¿Qué workloads no cumplen restricted-v2 y por qué excepción?",
      "¿Dónde viven secretos, claves de cifrado y credenciales de servicios?",
      "¿Cómo se audita y prueba el acceso break-glass sin depender del IdP?",
    ],
  },
  {
    id: "application",
    title: "Aplicación y runtime",
    owner: "App owner + arquitectura",
    evidence: "Dependency map, SBOM, runtime, pruebas, 6R score",
    questions: [
      "¿Qué procesos, puertos, librerías, jobs y runtimes necesita la app?",
      "¿Es stateless de verdad o depende de sesión, hostname y disco local?",
      "¿Sus probes expresan disponibilidad o sólo que el proceso existe?",
      "¿Puede reiniciarse, escalarse y evacuarse sin intervención manual?",
      "¿Qué integración tiene semántica transaccional o orden de arranque?",
    ],
  },
  {
    id: "data",
    title: "Datos, Ceph y protección",
    owner: "Storage + DBA + backup",
    evidence: "Perfil I/O, capacidad, consistencia, RPO/RTO, restore test",
    questions: [
      "¿El dato necesita block RWO, file RWX u object S3/OBC?",
      "¿Qué IOPS, throughput, latencia, metadata I/O y crecimiento presenta?",
      "¿La aplicación aporta réplica o espera que storage resuelva HA?",
      "¿Cómo se obtiene un backup consistente y cómo se verifica restauración?",
      "¿El backup queda fuera del clúster y del dominio de falla de Ceph?",
    ],
  },
  {
    id: "supply-chain",
    title: "Imágenes y supply chain",
    owner: "Platform engineering + AppSec",
    evidence: "Flujo de promoción, SBOM, firma, SLA de registry",
    questions: [
      "¿Qué registry es fuente de verdad y cuál es sólo caché o upstream?",
      "¿Se promueve el mismo digest probado o se reconstruye por ambiente?",
      "¿Qué bloquea una imagen: CVE, firma, licencia, secreto o base obsoleta?",
      "¿Quay y sus backends sobreviven la falla que debe tolerar el clúster?",
      "¿Cómo se espejan releases, Operators y aplicaciones en desconectado?",
    ],
  },
  {
    id: "observability",
    title: "Observabilidad y SLO",
    owner: "SRE + observabilidad",
    evidence: "SLI/SLO, cardinalidad, retención, rutas de alertas",
    questions: [
      "¿Qué pregunta resuelve Prometheus, Dynatrace, Loki y cada dashboard?",
      "¿Qué SLO protege al usuario y qué alertas defienden su error budget?",
      "¿Quién recibe cada alerta y qué decisión indica el runbook?",
      "¿Qué retención, volumen, cardinalidad y costo se proyectan?",
      "¿Qué logs son auditables, sensibles, descartables o de largo plazo?",
    ],
  },
  {
    id: "migration",
    title: "Migración y cutover",
    owner: "Migration lead + app owner",
    evidence: "Wave plan, rehearsal, rollback, go/no-go, hypercare",
    questions: [
      "¿El objeto a mover es código, namespace, dato, imagen o VM?",
      "¿Qué toolkit cubre el caso y qué queda fuera de su alcance?",
      "¿Cómo se sincronizan datos y se congela la escritura en cutover?",
      "¿Cuánto tarda el rehearsal y qué evidencia valida la aplicación?",
      "¿Hasta cuándo es seguro volver atrás y qué datos se perderían?",
    ],
  },
  {
    id: "day2",
    title: "Día 2, upgrades y DR",
    owner: "SRE + platform operations",
    evidence: "Runbooks, change calendar, restore, must-gather, capacity",
    questions: [
      "¿Qué secuencia de upgrades respeta OCP, Operators y productos por capas?",
      "¿Los PDB y la capacidad permiten drenar un nodo de cada pool?",
      "¿Qué alertas, must-gather y evidencias abren un caso de soporte?",
      "¿Se probaron pérdida de nodo, AZ/sitio, registry, Ceph y control plane?",
      "¿Cuándo se declara desastre, quién lo hace y quién comunica?",
    ],
  },
];

export type EnterpriseCase = {
  id: string;
  label: string;
  title: string;
  context: string;
  tension: string;
  recommendation: string;
  notPromise: string;
  deliverables: string[];
  gates: string[];
};

export const enterpriseCases: EnterpriseCase[] = [
  {
    id: "bank-airgap",
    label: "Banca · desconectado",
    title: "Banca regulada sobre vSphere sin salida directa",
    context:
      "Dos datacenters, OCP self-managed, vSphere, Ceph externo, controles estrictos y equipos separados de red, IAM, storage y plataforma.",
    tension:
      "La dirección quiere rapidez cloud-native, pero la operación depende de un mirror, certificados, object storage y múltiples owners.",
    recommendation:
      "Landing zone EUS con dominios de falla explícitos, Quay/mirror HA, flujo oc-mirror v2, GitOps, OADP off-cluster, snapshots etcd y rehearsals de pérdida de dependencias.",
    notPromise:
      "No prometer «air gap simple» ni upgrade automático: el contenido, firmas, catálogos y compatibilidad se convierten en una cadena de suministro operada.",
    deliverables: [
      "HLD/LLD y matriz de flujos",
      "Catálogo de contenido espejado",
      "Plan EUS por producto",
      "Runbook de pérdida del mirror",
    ],
    gates: [
      "Quay y Ceph sobreviven una falla de host/sitio acordada",
      "Install y update se repiten sin internet",
      "Break-glass y restore se prueban",
    ],
  },
  {
    id: "vm-factory",
    label: "VMware · portfolio",
    title: "Fábrica de migración de 240 VMs",
    context:
      "Portfolio mixto: aplicaciones sin código, monolitos modernizables, appliances y bases con ventanas distintas.",
    tension:
      "Migrar todo como VM acelera la salida de VMware, pero puede perpetuar deuda y consumir capacidad premium.",
    recommendation:
      "Assessment 6R por aplicación: MTV cold/warm para rehost, MTA para refactor, retiro/reemplazo donde corresponda y olas por dependencia, no por servidor.",
    notPromise:
      "No vender una «conversión masiva». Una VM que enciende todavía puede fallar por red, licencia, tiempo, drivers, performance o dependencia externa.",
    deliverables: [
      "Inventario y dependency map",
      "Score 6R",
      "Wave plan",
      "Runbook y cronograma de cutover",
    ],
    gates: [
      "Guest y red mapeados",
      "Capacidad N+1 durante la ola",
      "Rollback cronometrado",
    ],
  },
  {
    id: "transactional-db",
    label: "Datos · RBD",
    title: "Base transaccional crítica sobre Ceph RBD",
    context:
      "DB con alta tasa de escritura, RPO bajo, réplica a nivel aplicación y requerimiento de recuperación probado.",
    tension:
      "Un PVC RWO entrega block storage, pero no convierte una única instancia en servicio altamente disponible.",
    recommendation:
      "RBD por réplica, anti-affinity, PDB compatible con mantenimiento, benchmark con cola/latencia real, snapshots CSI cuando apliquen y backup lógico/físico consistente.",
    notPromise:
      "No afirmar que «Ceph replica, entonces la DB es HA». Storage durability, disponibilidad del proceso y consistencia del dato son capas distintas.",
    deliverables: [
      "Perfil I/O",
      "Diseño de réplica",
      "Plan de backup",
      "Restore con RTO medido",
    ],
    gates: [
      "Falla de pod/nodo probada",
      "Lag de réplica dentro de SLO",
      "Backup restaurable",
    ],
  },
  {
    id: "shared-content",
    label: "Datos · CephFS",
    title: "Contenido compartido con millones de archivos",
    context:
      "Aplicación legacy espera un filesystem RWX y crea muchos archivos pequeños con listados frecuentes.",
    tension:
      "CephFS satisface POSIX compartido, pero el patrón de metadata puede dominar latencia y capacidad.",
    recommendation:
      "CephFS con benchmark representativo, cuotas, forecast de inodes/metadata, política de lifecycle y evaluación de object storage si la semántica de la app puede cambiar.",
    notPromise:
      "No equiparar RWX con rendimiento ilimitado ni usarlo para evitar diseñar el estado de la aplicación.",
    deliverables: [
      "Benchmark metadata/I/O",
      "Cuotas",
      "Modelo de crecimiento",
      "ADR file vs object",
    ],
    gates: [
      "p95/p99 bajo carga",
      "Falla de MDS considerada",
      "Restore de muestra",
    ],
  },
  {
    id: "id11-catalog",
    label: "Catálogo · S3",
    title: "Formalizar el servicio interno «ID 11»",
    context:
      "La organización reconoce ID 11 como bucket, pero equipos lo solicitan y documentan como si fuera un PVC.",
    tension:
      "La convención facilita pedidos, aunque oculta endpoint, credenciales, clase OBC, lifecycle, tenancy y responsabilidad.",
    recommendation:
      "Mantener el ID si aporta valor, pero publicar contrato: OBC/StorageClass, RGW o MCG, cuota, cifrado, rotación, versioning, retención, disponibilidad y costo.",
    notPromise:
      "No decir que un bucket se monta como volumen POSIX ni que borrar un OBC siempre conserva o elimina el dato: la reclaim policy debe estar explícita.",
    deliverables: [
      "Ficha de servicio ID 11",
      "Ejemplo de consumo S3",
      "RACI",
      "Política de lifecycle",
    ],
    gates: [
      "Credenciales rotables",
      "Reclaim probado",
      "Cuota y alertas definidas",
    ],
  },
  {
    id: "quay-multicluster",
    label: "Supply chain · Quay",
    title: "Quay corporativo para seis clústeres",
    context:
      "Equipos quieren promoción por ambiente, scanning, robots, mirroring y operación aun si un clúster de workload está degradado.",
    tension:
      "Hospedar Quay dentro de uno de los clústeres simplifica instalación, pero puede crear dependencia circular y blast radius.",
    recommendation:
      "Definir un dominio de plataforma con Quay Operator, object storage HA en RGW, PostgreSQL protegido, endpoint corporativo, promoción por digest y DR acorde al RTO.",
    notPromise:
      "No llamar HA a tres pods si database, object storage, DNS o balanceador siguen siendo puntos únicos.",
    deliverables: [
      "Diagrama de dependencias",
      "SLO de registry",
      "Modelo de tenants",
      "Plan de backup/restore",
    ],
    gates: [
      "Pull durante falla simulada",
      "Restore de metadata",
      "Promoción conserva digest",
    ],
  },
  {
    id: "observability-overlap",
    label: "Observabilidad · costo",
    title: "Prometheus, Dynatrace y Loki sin duplicación ciega",
    context:
      "La plataforma usa monitoring nativo, Dynatrace full-stack y Loki; cada equipo pide enviar toda señal a todos los destinos.",
    tension:
      "La cobertura aumenta, pero también cardinalidad, ingestión, costo, alertas duplicadas y ambigüedad de ownership.",
    recommendation:
      "Asignar propósito: monitoring nativo para salud OCP, Dynatrace para journeys/APM y correlación, Loki para troubleshooting reciente; definir SLO, routing, retención y source of truth por señal.",
    notPromise:
      "No vender «single pane of glass». La meta es una única decisión y owner por incidente, no necesariamente una única herramienta.",
    deliverables: [
      "Telemetry contract",
      "Mapa señal→decisión",
      "Presupuesto de ingestión",
      "Routing de alertas",
    ],
    gates: [
      "Sin páginas duplicadas",
      "Drops/cardinalidad visibles",
      "Runbook enlazado",
    ],
  },
  {
    id: "cluster-renewal",
    label: "OCP → OCP",
    title: "Renovar un clúster sin clonar deuda",
    context:
      "Clúster antiguo con namespaces, SCC históricas, Operators sin owner y StorageClasses inconsistentes.",
    tension:
      "MTC puede mover workloads y datos, pero copiar todo preservaría excepciones y recursos cluster-scoped problemáticos.",
    recommendation:
      "Construir landing zone limpia, clasificar dependencias, recrear guardrails, usar stage migrations y tratar cada excepción como ADR con fecha de retiro.",
    notPromise:
      "No afirmar que MTC migra la plataforma completa. Operators, CRDs, SCC, identidades y otros recursos cluster-scoped requieren análisis explícito.",
    deliverables: [
      "Delta de APIs/Operators",
      "Mapa de StorageClasses",
      "Plan de stages",
      "Registro de excepciones",
    ],
    gates: [
      "Stage repetible",
      "Cluster-scoped listo",
      "Freeze y DNS ensayados",
    ],
  },
  {
    id: "upgrade-pdb",
    label: "Día 2 · upgrade",
    title: "Upgrade bloqueado por PDB y falta de headroom",
    context:
      "Pools ajustados al límite; aplicaciones de dos réplicas tienen PDB maxUnavailable=0 y anti-affinity estricta.",
    tension:
      "Las políticas protegen disponibilidad en steady state, pero impiden drenar nodos y completar el MachineConfigPool.",
    recommendation:
      "Modelar evacuación antes de la ventana: capacidad N+1, PDB coherente con réplicas, topology spread, tiempos de shutdown y prueba de drain en no productivo.",
    notPromise:
      "No forzar el drain ni eliminar PDB durante la crisis sin owner y evaluación del impacto.",
    deliverables: [
      "Evacuation budget",
      "Reporte de PDB",
      "Plan de capacidad",
      "Checklist pre-upgrade",
    ],
    gates: [
      "Drain representativo",
      "Operators Available",
      "Rollback/escalación definidos",
    ],
  },
  {
    id: "ceph-nearfull",
    label: "Incidente · Ceph",
    title: "Ceph nearfull durante una tormenta de logs",
    context:
      "Loki incrementa ingestión, los buckets carecen de lifecycle y Ceph entra en HEALTH_WARN con runway corto.",
    tension:
      "Limitar logs protege storage, pero puede descartar evidencia; expandir capacidad sin entender PG/OSD y crecimiento puede agravar el riesgo.",
    recommendation:
      "Declarar impacto, proteger writes críticas, identificar top consumers, activar retención/lifecycle aprobado, monitorizar drops y ejecutar expansión según runbook de Ceph.",
    notPromise:
      "No borrar objetos manualmente ni aplicar rate limits silenciosos. Toda pérdida de logs debe ser una decisión explícita y observable.",
    deliverables: [
      "Timeline",
      "Top consumers",
      "Runway forecast",
      "Acción correctiva de retención",
    ],
    gates: [
      "Salud vuelve a baseline",
      "Drops contabilizados",
      "Capacidad y owner financiados",
    ],
  },
];

export type IncidentDrill = {
  id: string;
  label: string;
  title: string;
  symptoms: string;
  triage: string[];
  commands: string[];
  escalation: string;
  avoid: string;
};

export const incidentDrills: IncidentDrill[] = [
  {
    id: "api",
    label: "API / etcd",
    title: "API lenta y Operators degradados",
    symptoms:
      "Console intermitente, oc con timeouts, múltiples Operators Degraded o Progressing.",
    triage: [
      "Confirmar alcance y preservar acceso; separar API, ingress y workload.",
      "Revisar ClusterOperators y readyz antes de reiniciar componentes.",
      "Correlacionar etcd leader/commit/fsync, CPU, memoria, red y datastore.",
      "Capturar must-gather cuando el clúster aún responde y abrir soporte si hay riesgo de quorum.",
    ],
    commands: [
      "oc get clusterversion,clusteroperators",
      "oc get --raw='/readyz?verbose'",
      "oc get pods -n openshift-etcd -o wide",
      "oc adm must-gather",
    ],
    escalation:
      "Pérdida de miembro, cambios repetidos de líder, readyz fallando o mayoría del control plane comprometida.",
    avoid:
      "No reiniciar masters en serie ni restaurar etcd como primera respuesta.",
  },
  {
    id: "pending",
    label: "Scheduling",
    title: "Pods Pending después de un despliegue",
    symptoms:
      "Réplicas no disponibles, rollout detenido y eventos de scheduler.",
    triage: [
      "Leer Events y condiciones del Pod; identificar la restricción exacta.",
      "Comparar requests con allocatable, quotas, taints, affinity y topology spread.",
      "Verificar PVC binding y límites de attach antes de culpar a CPU.",
      "Corregir el manifiesto o capacidad; validar que no se rompa aislamiento.",
    ],
    commands: [
      "oc describe pod <pod> -n <ns>",
      "oc get events -n <ns> --sort-by=.lastTimestamp",
      "oc adm top nodes",
      "oc get resourcequota,limitrange,pvc -n <ns>",
    ],
    escalation:
      "No existe placement que respete los guardrails o la capacidad N+1 quedó consumida.",
    avoid:
      "No remover taints, affinity o quotas globalmente para hacer pasar un rollout.",
  },
  {
    id: "pull",
    label: "Registry",
    title: "ImagePullBackOff en varios nodos",
    symptoms:
      "Pods fallan al descargar una imagen; algunos nodos conservan una capa cacheada y otros no.",
    triage: [
      "Leer evento exacto: auth, DNS, TLS, manifest, arquitectura o rate limit.",
      "Verificar digest/pullspec e ImagePullSecret sin exponer credenciales.",
      "Probar resolución y endpoint desde el dominio afectado.",
      "Revisar salud del registry, blobs, database, object storage y certificados.",
    ],
    commands: [
      "oc describe pod <pod> -n <ns>",
      "oc get pod <pod> -n <ns> -o jsonpath='{.spec.containers[*].image}'",
      "oc get image.config.openshift.io/cluster -o yaml",
      "oc get co image-registry",
    ],
    escalation:
      "El registry corporativo o mirror afecta reubicación, instalación, Operators o múltiples clústeres.",
    avoid:
      "No confiar en que la caché de workers sostendrá recuperación ni desactivar TLS.",
  },
  {
    id: "pvc",
    label: "PVC / CSI",
    title: "Attach o mount de PVC falla",
    symptoms:
      "Pod ContainerCreating, Multi-Attach, timeout de mount o PVC Pending.",
    triage: [
      "Distinguir provisioning, attach y mount; cada fase tiene responsables distintos.",
      "Revisar access mode, StorageClass, topology, VolumeAttachment y Events.",
      "Confirmar salud del CSI y Ceph antes de recrear recursos.",
      "Validar fencing y estado del nodo anterior si el volumen RWO quedó adjunto.",
    ],
    commands: [
      "oc describe pvc <pvc> -n <ns>",
      "oc describe pod <pod> -n <ns>",
      "oc get volumeattachment",
      "oc get pods -n openshift-storage -o wide",
    ],
    escalation:
      "Volumen crítico, riesgo de doble attach, Ceph health degradado o pérdida de acceso a múltiples PVC.",
    avoid:
      "No borrar PV/VolumeAttachment manualmente ni forzar escrituras sin validar fencing.",
  },
  {
    id: "ceph",
    label: "Ceph",
    title: "HEALTH_WARN y runway menor a siete días",
    symptoms:
      "Nearfull, PG degradadas, latencia elevada o crecimiento inesperado.",
    triage: [
      "Identificar health checks y el top de consumo; no tratar todos los WARN igual.",
      "Correlacionar OSD, PG, red, discos y workloads de alto crecimiento.",
      "Proteger capacidad para workloads críticos y congelar cambios de alto consumo.",
      "Ejecutar expansión/retención aprobada y verificar rebalanceo.",
    ],
    commands: [
      "oc get storagecluster -n openshift-storage",
      "oc get cephcluster -n openshift-storage -o yaml",
      "oc get pods -n openshift-storage -o wide",
      "oc adm must-gather --image=registry.redhat.io/odf4/odf-must-gather-rhel9",
    ],
    escalation:
      "HEALTH_ERR, nearfull/full, datos degradados, múltiples OSD down o latencia con impacto a aplicaciones.",
    avoid:
      "No borrar datos/PG ni reiniciar OSD en masa; usar runbook y soporte ODF/Ceph.",
  },
  {
    id: "loki",
    label: "Logging",
    title: "Faltan logs en Loki",
    symptoms:
      "Huecos de tiempo, un namespace ausente o contador de drops creciente.",
    triage: [
      "Separar generación, recolección, filtro, forwarding, ingestión y consulta.",
      "Validar permisos del service account y estado del ClusterLogForwarder.",
      "Revisar rate limits, mensajes oversized, buffers, rechazos y object storage.",
      "Cuantificar pérdida y comunicar si afecta auditoría o investigación.",
    ],
    commands: [
      "oc get clusterlogforwarder -A",
      "oc get pods -n openshift-logging -o wide",
      "oc describe clusterlogforwarder instance -n openshift-logging",
      "oc get lokistack -n openshift-logging -o yaml",
    ],
    escalation:
      "Logs de auditoría ausentes, collector DaemonSet removido, drops sostenidos o object storage degradado.",
    avoid:
      "No subir límites sin capacidad ni descartar logs silenciosamente.",
  },
  {
    id: "dynatrace",
    label: "Dynatrace",
    title: "Un namespace no recibe inyección",
    symptoms:
      "Aplicación visible a nivel Kubernetes pero sin trazas o módulo OneAgent.",
    triage: [
      "Confirmar modo DynaKube y alcance configurado para namespace/pod.",
      "Revisar webhook, Operator, CSI, annotations y eventos de admisión.",
      "Validar SCC/SELinux y compatibilidad de runtime/arquitectura.",
      "Comparar con un workload sano y confirmar conectividad a ActiveGate.",
    ],
    commands: [
      "oc get dynakube -A",
      "oc get pods -n dynatrace -o wide",
      "oc describe pod <pod> -n <ns>",
      "oc get events -n <ns> --sort-by=.lastTimestamp",
    ],
    escalation:
      "Webhook/CSI afecta múltiples workloads, hay rechazo por SCC o la versión no figura soportada.",
    avoid:
      "No otorgar privileged indiscriminadamente ni asumir que todos los modos requieren lo mismo.",
  },
  {
    id: "upgrade",
    label: "Upgrade",
    title: "MachineConfigPool no completa",
    symptoms:
      "Update Progressing, nodo no drena, MCP Degraded o componente por capas incompatible.",
    triage: [
      "Revisar ClusterVersion, ClusterOperators, MCP y nodo afectado.",
      "Identificar PDB, pod no evacuable, capacidad, CSR o MachineConfig conflictiva.",
      "Pausar cambios paralelos y seguir el camino soportado de troubleshooting.",
      "Capturar must-gather y validar advisories antes de forzar acciones.",
    ],
    commands: [
      "oc get clusterversion,clusteroperators",
      "oc get machineconfigpool",
      "oc describe machineconfigpool <pool>",
      "oc get pdb -A",
    ],
    escalation:
      "MCP Degraded, nodo inaccesible, control plane afectado o actualización fuera de la ventana/ruta soportada.",
    avoid:
      "No editar archivos RHCOS, borrar MachineConfig ni forzar drain sin entender el bloqueo.",
  },
];

export type ReadinessGate = {
  id: string;
  phase: string;
  item: string;
  evidence: string;
};

export const readinessGates: ReadinessGate[] = [
  { id: "r01", phase: "Gobierno", item: "Sponsor, service owner y platform owner están identificados.", evidence: "RACI aprobado" },
  { id: "r02", phase: "Gobierno", item: "SLO, RTO, RPO, criticidad y costo de indisponibilidad están acordados.", evidence: "BIA + SLO" },
  { id: "r03", phase: "Gobierno", item: "El modelo de soporte separa responsabilidades internas, Red Hat y terceros.", evidence: "Support model" },
  { id: "r04", phase: "Arquitectura", item: "La plataforma objetivo y el método de instalación tienen ADR.", evidence: "ADR-001" },
  { id: "r05", phase: "Arquitectura", item: "Dominios de falla de control, compute, storage, red y registry están diagramados.", evidence: "HLD/LLD" },
  { id: "r06", phase: "Arquitectura", item: "El modelo de capacidad incluye N+1, evacuación, upgrades y crecimiento.", evidence: "Capacity model" },
  { id: "r07", phase: "Compatibilidad", item: "OCP, ODF, Quay, Logging, Dynatrace y Operators tienen matriz vigente.", evidence: "Support matrix fechada" },
  { id: "r08", phase: "Compatibilidad", item: "vSphere/VCF, guest OS, drivers y hardware cumplen requisitos.", evidence: "Assessment técnico" },
  { id: "r09", phase: "Seguridad", item: "IdP, MFA, RBAC, break-glass y ciclo de acceso están probados.", evidence: "IAM test" },
  { id: "r10", phase: "Seguridad", item: "SCC, NetworkPolicy/ANP, secrets y supply chain tienen baseline.", evidence: "Security baseline" },
  { id: "r11", phase: "Red", item: "CIDR, DNS, VIP/LB, IPAM, NTP, proxy y firewall no tienen bloqueos.", evidence: "Matriz de flujos" },
  { id: "r12", phase: "Datos", item: "Cada workload eligió RBD, CephFS u OBC por semántica y prueba.", evidence: "Storage ADR" },
  { id: "r13", phase: "Datos", item: "Performance, crecimiento, cuotas y nearfull runway están modelados.", evidence: "Benchmark + forecast" },
  { id: "r14", phase: "Protección", item: "etcd, OADP y backups de aplicación cubren capas distintas.", evidence: "Protection matrix" },
  { id: "r15", phase: "Protección", item: "Los backups están fuera del dominio de falla y un restore cumple RTO.", evidence: "Restore report" },
  { id: "r16", phase: "Imágenes", item: "Registry, blobs, database, DNS y certificados tienen owner y SLO.", evidence: "Registry SLO" },
  { id: "r17", phase: "Imágenes", item: "Promoción por digest, scanning, firma y excepción están definidos.", evidence: "Supply-chain policy" },
  { id: "r18", phase: "Observabilidad", item: "Cada señal tiene source of truth, owner, retención y costo.", evidence: "Telemetry contract" },
  { id: "r19", phase: "Observabilidad", item: "Las páginas se vinculan a impacto, SLO y runbook probado.", evidence: "Alert review" },
  { id: "r20", phase: "Migración", item: "Inventario, dependencias, 6R y oleadas tienen owner.", evidence: "Migration backlog" },
  { id: "r21", phase: "Migración", item: "Rehearsal, freeze, validación, rollback e hypercare están cronometrados.", evidence: "Cutover plan" },
  { id: "r22", phase: "Día 2", item: "Drain, PDB, MachineConfigPool y update se probaron fuera de producción.", evidence: "Upgrade rehearsal" },
  { id: "r23", phase: "Día 2", item: "Runbooks cubren API/etcd, registry, Ceph, red y observabilidad.", evidence: "Runbook index" },
  { id: "r24", phase: "Día 2", item: "La Production Readiness Review conserva evidencias y riesgos aceptados.", evidence: "PRR firmada" },
];

export const boardroomBriefs = [
  {
    objection: "«¿Por qué OpenShift y no Kubernetes puro?»",
    answer:
      "Porque el caso empresarial necesita una plataforma operada: lifecycle integrado, RHCOS, Operators, seguridad, observabilidad, actualización y soporte. La decisión se justifica por riesgo y operating model, no por cantidad de features.",
    proof:
      "Mostrar RACI, costo de día 2, frecuencia de cambios, controles requeridos y qué componentes dejarían de ensamblarse internamente.",
    trap: "No afirmar que elimina la complejidad; la concentra en una plataforma gobernable.",
  },
  {
    objection: "«¿On-prem o servicio administrado?»",
    answer:
      "On-prem maximiza control y proximidad; administrado reduce parte de la carga del control plane. El fit depende de soberanía, latencia, skills, add-ons, SLA, egress y límites de responsabilidad.",
    proof:
      "Comparar TCO completo, matriz de controles obligatorios, soporte de productos y escenarios de falla.",
    trap: "No comparar sólo el precio de una VM.",
  },
  {
    objection: "«¿Podemos migrar VMware sin downtime?»",
    answer:
      "Podemos reducir y medir downtime. MTV warm desde vSphere precopia datos; el cutover aún exige parada y delta final. Live migration 2.10 no aplica desde VMware y es Technology Preview entre OpenShift Virtualization.",
    proof:
      "Rehearsal con change rate real, duración de precopy, validación y rollback.",
    trap: "No prometer cero downtime por el nombre de una herramienta.",
  },
  {
    objection: "«Ceph ya replica, ¿para qué backup?»",
    answer:
      "La réplica mantiene disponibilidad ante fallas de componentes; replica también corrupción o borrado. Backup aporta puntos de recuperación e independencia del dominio de falla.",
    proof:
      "Mapa de amenazas, RPO/RTO, ubicación del backup y reporte de restore.",
    trap: "No confundir alta disponibilidad con recuperabilidad.",
  },
  {
    objection: "«Guardemos las imágenes en los nodos»",
    answer:
      "La caché CRI-O reduce pulls, pero desaparece o diverge por nodo. La fuente de verdad debe ser un registry durable; Quay agrega alcance multi-clúster, governance y distribución.",
    proof:
      "Probar reubicación a un nodo vacío durante indisponibilidad del registry.",
    trap: "No diseñar continuidad alrededor de un efecto de caché.",
  },
  {
    objection: "«Enviemos todo a Dynatrace y a Loki»",
    answer:
      "Más ingestión no equivale a más diagnóstico. Se asigna propósito, owner, retención y source of truth a cada señal para reducir costo, cardinalidad y páginas duplicadas.",
    proof:
      "Telemetry contract y mapa señal→decisión→runbook.",
    trap: "No prometer una consola única como sustituto de un modelo operativo.",
  },
];

export const expertQuiz = [
  ["¿Qué diferencia operativa hay entre control plane y user plane?", "El control plane conserva y reconcilia estado mediante API, etcd, scheduler, controllers y Operators. El user plane ejecuta workloads. Perder administración no equivale siempre a perder el servicio ya ejecutado, y perder un worker no equivale a perder el clúster."],
  ["¿Un PVC con «ID 11» es automáticamente un bucket S3?", "No. PVC solicita block o file. Un bucket se consume mediante OBC, endpoint y credenciales S3. ID 11 puede ser una convención local, pero debe mapearse a un contrato de servicio explícito."],
  ["¿Cuándo elegir registry integrado y cuándo Quay?", "Integrado para builds e ImageStreams del clúster con storage durable. Quay para alcance corporativo/multi-clúster, governance, scanning, mirroring y HA sobre object storage y database."],
  ["¿Qué toolkit usarías para código, namespace y VM?", "MTA para assessment/modernización de código; MTC para workloads y datos OCP→OCP; MTV para VMs hacia OpenShift Virtualization. El objeto a mover determina el toolkit."],
  ["¿OADP reemplaza el snapshot de etcd?", "No. etcd protege estado del control plane. OADP protege aplicaciones, recursos, PVs, imágenes internas y VMs; no soporta full-cluster restore ni DR de Operators."],
  ["¿Por qué CPU >80% no es una alerta suficiente?", "Porque uso no implica impacto. Debe combinarse con duración, demanda, throttling, latencia/errores, headroom y SLO; el umbral se calibra al workload."],
  ["¿Qué vuelve segura una auto-remediación EDA?", "Evento confiable, condición acotada, acción idempotente, cooldown, límites, blast radius, auditoría, kill switch y verificación posterior. La autonomía se gana con evidencia."],
  ["¿Qué dependencias vuelven HA a Quay además de sus pods?", "Object storage durable para blobs, PostgreSQL para metadata, endpoint/LB, DNS, certificados y red. Redis afecta funciones efímeras. Cada dependencia necesita SLO y owner."],
  ["¿Cuál es el primer artefacto de una migración?", "Inventario con dependency map, criticidad, owners, RTO/RPO, datos, red, identidad y score 6R. Sin ese mapa, no se pueden diseñar olas ni rollback."],
  ["¿Qué separa una recomendación on-prem de una administrada?", "Qué control es obligatorio y quién puede operar día 2 con el SLA requerido. Luego se contrastan soberanía, latencia, add-ons, skills, elasticidad, egress, TCO y responsabilidad."],
  ["¿RBD RWO hace altamente disponible una DB?", "No. Entrega block storage a un workload. La disponibilidad de base requiere réplicas, quorum/failover, anti-affinity, fencing, backup consistente y pruebas."],
  ["¿Cuándo CephFS es mejor que object storage?", "Cuando la aplicación necesita semántica POSIX compartida, locking y paths. Si puede consumir API y objetos inmutables, S3 suele desacoplar mejor y escalar distinto."],
  ["¿Qué riesgo crea un PDB maxUnavailable=0?", "Con réplicas insuficientes puede impedir drain y upgrades. El PDB debe reflejar el SLO y existir capacidad para evacuar; no es un escudo absoluto."],
  ["¿Por qué el mirror desconectado es parte del runtime?", "Porque nuevos pulls, reubicación, Operators, instalación y updates dependen de él. Su indisponibilidad puede no afectar pods existentes, pero bloquea recuperación y cambio."],
  ["¿LokiStack sustituye archivo regulatorio?", "No necesariamente. En OpenShift Logging está optimizado para troubleshooting reciente y soportado hasta 30 días; retención larga requiere estrategia externa/lifecycle acorde."],
  ["¿Qué ocurre al exceder un rate limit de ClusterLogForwarder?", "Se descartan registros y aumenta una métrica de rate-limited drops. La pérdida debe monitorearse y ser una decisión explícita según criticidad."],
  ["¿14,4× siempre debe paginar?", "Es un punto de partida de Google SRE para un SLO 99,9%/30 días en ventanas 1h/5m. Debe recalcularse y evaluarse especialmente con bajo tráfico."],
  ["¿Qué significa que un Operator esté Progressing?", "Que avanza hacia el estado esperado; no implica por sí solo falla. Se analiza duración, Available/Degraded, conditions, versión y contexto de update."],
  ["¿Qué evidencia hace creíble un RTO?", "Un restore o failover completo, cronometrado, con datos y validación funcional. Un número en un documento sin rehearsal es un objetivo, no evidencia."],
  ["¿Por qué stage migration no es cutover?", "Stage reduce el volumen y prueba el camino mientras el origen sigue activo. Cutover congela escrituras, mueve el delta, cambia tráfico y abre el punto de no retorno."],
  ["¿Qué no cubre normalmente MTC de forma automática?", "Toda la plataforma: recursos cluster-scoped, Operators, CRDs, SCC, identidad y dependencias externas requieren análisis y preparación explícitos."],
  ["¿Cómo evitar que EDA amplifique un incidente?", "Deduplicar eventos, limitar concurrencia y alcance, usar cooldown, aprobación para alto riesgo, acciones idempotentes, verificación y kill switch."],
  ["¿Qué prueba si un registry es realmente crítico?", "Intentar reubicar un workload a un nodo sin caché durante la falla del registry. La continuidad debe incluir blobs, metadata, auth, DNS, certificados y storage."],
  ["¿Qué entrega final distingue a un consultor experto?", "Una recomendación con supuestos, opciones descartadas, riesgos, matriz de soporte, evidencias, ADR, plan ejecutable, go/no-go, rollback y ownership de día 2."],
] as const;
