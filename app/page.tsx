"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from "react";
import {
  boardroomBriefs,
  discoveryDomains,
  enterpriseCases,
  evidenceLedger,
  expertQuiz,
  incidentDrills,
  readinessGates,
  type EvidenceKind,
} from "./expert-data";

type Category =
  | "core"
  | "architecture"
  | "storage"
  | "images"
  | "observability"
  | "automation"
  | "security"
  | "migration";

type KnowledgeNode = {
  id: string;
  title: string;
  short: string;
  category: Category;
  x: number;
  y: number;
  level: "Base" | "Intermedio" | "Experto";
  summary: string;
  why: string;
  questions: string[];
  practices: string[];
  redFlags: string[];
  deliverable: string;
  keywords: string[];
  links: { label: string; url: string }[];
};

type Scenario = {
  source: "vmware" | "legacy" | "ocp";
  target: "vsphere" | "managed" | "hybrid";
  data: "stateless" | "block" | "shared" | "object";
  connectivity: "connected" | "restricted";
  criticality: "standard" | "critical";
};

const BOARD_WIDTH = 2080;
const BOARD_HEIGHT = 1180;
const INITIAL_ZOOM = 0.86;
const MIN_ZOOM = 0.62;
const MAX_ZOOM = 1.24;

const docs = {
  architecture:
    "https://docs.redhat.com/en/documentation/openshift_container_platform/4.20/html-single/architecture/architecture",
  controlPlane:
    "https://docs.redhat.com/en/documentation/openshift_container_platform/4.20/html/architecture/control-plane",
  vsphere:
    "https://docs.redhat.com/en/documentation/openshift_container_platform/4.20/html/installing_on_vmware_vsphere/installer-provisioned-infrastructure",
  installation:
    "https://docs.redhat.com/en/documentation/openshift_container_platform/4.20/html-single/installation_overview/installation_overview",
  storage:
    "https://docs.redhat.com/en/documentation/red_hat_openshift_data_foundation/4.20/html-single/managing_and_allocating_storage_resources/index",
  pvc:
    "https://docs.redhat.com/en/documentation/red_hat_openshift_data_foundation/4.20/html-single/managing_and_allocating_storage_resources/managing-persistent-volume-claims_rhodf",
  odfVsphere:
    "https://docs.redhat.com/en/documentation/red_hat_openshift_data_foundation/4.20/html-single/deploying_openshift_data_foundation_on_vmware_vsphere/index",
  registry:
    "https://docs.redhat.com/en/documentation/openshift_container_platform/4.20/html/registry/registry-overview",
  registryConfig:
    "https://docs.redhat.com/en/documentation/openshift_container_platform/4.20/html-single/registry/registry",
  quay:
    "https://docs.redhat.com/en/documentation/red_hat_quay/3.15/html-single/red_hat_quay_architecture/red_hat_quay_architecture",
  disconnected:
    "https://docs.redhat.com/en/documentation/openshift_container_platform/4.20/html-single/disconnected_environments/disconnected_environments",
  network:
    "https://docs.redhat.com/en/documentation/openshift_container_platform/4.20/html/network_security/admin-network-policy",
  monitoring:
    "https://docs.redhat.com/en/documentation/monitoring_stack_for_red_hat_openshift/4.20/html-single/about_monitoring/about_monitoring",
  alerts:
    "https://docs.redhat.com/en/documentation/openshift_container_platform/4.20/html/monitoring/managing-alerts",
  logging:
    "https://docs.redhat.com/en/documentation/red_hat_openshift_logging/6.4/html/configuring_logging/configuring-log-forwarding",
  dynatrace:
    "https://docs.dynatrace.com/docs/ingest-from/setup-on-k8s/deployment/full-stack-observability",
  gitops:
    "https://docs.redhat.com/en/documentation/openshift_container_platform/4.20/html-single/gitops/gitops",
  eda:
    "https://docs.redhat.com/en/documentation/red_hat_ansible_automation_platform/2.6/get_started-con_gs_define_events_rulebooks",
  mta:
    "https://docs.redhat.com/en/documentation/migration_toolkit_for_applications/8.0/html/installing_the_migration_toolkit_for_applications/intro-to-mta_installing-mta-title",
  mtc:
    "https://docs.redhat.com/en/documentation/openshift_container_platform/4.20/html/migration_toolkit_for_containers/about-mtc",
  mtv:
    "https://docs.redhat.com/en/documentation/migration_toolkit_for_virtualization/2.10/html/planning_your_migration_to_red_hat_openshift_virtualization/con_planning-intro_mtv",
  backup:
    "https://docs.redhat.com/en/documentation/openshift_container_platform/4.20/html/backup_and_restore/backup-restore-overview",
  oadp:
    "https://docs.redhat.com/en/documentation/openshift_container_platform/4.20/html/backup_and_restore/oadp-application-backup-and-restore",
  machines:
    "https://docs.redhat.com/en/documentation/openshift_container_platform/4.20/html-single/machine_management/machine_management",
  updates:
    "https://docs.redhat.com/en/documentation/openshift_container_platform/4.20/html-single/updating_clusters/index",
  release:
    "https://docs.redhat.com/en/documentation/openshift_container_platform/4.20/html/release_notes/ocp-4-20-release-notes",
  lifecycle:
    "https://access.redhat.com/support/policy/updates/openshift",
};

const categories: Record<
  Category,
  {
    label: string;
    color: string;
    soft: string;
    code: string;
    memory: string;
  }
> = {
  core: {
    label: "Núcleo",
    color: "#1d2b25",
    soft: "#e2e7e4",
    code: "OCP",
    memory: "Sistema y relaciones",
  },
  architecture: {
    label: "Arquitectura",
    color: "#3f654f",
    soft: "#dfeae3",
    code: "ARQ",
    memory: "Estructura y control",
  },
  storage: {
    label: "Storage",
    color: "#3e6178",
    soft: "#dfe8ed",
    code: "STO",
    memory: "Persistencia y datos",
  },
  images: {
    label: "Imágenes",
    color: "#7a571c",
    soft: "#eee5d3",
    code: "IMG",
    memory: "Artefactos y distribución",
  },
  observability: {
    label: "Observabilidad",
    color: "#65506e",
    soft: "#e8e1ea",
    code: "OBS",
    memory: "Señal y diagnóstico",
  },
  automation: {
    label: "Automatización",
    color: "#844552",
    soft: "#efdfe2",
    code: "AUT",
    memory: "Acción y reconciliación",
  },
  security: {
    label: "Seguridad",
    color: "#874432",
    soft: "#f0ded9",
    code: "SEC",
    memory: "Protección y límites",
  },
  migration: {
    label: "Migración",
    color: "#356a70",
    soft: "#ddebec",
    code: "MIG",
    memory: "Movimiento y transición",
  },
};

const graphDomainLabels: {
  category: Exclude<Category, "core">;
  x: number;
  y: number;
}[] = [
  { category: "architecture", x: 90, y: 55 },
  { category: "automation", x: 1010, y: 30 },
  { category: "security", x: 1030, y: 275 },
  { category: "storage", x: 550, y: 840 },
  { category: "migration", x: 1490, y: 25 },
  { category: "images", x: 1300, y: 255 },
  { category: "observability", x: 1340, y: 700 },
];

