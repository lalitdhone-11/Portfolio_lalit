import heroImg from '../assets/images/image_1.png';
import projectImg1 from '../assets/images/image_2.png';
import projectImg2 from '../assets/images/image_3.png';
import projectImg3 from '../assets/images/image_4.png';

/**
 * Editable placeholder projects mirroring the future MongoDB `projects` collection.
 */
export const initialProjects = [
  {
    id: 'proj-pulsetrace',
    slug: 'pulsetrace-observability',
    title: 'PulseTrace Observability',
    summary:
      'High-throughput distributed tracing collector and flamegraph explorer engineered to ingest 45k spans/sec with sub-second query latency.',
    description:
      'A full-stack observability platform designed for engineering teams running microservices across Kubernetes clusters. Focuses on low memory overhead, deterministic tail sampling, and crisp span visualization.',
    thumbnail: projectImg1,
    gallery: [
      { url: projectImg1, alt: 'PulseTrace distributed trace waterfall and latency dashboard' },
      { url: projectImg2, alt: 'PulseTrace cluster throughput and error-rate overview' },
      { url: projectImg3, alt: 'PulseTrace ingestion pipeline configuration view' },
    ],
    technologies: ['Go', 'React', 'ClickHouse', 'OpenTelemetry', 'Docker'],
    category: 'Full Stack',
    status: 'Completed',
    featured: true,
    displayOrder: 1,
    publicationStatus: 'published',
    githubUrl: 'https://github.com',
    liveDemoUrl: 'https://example.com',
    updatedAt: '2026-11-18',
    problemStatement:
      'Legacy APM tooling introduced excessive ingestion lag and unpredictable storage costs during traffic spikes, obscuring root-cause spans when incidents occurred.',
    solution:
      'Built a stateless gRPC/HTTP ingestion tier in Go with bounded ring buffers, deterministic tail-based sampling, and columnar ClickHouse partitioning paired with a virtualized React flamegraph UI.',
    features: [
      'OpenTelemetry-native OTLP gRPC & HTTP ingestion pipeline',
      'Adaptive tail sampling retaining 100% of errors and p99 latency outliers',
      'Virtualized React flamegraph rendering 10k+ spans smoothly at 60fps',
      'Zero-allocation span attribute indexing for fast service-map filtering',
    ],
    architecture: {
      summary:
        'Services export OTLP spans to a horizontally scalable Go collector cluster. Validated batches stream into ClickHouse partitioned by date and service name. A thin REST/SSE query API powers the React explorer.',
      layers: [
        { name: 'Ingestion Edge', detail: 'Go collector • OTLP gRPC/HTTP • Backpressure queues' },
        { name: 'Sampling & Batching', detail: 'Tail-sampling worker pool • zstd compression' },
        { name: 'Storage Tier', detail: 'ClickHouse MergeTree • 30-day TTL partitions' },
        { name: 'Query & UI', detail: 'REST API + React virtualized trace timeline' },
      ],
    },
    challenges: [
      {
        title: 'Memory spikes during burst traffic',
        detail:
          'Replaced unbounded channels with fixed-size ring buffers and explicit shed-load metrics so collectors degrade gracefully instead of OOM-killing.',
      },
      {
        title: 'Flamegraph render bottlenecks',
        detail:
          'Moved span layout math into a Web Worker and virtualized offscreen rows, cutting interaction latency from ~420ms to under 18ms.',
      },
    ],
  },
  {
    id: 'proj-shardkv',
    slug: 'shardkv-cache-engine',
    title: 'ShardKV Cache Engine',
    summary:
      'Consistent-hash distributed in-memory key-value cache with Raft-backed metadata coordination and sub-millisecond reads.',
    description:
      'A lightweight caching engine built to explore fault-tolerant partitioning, gossip-based health checks, and predictable eviction policies under skewed workloads.',
    thumbnail: projectImg2,
    gallery: [
      { url: projectImg2, alt: 'ShardKV cluster ring topology and latency histogram' },
      { url: projectImg1, alt: 'ShardKV cache hit ratio telemetry panel' },
    ],
    technologies: ['Rust', 'Tokio', 'gRPC', 'Redis Protocol', 'Prometheus'],
    category: 'Backend',
    status: 'Completed',
    featured: true,
    displayOrder: 2,
    publicationStatus: 'published',
    githubUrl: 'https://github.com',
    liveDemoUrl: 'https://example.com',
    updatedAt: '2026-10-04',
    problemStatement:
      'Single-node caches created hot-key bottlenecks and cold-start storms during horizontal scaling events.',
    solution:
      'Implemented virtual-node consistent hashing with TinyLFU admission control, asynchronous snapshot persistence, and automatic shard rebalancing.',
    features: [
      'RESP-compatible wire protocol for drop-in client testing',
      'Virtual-node consistent hashing minimizing key migration on scale-out',
      'Bounded TinyLFU eviction resisting one-hit-wonder scan pollution',
      'Prometheus metrics endpoint exposing p50/p95/p99 latency histograms',
    ],
    architecture: {
      summary:
        'Clients connect via a shard-aware router or directly to any node (which transparently forwards). Metadata topology is replicated using a lightweight consensus log.',
      layers: [
        { name: 'Protocol Layer', detail: 'Async Tokio TCP server • RESP subset' },
        { name: 'Routing Ring', detail: 'Consistent hashing with 128 virtual nodes/shard' },
        { name: 'Storage Engine', detail: 'Sharded DashMap + TinyLFU eviction' },
        { name: 'Observability', detail: 'Structured logs + Prometheus exporter' },
      ],
    },
    challenges: [
      {
        title: 'Tail latency from lock contention',
        detail:
          'Partitioned internal storage into 64 independent shards, eliminating global mutex stalls under 16-core load tests.',
      },
    ],
  },
  {
    id: 'proj-wasmbench',
    slug: 'wasmbench-profiler',
    title: 'WasmBench Profiler',
    summary:
      'Browser-native WebAssembly benchmarking workspace comparing cold-start, execution time, and memory footprints across toolchains.',
    description:
      'An interactive developer tool for running reproducible Wasm microbenchmarks locally in the browser with exportable JSON reports and regression diffs.',
    thumbnail: projectImg3,
    gallery: [
      { url: projectImg3, alt: 'WasmBench Profiler benchmark runner and comparison chart' },
      { url: projectImg2, alt: 'WasmBench memory allocation timeline' },
    ],
    technologies: ['React', 'TypeScript', 'WebAssembly', 'Vite', 'Tailwind CSS'],
    category: 'Frontend',
    status: 'In Progress',
    featured: true,
    displayOrder: 3,
    publicationStatus: 'published',
    githubUrl: 'https://github.com',
    liveDemoUrl: 'https://example.com',
    updatedAt: '2026-12-02',
    problemStatement:
      'Comparing WebAssembly builds across Rust, Go, and AssemblyScript required brittle shell scripts and lacked clean side-by-side visualizations.',
    solution:
      'Created an isolated Web Worker execution harness with warmup calibration, median/IQR statistics, and shareable comparison snapshots.',
    features: [
      'Isolated Web Worker runner preventing UI jank during heavy loops',
      'Cold-start vs. warm-run latency breakdown with IQR outlier detection',
      'Zero-backend privacy: compiled `.wasm` modules never leave the browser',
      'Side-by-side binary size and linear memory growth comparison',
    ],
    architecture: {
      summary:
        'All compilation metadata parsing and benchmark runs execute locally inside dedicated Web Workers, posting structured telemetry back to the React dashboard.',
      layers: [
        { name: 'UI Workspace', detail: 'React + Recharts comparison views' },
        { name: 'Worker Harness', detail: 'High-resolution performance.now() loop' },
        { name: 'Parser', detail: 'Wasm binary section inspector' },
        { name: 'Persistence', detail: 'IndexedDB snapshot history + JSON export' },
      ],
    },
    challenges: [
      {
        title: 'Timer precision throttling in browsers',
        detail:
          'Calibrated batch iteration counts automatically so each sample window exceeds browser timer jitter thresholds.',
      },
    ],
  },
  {
    id: 'proj-vectorrank',
    slug: 'vectorrank-hybrid-search',
    title: 'VectorRank Hybrid Search',
    summary:
      'Hybrid BM25 + dense vector retrieval engine combining lexical precision with semantic recall for technical documentation search.',
    description:
      'A search microservice exposing reciprocal rank fusion (RRF), incremental document chunking, and evaluation harnesses for precision@k tuning.',
    thumbnail: heroImg,
    gallery: [
      { url: heroImg, alt: 'VectorRank Hybrid Search evaluation and ranking interface' },
    ],
    technologies: ['Python', 'FastAPI', 'PostgreSQL', 'pgvector', 'React'],
    category: 'AI/ML',
    status: 'Completed',
    featured: false,
    displayOrder: 4,
    publicationStatus: 'draft',
    githubUrl: 'https://github.com',
    liveDemoUrl: '',
    updatedAt: '2026-10-29',
    problemStatement:
      'Pure vector search missed exact API identifiers and error codes, while pure keyword search struggled with conceptual developer questions.',
    solution:
      'Paired PostgreSQL full-text search (BM25-style ranking) with `pgvector` HNSW indexes and merged scores through configurable reciprocal rank fusion.',
    features: [
      'Incremental markdown/HTML chunker preserving heading hierarchy',
      'Tunable BM25 + semantic weight sliders with instant eval feedback',
      'Built-in MRR & NDCG@10 regression test suite',
    ],
    architecture: {
      summary:
        'A FastAPI service coordinates parallel lexical and vector queries inside PostgreSQL, merges results using RRF, and returns highlighted snippets.',
      layers: [
        { name: 'Indexing Worker', detail: 'Chunking pipeline + batch embeddings' },
        { name: 'Hybrid Store', detail: 'PostgreSQL tsvector + pgvector HNSW' },
        { name: 'Ranker API', detail: 'FastAPI reciprocal rank fusion' },
      ],
    },
    challenges: [
      {
        title: 'Balancing recall and query latency',
        detail:
          'Tuned HNSW `ef_search` parameters against an offline golden dataset to keep p95 latency under 45ms.',
      },
    ],
  },
];

export const projectCategories = ['All', 'Frontend', 'Backend', 'Full Stack', 'AI/ML', 'Other'];