const nodes: KnowledgeNode[] = [
  {
    id: "openshift",
    title: "OpenShift 4.20+",
    short: "OpenShift 4.20+",
    category: "core",
    x: 1040,
    y: 580,
    level: "Base",
    summary:
      "Plataforma empresarial híbrida basada en Kubernetes 1.33 para ejecutar aplicaciones, máquinas virtuales y servicios con operación declarativa, RHCOS, CRI-O y Operators.",
    why:
      "Tu argumento de consultoría no es «tenemos Kubernetes»: es una plataforma soportada que estandariza seguridad, ciclo de vida, observabilidad, automatización y experiencia de equipos entre on-premise y nube.",
    questions: [
      "¿Qué problema de negocio debe resolver la plataforma: velocidad, portabilidad, modernización, consolidación de VMs o cumplimiento?",
      "¿Quién será dueño del día 2: plataforma interna, proveedor administrado o modelo compartido?",
    ],
    practices: [
      "Diseñar desde SLO, RTO/RPO, seguridad y modelo operativo; después elegir topología.",
      "Tratar cada add-on como producto con compatibilidad, ciclo de vida y capacidad propia.",
      "Mantener un catálogo de patrones soportados y excepciones con fecha de caducidad.",
    ],
    redFlags: [
      "Vender OpenShift sólo como ahorro de infraestructura.",
      "Prometer portabilidad sin relevar dependencias de datos, identidad y red.",
    ],
    deliverable: "North Star de plataforma + principios de arquitectura",
    keywords: ["kubernetes", "rhcos", "crio", "hybrid cloud", "plataforma"],
    links: [
      { label: "Arquitectura OCP 4.20", url: docs.architecture },
      { label: "Release notes 4.20", url: docs.release },
    ],
  },
  {
    id: "control-plane",
    title: "Control plane",
    short: "Control plane",
    category: "architecture",
    x: 520,
    y: 310,
    level: "Base",
    summary:
      "Máquinas master que ejecutan API server, etcd, scheduler, controller managers y operadores de plataforma. En producción se usan exactamente tres nodos de control; bare metal admite hasta cinco.",
    why:
      "Es el cerebro y la fuente de verdad. Su latencia, quorum, DNS, balanceo y aislamiento determinan la capacidad de administrar todo el clúster.",
    questions: [
      "¿Los dominios de falla de los masters son realmente independientes?",
      "¿API y machine-config endpoints tienen balanceo, DNS y certificados operables en contingencia?",
    ],
    practices: [
      "Separar dominios de falla y garantizar sincronización horaria.",
      "No ejecutar workloads de usuario en masters salvo topologías expresamente soportadas.",
      "Probar recuperación de etcd y acceso break-glass fuera del camino normal.",
    ],
    redFlags: [
      "Tres VMs master en el mismo host o datastore sin anti-affinity.",
      "Cambiar archivos de RHCOS manualmente fuera de MachineConfig.",
    ],
    deliverable: "Diagrama de control plane y matriz de fallas",
    keywords: ["master", "api", "scheduler", "controller", "quorum"],
    links: [{ label: "Control plane 4.20", url: docs.controlPlane }],
  },
  {
    id: "etcd",
    title: "etcd & quorum",
    short: "etcd",
    category: "architecture",
    x: 210,
    y: 160,
    level: "Experto",
    summary:
      "Base clave-valor consistente que persiste el estado de los recursos del clúster. Tres miembros toleran la pérdida de uno; perder la mayoría implica pérdida de quorum.",
    why:
      "Una plataforma puede tener workers sanos y estar operativamente caída si etcd o la API no están disponibles.",
    questions: [
      "¿Dónde se guardan snapshots, quién los cifra y cómo se valida su restauración?",
      "¿La latencia y el IOPS del datastore de masters sostienen picos y upgrades?",
    ],
    practices: [
      "Automatizar snapshots de etcd y copiarlos fuera del clúster.",
      "Correlacionar fsync/commit latency, leader changes y salud del API.",
      "Restaurar sólo como último recurso y con backup de la misma z-stream.",
    ],
    redFlags: [
      "Confundir OADP con backup del control plane.",
      "Guardar el único snapshot en el mismo dominio de falla.",
    ],
    deliverable: "Runbook de pérdida de quorum probado",
    keywords: ["quorum", "snapshot", "disaster recovery", "fsync"],
    links: [{ label: "Backup y restore del control plane", url: docs.backup }],
  },
  {
    id: "api-operators",
    title: "API & Operators",
    short: "API + Operators",
    category: "architecture",
    x: 470,
    y: 120,
    level: "Intermedio",
    summary:
      "El API server valida el estado deseado; controladores y Operators reconcilian continuamente ese estado. Cluster Operators administran componentes críticos y OLM gestiona software adicional.",
    why:
      "La operación experta parte de condiciones y degradaciones de Operators, no de reiniciar pods al azar.",
    questions: [
      "¿Qué Operators son plataforma, cuáles son de negocio y quién mantiene cada canal?",
      "¿Existen subscriptions automáticas que puedan introducir cambios sin ventana?",
    ],
    practices: [
      "Revisar ClusterOperator Available/Progressing/Degraded antes de intervenir.",
      "Fijar canales compatibles y registrar dependencias entre operadores.",
      "Gestionar CRs declarativamente y observar status/conditions.",
    ],
    redFlags: [
      "Editar recursos administrados por un Operator sin entender reconciliación.",
      "Instalar operadores sin matriz de soporte ni presupuesto de capacidad.",
    ],
    deliverable: "Inventario de Operators y política de canales",
    keywords: ["olm", "crd", "reconciliation", "cluster operator"],
    links: [{ label: "Arquitectura de Operators", url: docs.architecture }],
  },
  {
    id: "mco-updates",
    title: "MCO & upgrades",
    short: "MCO / upgrades",
    category: "architecture",
    x: 750,
    y: 190,
    level: "Experto",
    summary:
      "Cluster Version Operator coordina actualizaciones; Machine Config Operator aplica configuración de SO por pools y reinicia nodos cuando corresponde.",
    why:
      "Los upgrades son un producto operativo: compatibilidad de add-ons, capacidad de evacuación, PDB, canales y evidencia de rollback.",
    questions: [
      "¿Existe un clúster no productivo representativo y una ruta probada entre versiones?",
      "¿Cada pool puede drenar un nodo sin violar capacidad o PDB?",
    ],
    practices: [
      "Usar canales correctos, revisar alertas y recomendaciones previas.",
      "Aplicar canary MCP y avanzar pools personalizados uno por uno.",
      "Congelar cambios de plataforma durante la ventana y capturar must-gather ante fallas.",
    ],
    redFlags: [
      "Actualizar control plane sin verificar compatibilidad de ODF, Logging, Quay y Dynatrace.",
      "PDB imposibles o capacidad sin margen para drenar.",
    ],
    deliverable: "Plan de upgrade con gates y canary pool",
    keywords: ["mco", "cvo", "machineconfigpool", "upgrade", "eus"],
    links: [
      { label: "Buenas prácticas de actualización", url: docs.updates },
      { label: "Ciclo de vida", url: docs.lifecycle },
    ],
  },
  {
    id: "compute-plane",
    title: "Compute / user plane",
    short: "Compute plane",
    category: "architecture",
    x: 520,
    y: 540,
    level: "Base",
    summary:
      "Plano donde corren workloads de usuario. También se lo llama data plane o user plane; incluye workers, kubelet, CRI-O, red de pods y recursos de ejecución.",
    why:
      "Es donde se materializan rendimiento, aislamiento, capacidad y resiliencia del servicio que percibe el negocio.",
    questions: [
      "¿Qué perfiles de workload requieren pools dedicados, GPU, baja latencia o virtualización?",
      "¿Cómo se distribuyen cargas entre zonas, racks y clases de nodo?",
    ],
    practices: [
      "Separar pools por requisitos reales, no por cada equipo.",
      "Usar requests/limits, topología, affinity y disruption budgets coherentes.",
      "Mantener headroom para fallas, drains y escalado.",
    ],
    redFlags: [
      "Workers al 90% como estado normal.",
      "Node selectors rígidos que vuelven pods imposibles de programar.",
    ],
    deliverable: "Modelo de pools y presupuesto de capacidad",
    keywords: ["worker", "data plane", "user plane", "compute"],
    links: [{ label: "Roles de máquinas", url: docs.architecture }],
  },
  {
    id: "workers-pods",
    title: "Workers, pods & CRI-O",
    short: "Workers / pods",
    category: "architecture",
    x: 210,
    y: 450,
    level: "Base",
    summary:
      "Kubelet recibe el estado deseado y CRI-O ejecuta contenedores. El pod es la unidad mínima programable; los nodos mantienen cachés locales, no una fuente de verdad.",
    why:
      "Diagnosticar exige recorrer Deployment → ReplicaSet → Pod → container → node y separar fallas de scheduling, pull, runtime, red y app.",
    questions: [
      "¿Los requests representan consumo real y los probes expresan salud real?",
      "¿Qué ocurre si un worker desaparece durante el pico?",
    ],
    practices: [
      "Definir readiness, liveness y startup probes con semántica distinta.",
      "Evitar estado importante en filesystem efímero del pod o caché del nodo.",
      "Usar QoS y prioridades sólo con criterios documentados.",
    ],
    redFlags: [
      "«Funciona porque el pod está Running».",
      "Persistir imágenes o datos críticos únicamente en disco local del worker.",
    ],
    deliverable: "Árbol de diagnóstico de workload",
    keywords: ["kubelet", "crio", "pod", "container", "probe"],
    links: [{ label: "Arquitectura de nodos", url: docs.architecture }],
  },
  {
    id: "scheduling",
    title: "Scheduling & capacity",
    short: "Scheduling",
    category: "architecture",
    x: 235,
    y: 660,
    level: "Intermedio",
    summary:
      "Scheduler decide ubicación según recursos, constraints, taints, tolerations, afinidad y topología. HPA escala réplicas; Cluster/Machine Autoscaler escala capacidad donde está soportado.",
    why:
      "El 80% de los «pods pendientes» se explica por constraints incompatibles, recursos insuficientes o volúmenes no disponibles.",
    questions: [
      "¿Qué constraint evita scheduling y quién lo introdujo?",
      "¿La plataforma escala antes de agotar el margen operativo?",
    ],
    practices: [
      "Mantener infra nodes con labels infra,worker y controlar acceso con taints/tolerations.",
      "Validar HPA con requests realistas; HPA sin capacidad sólo crea Pending.",
      "Modelar N+1 por dominio de falla.",
    ],
    redFlags: [
      "Requests copiados sin medición.",
      "Autoscaling prometido en UPI sin mecanismo real de aprovisionamiento.",
    ],
    deliverable: "Capacity model y reglas de placement",
    keywords: ["scheduler", "hpa", "autoscaler", "taint", "affinity"],
    links: [{ label: "Machine management", url: docs.machines }],
  },
  {
    id: "networking",
    title: "OVN-Kubernetes",
    short: "OVN network",
    category: "architecture",
    x: 525,
    y: 790,
    level: "Intermedio",
    summary:
      "CNI predeterminado que implementa red de pods, servicios, ingress/egress y políticas. La red física, MTU, DNS, balanceadores y firewall siguen siendo dependencias externas críticas.",
    why:
      "La promesa de portabilidad se rompe si no se mapean IPs, latencia, DNS, TLS, puertos, NAT y dependencias salientes.",
    questions: [
      "¿Cuáles son CIDR de máquinas, pods y servicios y dónde se solapan?",
      "¿Qué sistemas externos allowlistean IP de origen?",
    ],
    practices: [
      "Diseñar CIDR y MTU antes de instalar; documentar flujos norte-sur y este-oeste.",
      "Usar EgressIP para fuente estable cuando la plataforma lo soporte.",
      "Separar diagnóstico DNS, route/service, policy y red física.",
    ],
    redFlags: [
      "CIDR solapados con redes corporativas.",
      "Asumir que NetworkPolicy controla tráfico que nunca entra al overlay.",
    ],
    deliverable: "Matriz de flujos y diagrama L3-L7",
    keywords: ["ovn", "cni", "dns", "ingress", "egress", "mtu"],
    links: [{ label: "Network security 4.20", url: docs.network }],
  },
  {
    id: "network-policy",
    title: "Ingress, egress & policy",
    short: "Ingress / policy",
    category: "security",
    x: 245,
    y: 940,
    level: "Experto",
    summary:
      "Routes/Ingress publican servicios; NetworkPolicy aísla por namespace; AdminNetworkPolicy aplica reglas de administración que los tenants no pueden sobrescribir.",
    why:
      "Una plataforma multi-tenant sin default-deny y control de egress convierte una app comprometida en pivote lateral.",
    questions: [
      "¿Qué comunicaciones son mínimas por namespace y cuáles deben denegarse por defecto?",
      "¿Quién administra certificados, WAF, DNS y balanceadores externos?",
    ],
    practices: [
      "Aplicar default-deny con allowlists explícitas y pruebas automatizadas.",
      "Usar políticas administrativas para límites corporativos.",
      "Observar drops y validar rutas desde ambos lados.",
    ],
    redFlags: [
      "Abrir namespaces completos por urgencia.",
      "Políticas por pod individual que generan complejidad y flujos innecesarios.",
    ],
    deliverable: "Baseline de segmentación y catálogo de egress",
    keywords: ["route", "networkpolicy", "adminnetworkpolicy", "tls"],
    links: [{ label: "AdminNetworkPolicy", url: docs.network }],
  },
  {
    id: "storage-ceph",
    title: "ODF / Ceph",
    short: "ODF / Ceph",
    category: "storage",
    x: 900,
    y: 850,
    level: "Intermedio",
    summary:
      "OpenShift Data Foundation integra Ceph para block, file y object storage. Puede desplegarse interno sobre vSphere o consumir un clúster Red Hat Ceph externo.",
    why:
      "Storage define latencia, disponibilidad, RPO, costo y movilidad. No existe una StorageClass universal para todas las apps.",
    questions: [
      "¿ODF será interno o Ceph externo y cuál es el dominio de falla compartido con vSphere?",
      "¿Qué IOPS, throughput, latencia, capacidad y patrón de acceso exige cada dataset?",
    ],
    practices: [
      "Separar capacidad útil, overhead de réplica y margen de rebalanceo.",
      "Alinear failure domains de Ceph con hosts/racks/zonas reales.",
      "Monitorear salud, nearfull, latencia y recovery antes que sólo GB libres.",
    ],
    redFlags: [
      "Ceph y OpenShift dependientes del mismo datastore sin análisis de falla común.",
      "Dimensionar sólo por capacidad nominal.",
    ],
    deliverable: "Matriz de StorageClass y failure domains",
    keywords: ["odf", "ceph", "rook", "csi", "storageclass"],
    links: [
      { label: "ODF 4.20 storage", url: docs.storage },
      { label: "ODF en vSphere", url: docs.odfVsphere },
    ],
  },
  {
    id: "rbd-pvc",
    title: "Ceph RBD / PVC",
    short: "RBD · block",
    category: "storage",
    x: 620,
    y: 1050,
    level: "Intermedio",
    summary:
      "RADOS Block Device entrega block storage. Es el patrón habitual para bases de datos y volúmenes RWO; puede exponerse como Block o Filesystem ext4.",
    why:
      "RBD ofrece aislamiento y rendimiento por volumen, pero un RWO no es un filesystem compartido entre réplicas.",
    questions: [
      "¿La aplicación necesita un único escritor o coordinación entre réplicas?",
      "¿Snapshots CSI y consistencia de aplicación están probados?",
    ],
    practices: [
      "Preferir RBD RWO para bases de datos que gestionan su propia replicación.",
      "Definir reclaimPolicy y expansión según criticidad.",
      "Probar restore, no sólo creación de snapshot.",
    ],
    redFlags: [
      "Escalar un Deployment a varias réplicas esperando compartir RWO.",
      "Borrar PVC sin comprender reclaimPolicy.",
    ],
    deliverable: "Perfil block por aplicación",
    keywords: ["rbd", "rwo", "block", "pvc", "database"],
    links: [{ label: "PVC dinámicos en ODF", url: docs.pvc }],
  },
  {
    id: "cephfs-pvc",
    title: "CephFS / PVC",
    short: "CephFS · file",
    category: "storage",
    x: 920,
    y: 1090,
    level: "Intermedio",
    summary:
      "CephFS entrega filesystem POSIX y permite RWX para múltiples pods. Es útil para contenido compartido, CI y ciertos servicios de plataforma.",
    why:
      "RWX resuelve acceso concurrente, pero introduce semántica y performance de filesystem distribuido que la app debe tolerar.",
    questions: [
      "¿Se requiere POSIX compartido o la aplicación puede usar object storage?",
      "¿Hay millones de archivos pequeños, locking intenso o alto metadata I/O?",
    ],
    practices: [
      "Usar CephFS sólo donde exista una necesidad real de file compartido.",
      "Medir metadata operations y startup con alto file count.",
      "Aislar cuotas y capacity alerts por tenant.",
    ],
    redFlags: [
      "Usar RWX como atajo para una aplicación no distribuida.",
      "Mover un filesystem monolítico sin analizar permisos UID/GID.",
    ],
    deliverable: "Perfil file/RWX y prueba de carga",
    keywords: ["cephfs", "rwx", "filesystem", "posix", "pvc"],
    links: [{ label: "CephFS en ODF", url: docs.pvc }],
  },
  {
    id: "s3-obc",
    title: "RGW / OBC / S3",
    short: "RGW · S3",
    category: "storage",
    x: 1220,
    y: 1040,
    level: "Experto",
    summary:
      "Ceph Object Gateway (RGW) y NooBaa exponen APIs compatibles con S3. En OpenShift se solicitan buckets con ObjectBucketClaim (OBC), no con PVC.",
    why:
      "Ésta es una distinción de diseño crítica: PVC representa block/file montable; OBC representa bucket, endpoint y credenciales S3.",
    questions: [
      "Cuando el equipo dice «ID 11», ¿es un ID de catálogo interno, una StorageClass o una convención CMDB?",
      "¿Se necesitan versionado, lifecycle, object lock, replicación o acceso externo?",
    ],
    practices: [
      "Documentar «ID 11» como mapping local, nunca como semántica nativa de OpenShift.",
      "Entregar credenciales por Secret y endpoint/bucket por ConfigMap; rotarlas.",
      "Diseñar políticas, cuotas, cifrado y backup por bucket.",
    ],
    redFlags: [
      "Llamar bucket S3 a cualquier PVC.",
      "Usar credenciales administrativas de RGW dentro de aplicaciones.",
    ],
    deliverable: "Catálogo OBC/S3 con políticas y ownership",
    keywords: ["s3", "rgw", "obc", "bucket", "noobaa", "id 11"],
    links: [{ label: "Object Bucket Claims", url: docs.storage }],
  },
  {
    id: "images",
    title: "Images & registries",
    short: "Image supply",
    category: "images",
    x: 1400,
    y: 360,
    level: "Base",
    summary:
      "Una imagen es un artefacto inmutable referenciado por tag o digest. El registry es la fuente de distribución; CRI-O mantiene una caché local temporal en cada nodo.",
    why:
      "Disponibilidad del registry, firma, provenance y promoción por digest afectan cada deploy, scale y reschedule.",
    questions: [
      "¿Cuál es la fuente de verdad y cómo se promociona dev → test → prod?",
      "¿Qué ocurre si un nodo nuevo debe hacer pull durante una caída del registry?",
    ],
    practices: [
      "Promover por digest y aplicar retención sin romper releases activos.",
      "Separar repositorios de plataforma, terceros y aplicaciones.",
      "Definir pull-through/mirroring, scanning, firma y SBOM.",
    ],
    redFlags: [
      "Usar latest en producción.",
      "Considerar la caché de los workers como almacenamiento de imágenes.",
    ],
    deliverable: "Arquitectura de supply chain de imágenes",
    keywords: ["image", "digest", "tag", "crio", "registry", "docker hub"],
    links: [{ label: "Registry overview", url: docs.registry }],
  },
  {
    id: "integrated-registry",
    title: "Registry integrado",
    short: "Registry interno",
    category: "images",
    x: 1480,
    y: 190,
    level: "Intermedio",
    summary:
      "Registry administrado por Image Registry Operator, integrado con RBAC e ImageStreams. Guarda blobs en storage configurable; en vSphere debe configurarse storage persistente.",
    why:
      "Es excelente como target de builds dentro del clúster, pero su HA depende del backend: RWO admite una réplica; múltiples réplicas requieren RWX.",
    questions: [
      "¿Se usa para builds locales o como registry corporativo multi-clúster?",
      "¿El backend soporta el número de réplicas y el patrón de rollout?",
    ],
    practices: [
      "Usar storage durable y comprobar restore/retención.",
      "Con RWO, una réplica y estrategia Recreate; para HA, RWX.",
      "No usar emptyDir fuera de laboratorio: al reiniciar se pierden imágenes.",
    ],
    redFlags: [
      "Decir que «las imágenes viven en los nodos» como diseño persistente.",
      "Configurar dos réplicas sobre un volumen RWO.",
    ],
    deliverable: "SLO y diseño de storage del registry",
    keywords: ["imagestream", "image registry operator", "rwo", "rwx"],
    links: [{ label: "Configuración del registry", url: docs.registryConfig }],
  },
  {
    id: "quay",
    title: "Red Hat Quay",
    short: "Quay",
    category: "images",
    x: 1770,
    y: 290,
    level: "Intermedio",
    summary:
      "Registry empresarial distribuido con governance, RBAC, robot accounts, mirroring, geo-replication y scanning mediante Clair. Puede correr fuera o dentro de OpenShift.",
    why:
      "Es la opción natural cuando varios clústeres y equipos necesitan una fuente de verdad gobernada y altamente disponible.",
    questions: [
      "¿Quay será servicio corporativo compartido o instancia por entorno?",
      "¿Object storage, PostgreSQL y endpoints están diseñados en HA?",
    ],
    practices: [
      "Usar object storage HA: Ceph RGW/ODF on-prem o servicio cloud soportado.",
      "Diseñar DB, storage y load balancer como dependencias de primer nivel.",
      "Usar robot accounts y permisos mínimos por organización/repositorio.",
    ],
    redFlags: [
      "Local storage o NFS montado para producción.",
      "Geo-replicar sin monitoreo end-to-end del object storage.",
    ],
    deliverable: "HLD de Quay y modelo de tenants",
    keywords: ["quay", "clair", "robot account", "mirroring", "geo replication"],
    links: [{ label: "Arquitectura Quay 3.15", url: docs.quay }],
  },
  {
    id: "supply-chain",
    title: "Supply chain security",
    short: "Supply chain",
    category: "security",
    x: 1580,
    y: 520,
    level: "Experto",
    summary:
      "Controles de origen, SBOM, scanning, firma, admisión y promoción que convierten una imagen construida en un artefacto autorizado para producción.",
    why:
      "El riesgo no termina cuando la imagen compila: dependencias, base images y credenciales pueden comprometer todo el clúster.",
    questions: [
      "¿Quién acepta vulnerabilidades y por cuánto tiempo?",
      "¿El mismo digest probado es el que llega a producción?",
    ],
    practices: [
      "Reconstruir periódicamente desde bases parcheadas.",
      "Bloquear registries no autorizados y promover por digest.",
      "Separar scanning informativo de políticas de admisión con excepciones auditables.",
    ],
    redFlags: [
      "Copiar imágenes manualmente sin provenance.",
      "Excepciones de CVE sin owner ni expiración.",
    ],
    deliverable: "Policy as Code de promoción de imágenes",
    keywords: ["sbom", "signature", "scan", "clair", "digest", "admission"],
    links: [
      { label: "Configuración de imágenes", url: docs.registry },
      { label: "Quay y Clair", url: docs.quay },
    ],
  },
  {
    id: "disconnected",
    title: "Disconnected / mirror",
    short: "Disconnected",
    category: "images",
    x: 1880,
    y: 540,
    level: "Experto",
    summary:
      "Entornos restringidos requieren mirror registry disponible durante toda la vida del clúster y sincronización declarativa de releases, Operators y artefactos con oc-mirror v2.",
    why:
      "Instalar es sólo el día 0; el verdadero diseño cubre parches, catálogos, metadata, claves, capacidad y procedimiento de importación del día 2.",
    questions: [
      "¿Existe un host puente o el proceso es completamente air-gapped?",
      "¿Quién actualiza el mirror, con qué frecuencia y cómo conserva metadata?",
    ],
    practices: [
      "Preferir oc-mirror v2 y conservar su workspace/metadata.",
      "Hacer el mirror tan disponible como los clústeres que dependen de él.",
      "Incluir releases, catálogos, Helm y artefactos de aplicaciones en el proceso.",
    ],
    redFlags: [
      "Usar el registry integrado de OpenShift como target de release mirroring.",
      "Eliminar metadata de oc-mirror o no probar un upgrade aislado.",
    ],
    deliverable: "Runbook de sincronización disconnected",
    keywords: ["air gap", "oc-mirror", "mirror registry", "idms", "itms"],
    links: [{ label: "Disconnected 4.20", url: docs.disconnected }],
  },
  {
    id: "observability",
    title: "Observability",
    short: "Observability",
    category: "observability",
    x: 1460,
    y: 790,
    level: "Base",
    summary:
      "Métricas, logs, trazas, eventos y perfiles deben explicar salud técnica y experiencia de negocio. OpenShift aporta monitoring nativo; herramientas externas amplían APM y correlación.",
    why:
      "Recolectar todo no equivale a observar. Una plataforma experta conecta síntomas con SLO, ownership y acciones.",
    questions: [
      "¿Qué SLI representa disponibilidad, latencia, errores y capacidad por servicio?",
      "¿Qué señal dispara una persona y qué señal dispara automatización?",
    ],
    practices: [
      "Separar monitoring de plataforma y user workloads.",
      "Definir retención, cardinalidad y costo antes de habilitar ingestión masiva.",
      "Alertar por impacto y burn rate, no por cada métrica.",
    ],
    redFlags: [
      "Dashboards sin owner ni decisión asociada.",
      "Duplicar logs en Loki y Dynatrace sin estrategia de costo/retención.",
    ],
    deliverable: "Modelo de observabilidad y ownership",
    keywords: ["metrics", "logs", "traces", "events", "sli", "slo"],
    links: [{ label: "Monitoring stack 4.20", url: docs.monitoring }],
  },
  {
    id: "metrics-alerts",
    title: "Metrics, alerts & SLO",
    short: "Alerts / SLO",
    category: "observability",
    x: 1450,
    y: 1020,
    level: "Experto",
    summary:
      "Prometheus/Thanos recopilan métricas; Alertmanager enruta alertas. Los SLO convierten métricas en objetivos y error budgets para priorizar riesgo.",
    why:
      "Umbrales fijos sin baseline generan ruido; SLO y ventanas múltiples detectan consumo anormal del presupuesto de error.",
    questions: [
      "¿Cuál es el SLO por journey y qué presupuesto de error acepta negocio?",
      "¿Cada alerta tiene severidad, owner, runbook y señal de cierre?",
    ],
    practices: [
      "Usar alertas incluidas por OpenShift y agregar sólo señales accionables.",
      "Calibrar warning/critical con baseline y capacidad de respuesta.",
      "Silenciar por cambio planificado con alcance y expiración.",
    ],
    redFlags: [
      "CPU alta como incidente sin impacto.",
      "Alertas críticas que nadie recibe o sin runbook.",
    ],
    deliverable: "Catálogo de SLO y alertas accionables",
    keywords: ["prometheus", "thanos", "alertmanager", "threshold", "slo"],
    links: [{ label: "Gestión de alertas", url: docs.alerts }],
  },
  {
    id: "loki",
    title: "LokiStack & logging",
    short: "LokiStack",
    category: "observability",
    x: 1740,
    y: 860,
    level: "Intermedio",
    summary:
      "OpenShift Logging usa ClusterLogForwarder para seleccionar application, infrastructure y audit logs y enviarlos a LokiStack u otros destinos.",
    why:
      "El diseño correcto controla permisos, pipelines, volumen, TLS, retención y object storage; no sólo instala un operador.",
    questions: [
      "¿Qué logs son operativos, regulatorios o de negocio y cuánto se retienen?",
      "¿Qué namespaces requieren filtros, rate limits o destinos distintos?",
    ],
    practices: [
      "Otorgar al service account sólo roles de los tipos de log recolectados.",
      "Configurar la CA de LokiStack: Ready puede no revelar un fallo TLS de entrega.",
      "Aplicar límites, filtros y retención para proteger costo y estabilidad.",
    ],
    redFlags: [
      "Agregar audit a input sin ClusterRoleBinding y perder toda la recolección.",
      "Indexar labels de cardinalidad alta.",
    ],
    deliverable: "Arquitectura de pipelines y retención",
    keywords: ["loki", "clusterlogforwarder", "vector", "audit", "retention"],
    links: [{ label: "Logging 6.4 + LokiStack", url: docs.logging }],
  },
  {
    id: "dynatrace",
    title: "Dynatrace",
    short: "Dynatrace",
    category: "observability",
    x: 1900,
    y: 1050,
    level: "Intermedio",
    summary:
      "Dynatrace Operator gestiona OneAgent, ActiveGate, CSI driver e inyección para visibilidad de infraestructura, Kubernetes, APM, trazas, logs y causas.",
    why:
      "Complementa la salud nativa de plataforma con experiencia end-to-end, topología y análisis de servicios; su ingestión y privilegios deben gobernarse.",
    questions: [
      "¿Se necesita platform monitoring, application observability o full-stack por namespace?",
      "¿Egress, SCC, tokens y consumo DPS están aprobados?",
    ],
    practices: [
      "Seleccionar namespaces y modo de inyección según criticidad y costo.",
      "Tratar Operator, webhook, CSI DaemonSet y ActiveGate como componentes de plataforma.",
      "Evitar doble ingestión de logs sin un caso de uso explícito.",
    ],
    redFlags: [
      "Inyectar OneAgent en todo sin sizing ni exclusiones.",
      "Guardar tokens como variables abiertas en lugar de Secrets.",
    ],
    deliverable: "Patrón Dynatrace y modelo de consumo",
    keywords: ["dynakube", "oneagent", "activegate", "csi", "apm"],
    links: [{ label: "Dynatrace en OpenShift", url: docs.dynatrace }],
  },
  {
    id: "automation",
    title: "Automation fabric",
    short: "Automation",
    category: "automation",
    x: 990,
    y: 190,
    level: "Base",
    summary:
      "GitOps mantiene estado deseado; pipelines construyen artefactos; Ansible automatiza operaciones; EDA reacciona a eventos. Cada capa necesita límites y auditoría.",
    why:
      "La automatización reduce toil sólo cuando es idempotente, observable y segura; de lo contrario acelera incidentes.",
    questions: [
      "¿Qué acciones son declarativas, cuáles orquestadas y cuáles reactivas?",
      "¿Dónde existe aprobación humana y cómo se revierte?",
    ],
    practices: [
      "Versionar configuración, rulebooks, playbooks y políticas.",
      "Diseñar idempotencia, dry-run, límites de concurrencia y rollback.",
      "Separar detección, decisión y ejecución.",
    ],
    redFlags: [
      "Automatización con credenciales compartidas de cluster-admin.",
      "Auto-remediación sin cooldown, límite ni kill switch.",
    ],
    deliverable: "Mapa de automatización y controles",
    keywords: ["gitops", "pipeline", "ansible", "eda", "automation"],
    links: [
      { label: "OpenShift GitOps", url: docs.gitops },
      { label: "Event-Driven Ansible", url: docs.eda },
    ],
  },
  {
    id: "gitops",
    title: "OpenShift GitOps",
    short: "GitOps / Argo CD",
    category: "automation",
    x: 900,
    y: 70,
    level: "Intermedio",
    summary:
      "Red Hat OpenShift GitOps se basa en Argo CD y reconcilia manifiestos versionados con el estado del clúster.",
    why:
      "Crea repetibilidad, auditabilidad y control de drift para clusters, namespaces y aplicaciones.",
    questions: [
      "¿Qué equipo es owner de cada repositorio y ApplicationSet?",
      "¿Qué cambios pueden auto-sync y cuáles requieren promotion gate?",
    ],
    practices: [
      "Separar repos de plataforma, configuración de clúster y aplicaciones.",
      "Evitar secretos planos; usar integración de secretos aprobada.",
      "Definir sync waves, health checks y política de pruning.",
    ],
    redFlags: [
      "Editar producción manualmente y aceptar drift permanente.",
      "Un único Argo CD con acceso ilimitado a todos los tenants sin diseño.",
    ],
    deliverable: "Modelo GitOps y jerarquía de repos",
    keywords: ["argocd", "applicationset", "sync", "drift"],
    links: [{ label: "GitOps 4.20", url: docs.gitops }],
  },
  {
    id: "eda",
    title: "Event-Driven Ansible",
    short: "EDA / rulebooks",
    category: "automation",
    x: 1160,
    y: 100,
    level: "Experto",
    summary:
      "EDA recibe eventos desde Alertmanager, webhooks, Kafka u otras fuentes; evalúa conditions en rulebooks y dispara jobs o workflows.",
    why:
      "Permite pasar de alerta a acción consistente, pero requiere protegerse contra tormentas de eventos y remediaciones recursivas.",
    questions: [
      "¿Qué evento es señal confiable y qué evidencia confirma la remediación?",
      "¿Cuál es el blast radius máximo permitido por una activación?",
    ],
    practices: [
      "Normalizar y deduplicar eventos; aplicar cooldown y rate limiting.",
      "Comenzar en modo recomendación, luego aprobación, finalmente autonomía acotada.",
      "Auditar source → rule → action → resultado y publicar métricas de automatización.",
    ],
    redFlags: [
      "Reiniciar pods ante cualquier alerta sin diagnosticar causa.",
      "Rulebook sin idempotencia que se autoalimenta.",
    ],
    deliverable: "Contrato de eventos y matriz de auto-remediación",
    keywords: ["event driven ansible", "rulebook", "alertmanager", "webhook"],
    links: [{ label: "Rulebooks EDA", url: docs.eda }],
  },
  {
    id: "security",
    title: "Security & governance",
    short: "Security",
    category: "security",
    x: 920,
    y: 390,
    level: "Base",
    summary:
      "Modelo de defensa en profundidad: identidad, RBAC, SCC, Pod Security Admission, NetworkPolicy, secrets, supply chain, cifrado, auditoría y compliance.",
    why:
      "La seguridad de plataforma se construye como guardrails reutilizables, no como tickets manuales por aplicación.",
    questions: [
      "¿Cuál es el modelo de tenants, identidad federada y segregación de funciones?",
      "¿Qué controles son preventivos, detectivos y correctivos?",
    ],
    practices: [
      "Least privilege por grupos, service accounts y namespaces.",
      "Políticas base como código con excepciones temporales.",
      "Separar administración de plataforma y despliegue de aplicaciones.",
    ],
    redFlags: [
      "Usuarios humanos con cluster-admin para tareas diarias.",
      "Secrets en Git, ConfigMaps o logs.",
    ],
    deliverable: "Security baseline y matriz RACI",
    keywords: ["rbac", "scc", "psa", "compliance", "secret"],
    links: [{ label: "Security 4.20", url: docs.network }],
  },
  {
    id: "rbac-scc",
    title: "RBAC, SCC & tenancy",
    short: "RBAC / SCC",
    category: "security",
    x: 1180,
    y: 350,
    level: "Experto",
    summary:
      "RBAC autoriza acciones sobre APIs; SCC limita privilegios y contexto de contenedores. Namespaces, quotas y políticas forman el boundary operativo del tenant.",
    why:
      "Migraciones suelen fallar porque imágenes antiguas esperan root, UID fijo, hostPath o puertos privilegiados.",
    questions: [
      "¿La app corre con UID arbitrario y filesystem raíz de sólo lectura?",
      "¿Qué permisos cluster-scoped solicita y por qué?",
    ],
    practices: [
      "Adaptar imagen a restricted-v2 antes de crear una SCC custom.",
      "Conceder roles a grupos y service accounts, no a usuarios sueltos.",
      "Aplicar ResourceQuota, LimitRange y políticas de red por tenant.",
    ],
    redFlags: [
      "Agregar anyuid/privileged como primera solución.",
      "Copiar SCCs entre clústeres sin revisar sujetos y necesidad.",
    ],
    deliverable: "Threat model y excepción de seguridad",
    keywords: ["rbac", "scc", "restricted-v2", "tenant", "quota"],
    links: [{ label: "SCC API 4.20", url: "https://docs.redhat.com/en/documentation/openshift_container_platform/4.20/html/security_apis/securitycontextconstraints-security-openshift-io-v1" }],
  },
  {
    id: "backup-dr",
    title: "Backup, restore & DR",
    short: "Backup / DR",
    category: "security",
    x: 1190,
    y: 760,
    level: "Experto",
    summary:
      "La protección se separa: snapshots de etcd para control plane; OADP para recursos, PVs, imágenes internas y VMs de workloads; backups de datos consistentes con la aplicación.",
    why:
      "Un backup no probado es una hipótesis. Además, guardar backup y datos en el mismo clúster no cubre desastre de sitio.",
    questions: [
      "¿RTO/RPO están definidos por aplicación y validados con restore cronometrado?",
      "¿BackupStorageLocation y copias de etcd sobreviven la pérdida total del clúster?",
    ],
    practices: [
      "Mantener object storage de backup fuera del dominio de falla del clúster.",
      "Probar restore de namespace, PV y credenciales con frecuencia.",
      "Excluir Operators del backup OADP y reconstruir plataforma por GitOps.",
    ],
    redFlags: [
      "Decir que OADP hace full-cluster restore.",
      "Snapshot crash-consistent para una base que requiere quiesce.",
    ],
    deliverable: "Matriz RTO/RPO y evidencia de restore",
    keywords: ["oadp", "velero", "etcd", "backup", "restore", "rpo", "rto"],
    links: [
      { label: "OADP 4.20", url: docs.oadp },
      { label: "Backup del control plane", url: docs.backup },
    ],
  },
  {
    id: "migration",
    title: "Migration factory",
    short: "Migration factory",
    category: "migration",
    x: 1380,
    y: 70,
    level: "Base",
    summary:
      "Proceso repetible para descubrir, clasificar, diseñar, pilotear, migrar, validar y estabilizar oleadas de aplicaciones o VMs.",
    why:
      "El valor del consultor es convertir incertidumbre en decisiones, dependencias, gates y evidencia; no sólo ejecutar una herramienta.",
    questions: [
      "¿Cuál es la unidad de migración y qué dependencias deben moverse juntas?",
      "¿Qué criterio objetivo autoriza cutover y rollback?",
    ],
    practices: [
      "Crear inventario, dependency map y score de complejidad.",
      "Migrar primero patrones representativos, no sólo apps fáciles.",
      "Repetir stage, rehearsal, cutover y hypercare con métricas.",
    ],
    redFlags: [
      "Plan por número de servidores sin mapear servicios.",
      "Big bang sin rollback ensayado.",
    ],
    deliverable: "Backlog de oleadas y migration scorecard",
    keywords: ["migration", "wave", "cutover", "rollback", "discovery"],
    links: [
      { label: "MTA", url: docs.mta },
      { label: "MTC", url: docs.mtc },
      { label: "MTV", url: docs.mtv },
    ],
  },
  {
    id: "toolkits",
    title: "MTA · MTC · MTV",
    short: "MTA / MTC / MTV",
    category: "migration",
    x: 1660,
    y: 80,
    level: "Intermedio",
    summary:
      "MTA evalúa y moderniza aplicaciones; MTC migra namespaces, recursos, PVs e imágenes entre OCP; MTV migra VMs desde vSphere y otras fuentes a OpenShift Virtualization.",
    why:
      "Elegir la herramienta por el objeto de migración evita planes imposibles y conversaciones comerciales confusas.",
    questions: [
      "¿Migramos código, workload Kubernetes o máquina virtual?",
      "¿Cold, warm, stage/cutover o refactor es compatible con el downtime permitido?",
    ],
    practices: [
      "MTA para portfolio y código; MTC para OCP→OCP; MTV para VM→OpenShift Virtualization.",
      "Validar versiones y compatibilidad antes de prometer el método.",
      "Combinar herramienta con pruebas de datos, red, identidad y performance.",
    ],
    redFlags: [
      "Prometer live migration desde vSphere: MTV live aplica entre clústeres de OpenShift Virtualization; desde vSphere se diseña cold o warm.",
      "Suponer que MTC migra todos los recursos cluster-scoped.",
    ],
    deliverable: "Árbol de selección de toolkit",
    keywords: ["mta", "mtc", "mtv", "virtualization", "namespace"],
    links: [
      { label: "MTA 8.0", url: docs.mta },
      { label: "MTC 4.20", url: docs.mtc },
      { label: "MTV 2.10", url: docs.mtv },
    ],
  },
  {
    id: "platform-options",
    title: "On-prem · cloud · hybrid",
    short: "Platform options",
    category: "migration",
    x: 1920,
    y: 150,
    level: "Experto",
    summary:
      "Self-managed entrega máximo control en vSphere, bare metal o nubes; ofertas administradas reducen carga del control plane; híbrido combina modelos bajo estándares comunes.",
    why:
      "La decisión correcta depende de soberanía, skills, latencia, ecosistema, elasticidad, SLA, costo total y límites de responsabilidad.",
    questions: [
      "¿Qué restricciones hacen imprescindible on-prem y cuáles son sólo preferencia histórica?",
      "¿Qué nivel de control se sacrifica a cambio de operación administrada?",
    ],
    practices: [
      "Comparar TCO incluyendo personas, upgrades, DR, licencias, egress y capacidad ociosa.",
      "Usar el mismo landing zone, GitOps, observabilidad y policy model entre destinos.",
      "Validar soporte exacto de add-ons y Virtualization en cada oferta.",
    ],
    redFlags: [
      "Comparar sólo precio de VM.",
      "Llamar híbrido a dos silos sin identidad, conectividad ni gobierno común.",
    ],
    deliverable: "ADR de plataforma con TCO y operating model",
    keywords: ["on premise", "cloud", "hybrid", "rosa", "aro", "vsphere"],
    links: [
      { label: "Plataformas soportadas", url: docs.installation },
      { label: "vSphere 4.20", url: docs.vsphere },
    ],
  },
];

const edges: [string, string][] = [
  ["openshift", "control-plane"],
  ["openshift", "compute-plane"],
  ["openshift", "security"],
  ["openshift", "storage-ceph"],
  ["openshift", "images"],
  ["openshift", "observability"],
  ["openshift", "automation"],
  ["openshift", "backup-dr"],
  ["control-plane", "etcd"],
  ["control-plane", "api-operators"],
  ["control-plane", "mco-updates"],
  ["control-plane", "compute-plane"],
  ["api-operators", "mco-updates"],
  ["compute-plane", "workers-pods"],
  ["compute-plane", "scheduling"],
  ["compute-plane", "networking"],
  ["workers-pods", "scheduling"],
  ["networking", "network-policy"],
  ["security", "rbac-scc"],
  ["security", "supply-chain"],
  ["storage-ceph", "rbd-pvc"],
  ["storage-ceph", "cephfs-pvc"],
  ["storage-ceph", "s3-obc"],
  ["storage-ceph", "backup-dr"],
  ["images", "integrated-registry"],
  ["images", "quay"],
  ["images", "supply-chain"],
  ["quay", "disconnected"],
  ["quay", "s3-obc"],
  ["observability", "metrics-alerts"],
  ["observability", "loki"],
  ["observability", "dynatrace"],
  ["loki", "s3-obc"],
  ["metrics-alerts", "eda"],
  ["automation", "gitops"],
  ["automation", "eda"],
  ["backup-dr", "migration"],
  ["migration", "toolkits"],
  ["migration", "platform-options"],
  ["toolkits", "platform-options"],
  ["platform-options", "quay"],
];

const studyRoutes = [
  {
    id: "foundations",
    label: "01 · Fundamentos de plataforma",
    duration: "6 h",
    description:
      "Entender el sistema completo antes de especializarte en una capa.",
    nodeIds: [
      "openshift",
      "control-plane",
      "compute-plane",
      "workers-pods",
      "api-operators",
      "scheduling",
      "networking",
      "security",
      "storage-ceph",
      "images",
      "observability",
    ],
  },
  {
    id: "migration",
    label: "02 · Consultor de migración",
    duration: "8 h",
    description:
      "Desde discovery hasta cutover con VMware, datos y registros.",
    nodeIds: [
      "platform-options",
      "migration",
      "toolkits",
      "rbac-scc",
      "networking",
      "storage-ceph",
      "rbd-pvc",
      "cephfs-pvc",
      "s3-obc",
      "quay",
      "backup-dr",
    ],
  },
  {
    id: "operations",
    label: "03 · Operación experta",
    duration: "7 h",
    description:
      "Día 2, upgrades, observabilidad, umbrales y automatización segura.",
    nodeIds: [
      "etcd",
      "mco-updates",
      "integrated-registry",
      "disconnected",
      "metrics-alerts",
      "loki",
      "dynatrace",
      "gitops",
      "eda",
      "backup-dr",
    ],
  },
];

const playbooks = [
  {
    id: "vmware",
    tab: "VMware → Virtualization",
    title: "Consolidar VMs en OpenShift Virtualization",
    fit: "Aplicaciones que aún no conviene refactorizar, pero requieren una plataforma operativa común.",
    tool: "MTV 2.10 · cold o warm desde vSphere",
    steps: [
      "Inventariar VMs, SO, CPU/memoria, discos, dependencias y ventana.",
      "Validar compatibilidad de guest, drivers, red y StorageClass destino.",
      "Mapear networks, datastores, IP/DNS y probar una VM representativa.",
      "Ejecutar warm pre-copy cuando corresponda; congelar cambios en cutover.",
      "Validar aplicación, rendimiento, backup y observabilidad; retirar origen después de hypercare.",
    ],
    gate:
      "No avanzar sin restore probado, rollback definido y validación de capacidad N+1.",
  },
  {
    id: "legacy",
    tab: "Legacy → contenedores",
    title: "Modernizar una aplicación hacia OpenShift",
    fit: "Código disponible y valor claro en estandarizar build, runtime, escalado y operación.",
    tool: "MTA 8.0 · assessment + análisis de código",
    steps: [
      "Inventariar runtime, librerías, filesystem, sesiones, jobs e integraciones.",
      "Clasificar 6R y puntuar esfuerzo/riesgo con reglas MTA.",
      "Externalizar config/secrets, remover root y estado local, definir probes.",
      "Diseñar CI/CD, imagen base, registry, SLO, storage y políticas.",
      "Canary o blue/green con datos sincronizados y rollback por digest.",
    ],
    gate:
      "No confundir «la imagen arranca» con readiness productiva: probar escala, pérdida de pod y degradación.",
  },
  {
    id: "ocp",
    tab: "OCP → OCP",
    title: "Migrar workloads entre clústeres OpenShift",
    fit: "Renovación de plataforma, cambio de sitio o cloud y consolidación de clústeres.",
    tool: "MTC · stage + cutover por namespace",
    steps: [
      "Comparar APIs, Operators, SCC, StorageClasses, rutas y recursos cluster-scoped.",
      "Instalar/configurar MTC compatible y object storage de replicación.",
      "Ejecutar stage migrations repetibles para reducir delta de datos.",
      "Crear manualmente dependencias cluster-scoped no cubiertas.",
      "Cutover con freeze transaccional, DNS/route switch y validación funcional.",
    ],
    gate:
      "La misma versión 1.Y.z de MTC debe usarse en origen y destino; revalidar matriz exacta.",
  },
  {
    id: "landing",
    tab: "Nueva landing zone",
    title: "Construir una plataforma OCP 4.20+",
    fit: "Nuevo dominio on-premise, cloud o híbrido que recibirá oleadas de workloads.",
    tool: "IPI / Agent-based / UPI según plataforma y restricciones",
    steps: [
      "Cerrar requisitos de DNS, NTP, LB, IPAM, firewall, proxy y dominios de falla.",
      "Elegir topología, instalación, pools, identidad, cifrado y conectividad.",
      "Implantar ODF/Ceph, registry/Quay, GitOps, monitoring, logging y backup.",
      "Aplicar security baseline, quotas, policies y golden paths.",
      "Certificar con fallas, upgrades, restore, carga y onboarding de un tenant.",
    ],
    gate:
      "No declarar «ready» por instalación exitosa; exigir Production Readiness Review con evidencia.",
  },
];

const sources = [
  ["Arquitectura OpenShift 4.20", docs.architecture, "Núcleo"],
  ["Control plane OpenShift 4.20", docs.controlPlane, "Núcleo"],
  ["Release notes OpenShift 4.20", docs.release, "Núcleo"],
  ["Lifecycle y EUS de OpenShift", docs.lifecycle, "Soporte"],
  ["Installation overview y plataformas", docs.installation, "Plataforma"],
  ["Instalación vSphere 4.20", docs.vsphere, "VMware"],
  ["Machine management", docs.machines, "Día 2"],
  ["ODF 4.20: block, file y object", docs.storage, "Storage"],
  ["ODF 4.20: PVC RBD y CephFS", docs.pvc, "Storage"],
  ["ODF 4.20 sobre vSphere", docs.odfVsphere, "Storage"],
  ["Registry integrado", docs.registry, "Imágenes"],
  ["Configuración durable del registry", docs.registryConfig, "Imágenes"],
  ["Arquitectura Red Hat Quay 3.15", docs.quay, "Imágenes"],
  ["Disconnected environments", docs.disconnected, "Imágenes"],
  ["Network security 4.20", docs.network, "Red"],
  ["Monitoring stack 4.20", docs.monitoring, "Observabilidad"],
  ["Alertas en OpenShift 4.20", docs.alerts, "Observabilidad"],
  ["OpenShift Logging 6.4 + LokiStack", docs.logging, "Observabilidad"],
  ["Dynatrace full-stack en OpenShift", docs.dynatrace, "Observabilidad"],
  [
    "Google SRE: alerting on SLOs",
    "https://sre.google/workbook/alerting-on-slos/",
    "SLO",
  ],
  ["OpenShift GitOps", docs.gitops, "Automatización"],
  ["Event-Driven Ansible", docs.eda, "Automatización"],
  ["Migration Toolkit for Applications 8", docs.mta, "Migración"],
  ["Migration Toolkit for Containers", docs.mtc, "Migración"],
  ["Migration Toolkit for Virtualization 2.10", docs.mtv, "Migración"],
  ["Backup y restore del control plane", docs.backup, "DR"],
  ["OADP application backup & restore", docs.oadp, "DR"],
  ["Updating clusters 4.20", docs.updates, "Día 2"],
] as const;

function connectionStyle(
  source: KnowledgeNode,
  target: KnowledgeNode,
): CSSProperties {
  const dx = target.x - source.x;
  const dy = target.y - source.y;
  const distance = Math.sqrt(dx * dx + dy * dy);
  const angle = Math.atan2(dy, dx) * (180 / Math.PI);
  return {
    left: `${source.x}px`,
    top: `${source.y}px`,
    width: `${distance.toFixed(2)}px`,
    transform: `rotate(${angle.toFixed(2)}deg)`,
  };
}

function getRecommendation(scenario: Scenario) {
  const source = {
    vmware: {
      tool: "MTV 2.10",
      path: "VM → OpenShift Virtualization",
      motion:
        "Cold para máxima previsibilidad; warm para reducir downtime cuando vSphere y el diseño lo permiten.",
    },
    legacy: {
      tool: "MTA 8.0",
      path: "assessment → containerize → replatform",
      motion:
        "Analizar código y dependencias, remover supuestos de servidor y desplegar por canary/blue-green.",
    },
    ocp: {
      tool: "MTC",
      path: "namespace stage → cutover",
      motion:
        "Precargar recursos y datos en stages repetibles; congelar transacciones sólo en el cutover.",
    },
  }[scenario.source];

  const target = {
    vsphere: {
      platform: "OCP self-managed 4.20+ sobre vSphere",
      why:
        "Máximo control, baja latencia hacia sistemas on-prem y soporte de ODF interno/externo; exige capacidad operativa de día 2.",
    },
    managed: {
      platform: "OpenShift administrado en la nube",
      why:
        "Reduce carga del control plane y acelera aprovisionamiento; hay que aceptar límites del servicio, costos de egress y compatibilidad específica.",
    },
    hybrid: {
      platform: "Modelo híbrido con estándares y GitOps comunes",
      why:
        "Permite ubicar cada workload por soberanía, latencia y elasticidad; requiere conectividad, identidad, observabilidad y gobierno coherentes.",
    },
  }[scenario.target];

  const data = {
    stateless: {
      storage: "Sin PVC por defecto",
      why: "Estado externo; validar sesiones, archivos temporales y cachés.",
    },
    block: {
      storage: "Ceph RBD · PVC RWO",
      why: "Block storage por workload; ideal para DB con replicación propia.",
    },
    shared: {
      storage: "CephFS · PVC RWX",
      why: "Filesystem POSIX compartido; probar metadata I/O y locking.",
    },
    object: {
      storage: "Ceph RGW/NooBaa · OBC S3",
      why: "Bucket y credenciales S3; no modelarlo como PVC.",
    },
  }[scenario.data];

  const registry =
    scenario.connectivity === "restricted"
      ? "Quay/mirror registry HA + oc-mirror v2"
      : scenario.target === "vsphere" || scenario.target === "hybrid"
        ? "Quay corporativo; registry integrado para builds locales"
        : "Registry empresarial/cloud con promoción por digest";

  const gates = [
    "Inventario y dependency map aprobados por dueño técnico y de negocio.",
    `PoC representativa valida ${data.storage}, red, identidad, backup y observabilidad.`,
    "Stage/rehearsal produce evidencia y un rollback cronometrado.",
    "Cutover sólo si SLO, datos y controles de seguridad pasan el go/no-go.",
  ];

  if (scenario.target === "managed" && scenario.source === "vmware") {
    gates.unshift(
      "Validar que OpenShift Virtualization esté soportado en la oferta elegida; si no, refactorizar con MTA o cambiar destino.",
    );
  }

  if (scenario.criticality === "critical") {
    gates.push(
      "RTO/RPO contractual, OADP off-cluster, backup de datos consistente y prueba de pérdida de sitio.",
    );
  }

  return {
    headline: `${source.tool} · ${source.path}`,
    platform: target.platform,
    platformWhy: target.why,
    storage: data.storage,
    storageWhy: data.why,
    registry,
    motion: source.motion,
    gates,
    warning:
      scenario.connectivity === "restricted"
        ? "El mirror es dependencia de runtime y upgrades: debe tener disponibilidad, capacidad y owner; el registry integrado no sirve como target de release mirroring."
        : "No promover por tags mutables. El digest probado, escaneado y firmado debe ser el mismo desplegado.",
  };
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="scenario-field">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function Home() {
  const [selectedId, setSelectedId] = useState("openshift");
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<Category | "all">("all");
  const [zoom, setZoom] = useState(INITIAL_ZOOM);
  const [routeId, setRouteId] = useState("foundations");
  const [completed, setCompleted] = useState<Set<string>>(new Set());
  const [playbookId, setPlaybookId] = useState("vmware");
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizRevealed, setQuizRevealed] = useState(false);
  const [discoveryDomainId, setDiscoveryDomainId] = useState("business");
  const [caseId, setCaseId] = useState("bank-airgap");
  const [drillId, setDrillId] = useState("api");
  const [evidenceFilter, setEvidenceFilter] = useState<
    EvidenceKind | "Todos"
  >("Todos");
  const [readinessDone, setReadinessDone] = useState<Set<string>>(new Set());
  const [copiedDrill, setCopiedDrill] = useState(false);
  const [scenario, setScenario] = useState<Scenario>({
    source: "vmware",
    target: "vsphere",
    data: "block",
    connectivity: "connected",
    criticality: "critical",
  });

  const viewportRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const dragRef = useRef<{
    active: boolean;
    moved: boolean;
    pointerId: number | null;
    x: number;
    y: number;
    left: number;
    top: number;
  }>({
    active: false,
    moved: false,
    pointerId: null,
    x: 0,
    y: 0,
    left: 0,
    top: 0,
  });
  const suppressNodeClickRef = useRef(false);

  const nodeMap = useMemo(
    () => new Map(nodes.map((node) => [node.id, node])),
    [],
  );
  const selected = nodeMap.get(selectedId) ?? nodes[0];
  const activeRoute =
    studyRoutes.find((route) => route.id === routeId) ?? studyRoutes[0];
  const currentPlaybook =
    playbooks.find((playbook) => playbook.id === playbookId) ?? playbooks[0];
  const activeDiscovery =
    discoveryDomains.find((domain) => domain.id === discoveryDomainId) ??
    discoveryDomains[0];
  const activeCase =
    enterpriseCases.find((item) => item.id === caseId) ?? enterpriseCases[0];
  const activeDrill =
    incidentDrills.find((item) => item.id === drillId) ?? incidentDrills[0];
  const visibleEvidence =
    evidenceFilter === "Todos"
      ? evidenceLedger
      : evidenceLedger.filter((item) => item.kind === evidenceFilter);
  const recommendation = useMemo(() => getRecommendation(scenario), [scenario]);

  const neighborIds = useMemo(() => {
    const ids = new Set<string>();
    edges.forEach(([source, target]) => {
      if (source === selectedId) ids.add(target);
      if (target === selectedId) ids.add(source);
    });
    return ids;
  }, [selectedId]);

  const matchedIds = useMemo(() => {
    if (!query.trim() && categoryFilter === "all") {
      return new Set(nodes.map((node) => node.id));
    }
    const normalized = query.trim().toLocaleLowerCase("es");
    return new Set(
      nodes
        .filter((node) => {
          const categoryMatch =
            categoryFilter === "all" || node.category === categoryFilter;
          const queryMatch =
            !normalized ||
            [
              node.title,
              node.short,
              node.summary,
              node.keywords.join(" "),
              categories[node.category].label,
            ]
              .join(" ")
              .toLocaleLowerCase("es")
              .includes(normalized);
          return categoryMatch && queryMatch;
        })
        .map((node) => node.id),
    );
  }, [categoryFilter, query]);

  const routeProgress = studyRoutes.map((route) => ({
    id: route.id,
    completed: route.nodeIds.filter((id) => completed.has(id)).length,
    total: route.nodeIds.length,
  }));

  useEffect(() => {
    const stored = window.localStorage.getItem("ocp-field-atlas-progress");
    let frame = 0;
    if (stored) {
      try {
        const savedIds = JSON.parse(stored) as string[];
        frame = window.requestAnimationFrame(() => {
          setCompleted(new Set(savedIds));
        });
      } catch {
        window.localStorage.removeItem("ocp-field-atlas-progress");
      }
    }
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    window.localStorage.setItem(
      "ocp-field-atlas-progress",
      JSON.stringify([...completed]),
    );
  }, [completed]);

  useEffect(() => {
    const stored = window.localStorage.getItem("ocp-field-atlas-readiness");
    let frame = 0;
    if (stored) {
      try {
        const savedIds = JSON.parse(stored) as string[];
        frame = window.requestAnimationFrame(() => {
          setReadinessDone(new Set(savedIds));
        });
      } catch {
        window.localStorage.removeItem("ocp-field-atlas-readiness");
      }
    }
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    window.localStorage.setItem(
      "ocp-field-atlas-readiness",
      JSON.stringify([...readinessDone]),
    );
  }, [readinessDone]);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if (
        event.key === "/" &&
        !(event.target as HTMLElement).matches("input, select, textarea")
      ) {
        event.preventDefault();
        searchRef.current?.focus();
        document.querySelector("#mapa")?.scrollIntoView({ behavior: "smooth" });
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const centerX = nodes[0].x * INITIAL_ZOOM - viewport.clientWidth / 2;
    const centerY = nodes[0].y * INITIAL_ZOOM - viewport.clientHeight / 2;
    viewport.scrollTo({ left: centerX, top: Math.max(0, centerY) });
  }, []);

  const focusNode = (id: string, scale = zoom) => {
    const node = nodeMap.get(id);
    const viewport = viewportRef.current;
    setSelectedId(id);
    if (node && viewport) {
      viewport.scrollTo({
        left: node.x * scale - viewport.clientWidth / 2,
        top: node.y * scale - viewport.clientHeight / 2,
        behavior: "smooth",
      });
    }
  };

  const changeZoom = (
    requestedZoom: number,
    anchor?: { clientX: number; clientY: number },
  ) => {
    const nextZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, requestedZoom));
    const viewport = viewportRef.current;
    if (!viewport || nextZoom === zoom) {
      setZoom(nextZoom);
      return;
    }

    const bounds = viewport.getBoundingClientRect();
    const anchorX = anchor ? anchor.clientX - bounds.left : viewport.clientWidth / 2;
    const anchorY = anchor ? anchor.clientY - bounds.top : viewport.clientHeight / 2;
    const boardX = (viewport.scrollLeft + anchorX) / zoom;
    const boardY = (viewport.scrollTop + anchorY) / zoom;

    setZoom(nextZoom);
    window.requestAnimationFrame(() => {
      viewport.scrollLeft = boardX * nextZoom - anchorX;
      viewport.scrollTop = boardY * nextZoom - anchorY;
    });
  };

  const toggleCompleted = (id: string) => {
    setCompleted((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const nextRouteNode = () => {
    const index = activeRoute.nodeIds.indexOf(selectedId);
    const nextIndex = index < 0 ? 0 : (index + 1) % activeRoute.nodeIds.length;
    focusNode(activeRoute.nodeIds[nextIndex]);
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.button !== 1) return;
    if ((event.target as HTMLElement).closest("a, input, select")) return;
    const viewport = viewportRef.current;
    if (!viewport) return;
    dragRef.current = {
      active: true,
      moved: false,
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      left: viewport.scrollLeft,
      top: viewport.scrollTop,
    };
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const viewport = viewportRef.current;
    if (!viewport) return;
    const deltaX = event.clientX - dragRef.current.x;
    const deltaY = event.clientY - dragRef.current.y;

    if (!dragRef.current.moved && Math.hypot(deltaX, deltaY) < 5) return;
    if (!dragRef.current.moved) {
      dragRef.current.moved = true;
      suppressNodeClickRef.current = true;
      viewport.setPointerCapture(event.pointerId);
      viewport.classList.add("is-dragging");
    }

    event.preventDefault();
    viewport.scrollLeft =
      dragRef.current.left - deltaX;
    viewport.scrollTop =
      dragRef.current.top - deltaY;
  };

  const endPointerDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const moved = dragRef.current.moved;
    dragRef.current.active = false;
    dragRef.current.moved = false;
    dragRef.current.pointerId = null;
    viewportRef.current?.classList.remove("is-dragging");
    if (viewportRef.current?.hasPointerCapture(event.pointerId)) {
      viewportRef.current.releasePointerCapture(event.pointerId);
    }
    if (moved) {
      window.setTimeout(() => {
        suppressNodeClickRef.current = false;
      }, 0);
    }
  };

  const handleGraphWheel = (event: ReactWheelEvent<HTMLDivElement>) => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    if (event.ctrlKey || event.metaKey) {
      event.preventDefault();
      const direction = event.deltaY > 0 ? -1 : 1;
      changeZoom(zoom + direction * 0.08, {
        clientX: event.clientX,
        clientY: event.clientY,
      });
      return;
    }

    event.preventDefault();
    viewport.scrollLeft += event.deltaX + (event.shiftKey ? event.deltaY : 0);
    viewport.scrollTop += event.shiftKey ? 0 : event.deltaY;
  };

  const handleGraphKeyDown = (
    event: ReactKeyboardEvent<HTMLDivElement>,
  ) => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const distance = event.shiftKey ? 220 : 80;
    const movement: Record<string, [number, number]> = {
      ArrowLeft: [-distance, 0],
      ArrowRight: [distance, 0],
      ArrowUp: [0, -distance],
      ArrowDown: [0, distance],
    };

    if (movement[event.key]) {
      event.preventDefault();
      viewport.scrollBy({
        left: movement[event.key][0],
        top: movement[event.key][1],
      });
    } else if (event.key === "+" || event.key === "=") {
      event.preventDefault();
      changeZoom(zoom + 0.1);
    } else if (event.key === "-") {
      event.preventDefault();
      changeZoom(zoom - 0.1);
    } else if (event.key === "Home") {
      event.preventDefault();
      focusNode("openshift");
    }
  };

  const quiz = expertQuiz.map(([question, answer]) => ({ question, answer }));

  const toggleReadiness = (id: string) => {
    setReadinessDone((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const copyDrill = async () => {
    const content = [
      activeDrill.title,
      "",
      ...activeDrill.commands,
      "",
      `Escalar: ${activeDrill.escalation}`,
      `Evitar: ${activeDrill.avoid}`,
    ].join("\n");
    await navigator.clipboard.writeText(content);
    setCopiedDrill(true);
    window.setTimeout(() => setCopiedDrill(false), 1800);
  };

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#inicio" aria-label="Ir al inicio">
          <span className="brand-mark">OC</span>
          <span>
            <strong>Field Atlas</strong>
            <small>OpenShift 4.20+</small>
          </span>
        </a>
        <nav aria-label="Navegación principal">
          <a href="#mapa">Mapa</a>
          <a href="#discovery">Discovery</a>
          <a href="#casos">Casos</a>
          <a href="#diagnostico">Diagnóstico</a>
          <a href="#evidencia">Evidencia</a>
        </nav>
        <div className="verified">
          <span aria-hidden="true" />
          <strong>Auditado 30 JUL 2026</strong>
          <button onClick={() => window.print()} aria-label="Imprimir dossier">
            Imprimir
          </button>
        </div>
      </header>

      <section className="hero" id="inicio">
        <div className="hero-copy">
          <div className="eyebrow">
            <span>Atlas de campo</span>
            <span>Consultoría enterprise</span>
          </div>
          <h1>
            OpenShift no se memoriza.
            <br />
            <em>Se razona como un sistema.</em>
          </h1>
          <p>
            Un mapa vivo para pasar de conceptos aislados a decisiones
            defendibles: arquitectura, migración, VMware, Ceph, registros,
            observabilidad, automatización y operación de día 2.
          </p>
          <div className="hero-actions">
            <a className="button primary" href="#mapa">
              Explorar el mapa <span>↘</span>
            </a>
            <a className="button secondary" href="#consultor">
              Evaluar un escenario
            </a>
          </div>
          <div className="hero-proof">
            <div>
              <strong>32</strong>
              <span>nodos técnicos</span>
            </div>
            <div>
              <strong>60</strong>
              <span>preguntas discovery</span>
            </div>
            <div>
              <strong>10</strong>
              <span>casos enterprise</span>
            </div>
            <div>
              <strong>08</strong>
              <span>simulacros de incidente</span>
            </div>
          </div>
        </div>

        <div className="hero-system" aria-label="Resumen de arquitectura">
          <div className="system-head">
            <span>EXPEDIENTE DE PLATAFORMA / 4.20+</span>
            <span className="live-dot">ED. 02</span>
          </div>
          <div className="orbit orbit-a" />
          <div className="orbit orbit-b" />
          <div className="system-core">
            <span>OCP</span>
            <strong>4.20+</strong>
          </div>
          {[
            ["CONTROL", "API / ETCD", "system-node n1", "architecture"],
            ["COMPUTE", "PODS / VMS", "system-node n2", "architecture"],
            ["CEPH", "RBD / FS / S3", "system-node n3", "storage"],
            ["SUPPLY", "QUAY / MIRROR", "system-node n4", "images"],
            ["OBSERVE", "SLO / LOGS", "system-node n5", "observability"],
            ["AUTOMATE", "GITOPS / EDA", "system-node n6", "automation"],
          ].map(([label, value, className, domain]) => (
            <div
              className={className}
              key={label}
              style={
                {
                  "--system-color":
                    categories[domain as Category].color,
                  "--system-soft": categories[domain as Category].soft,
                } as CSSProperties
              }
            >
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          ))}
          <div className="system-readout">
            <span>BASELINE VERIFICADO</span>
            <strong>OCP 4.20.30 · K8S 1.33 · CRI-O · RHCOS</strong>
          </div>
        </div>
      </section>

      <section className="atlas-index" aria-label="Índice del atlas">
        <div className="index-lead">
          <span>RECORRIDO RECOMENDADO</span>
          <strong>De la arquitectura a una recomendación defendible.</strong>
          <p>
            Leé el mapa, entrevistá al cliente, decidí con evidencia, ensayá
            incidentes y cerrá con una Production Readiness Review.
          </p>
        </div>
        {[
          ["01", "Mapa del sistema", "#mapa", "32 conceptos conectados"],
          ["02", "Discovery", "#discovery", "60 preguntas de campo"],
          ["03", "Decision lab", "#consultor", "Recomendación contextual"],
          ["04", "Casos", "#casos", "10 escenarios empresariales"],
          ["05", "Diagnóstico", "#diagnostico", "8 simulacros guiados"],
          ["06", "Readiness", "#readiness", "24 evidencias de salida"],
        ].map(([number, title, href, note]) => (
          <a href={href} key={number}>
            <span>{number}</span>
            <strong>{title}</strong>
            <small>{note}</small>
            <i aria-hidden="true">→</i>
          </a>
        ))}
      </section>

      <section className="map-section" id="mapa">
        <div className="section-heading">
          <div>
            <span className="section-index">01 / KNOWLEDGE GRAPH</span>
            <h2>Mapa neuronal de la plataforma</h2>
          </div>
          <p>
            Seleccioná un nodo para revelar criterio consultivo, preguntas,
            buenas prácticas, red flags y documentación oficial.
          </p>
        </div>

        <div className="memory-palette" aria-label="Código cromático del mapa">
          <div className="memory-palette-intro">
            <span>CÓDIGO CROMÁTICO</span>
            <strong>Un color, una función mental</strong>
            <p>
              El color permanece constante en nodos, conexiones, filtros y
              fichas para reforzar la memoria visual.
            </p>
            <span className="memory-swipe">Deslizá para recorrer dominios →</span>
          </div>
          {(Object.keys(categories) as Category[])
            .filter((category) => category !== "core")
            .map((category) => (
              <button
                key={category}
                className={categoryFilter === category ? "active" : ""}
                onClick={() => {
                  setQuery("");
                  setCategoryFilter(
                    categoryFilter === category ? "all" : category,
                  );
                }}
                aria-pressed={categoryFilter === category}
                style={
                  {
                    "--memory-color": categories[category].color,
                    "--memory-soft": categories[category].soft,
                  } as CSSProperties
                }
              >
                <span>{categories[category].code}</span>
                <strong>{categories[category].label}</strong>
                <small>{categories[category].memory}</small>
              </button>
            ))}
        </div>

        <div className="map-toolbar">
          <label className="search-box">
            <span>⌕</span>
            <input
              ref={searchRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar: etcd, S3, Quay, EDA…"
              aria-label="Buscar conceptos"
            />
            {query && (
              <button onClick={() => setQuery("")} aria-label="Limpiar búsqueda">
                ×
              </button>
            )}
          </label>
          <div className="category-filters" aria-label="Filtrar categorías">
            <button
              className={categoryFilter === "all" ? "active" : ""}
              onClick={() => setCategoryFilter("all")}
            >
              Todo
            </button>
            {(Object.keys(categories) as Category[])
              .filter((category) => category !== "core")
              .map((category) => (
                <button
                  className={categoryFilter === category ? "active" : ""}
                  key={category}
                  onClick={() => setCategoryFilter(category)}
                  style={
                    {
                      "--filter-color": categories[category].color,
                      "--filter-soft": categories[category].soft,
                    } as CSSProperties
                  }
                >
                  {categories[category].label}
                </button>
              ))}
          </div>
          <div className="zoom-controls" aria-label="Control de zoom">
            <button
              onClick={() => changeZoom(zoom - 0.1)}
              aria-label="Alejar"
            >
              −
            </button>
            <span>{Math.round(zoom * 100)}%</span>
            <button
              onClick={() => changeZoom(zoom + 0.1)}
              aria-label="Acercar"
            >
              +
            </button>
            <button
              onClick={() => {
                setZoom(INITIAL_ZOOM);
                window.requestAnimationFrame(() =>
                  focusNode("openshift", INITIAL_ZOOM),
                );
              }}
              aria-label="Restablecer mapa"
            >
              ⟳
            </button>
          </div>
        </div>

        <div className="map-workspace">
          <div className="graph-shell">
            <div className="graph-meta">
              <span>
                ↔ ARRASTRÁ · RUEDA / TRACKPAD · CTRL + RUEDA: ZOOM
              </span>
              <span>{matchedIds.size} / {nodes.length} NODOS VISIBLES</span>
            </div>
            <div
              className="graph-viewport"
              ref={viewportRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={endPointerDrag}
              onPointerCancel={endPointerDrag}
              onWheel={handleGraphWheel}
              onKeyDown={handleGraphKeyDown}
              tabIndex={0}
              role="region"
              aria-label="Mapa conceptual interactivo de OpenShift"
            >
              <div
                className="graph-size"
                style={{
                  width: BOARD_WIDTH * zoom,
                  height: BOARD_HEIGHT * zoom,
                }}
              >
                <div
                  className="graph-stage"
                  style={{
                    width: BOARD_WIDTH,
                    height: BOARD_HEIGHT,
                    transform: `scale(${zoom})`,
                  }}
                >
                  <div className="graph-grid" />
                  {graphDomainLabels.map(({ category, x, y }) => (
                    <div
                      className="graph-domain-label"
                      key={category}
                      style={
                        {
                          left: x,
                          top: y,
                          "--domain-color": categories[category].color,
                          "--domain-soft": categories[category].soft,
                        } as CSSProperties
                      }
                      aria-hidden="true"
                    >
                      <span>{categories[category].code}</span>
                      <strong>{categories[category].label}</strong>
                    </div>
                  ))}
                  {edges.map(([sourceId, targetId]) => {
                    const source = nodeMap.get(sourceId);
                    const target = nodeMap.get(targetId);
                    if (!source || !target) return null;
                    const selectedEdge =
                      selectedId === sourceId || selectedId === targetId;
                    const routeEdge =
                      activeRoute.nodeIds.includes(sourceId) &&
                      activeRoute.nodeIds.includes(targetId);
                    return (
                      <span
                        className={`graph-edge ${
                          selectedEdge ? "is-selected" : ""
                        } ${routeEdge ? "is-route" : ""}`}
                        key={`${sourceId}-${targetId}`}
                        style={
                          {
                            ...connectionStyle(source, target),
                            "--edge-source":
                              categories[source.category].color,
                            "--edge-target":
                              categories[target.category].color,
                          } as CSSProperties
                        }
                      />
                    );
                  })}

                  {nodes.map((node) => {
                    const isSelected = selectedId === node.id;
                    const isNeighbor = neighborIds.has(node.id);
                    const isMatch = matchedIds.has(node.id);
                    const routeStep = activeRoute.nodeIds.indexOf(node.id);
                    const isRoute = routeStep >= 0;
                    return (
                      <button
                        key={node.id}
                        className={`knowledge-node ${
                          isSelected ? "is-selected" : ""
                        } ${isNeighbor ? "is-neighbor" : ""} ${
                          isMatch ? "" : "is-dimmed"
                        } ${isRoute ? "is-route" : ""} ${
                          completed.has(node.id) ? "is-complete" : ""
                        } ${node.category === "core" ? "is-core" : ""}`}
                        style={
                          {
                            left: node.x,
                            top: node.y,
                            "--node-color": categories[node.category].color,
                            "--node-soft": categories[node.category].soft,
                          } as CSSProperties
                        }
                        onClick={(event) => {
                          if (suppressNodeClickRef.current) {
                            event.preventDefault();
                            return;
                          }
                          focusNode(node.id);
                        }}
                        aria-pressed={isSelected}
                        aria-label={`${node.title}, ${categories[node.category].label}, nivel ${node.level}`}
                      >
                        {isRoute && (
                          <span className="route-step">{routeStep + 1}</span>
                        )}
                        <span className="node-code">
                          {categories[node.category].code}
                        </span>
                        <strong>{node.short}</strong>
                        <span className="node-level">{node.level}</span>
                        {completed.has(node.id) && (
                          <span className="node-check">✓</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <aside
            className="node-inspector"
            aria-live="polite"
            style={
              {
                "--node-color": categories[selected.category].color,
                "--node-soft": categories[selected.category].soft,
              } as CSSProperties
            }
          >
            <div className="inspector-head">
              <div
                className="inspector-code"
              >
                {categories[selected.category].code}
              </div>
              <div>
                <span>
                  {categories[selected.category].label} · {selected.level}
                </span>
                <h3>{selected.title}</h3>
              </div>
            </div>

            <p className="node-summary">{selected.summary}</p>
            <div className="why-box">
              <span>POR QUÉ IMPORTA</span>
              <p>{selected.why}</p>
            </div>

            <div className="inspector-block">
              <h4>Preguntas que hace un experto</h4>
              <ul className="question-list">
                {selected.questions.map((question) => (
                  <li key={question}>{question}</li>
                ))}
              </ul>
            </div>

            <div className="inspector-block">
              <h4>Prácticas de producción</h4>
              <ul className="check-list">
                {selected.practices.map((practice) => (
                  <li key={practice}>
                    <span>✓</span>
                    {practice}
                  </li>
                ))}
              </ul>
            </div>

            <div className="inspector-block danger-block">
              <h4>Red flags</h4>
              <ul>
                {selected.redFlags.map((redFlag) => (
                  <li key={redFlag}>{redFlag}</li>
                ))}
              </ul>
            </div>

            <div className="deliverable">
              <span>ENTREGABLE CONSULTIVO</span>
              <strong>{selected.deliverable}</strong>
            </div>

            <div className="inspector-links">
              {selected.links.map((link) => (
                <a
                  href={link.url}
                  key={link.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {link.label} <span>↗</span>
                </a>
              ))}
            </div>

            <div className="inspector-actions">
              <button
                className={completed.has(selected.id) ? "complete" : ""}
                onClick={() => toggleCompleted(selected.id)}
              >
                {completed.has(selected.id)
                  ? "✓ Aprendido"
                  : "Marcar como aprendido"}
              </button>
              <button onClick={nextRouteNode}>Siguiente nodo →</button>
            </div>
          </aside>
        </div>

        <div className="route-deck">
          <div className="route-title">
            <span>RUTAS GUIADAS</span>
            <p>El progreso queda guardado sólo en este dispositivo.</p>
          </div>
          {studyRoutes.map((route) => {
            const progress = routeProgress.find((item) => item.id === route.id)!;
            const percent = Math.round((progress.completed / progress.total) * 100);
            return (
              <button
                className={`route-card route-${route.id} ${
                  routeId === route.id ? "active" : ""
                }`}
                key={route.id}
                onClick={() => {
                  setRouteId(route.id);
                  focusNode(route.nodeIds[0]);
                }}
              >
                <span className="route-label">{route.label}</span>
                <strong>{route.description}</strong>
                <div>
                  <span>{route.duration}</span>
                  <span>
                    {progress.completed}/{progress.total} · {percent}%
                  </span>
                </div>
                <i>
                  <span style={{ width: `${percent}%` }} />
                </i>
              </button>
            );
          })}
        </div>
      </section>

      <section className="discovery-section" id="discovery">
        <div className="section-heading">
          <div>
            <span className="section-index">02 / ENTERPRISE DISCOVERY</span>
            <h2>Preguntar antes de diseñar</h2>
          </div>
          <p>
            Sesenta preguntas organizadas por dominio. Cada respuesta debe
            producir evidencia, un supuesto explícito o un riesgo con owner.
          </p>
        </div>

        <div className="discovery-workbench">
          <aside className="domain-index" aria-label="Dominios de discovery">
            <div className="domain-index-head">
              <span>12 DOMINIOS</span>
              <strong>60 preguntas</strong>
            </div>
            {discoveryDomains.map((domain, index) => (
              <button
                key={domain.id}
                className={discoveryDomainId === domain.id ? "active" : ""}
                onClick={() => setDiscoveryDomainId(domain.id)}
              >
                <span>{String(index + 1).padStart(2, "0")}</span>
                <strong>{domain.title}</strong>
                <small>5 preguntas</small>
              </button>
            ))}
          </aside>

          <article className="discovery-sheet">
            <header>
              <div>
                <span>DOMINIO SELECCIONADO</span>
                <h3>{activeDiscovery.title}</h3>
              </div>
              <span className="sheet-page">
                {String(
                  discoveryDomains.findIndex(
                    (domain) => domain.id === activeDiscovery.id,
                  ) + 1,
                ).padStart(2, "0")}
                /12
              </span>
            </header>
            <div className="discovery-metadata">
              <div>
                <span>OWNER A CONVOCAR</span>
                <strong>{activeDiscovery.owner}</strong>
              </div>
              <div>
                <span>EVIDENCIA A PEDIR</span>
                <strong>{activeDiscovery.evidence}</strong>
              </div>
            </div>
            <ol className="discovery-questions">
              {activeDiscovery.questions.map((question, index) => (
                <li key={question}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <p>{question}</p>
                </li>
              ))}
            </ol>
            <div className="field-rule">
              <span>REGLA DE CAMPO</span>
              <p>
                “No lo sabemos” es una respuesta válida. Se convierte en
                supuesto, spike técnico, riesgo o condición de go/no-go; nunca
                en una certeza inventada.
              </p>
            </div>
          </article>
        </div>
      </section>

      <section className="consultant-section" id="consultor">
        <div className="section-heading light-heading">
          <div>
            <span className="section-index">03 / DECISION LAB</span>
            <h2>Simulador de recomendación</h2>
          </div>
          <p>
            Configurá el escenario. El resultado propone plataforma, toolkit,
            storage, registry, movimiento y gates de decisión.
          </p>
        </div>

        <div className="consultant-grid">
          <div className="scenario-panel">
            <div className="panel-label">
              <span>01</span>
              <strong>Contexto del proyecto</strong>
            </div>
            <div className="scenario-fields">
              <SelectField
                label="Origen"
                value={scenario.source}
                onChange={(value) =>
                  setScenario((current) => ({
                    ...current,
                    source: value as Scenario["source"],
                  }))
                }
                options={[
                  { value: "vmware", label: "VMs en VMware vSphere" },
                  { value: "legacy", label: "Aplicación legacy / código" },
                  { value: "ocp", label: "Workloads en otro OCP" },
                ]}
              />
              <SelectField
                label="Destino"
                value={scenario.target}
                onChange={(value) =>
                  setScenario((current) => ({
                    ...current,
                    target: value as Scenario["target"],
                  }))
                }
                options={[
                  { value: "vsphere", label: "On-premise sobre vSphere" },
                  { value: "managed", label: "OpenShift administrado cloud" },
                  { value: "hybrid", label: "Arquitectura híbrida" },
                ]}
              />
              <SelectField
                label="Persistencia dominante"
                value={scenario.data}
                onChange={(value) =>
                  setScenario((current) => ({
                    ...current,
                    data: value as Scenario["data"],
                  }))
                }
                options={[
                  { value: "stateless", label: "Stateless / datos externos" },
                  { value: "block", label: "Block / RWO / base de datos" },
                  { value: "shared", label: "Filesystem compartido / RWX" },
                  { value: "object", label: "Object storage / S3" },
                ]}
              />
              <SelectField
                label="Conectividad"
                value={scenario.connectivity}
                onChange={(value) =>
                  setScenario((current) => ({
                    ...current,
                    connectivity: value as Scenario["connectivity"],
                  }))
                }
                options={[
                  { value: "connected", label: "Conectado / proxy" },
                  { value: "restricted", label: "Restricted / air-gapped" },
                ]}
              />
              <SelectField
                label="Criticidad"
                value={scenario.criticality}
                onChange={(value) =>
                  setScenario((current) => ({
                    ...current,
                    criticality: value as Scenario["criticality"],
                  }))
                }
                options={[
                  { value: "standard", label: "Estándar" },
                  { value: "critical", label: "Misión crítica" },
                ]}
              />
            </div>
            <div className="scenario-note">
              <span>PRINCIPIO</span>
              La herramienta no decide la migración. El objeto a mover, el SLO,
              las dependencias y el operating model sí.
            </div>
          </div>

          <div className="recommendation-panel">
            <div className="recommendation-top">
              <div>
                <span>RECOMENDACIÓN BASE</span>
                <h3>{recommendation.headline}</h3>
              </div>
              <span className="confidence">PATTERN FIT · HIGH</span>
            </div>

            <div className="decision-cards">
              <article className="domain-architecture">
                <span>A / PLATAFORMA</span>
                <strong>{recommendation.platform}</strong>
                <p>{recommendation.platformWhy}</p>
              </article>
              <article className="domain-storage">
                <span>B / DATOS</span>
                <strong>{recommendation.storage}</strong>
                <p>{recommendation.storageWhy}</p>
              </article>
              <article className="domain-images">
                <span>C / IMÁGENES</span>
                <strong>{recommendation.registry}</strong>
                <p>{recommendation.warning}</p>
              </article>
              <article className="domain-migration">
                <span>D / MOVIMIENTO</span>
                <strong>{recommendation.motion}</strong>
                <p>
                  Medir downtime real en rehearsal y preservar un camino de
                  retorno verificable.
                </p>
              </article>
            </div>

            <div className="gates">
              <div className="gates-head">
                <span>GO / NO-GO GATES</span>
                <span>{recommendation.gates.length} controles</span>
              </div>
              <ol>
                {recommendation.gates.map((gate) => (
                  <li key={gate}>{gate}</li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      <section className="matrices-section">
        <div className="section-heading">
          <div>
            <span className="section-index">04 / DECISION MATRICES</span>
            <h2>Elegir sin confundir capas</h2>
          </div>
          <p>
            Cuatro decisiones que aparecen en casi toda conversación de
            arquitectura o migración.
          </p>
        </div>

        <div className="matrix-grid storage-matrix domain-storage">
          <article>
            <div className="matrix-code">01 · BLOCK</div>
            <h3>Ceph RBD</h3>
            <span className="matrix-use">PVC · RWO · DB</span>
            <p>
              Volumen block aislado. Elegilo para bases y workloads que
              gestionan su propia réplica.
            </p>
            <ul>
              <li>Buen fit: baja latencia, snapshots CSI</li>
              <li>Acceso: un escritor por volumen</li>
              <li>Trampa: escalar réplicas sobre el mismo RWO</li>
            </ul>
          </article>
          <article>
            <div className="matrix-code">02 · FILE</div>
            <h3>CephFS</h3>
            <span className="matrix-use">PVC · RWX · POSIX</span>
            <p>
              Filesystem distribuido para múltiples pods que realmente
              necesitan compartir archivos.
            </p>
            <ul>
              <li>Buen fit: CI, contenido y agregación</li>
              <li>Acceso: varios lectores/escritores</li>
              <li>Trampa: millones de archivos sin benchmark</li>
            </ul>
          </article>
          <article className="accent-card">
            <div className="matrix-code">03 · OBJECT</div>
            <h3>RGW / NooBaa</h3>
            <span className="matrix-use">OBC · S3 API · BUCKET</span>
            <p>
              Object storage consumido por endpoint y credenciales. No se monta
              como un PVC.
            </p>
            <ul>
              <li>Buen fit: backups, media, artefactos</li>
              <li>Acceso: API S3 compatible</li>
              <li>Trampa: «ID 11 = PVC bucket»</li>
            </ul>
          </article>
        </div>

        <div className="myth-banner domain-security">
          <span className="myth-icon">!</span>
          <div>
            <span>ACLARACIÓN PARA TU ENTORNO</span>
            <strong>PVC ≠ bucket S3. Caché del nodo ≠ registry.</strong>
            <p>
              Si «ID 11» identifica buckets en un catálogo interno, conservá la
              convención, pero mapeala a OBC/RGW. Los workers cachean layers;
              la fuente de verdad debe ser un registry con storage durable.
            </p>
          </div>
        </div>

        <div className="registry-comparison domain-images">
          <div className="comparison-intro">
            <span>REGISTRY STRATEGY</span>
            <h3>¿Dónde viven las imágenes?</h3>
            <p>
              La respuesta correcta distingue metadatos, blobs, caché de
              runtime y alcance organizacional.
            </p>
          </div>
          <div className="comparison-row header-row">
            <span>OPCIÓN</span>
            <span>USÁ CUANDO</span>
            <span>BACKEND</span>
            <span>NO ES</span>
          </div>
          {[
            [
              "Registry integrado",
              "Builds e ImageStreams dentro del clúster",
              "Filesystem/object durable; RWX para HA",
              "Registry corporativo ni mirror de releases",
            ],
            [
              "Red Hat Quay",
              "Varios clústeres, governance, scanning, mirroring",
              "Object storage HA + PostgreSQL",
              "Sólo un pod con un disco local",
            ],
            [
              "Docker Hub / externo",
              "Fuente pública controlada o upstream",
              "Servicio externo + mirror/cache corporativo",
              "Dependencia única sin rate-limit ni SLA",
            ],
            [
              "Caché CRI-O del nodo",
              "Acelerar pulls del mismo digest en ese nodo",
              "Disco efímero/local del worker",
              "Backup, registry ni mecanismo de promoción",
            ],
          ].map((row) => (
            <div className="comparison-row" key={row[0]}>
              {row.map((cell, index) => (
                <span key={cell} data-label={["Opción", "Usá cuando", "Backend", "No es"][index]}>
                  {cell}
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>

      <section className="playbooks-section" id="playbooks">
        <div className="section-heading light-heading">
          <div>
            <span className="section-index">05 / MIGRATION FACTORY</span>
            <h2>Playbooks de campo</h2>
          </div>
          <p>
            Un mismo ritmo para distintos objetos: descubrir, diseñar, probar,
            mover, validar y estabilizar.
          </p>
        </div>

        <div className="playbook-tabs" role="tablist" aria-label="Playbooks">
          {playbooks.map((playbook, index) => (
            <button
              key={playbook.id}
              className={playbookId === playbook.id ? "active" : ""}
              onClick={() => setPlaybookId(playbook.id)}
              role="tab"
              aria-selected={playbookId === playbook.id}
            >
              <span>0{index + 1}</span>
              {playbook.tab}
            </button>
          ))}
        </div>

        <div className="playbook-detail domain-migration">
          <div className="playbook-summary">
            <span>PATRÓN SELECCIONADO</span>
            <h3>{currentPlaybook.title}</h3>
            <p>{currentPlaybook.fit}</p>
            <div>
              <span>TOOLKIT / MÉTODO</span>
              <strong>{currentPlaybook.tool}</strong>
            </div>
          </div>
          <ol className="playbook-steps">
            {currentPlaybook.steps.map((step, index) => (
              <li key={step}>
                <span>0{index + 1}</span>
                <p>{step}</p>
              </li>
            ))}
          </ol>
          <div className="playbook-gate">
            <span>QUALITY GATE</span>
            <p>{currentPlaybook.gate}</p>
          </div>
        </div>

        <div className="factory-timeline">
          {[
            ["DISCOVER", "Inventario + deps", "Owner, criticidad, datos"],
            ["ASSESS", "Fit + riesgo", "6R, score, toolkit"],
            ["DESIGN", "Target pattern", "HLD, SLO, security"],
            ["PILOT", "Prueba real", "Carga, falla, restore"],
            ["CUTOVER", "Go / no-go", "Freeze, move, validate"],
            ["HYPERCARE", "Estabilizar", "SLO, handover, retire"],
          ].map(([phase, artifact, evidence], index) => (
            <article key={phase}>
              <span>0{index + 1}</span>
              <h4>{phase}</h4>
              <strong>{artifact}</strong>
              <p>{evidence}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="cases-section" id="casos">
        <div className="section-heading">
          <div>
            <span className="section-index">06 / CASE LIBRARY</span>
            <h2>Casos para practicar criterio</h2>
          </div>
          <p>
            Diez situaciones con tensión real, recomendación, límites de la
            promesa, entregables y gates. El objetivo es defender el porqué.
          </p>
        </div>

        <div className="case-selector" role="tablist" aria-label="Casos">
          {enterpriseCases.map((item, index) => (
            <button
              key={item.id}
              className={caseId === item.id ? "active" : ""}
              onClick={() => setCaseId(item.id)}
              role="tab"
              aria-selected={caseId === item.id}
            >
              <span>{String(index + 1).padStart(2, "0")}</span>
              <strong>{item.label}</strong>
            </button>
          ))}
        </div>

        <article className="case-file">
          <header>
            <div>
              <span>CASO SELECCIONADO / {activeCase.label}</span>
              <h3>{activeCase.title}</h3>
            </div>
            <span className="case-stamp">CASE NOTE</span>
          </header>
          <div className="case-narrative">
            <div>
              <span>CONTEXTO</span>
              <p>{activeCase.context}</p>
            </div>
            <div>
              <span>TENSIÓN</span>
              <p>{activeCase.tension}</p>
            </div>
            <div className="case-recommendation">
              <span>RECOMENDACIÓN</span>
              <p>{activeCase.recommendation}</p>
            </div>
            <div className="case-boundary">
              <span>LO QUE NO PROMETERÍA</span>
              <p>{activeCase.notPromise}</p>
            </div>
          </div>
          <div className="case-evidence">
            <div>
              <span>ENTREGABLES</span>
              <ul>
                {activeCase.deliverables.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <span>GATES</span>
              <ul>
                {activeCase.gates.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </article>
      </section>

      <section className="drills-section" id="diagnostico">
        <div className="section-heading light-heading">
          <div>
            <span className="section-index">07 / INCIDENT DRILLS</span>
            <h2>Diagnosticar por capas</h2>
          </div>
          <p>
            Secuencias seguras y observables. Los comandos recogen evidencia;
            no sustituyen el runbook específico ni autorizan cambios.
          </p>
        </div>

        <div className="drill-layout">
          <div className="drill-index" role="tablist" aria-label="Simulacros">
            {incidentDrills.map((drill, index) => (
              <button
                key={drill.id}
                className={drillId === drill.id ? "active" : ""}
                onClick={() => {
                  setDrillId(drill.id);
                  setCopiedDrill(false);
                }}
                role="tab"
                aria-selected={drillId === drill.id}
              >
                <span>{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <small>{drill.label}</small>
                  <strong>{drill.title}</strong>
                </div>
              </button>
            ))}
          </div>

          <article className="drill-sheet">
            <header>
              <div>
                <span>{activeDrill.label} / SIMULACRO</span>
                <h3>{activeDrill.title}</h3>
              </div>
              <button onClick={copyDrill}>
                {copiedDrill ? "Copiado ✓" : "Copiar secuencia"}
              </button>
            </header>
            <div className="symptom-box">
              <span>SÍNTOMAS</span>
              <p>{activeDrill.symptoms}</p>
            </div>
            <ol className="triage-sequence">
              {activeDrill.triage.map((step, index) => (
                <li key={step}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <p>{step}</p>
                </li>
              ))}
            </ol>
            <div className="command-sheet">
              <span>LECTURA INICIAL / AJUSTAR PLACEHOLDERS</span>
              {activeDrill.commands.map((command) => (
                <code key={command}>{command}</code>
              ))}
            </div>
            <div className="drill-boundaries">
              <div>
                <span>ESCALAR CUANDO</span>
                <p>{activeDrill.escalation}</p>
              </div>
              <div>
                <span>EVITAR</span>
                <p>{activeDrill.avoid}</p>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section className="operations-section" id="operacion">
        <div className="section-heading">
          <div>
            <span className="section-index">08 / DAY-2 OPERATIONS</span>
            <h2>Umbrales que conducen a una acción</h2>
          </div>
          <p>
            Valores iniciales para laboratorio y diseño. En producción se
            calibran con baseline, SLO, capacidad y alertas soportadas.
          </p>
        </div>

        <div className="threshold-banner">
          <span>REGLA DE ORO</span>
          <strong>
            Señal + duración + impacto + owner + runbook = alerta útil
          </strong>
          <p>
            No reemplaces las alertas incluidas por OpenShift o Dynatrace.
            Usalas como base y agregá sólo lo que cambia una decisión.
          </p>
        </div>

        <div className="threshold-grid">
          {[
            {
              title: "Control plane",
              code: "CP",
              domain: "architecture",
              rows: [
                ["API 5xx", ">0,5% / 5m", ">1% / 5m", "Operators + audit + etcd"],
                ["etcd leader", "1 cambio / 15m", "recurrente", "Latencia, red, host"],
                ["Operator", "Progressing >15m", "Degraded", "Condition + must-gather"],
                ["Certificados", "<30 días", "<7 días", "Owner + renovación"],
              ],
            },
            {
              title: "Compute & apps",
              code: "WK",
              domain: "architecture",
              rows: [
                ["CPU sostenida", ">75% / 15m", ">85% / 15m", "Throttle + HPA + headroom"],
                ["Memoria", ">80% / 10m", ">90% / 10m", "Working set + OOM"],
                ["Pod Pending", ">5 min", ">15 min", "Events + constraints"],
                ["Restarts", ">3 / 15m", ">10 / 15m", "Exit code + probes"],
              ],
            },
            {
              title: "Ceph & datos",
              code: "ST",
              domain: "storage",
              rows: [
                ["PVC utilizado", ">75%", ">85%", "Expandir + forecast"],
                ["Runway", "<14 días", "<7 días", "Capacidad + crecimiento"],
                ["Ceph health", "HEALTH_WARN", "HEALTH_ERR", "PG/OSD/latencia"],
                ["Backup", "RPO excedido", "restore falla", "Detener cambios"],
              ],
            },
            {
              title: "SLO & ingestión",
              code: "OB",
              domain: "observability",
              rows: [
                ["Burn rate", ">6× / 6h+30m", ">14,4× / 1h+5m", "Punto de partida 99,9%/30d"],
                ["Log drops", ">0 / 5m", "sostenido", "Rate/filter/buffer"],
                ["Cardinalidad", "+25% semanal", "+50%", "Labels + top series"],
                ["Automatización", ">2 reintentos", "loop/cascada", "Kill switch EDA"],
              ],
            },
          ].map((group) => (
            <article
              className={`threshold-card domain-${group.domain}`}
              key={group.title}
            >
              <div className="threshold-card-head">
                <span>{group.code}</span>
                <h3>{group.title}</h3>
              </div>
              <div className="threshold-header">
                <span>SEÑAL</span>
                <span>WARN</span>
                <span>CRIT</span>
              </div>
              {group.rows.map(([signal, warning, critical, action]) => (
                <div className="threshold-row" key={signal}>
                  <span>
                    <strong>{signal}</strong>
                    <small>{action}</small>
                  </span>
                  <span>{warning}</span>
                  <span>{critical}</span>
                </div>
              ))}
            </article>
          ))}
        </div>

        <div className="threshold-source-note">
          <span>EVIDENCE NOTE</span>
          <p>
            CPU, memoria, PVC, restart y API son perfiles de taller: deben
            calibrarse. Las ventanas multi-burn 14,4× y 6× proceden del Google
            SRE Workbook para un SLO de 99,9% a 30 días y también requieren
            ajuste al tráfico y error budget reales.
          </p>
          <a
            href="https://sre.google/workbook/alerting-on-slos/"
            target="_blank"
            rel="noreferrer"
          >
            Ver fundamento ↗
          </a>
        </div>

        <div className="automation-loop domain-automation">
          <div className="loop-copy">
            <span>EDA CONTROL LOOP</span>
            <h3>Automatizar sin amplificar el incidente</h3>
            <p>
              El evento no debe saltar directo a una acción destructiva. Un
              experto diseña controles observables en cada transición.
            </p>
          </div>
          <div className="loop-flow">
            {[
              ["01", "SENSE", "Alertmanager / webhook"],
              ["02", "NORMALIZE", "Deduplicar + enriquecer"],
              ["03", "DECIDE", "Rulebook + límites"],
              ["04", "ACT", "Job template idempotente"],
              ["05", "VERIFY", "SLI vuelve a normal"],
            ].map(([number, title, detail], index) => (
              <div className="loop-step" key={title}>
                <span>{number}</span>
                <strong>{title}</strong>
                <small>{detail}</small>
                {index < 4 && <i>→</i>}
              </div>
            ))}
          </div>
          <div className="loop-guardrails">
            {[
              "cooldown",
              "rate limit",
              "blast radius",
              "approval",
              "kill switch",
              "audit trail",
            ].map((guardrail) => (
              <span key={guardrail}>✓ {guardrail}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="boardroom-section">
        <div className="section-heading">
          <div>
            <span className="section-index">09 / TECHNICAL POSITIONING</span>
            <h2>Convencer sin vender humo</h2>
          </div>
          <p>
            Respuestas breves para una mesa de decisión. Cada argumento incluye
            la evidencia que pediría y la promesa que evitaría.
          </p>
        </div>
        <div className="brief-grid">
          {boardroomBriefs.map((brief, index) => (
            <article key={brief.objection}>
              <header>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <h3>{brief.objection}</h3>
              </header>
              <p>{brief.answer}</p>
              <div>
                <span>PRUEBA QUE LLEVARÍA</span>
                <p>{brief.proof}</p>
              </div>
              <footer>
                <span>LÍMITE</span>
                <p>{brief.trap}</p>
              </footer>
            </article>
          ))}
        </div>
      </section>

      <section className="readiness-section" id="readiness">
        <div className="section-heading light-heading">
          <div>
            <span className="section-index">10 / PRODUCTION READINESS</span>
            <h2>La salida exige evidencia</h2>
          </div>
          <p>
            Checklist local de 24 gates. Marcar una línea significa que existe
            el artefacto y fue revisado; no sólo que alguien dijo “sí”.
          </p>
        </div>

        <div className="readiness-summary">
          <div>
            <span>PROGRESO DE ESTA REVISIÓN</span>
            <strong>
              {readinessDone.size}/{readinessGates.length}
            </strong>
          </div>
          <div className="readiness-meter" aria-hidden="true">
            <span
              style={{
                width: `${(readinessDone.size / readinessGates.length) * 100}%`,
              }}
            />
          </div>
          <p>
            {readinessDone.size === readinessGates.length
              ? "Todos los gates tienen evidencia. Falta la aprobación formal del riesgo residual."
              : "Los pendientes son condiciones de salida, riesgos aceptados o trabajo por completar."}
          </p>
          <button onClick={() => window.print()}>Imprimir dossier</button>
        </div>

        <div className="readiness-table">
          <div className="readiness-row readiness-head">
            <span>ESTADO</span>
            <span>FASE</span>
            <span>GATE</span>
            <span>EVIDENCIA</span>
          </div>
          {readinessGates.map((gate) => {
            const checked = readinessDone.has(gate.id);
            return (
              <button
                className={`readiness-row ${checked ? "complete" : ""}`}
                key={gate.id}
                onClick={() => toggleReadiness(gate.id)}
                aria-pressed={checked}
              >
                <span className="readiness-check" aria-hidden="true">
                  {checked ? "✓" : ""}
                </span>
                <span>{gate.phase}</span>
                <strong>{gate.item}</strong>
                <span>{gate.evidence}</span>
              </button>
            );
          })}
        </div>
        <p className="local-note">
          El estado se guarda sólo en este dispositivo. No constituye una
          certificación ni reemplaza una revisión firmada.
        </p>
      </section>

      <section className="evidence-section" id="evidencia">
        <div className="section-heading">
          <div>
            <span className="section-index">11 / EVIDENCE LEDGER</span>
            <h2>Qué está validado y qué no</h2>
          </div>
          <p>
            Cada afirmación sensible queda clasificada, fechada y limitada.
            Este registro evita convertir una heurística o costumbre interna
            en comportamiento oficial del producto.
          </p>
        </div>

        <div className="evidence-toolbar">
          {(
            [
              "Todos",
              "Documentado",
              "Recomendación",
              "Heurística",
              "Convención local",
            ] as const
          ).map((kind) => (
            <button
              key={kind}
              className={evidenceFilter === kind ? "active" : ""}
              onClick={() => setEvidenceFilter(kind)}
            >
              {kind}
              <span>
                {kind === "Todos"
                  ? evidenceLedger.length
                  : evidenceLedger.filter((item) => item.kind === kind).length}
              </span>
            </button>
          ))}
        </div>

        <div className="evidence-ledger">
          {visibleEvidence.map((item, index) => (
            <article key={item.id}>
              <header>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <strong>{item.claim}</strong>
                <small data-kind={item.kind}>{item.kind}</small>
              </header>
              <div>
                <span>CONCLUSIÓN</span>
                <p>{item.conclusion}</p>
              </div>
              <div className="evidence-boundary">
                <span>LÍMITE / APLICABILIDAD</span>
                <p>{item.boundary}</p>
              </div>
              <a href={item.source} target="_blank" rel="noreferrer">
                {item.sourceLabel} <span>↗</span>
              </a>
            </article>
          ))}
        </div>
        <div className="audit-note">
          <strong>Auditoría editorial: 30 de julio de 2026</strong>
          <p>
            La documentación es evidencia de comportamiento y soporte, no un
            sustituto de la matriz del cliente. Antes de cada diseño real se
            revalidan z-stream, lifecycle, arquitecturas, Operators y
            componentes de terceros.
          </p>
        </div>
      </section>

      <section className="ecosystem-section">
        <div className="section-heading light-heading">
          <div>
            <span className="section-index">12 / PLATFORM ECOSYSTEM</span>
            <h2>Capacidades alrededor del core</h2>
          </div>
          <p>
            No se instalan todas por defecto. Cada producto entra cuando
            resuelve un caso y existe ownership de día 2.
          </p>
        </div>
        <div className="ecosystem-grid">
          {[
            ["OCP", "Container Platform", "Core de Kubernetes empresarial, Operators y RHCOS.", "architecture"],
            ["ODF", "Data Foundation", "Block, file y object storage con Ceph/NooBaa.", "storage"],
            ["QUAY", "Enterprise Registry", "Gobierno, scanning, mirroring y distribución de artefactos.", "images"],
            ["VIRT", "OpenShift Virtualization", "VMs y contenedores bajo una misma plataforma.", "migration"],
            ["GIT", "OpenShift GitOps", "Estado declarativo y reconciliación con Argo CD.", "automation"],
            ["PIPE", "OpenShift Pipelines", "CI/CD Kubernetes-native basado en Tekton.", "automation"],
            ["LOG", "OpenShift Logging", "Pipelines y consulta de logs con ClusterLogForwarder/Loki.", "observability"],
            ["OBS", "Cluster Observability", "Monitoring de plataforma y user workloads.", "observability"],
            ["ACM", "Advanced Cluster Mgmt", "Gobierno y lifecycle de múltiples clústeres.", "architecture"],
            ["ACS", "Advanced Cluster Security", "Riesgo, compliance y policy de workloads.", "security"],
            ["AAP", "Ansible Automation", "Orquestación y Event-Driven Ansible.", "automation"],
            ["AI", "OpenShift AI", "Plataforma de datos y modelos cuando el caso lo exige.", "storage"],
          ].map(([code, title, description, domain]) => (
            <article className={`domain-${domain}`} key={code}>
              <span>{code}</span>
              <div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="quiz-section">
        <div className="quiz-copy">
          <span className="section-index">13 / EXPERT CHECKPOINT</span>
          <h2>Respondé como consultor, no como glosario.</h2>
          <p>
            Veinticuatro preguntas que exponen si entendés relaciones, límites
            y decisiones. Respondé en voz alta antes de revelar.
          </p>
          <div className="quiz-progress">
            <span>
              {String(quizIndex + 1).padStart(2, "0")} /{" "}
              {String(quiz.length).padStart(2, "0")}
            </span>
            <i>
              <span
                style={{ width: `${((quizIndex + 1) / quiz.length) * 100}%` }}
              />
            </i>
          </div>
        </div>
        <div className="quiz-card">
          <span>PREGUNTA {String(quizIndex + 1).padStart(2, "0")}</span>
          <h3>{quiz[quizIndex].question}</h3>
          {quizRevealed ? (
            <div className="quiz-answer">
              <span>RESPUESTA DE REFERENCIA</span>
              <p>{quiz[quizIndex].answer}</p>
            </div>
          ) : (
            <button onClick={() => setQuizRevealed(true)}>
              Revelar respuesta
            </button>
          )}
          <div className="quiz-nav">
            <button
              onClick={() => {
                setQuizIndex((current) =>
                  current === 0 ? quiz.length - 1 : current - 1,
                );
                setQuizRevealed(false);
              }}
              aria-label="Pregunta anterior"
            >
              ←
            </button>
            <button
              onClick={() => {
                setQuizIndex((current) => (current + 1) % quiz.length);
                setQuizRevealed(false);
              }}
            >
              Siguiente pregunta →
            </button>
          </div>
        </div>
      </section>

      <section className="sources-section" id="fuentes">
        <div className="section-heading">
          <div>
            <span className="section-index">14 / SOURCE OF TRUTH</span>
            <h2>Documentación oficial</h2>
          </div>
          <p>
            Baseline OpenShift 4.20+. Antes de una recomendación real, revalidá
            z-stream, soporte, lifecycle y compatibilidad de productos
            dependientes.
          </p>
        </div>
        <div className="source-list">
          {sources.map(([label, url, domain], index) => (
            <a href={url} target="_blank" rel="noreferrer" key={url}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <strong>{label}</strong>
              <small>{domain}</small>
              <i>↗</i>
            </a>
          ))}
        </div>
      </section>

      <footer>
        <div>
          <span className="brand-mark">OC</span>
          <div>
            <strong>OpenShift Field Atlas</strong>
            <span>Mapa de estudio y consultoría · baseline 4.20+</span>
          </div>
        </div>
        <p>
          La arquitectura final siempre debe validarse contra documentación,
          support matrix, SLO y restricciones reales del cliente.
        </p>
        <a href="#inicio">Volver arriba ↑</a>
      </footer>
    </main>
  );
}
