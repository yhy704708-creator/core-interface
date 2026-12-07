/* --- modules/app/26-research.js --- */
const CORE_SCIENCE_FIELDS = Object.freeze([
  {
    id: 'publishedResearch',
    en: 'Published Research',
    ar: 'الأبحاث العلمية المنشورة',
    descEn: 'Published scientific papers, studies, and reviews.',
    descAr: 'أوراق علمية ودراسات ومراجعات منشورة.',
  },
  {
    id: 'physics',
    en: 'Physics',
    ar: 'الفيزياء',
    descEn: 'Classical and modern physics, quantum mechanics, energy, and matter.',
    descAr: 'الفيزياء الكلاسيكية والحديثة والكم والطاقة والمادة.',
  },
  {
    id: 'chemistry',
    en: 'Chemistry',
    ar: 'الكيمياء',
    descEn: 'Elements, compounds, reactions, organic and inorganic chemistry.',
    descAr: 'العناصر والمركبات والتفاعلات والكيمياء العضوية وغير العضوية.',
  },
  {
    id: 'space',
    en: 'Space & Astronomy',
    ar: 'الفضاء والفلك',
    descEn: 'Planets, stars, galaxies, space missions, and discoveries.',
    descAr: 'الكواكب والنجوم والمجرات والمهام والاكتشافات الفضائية.',
  },
  {
    id: 'medicine',
    en: 'Medicine & Health',
    ar: 'الطب والصحة',
    descEn: 'Medical research, drugs, diseases, and health studies.',
    descAr: 'الأبحاث الطبية والأدوية والأمراض والدراسات الصحية.',
  },
  {
    id: 'computing',
    en: 'Computing & AI',
    ar: 'الحاسب والذكاء الاصطناعي',
    descEn: 'Algorithms, software, AI models, and information security.',
    descAr: 'الخوارزميات والبرمجيات ونماذج الذكاء الاصطناعي وأمن المعلومات.',
  },
  {
    id: 'engineering',
    en: 'Engineering & Technology',
    ar: 'الهندسة والتكنولوجيا',
    descEn: 'Robotics, electronics, energy, materials, and inventions.',
    descAr: 'الروبوتات والإلكترونيات والطاقة والمواد والاختراعات.',
  },
  {
    id: 'mathematics',
    en: 'Mathematics',
    ar: 'الرياضيات',
    descEn: 'Algebra, geometry, statistics, probability, and mathematical problems.',
    descAr: 'الجبر والهندسة والإحصاء والاحتمالات والمسائل الرياضية.',
  },
  {
    id: 'earth',
    en: 'Earth & Environment',
    ar: 'الأرض والبيئة',
    descEn: 'Climate, geology, oceans, earthquakes, and natural changes.',
    descAr: 'المناخ والجيولوجيا والمحيطات والزلازل والتغيرات الطبيعية.',
  },
  {
    id: 'life',
    en: 'Life Sciences',
    ar: 'علوم الحياة',
    descEn: 'Biology, cells, organisms, genetics, and evolution.',
    descAr: 'الأحياء والخلايا والكائنات الحية والجينات والتطور.',
  },
  {
    id: 'recent',
    en: 'Discoveries & Recent Research',
    ar: 'الاكتشافات والأبحاث الحديثة',
    descEn: 'Recent studies, discoveries, and newly published findings.',
    descAr: 'أبحاث حديثة واكتشافات ونتائج منشورة حديثًا.',
  },
  {
    id: 'openAccess',
    en: 'Open Access Research',
    ar: 'الأبحاث مفتوحة الوصول',
    descEn: 'Research whose full text is legally accessible when provided by the source.',
    descAr: 'أبحاث يمكن الوصول إلى نصها الكامل قانونيًا عندما يوفر المصدر ذلك.',
  },
  {
    id: 'datasets',
    en: 'Scientific Data',
    ar: 'البيانات العلمية',
    descEn: 'Open scientific datasets and structured research databases.',
    descAr: 'مجموعات بيانات وقواعد بيانات علمية مفتوحة.',
  },
  {
    id: 'books',
    en: 'Scientific Books & References',
    ar: 'الكتب والمراجع العلمية',
    descEn: 'Scientific books and free reference sources when available.',
    descAr: 'كتب ومراجع علمية ومصادر مجانية عند توفرها.',
  },
  {
    id: 'researchers',
    en: 'Researchers & Institutions',
    ar: 'الباحثون والمؤسسات',
    descEn: 'Researchers, universities, institutions, and their fields of work.',
    descAr: 'الباحثون والجامعات والمؤسسات ومجالات عملهم.',
  },
]);

const CORE_SCIENCE_TOOLS = Object.freeze([
  { id: 'paper', en: 'Research paper', ar: 'ورقة أو بحث علمي', defaultField: 'publishedResearch' },
  { id: 'study', en: 'Study', ar: 'دراسة', defaultField: 'publishedResearch' },
  { id: 'researcher', en: 'Researcher or author', ar: 'باحث أو مؤلف', defaultField: 'researchers' },
  {
    id: 'institution',
    en: 'University or institution',
    ar: 'جامعة أو مؤسسة',
    defaultField: 'researchers',
  },
  { id: 'discovery', en: 'Discovery', ar: 'اكتشاف', defaultField: 'recent' },
  { id: 'theory', en: 'Theory', ar: 'نظرية', defaultField: 'physics' },
  { id: 'book', en: 'Scientific book', ar: 'كتاب علمي', defaultField: 'books' },
  { id: 'patent', en: 'Patent', ar: 'براءة اختراع', defaultField: 'engineering' },
  { id: 'dataset', en: 'Dataset', ar: 'مجموعة بيانات', defaultField: 'datasets' },
  { id: 'openAccess', en: 'Open access', ar: 'وصول مفتوح', defaultField: 'openAccess' },
]);

const CORE_SCIENCE_PUB_TYPES = Object.freeze([
  { id: 'journal-article', en: 'Journal article', ar: 'مقال مجلة' },
  { id: 'conference-paper', en: 'Conference paper', ar: 'ورقة مؤتمر' },
  { id: 'review', en: 'Review', ar: 'مراجعة' },
  { id: 'thesis', en: 'Thesis', ar: 'رسالة جامعية' },
  { id: 'preprint', en: 'Preprint', ar: 'مسودة بحث' },
  { id: 'dataset', en: 'Dataset', ar: 'مجموعة بيانات' },
  { id: 'book', en: 'Book', ar: 'كتاب' },
]);

const CORE_SCIENCE_ACCESS_TYPES = Object.freeze([
  { id: 'full-text', en: 'Full text available', ar: 'النص الكامل متاح' },
  { id: 'abstract-only', en: 'Abstract only', ar: 'الملخص فقط' },
  { id: 'open-access', en: 'Open access', ar: 'وصول مفتوح' },
  { id: 'legal-full-text', en: 'Legal full text', ar: 'نص كامل قانوني' },
  { id: 'unknown', en: 'Unknown', ar: 'غير معروف' },
]);

const CORE_SCIENCE_SOURCES = (() => {
  const S = (spec) =>
    Object.freeze({
      id: spec.id,
      name: spec.name,
      category: spec.category,
      service: 'research',
      method: spec.method || 'GET',
      urlTemplate: spec.urlTemplate,
      responseFormat: spec.responseFormat || 'json',
      rateLimit: spec.rateLimit || 'public-respectful',
      requiresKey: Boolean(spec.requiresKey),
      requiresEmail: Boolean(spec.requiresEmail),
      supportsCors: spec.supportsCors ?? null,
      supportsAbstract: Boolean(spec.supportsAbstract),
      supportsFullText: Boolean(spec.supportsFullText),
      supportsAuthors: Boolean(spec.supportsAuthors),
      supportsDoi: Boolean(spec.supportsDoi),
      supportsFilters: Boolean(spec.supportsFilters),
      enabled: spec.enabled !== false,
      priority: spec.priority || 1,
      fallbackFor: spec.fallbackFor || null,
      lastChecked: spec.lastChecked || null,
      status: spec.status || 'registered',
    });

  // Canonical source definitions (defined once, referenced cleanly across categories)
  const catalog = {
    crossref: S({
      id: 'crossref',
      name: 'Crossref',
      category: 'publishedResearch',
      urlTemplate: 'https://api.crossref.org/works?query={q}&rows=10',
      rateLimit: 'polite-pool',
      supportsCors: true,
      supportsAbstract: true,
      supportsAuthors: true,
      supportsDoi: true,
      supportsFilters: true,
      priority: 1,
      status: 'wired-initial',
    }),
    europepmc: S({
      id: 'europepmc',
      name: 'Europe PMC',
      category: 'publishedResearch',
      urlTemplate:
        'https://www.ebi.ac.uk/europepmc/webservices/rest/search?query={q}&format=json&resultType=core&pageSize=10',
      supportsCors: true,
      supportsAbstract: true,
      supportsFullText: true,
      supportsAuthors: true,
      supportsDoi: true,
      supportsFilters: true,
      priority: 2,
      status: 'wired-initial',
    }),
    zenodo: S({
      id: 'zenodo',
      name: 'Zenodo',
      category: 'publishedResearch',
      urlTemplate: 'https://zenodo.org/api/records?q={q}&size=10',
      rateLimit: '60/min',
      supportsCors: true,
      supportsAbstract: true,
      supportsFullText: true,
      supportsAuthors: true,
      supportsDoi: true,
      supportsFilters: true,
      priority: 3,
      status: 'wired-initial',
    }),
    datacite: S({
      id: 'datacite',
      name: 'DataCite',
      category: 'publishedResearch',
      urlTemplate: 'https://api.datacite.org/dois?query={q}&page[size]=10',
      supportsCors: true,
      supportsAbstract: true,
      supportsAuthors: true,
      supportsDoi: true,
      supportsFilters: true,
      priority: 4,
      status: 'wired-initial',
    }),
    doaj: S({
      id: 'doaj',
      name: 'DOAJ',
      category: 'openAccess',
      urlTemplate: 'https://doaj.org/api/search/articles/{q}?pageSize=10',
      supportsCors: true,
      supportsAbstract: true,
      supportsFullText: true,
      supportsAuthors: true,
      supportsDoi: true,
      supportsFilters: true,
      priority: 5,
      fallbackFor: 'crossref',
      status: 'wired-initial',
    }),
    osfPreprints: S({
      id: 'osf-preprints',
      name: 'OSF Preprints',
      category: 'publishedResearch',
      urlTemplate: 'https://api.osf.io/v2/preprints/?filter[title]={q}',
      supportsAbstract: true,
      supportsAuthors: true,
      supportsDoi: true,
      priority: 6,
      fallbackFor: 'crossref',
      status: 'registered-next-phase',
    }),
    opencitations: S({
      id: 'opencitations',
      name: 'OpenCitations',
      category: 'publishedResearch',
      urlTemplate: 'https://opencitations.net/index/api/v2/citations/doi:{doi}',
      supportsDoi: true,
      priority: 7,
      fallbackFor: 'crossref',
      status: 'registered-next-phase',
    }),
    unpaywall: S({
      id: 'unpaywall',
      name: 'Unpaywall',
      category: 'openAccess',
      urlTemplate: 'https://api.unpaywall.org/v2/{doi}?email={configuredEmail}',
      requiresEmail: true,
      enabled: false,
      supportsFullText: true,
      supportsDoi: true,
      priority: 8,
      fallbackFor: 'doaj',
      status: 'requires-email-config',
    }),
    inspirehep: S({
      id: 'inspire-hep',
      name: 'INSPIRE-HEP',
      category: 'physics',
      urlTemplate: 'https://inspirehep.net/api/literature?q={q}&size=10',
      supportsCors: true,
      supportsAbstract: true,
      supportsFullText: true,
      supportsAuthors: true,
      supportsDoi: true,
      supportsFilters: true,
      priority: 1,
      status: 'wired-initial',
    }),
    wikidata: S({
      id: 'wikidata',
      name: 'Wikidata',
      category: 'general',
      urlTemplate:
        'https://www.wikidata.org/w/api.php?action=wbsearchentities&search={q}&language={lang}&format=json&origin=*',
      supportsCors: true,
      priority: 5,
      status: 'registered-next-phase',
    }),
    wikipedia: S({
      id: 'wikipedia',
      name: 'Wikipedia',
      category: 'general',
      urlTemplate:
        'https://{lang}.wikipedia.org/w/api.php?action=query&list=search&srsearch={q}&format=json&origin=*',
      supportsCors: true,
      priority: 6,
      status: 'registered-next-phase',
    }),
    pubchem: S({
      id: 'pubchem',
      name: 'PubChem',
      category: 'chemistry',
      urlTemplate:
        'https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/{q}/property/Title,MolecularFormula,MolecularWeight,IUPACName/JSON',
      rateLimit: '5/sec',
      supportsCors: true,
      priority: 1,
      status: 'registered-next-phase',
    }),
    chembl: S({
      id: 'chembl',
      name: 'ChEMBL',
      category: 'chemistry',
      urlTemplate: 'https://www.ebi.ac.uk/chembl/api/data/molecule/search.json?q={q}&limit=10',
      priority: 2,
      status: 'registered-next-phase',
    }),
    ebiOls: S({
      id: 'ebi-ols',
      name: 'EBI OLS / ChEBI',
      category: 'chemistry',
      urlTemplate: 'https://www.ebi.ac.uk/ols4/api/search?q={q}&ontology=chebi',
      priority: 3,
      status: 'registered-next-phase',
    }),
    pubchemPeriodic: S({
      id: 'pubchem-periodic',
      name: 'PubChem Periodic Table',
      category: 'chemistry',
      urlTemplate: 'https://pubchem.ncbi.nlm.nih.gov/rest/pug/periodictable/JSON',
      priority: 5,
      fallbackFor: 'pubchem',
      status: 'registered-next-phase',
    }),
    nasaImages: S({
      id: 'nasa-images',
      name: 'NASA Images',
      category: 'space',
      urlTemplate: 'https://images-api.nasa.gov/search?q={q}&media_type=image',
      supportsCors: true,
      supportsAbstract: true,
      priority: 1,
      status: 'wired-initial',
    }),
    jplSsd: S({
      id: 'jpl-ssd',
      name: 'JPL SSD',
      category: 'space',
      urlTemplate: 'https://ssd-api.jpl.nasa.gov/sbdb.api?sstr={q}',
      priority: 2,
      status: 'registered-next-phase',
    }),
    simbadTap: S({
      id: 'simbad-tap',
      name: 'SIMBAD TAP',
      category: 'space',
      urlTemplate: 'https://simbad.cds.unistra.fr/simbad/sim-tap/sync',
      priority: 3,
      status: 'registered-next-phase',
    }),
    solarSystemOpenData: S({
      id: 'solar-system-opendata',
      name: 'Solar System OpenData',
      category: 'space',
      urlTemplate: 'https://api.le-systeme-solaire.net/rest/bodies/',
      priority: 4,
      status: 'registered-next-phase',
    }),
    noaaSwpc: S({
      id: 'noaa-swpc',
      name: 'NOAA SWPC',
      category: 'space',
      urlTemplate: 'https://services.swpc.noaa.gov/products/alerts.json',
      priority: 5,
      fallbackFor: 'nasa-images',
      status: 'registered-next-phase',
    }),
    nasaCmr: S({
      id: 'nasa-cmr',
      name: 'NASA CMR',
      category: 'datasets',
      urlTemplate:
        'https://cmr.earthdata.nasa.gov/search/collections.json?keyword={q}&page_size=10',
      supportsAbstract: true,
      priority: 3,
      status: 'registered-next-phase',
    }),
    nasaEonet: S({
      id: 'nasa-eonet',
      name: 'NASA EONET',
      category: 'earth',
      urlTemplate: 'https://eonet.gsfc.nasa.gov/api/v3/events?limit=10&status=open',
      supportsCors: true,
      priority: 3,
      status: 'registered-next-phase',
    }),
    pubmed: S({
      id: 'pubmed',
      name: 'PubMed',
      category: 'medicine',
      urlTemplate:
        'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&retmode=json&term={q}',
      rateLimit: '3/sec without key',
      supportsAuthors: true,
      supportsDoi: true,
      priority: 2,
      status: 'registered-next-phase',
    }),
    clinicaltrials: S({
      id: 'clinicaltrials',
      name: 'ClinicalTrials.gov',
      category: 'medicine',
      urlTemplate: 'https://clinicaltrials.gov/api/v2/studies?query.term={q}&pageSize=10',
      supportsCors: true,
      supportsAbstract: true,
      priority: 3,
      status: 'wired-initial',
    }),
    openfda: S({
      id: 'openfda',
      name: 'openFDA',
      category: 'medicine',
      urlTemplate: 'https://api.fda.gov/drug/label.json?search={q}&limit=8',
      rateLimit: '40/min without key',
      supportsCors: true,
      priority: 4,
      status: 'registered-next-phase',
    }),
    rxnav: S({
      id: 'rxnav',
      name: 'RxNav',
      category: 'medicine',
      urlTemplate: 'https://rxnav.nlm.nih.gov/REST/drugs.json?name={q}',
      priority: 5,
      fallbackFor: 'openfda',
      status: 'registered-next-phase',
    }),
    mesh: S({
      id: 'mesh',
      name: 'MeSH',
      category: 'medicine',
      urlTemplate: 'https://id.nlm.nih.gov/mesh/lookup/descriptor?label={q}&match=contains',
      priority: 6,
      fallbackFor: 'pubmed',
      status: 'registered-next-phase',
    }),
    openTargets: S({
      id: 'open-targets',
      name: 'Open Targets',
      category: 'medicine',
      method: 'POST',
      urlTemplate: 'https://api.platform.opentargets.org/api/v4/graphql',
      priority: 7,
      fallbackFor: 'europepmc',
      status: 'registered-next-phase',
    }),
    dblp: S({
      id: 'dblp',
      name: 'DBLP',
      category: 'computing',
      urlTemplate: 'https://dblp.org/search/publ/api?q={q}&format=json&h=10',
      supportsCors: true,
      supportsAuthors: true,
      supportsDoi: true,
      priority: 1,
      status: 'wired-initial',
    }),
    huggingface: S({
      id: 'huggingface',
      name: 'Hugging Face',
      category: 'computing',
      urlTemplate: 'https://huggingface.co/api/models?search={q}&limit=10',
      priority: 2,
      status: 'registered-next-phase',
    }),
    huggingfacePapers: S({
      id: 'huggingface-daily-papers',
      name: 'Hugging Face Daily Papers',
      category: 'recent',
      urlTemplate: 'https://huggingface.co/api/daily_papers',
      supportsAbstract: true,
      supportsAuthors: true,
      priority: 3,
      status: 'registered-next-phase',
    }),
    huggingfaceDatasets: S({
      id: 'huggingface-datasets',
      name: 'Hugging Face Datasets',
      category: 'datasets',
      urlTemplate: 'https://huggingface.co/api/datasets?search={q}&limit=10',
      priority: 7,
      fallbackFor: 'zenodo',
      status: 'registered-next-phase',
    }),
    githubSearch: S({
      id: 'github-search',
      name: 'GitHub Search',
      category: 'computing',
      urlTemplate: 'https://api.github.com/search/repositories?q={q}&per_page=10',
      rateLimit: '10/min unauthenticated',
      supportsCors: true,
      priority: 4,
      status: 'registered-next-phase',
    }),
    osvDev: S({
      id: 'osv-dev',
      name: 'OSV.dev',
      category: 'computing',
      method: 'POST',
      urlTemplate: 'https://api.osv.dev/v1/query',
      priority: 5,
      fallbackFor: 'github-search',
      status: 'registered-next-phase',
    }),
    npmRegistry: S({
      id: 'npm-registry',
      name: 'npm Registry',
      category: 'computing',
      urlTemplate: 'https://registry.npmjs.org/-/v1/search?text={q}&size=10',
      priority: 6,
      fallbackFor: 'github-search',
      status: 'registered-next-phase',
    }),
    worldBank: S({
      id: 'world-bank',
      name: 'World Bank',
      category: 'engineering',
      urlTemplate: 'https://api.worldbank.org/v2/indicator?format=json&per_page=10',
      priority: 5,
      status: 'registered-next-phase',
    }),
    oeis: S({
      id: 'oeis',
      name: 'OEIS',
      category: 'mathematics',
      urlTemplate: 'https://oeis.org/search?q={q}&fmt=json',
      priority: 1,
      status: 'registered-next-phase',
    }),
    usgsQuakes: S({
      id: 'usgs-earthquakes',
      name: 'USGS Earthquakes',
      category: 'earth',
      urlTemplate: 'https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&limit=10',
      supportsCors: true,
      priority: 1,
      status: 'registered-next-phase',
    }),
    openMeteo: S({
      id: 'open-meteo',
      name: 'Open-Meteo',
      category: 'earth',
      urlTemplate: 'https://api.open-meteo.com/v1/forecast',
      supportsCors: true,
      priority: 2,
      status: 'registered-next-phase',
    }),
    macrostrat: S({
      id: 'macrostrat',
      name: 'Macrostrat',
      category: 'earth',
      urlTemplate: 'https://macrostrat.org/api/v2/defs/strat_names?strat_name_like={q}',
      priority: 4,
      status: 'registered-next-phase',
    }),
    emsc: S({
      id: 'emsc',
      name: 'EMSC',
      category: 'earth',
      urlTemplate: 'https://www.seismicportal.eu/fdsnws/event/1/query?format=json&limit=10',
      priority: 5,
      fallbackFor: 'usgs-earthquakes',
      status: 'registered-next-phase',
    }),
    noaaTides: S({
      id: 'noaa-tides',
      name: 'NOAA Tides',
      category: 'earth',
      urlTemplate: 'https://api.tidesandcurrents.noaa.gov/mdapi/prod/webapi/stations.json',
      priority: 6,
      fallbackFor: 'open-meteo',
      status: 'registered-next-phase',
    }),
    uniprot: S({
      id: 'uniprot',
      name: 'UniProt',
      category: 'life',
      urlTemplate: 'https://rest.uniprot.org/uniprotkb/search?query={q}&format=json&size=10',
      supportsCors: true,
      priority: 1,
      status: 'registered-next-phase',
    }),
    gbif: S({
      id: 'gbif',
      name: 'GBIF',
      category: 'life',
      urlTemplate: 'https://api.gbif.org/v1/species/search?q={q}&limit=10',
      supportsCors: true,
      priority: 2,
      status: 'registered-next-phase',
    }),
    ensembl: S({
      id: 'ensembl',
      name: 'Ensembl',
      category: 'life',
      urlTemplate: 'https://rest.ensembl.org/xrefs/name/human/{q}?content-type=application/json',
      priority: 3,
      status: 'registered-next-phase',
    }),
    inaturalist: S({
      id: 'inaturalist',
      name: 'iNaturalist',
      category: 'life',
      urlTemplate: 'https://api.inaturalist.org/v1/taxa?q={q}&per_page=10',
      supportsCors: true,
      priority: 4,
      status: 'registered-next-phase',
    }),
    obis: S({
      id: 'obis',
      name: 'OBIS',
      category: 'life',
      urlTemplate: 'https://api.obis.org/v3/taxon/{q}',
      priority: 5,
      fallbackFor: 'gbif',
      status: 'registered-next-phase',
    }),
    rcsbPdb: S({
      id: 'rcsb-pdb',
      name: 'RCSB PDB',
      category: 'life',
      method: 'POST',
      urlTemplate: 'https://search.rcsb.org/rcsbsearch/v2/query',
      priority: 6,
      fallbackFor: 'uniprot',
      status: 'registered-next-phase',
    }),
    alphafold: S({
      id: 'alphafold-db',
      name: 'AlphaFold DB',
      category: 'life',
      urlTemplate: 'https://alphafold.ebi.ac.uk/api/prediction/{id}',
      priority: 7,
      fallbackFor: 'uniprot',
      status: 'registered-next-phase',
    }),
    reactome: S({
      id: 'reactome',
      name: 'Reactome',
      category: 'life',
      urlTemplate: 'https://reactome.org/ContentService/search/query?query={q}',
      priority: 8,
      fallbackFor: 'uniprot',
      status: 'registered-next-phase',
    }),
    mygene: S({
      id: 'mygene',
      name: 'MyGene.info',
      category: 'life',
      urlTemplate: 'https://mygene.info/v3/query?q={q}&size=10',
      priority: 9,
      fallbackFor: 'ensembl',
      status: 'registered-next-phase',
    }),
    harvardDataverse: S({
      id: 'harvard-dataverse',
      name: 'Harvard Dataverse',
      category: 'datasets',
      urlTemplate: 'https://dataverse.harvard.edu/api/search?q={q}&type=dataset&per_page=10',
      supportsCors: true,
      supportsAbstract: true,
      supportsAuthors: true,
      supportsDoi: true,
      priority: 1,
      status: 'wired-initial',
    }),
    figshare: S({
      id: 'figshare',
      name: 'Figshare',
      category: 'datasets',
      method: 'POST',
      urlTemplate: 'https://api.figshare.com/v2/articles/search',
      supportsAbstract: true,
      supportsDoi: true,
      priority: 5,
      fallbackFor: 'zenodo',
      status: 'registered-next-phase',
    }),
    datagovCkan: S({
      id: 'datagov-ckan',
      name: 'Data.gov CKAN',
      category: 'datasets',
      urlTemplate: 'https://catalog.data.gov/api/3/action/package_search?q={q}&rows=10',
      supportsAbstract: true,
      priority: 6,
      fallbackFor: 'harvard-dataverse',
      status: 'registered-next-phase',
    }),
    eurostat: S({
      id: 'eurostat',
      name: 'Eurostat',
      category: 'datasets',
      urlTemplate: 'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/',
      priority: 8,
      fallbackFor: 'harvard-dataverse',
      status: 'registered-next-phase',
    }),
    openLibrary: S({
      id: 'open-library',
      name: 'Open Library',
      category: 'books',
      urlTemplate: 'https://openlibrary.org/search.json?q={q}&limit=10',
      supportsCors: true,
      supportsAuthors: true,
      priority: 1,
      status: 'wired-initial',
    }),
    internetArchive: S({
      id: 'internet-archive',
      name: 'Internet Archive',
      category: 'books',
      urlTemplate:
        'https://archive.org/advancedsearch.php?q={q}&fl[]=identifier,title,creator,year,description&rows=10&output=json',
      supportsCors: true,
      supportsAbstract: true,
      supportsAuthors: true,
      priority: 2,
      status: 'registered-next-phase',
    }),
    gutendex: S({
      id: 'gutendex',
      name: 'Gutendex',
      category: 'books',
      urlTemplate: 'https://gutendex.com/books?search={q}',
      supportsCors: true,
      supportsFullText: true,
      supportsAuthors: true,
      priority: 3,
      status: 'registered-next-phase',
    }),
    orcid: S({
      id: 'orcid',
      name: 'ORCID',
      category: 'researchers',
      urlTemplate: 'https://pub.orcid.org/v3.0/expanded-search/?q={q}&rows=10',
      supportsCors: true,
      supportsAuthors: true,
      priority: 1,
      status: 'wired-initial',
    }),
    inspireAuthors: S({
      id: 'inspire-hep-authors',
      name: 'INSPIRE-HEP Authors',
      category: 'researchers',
      urlTemplate: 'https://inspirehep.net/api/authors?q={q}&size=10',
      supportsCors: true,
      supportsAuthors: true,
      priority: 2,
      status: 'registered-next-phase',
    }),
    dblpAuthors: S({
      id: 'dblp-authors',
      name: 'DBLP Author Search',
      category: 'researchers',
      urlTemplate: 'https://dblp.org/search/author/api?q={q}&format=json&h=10',
      supportsCors: true,
      supportsAuthors: true,
      priority: 3,
      status: 'registered-next-phase',
    }),
    ror: S({
      id: 'ror',
      name: 'ROR',
      category: 'institutions',
      urlTemplate: 'https://api.ror.org/organizations?query={q}',
      supportsCors: true,
      priority: 1,
      status: 'wired-initial',
    }),
    inspireInstitutions: S({
      id: 'inspire-hep-institutions',
      name: 'INSPIRE-HEP Institutions',
      category: 'institutions',
      urlTemplate: 'https://inspirehep.net/api/institutions?q={q}&size=10',
      supportsCors: true,
      priority: 2,
      status: 'registered-next-phase',
    }),
    wikimediaCommons: S({
      id: 'wikimedia-commons',
      name: 'Wikimedia Commons',
      category: 'relatedMedia',
      urlTemplate:
        'https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch={q}&srnamespace=6&format=json&origin=*',
      supportsCors: true,
      priority: 1,
      status: 'registered-next-phase',
    }),
  };

  return Object.freeze({
    catalog: Object.freeze(catalog),
    publishedResearch: Object.freeze([
      catalog.crossref,
      catalog.europepmc,
      catalog.zenodo,
      catalog.datacite,
      catalog.doaj,
      catalog.osfPreprints,
      catalog.opencitations,
      catalog.unpaywall,
    ]),
    physics: Object.freeze([
      catalog.inspirehep,
      catalog.crossref,
      catalog.doaj,
      catalog.zenodo,
      catalog.wikidata,
      catalog.wikipedia,
    ]),
    chemistry: Object.freeze([
      catalog.pubchem,
      catalog.chembl,
      catalog.ebiOls,
      catalog.doaj,
      catalog.pubchemPeriodic,
      catalog.europepmc,
      catalog.wikidata,
    ]),
    space: Object.freeze([
      catalog.nasaImages,
      catalog.jplSsd,
      catalog.simbadTap,
      catalog.solarSystemOpenData,
      catalog.noaaSwpc,
      catalog.nasaCmr,
      catalog.nasaEonet,
    ]),
    medicine: Object.freeze([
      catalog.europepmc,
      catalog.pubmed,
      catalog.clinicaltrials,
      catalog.openfda,
      catalog.rxnav,
      catalog.mesh,
      catalog.openTargets,
    ]),
    computing: Object.freeze([
      catalog.dblp,
      catalog.huggingface,
      catalog.crossref,
      catalog.githubSearch,
      catalog.osvDev,
      catalog.npmRegistry,
    ]),
    engineering: Object.freeze([
      catalog.crossref,
      catalog.doaj,
      catalog.zenodo,
      catalog.wikidata,
      catalog.worldBank,
      catalog.huggingface,
    ]),
    mathematics: Object.freeze([
      catalog.oeis,
      catalog.crossref,
      catalog.doaj,
      catalog.zenodo,
      catalog.wikipedia,
      catalog.wikidata,
    ]),
    earth: Object.freeze([
      catalog.usgsQuakes,
      catalog.openMeteo,
      catalog.nasaEonet,
      catalog.macrostrat,
      catalog.emsc,
      catalog.noaaTides,
      catalog.worldBank,
      catalog.gbif,
    ]),
    life: Object.freeze([
      catalog.uniprot,
      catalog.gbif,
      catalog.ensembl,
      catalog.inaturalist,
      catalog.obis,
      catalog.rcsbPdb,
      catalog.alphafold,
      catalog.reactome,
      catalog.mygene,
    ]),
    recent: Object.freeze([
      catalog.crossref,
      catalog.europepmc,
      catalog.huggingfacePapers,
      catalog.zenodo,
      catalog.nasaImages,
    ]),
    openAccess: Object.freeze([
      catalog.doaj,
      catalog.europepmc,
      catalog.unpaywall,
      catalog.zenodo,
      catalog.osfPreprints,
    ]),
    datasets: Object.freeze([
      catalog.harvardDataverse,
      catalog.zenodo,
      catalog.nasaCmr,
      catalog.datacite,
      catalog.figshare,
      catalog.datagovCkan,
      catalog.huggingfaceDatasets,
      catalog.eurostat,
      catalog.worldBank,
    ]),
    books: Object.freeze([catalog.openLibrary, catalog.internetArchive, catalog.gutendex]),
    researchers: Object.freeze([
      catalog.orcid,
      catalog.inspireAuthors,
      catalog.dblpAuthors,
      catalog.wikidata,
      catalog.crossref,
    ]),
    institutions: Object.freeze([catalog.ror, catalog.inspireInstitutions, catalog.wikidata]),
    relatedMedia: Object.freeze({
      images: Object.freeze([
        catalog.wikimediaCommons,
        catalog.nasaImages,
        catalog.inaturalist,
        catalog.gbif,
        catalog.pubchem,
      ]),
      videos: Object.freeze([
        catalog.internetArchive,
        catalog.wikimediaCommons,
        catalog.nasaImages,
      ]),
      books: Object.freeze([catalog.openLibrary, catalog.internetArchive, catalog.gutendex]),
    }),
  });
})();

const Research11 = (() => {
  const E = (s) =>
    String(s ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const stripHtml = (s) =>
    String(s || '')
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  const safeHttp = (raw) =>
    typeof CORE_SERVICE_ADAPTERS !== 'undefined' && CORE_SERVICE_ADAPTERS.isSafePublicHttpUrl
      ? CORE_SERVICE_ADAPTERS.isSafePublicHttpUrl(raw)
      : /^https?:\/\/[^/\s]+\.[^/\s]+/i.test(String(raw || '').trim())
        ? String(raw).trim()
        : '';

  function normalizeScienceItem(raw = {}) {
    const title = stripHtml(raw.title);
    const sourceName = String(raw.sourceName || '').trim();
    const originalUrl = safeHttp(raw.originalUrl);
    if (!title || !sourceName || !originalUrl) return null;

    const authors = (Array.isArray(raw.authors) ? raw.authors : [])
      .map((a) =>
        stripHtml(
          typeof a === 'string' ? a : a?.name || [a?.given, a?.family].filter(Boolean).join(' '),
        ),
      )
      .filter(Boolean);
    const abstractText = stripHtml(raw.abstract);
    const yearNum = Number(raw.year);
    const year = Number.isInteger(yearNum) && yearNum >= 1400 && yearNum <= 2100 ? yearNum : null;
    const fullTextUrl = safeHttp(raw.fullTextUrl);
    const doiClean = String(raw.doi || '')
      .replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, '')
      .trim();
    const doi = /^10\.\d{4,9}\/\S+$/.test(doiClean) ? doiClean : '';
    const openAccess = Boolean(raw.openAccess);
    let accessType = String(raw.accessType || '').trim();
    if (!accessType) {
      if (fullTextUrl && openAccess) accessType = 'open-access';
      else if (fullTextUrl) accessType = 'legal-full-text';
      else if (abstractText) accessType = 'abstract-only';
      else accessType = 'unknown';
    }
    const citationCount =
      Number.isFinite(Number(raw.citationCount)) &&
      raw.citationCount !== null &&
      raw.citationCount !== ''
        ? Number(raw.citationCount)
        : null;
    const item = {
      id: String(raw.id || 'rs_' + (doi || originalUrl).replace(/[^a-z0-9]/gi, '').slice(-18)),
      title,
      authors,
      abstract: abstractText,
      publishedAt: raw.publishedAt ? String(raw.publishedAt).trim() : null,
      year,
      venue: stripHtml(raw.venue),
      publisher: stripHtml(raw.publisher),
      institution: stripHtml(raw.institution),
      type: String(raw.type || '').trim(),
      language: String(raw.language || '').trim(),
      doi,
      sourceId: String(raw.sourceId || sourceName.toLowerCase().replace(/\s+/g, '-')),
      sourceName,
      originalUrl,
      fullTextUrl,
      openAccess,
      accessType,
      citationCount,
      fields: Array.isArray(raw.fields) ? raw.fields.filter(Boolean) : [],
      thumbnail: safeHttp(raw.thumbnail) || null,
      verifiedFields: [],
    };
    for (const k of [
      'title',
      'authors',
      'abstract',
      'publishedAt',
      'year',
      'venue',
      'publisher',
      'institution',
      'type',
      'language',
      'doi',
      'fullTextUrl',
      'citationCount',
    ]) {
      const v = item[k];
      if ((Array.isArray(v) && v.length) || (typeof v === 'string' && v) || typeof v === 'number')
        item.verifiedFields.push(k);
    }
    return item;
  }

  /* ---------- Scientific Intent Classifier for All Page (Section 16) ---------- */
  function classifyScientificQuery(rawQuery) {
    const q = String(rawQuery || '').trim();
    if (!q || q.length < 3)
      return { isScientific: false, field: 'publishedResearch', confidence: 0 };
    const arSci =
      /(?:بحث\s+علمي|أبحاث\s+علمية|ابحاث\s+علميه|ورق[ةه]\s+(?:علمي[ةه]|عن|بحثي[ةه])|دراس[ةه]\s+(?:علمي[ةه]|طبي[ةه]|سريري[ةه]|عن)|تجرب[ةه]\s+سريري[ةه]|تحليل\s+كيميائي|نظري[ةه]\s+فيزيائي[ةه]|مجموع[ةه]\s+بيانات|الفيزياء\s+الكمي|علم\s+الفلك|اكتشاف\s+علمي|الذكاء\s+الاصطناعي\s+على\s+اكتشاف|بحث\s+عن\s+(?:الكواكب|المناخ|الجينات|الخلايا|الأدوية|الادويه|الفضاء|الفيزياء|الكيمياء))/i;
    const enSci =
      /\b(?:scientific\s+paper|research\s+(?:paper|study|article)|academic\s+paper|peer[- ]reviewed|medical\s+study|clinical\s+trial|physics\s+research|chemistry\s+study|ai\s+paper|machine\s+learning\s+paper|preprint|doi\s*:?\s*10\.|dataset\s+(?:on|for|about|of)|open\s+access\s+(?:paper|research)|arxiv|pubmed|crossref|genomics|astrophysics|quantum\s+mechanics\s+paper)\b/i;
    const mixedDataset = /\bdataset\b.*[\u0600-\u06ff]|[\u0600-\u06ff].*\bdataset\b/i;
    const hit = arSci.test(q) || enSci.test(q) || mixedDataset.test(q);
    if (!hit) return { isScientific: false, field: 'publishedResearch', confidence: 0 };

    let field = 'publishedResearch';
    if (/فيزياء|كمي|نظرية فيزيائية|physics|quantum/i.test(q)) field = 'physics';
    else if (/كيمي|جزيئ|chemistry|chemical|molecule/i.test(q)) field = 'chemistry';
    else if (/فضاء|كواكب|فلك|نجوم|astronomy|space|planet|astrophysics/i.test(q)) field = 'space';
    else if (/طب|سريري|أدوية|ادويه|مرض|medical|clinical|drug|health/i.test(q)) field = 'medicine';
    else if (/ذكاء اصطناعي|تعلم آلي|خوارزم|ai paper|machine learning|computing/i.test(q))
      field = 'computing';
    else if (/مناخ|زلزال|جيولوج|climate|earthquake|earth/i.test(q)) field = 'earth';
    else if (/dataset|مجموعة بيانات|بيانات علمية/i.test(q)) field = 'datasets';
    else if (/جين|خلي|أحياء|biology|genetics|protein/i.test(q)) field = 'life';
    return { isScientific: true, field, confidence: 0.9 };
  }

  /* ---------- Source Parsers (STRICT: only real fields from response) ---------- */
  function _parseCrossref(d, field) {
    const arr = Array.isArray(d?.message?.items) ? d.message.items : [];
    return arr
      .map((it) => {
        const yr =
          it?.published?.['date-parts']?.[0]?.[0] || it?.issued?.['date-parts']?.[0]?.[0] || null;
        const fullDate = it?.published?.['date-parts']?.[0]?.join('-') || null;
        const pdfLink = Array.isArray(it?.link)
          ? it.link.find((l) => /pdf/i.test(l['content-type'] || '') && safeHttp(l.URL))?.URL || ''
          : '';
        return normalizeScienceItem({
          id: it.DOI ? 'cr_' + it.DOI : '',
          title: Array.isArray(it.title) ? it.title[0] : it.title,
          authors: (it.author || []).map((a) => [a.given, a.family].filter(Boolean).join(' ')),
          abstract: it.abstract || '',
          publishedAt: fullDate,
          year: yr,
          venue: Array.isArray(it['container-title']) ? it['container-title'][0] : '',
          publisher: it.publisher || '',
          type: it.type || 'journal-article',
          language: it.language || '',
          doi: it.DOI || '',
          sourceId: 'crossref',
          sourceName: 'Crossref',
          originalUrl: it.URL || (it.DOI ? 'https://doi.org/' + it.DOI : ''),
          fullTextUrl: pdfLink,
          openAccess: Boolean(pdfLink),
          citationCount: it['is-referenced-by-count'] ?? null,
          fields: [field],
        });
      })
      .filter(Boolean);
  }

  function _parseEuropePMC(d, field) {
    const arr = Array.isArray(d?.resultList?.result) ? d.resultList.result : [];
    return arr
      .map((it) => {
        const oa = String(it.isOpenAccess || '').toUpperCase() === 'Y';
        const ft = Array.isArray(it.fullTextUrlList?.fullTextUrl)
          ? it.fullTextUrlList.fullTextUrl.find((x) => safeHttp(x.url))?.url || ''
          : '';
        const orig = it.doi
          ? 'https://doi.org/' + it.doi
          : it.id
            ? `https://europepmc.org/article/${encodeURIComponent(it.source || 'MED')}/${encodeURIComponent(it.id)}`
            : '';
        return normalizeScienceItem({
          id: it.id ? 'epmc_' + it.id : '',
          title: it.title || '',
          authors: it.authorString ? it.authorString.split(/,\s*/) : [],
          abstract: it.abstractText || '',
          publishedAt: it.firstPublicationDate || null,
          year: it.pubYear ? Number(it.pubYear) : null,
          venue: it.journalTitle || '',
          publisher: it.publisherName || '',
          type: it.pubType || 'journal-article',
          language: it.language || '',
          doi: it.doi || '',
          sourceId: 'europepmc',
          sourceName: 'Europe PMC',
          originalUrl: orig,
          fullTextUrl: ft,
          openAccess: oa,
          citationCount: it.citedByCount ?? null,
          fields: [field],
        });
      })
      .filter(Boolean);
  }

  function _parseDOAJ(d, field) {
    const arr = Array.isArray(d?.results) ? d.results : [];
    return arr
      .map((it) => {
        const b = it?.bibjson || {};
        const doiObj = (b.identifier || []).find((x) => x.type === 'doi');
        const ftObj = (b.link || []).find((x) => x.type === 'fulltext' && safeHttp(x.url));
        const orig = ftObj?.url || (doiObj?.id ? 'https://doi.org/' + doiObj.id : '');
        return normalizeScienceItem({
          id: it.id ? 'doaj_' + it.id : '',
          title: b.title || '',
          authors: (b.author || []).map((a) => a.name).filter(Boolean),
          abstract: b.abstract || '',
          year: b.year ? Number(b.year) : null,
          venue: b.journal?.title || '',
          publisher: b.journal?.publisher || '',
          type: 'journal-article',
          language: Array.isArray(b.journal?.language) ? b.journal.language[0] : '',
          doi: doiObj?.id || '',
          sourceId: 'doaj',
          sourceName: 'DOAJ',
          originalUrl: orig,
          fullTextUrl: ftObj?.url || '',
          openAccess: true,
          accessType: ftObj?.url ? 'open-access' : 'abstract-only',
          fields: [field],
        });
      })
      .filter(Boolean);
  }

  function _parseZenodo(d, field) {
    const arr = Array.isArray(d?.hits?.hits) ? d.hits.hits : [];
    return arr
      .map((it) => {
        const m = it?.metadata || {};
        const oa = m.access_right === 'open';
        return normalizeScienceItem({
          id: it.id ? 'zen_' + it.id : '',
          title: m.title || '',
          authors: (m.creators || []).map((c) => c.name).filter(Boolean),
          abstract: m.description || '',
          publishedAt: m.publication_date || null,
          year: m.publication_date ? Number(String(m.publication_date).slice(0, 4)) : null,
          venue: m.journal?.title || '',
          publisher: 'Zenodo',
          type: m.resource_type?.type || 'dataset',
          language: m.language || '',
          doi: it.doi || m.doi || '',
          sourceId: 'zenodo',
          sourceName: 'Zenodo',
          originalUrl: it.links?.self_html || (it.doi ? 'https://doi.org/' + it.doi : ''),
          fullTextUrl: oa ? it.links?.self_html || '' : '',
          openAccess: oa,
          fields: [field],
        });
      })
      .filter(Boolean);
  }

  function _parseDataCite(d, field) {
    const arr = Array.isArray(d?.data) ? d.data : [];
    return arr
      .map((it) => {
        const a = it?.attributes || {};
        return normalizeScienceItem({
          id: a.doi ? 'dc_' + a.doi : '',
          title: a.titles?.[0]?.title || '',
          authors: (a.creators || []).map((c) => c.name).filter(Boolean),
          abstract: a.descriptions?.[0]?.description || '',
          year: a.publicationYear ? Number(a.publicationYear) : null,
          publisher: a.publisher || '',
          type: a.types?.resourceTypeGeneral?.toLowerCase() || 'dataset',
          language: a.language || '',
          doi: a.doi || '',
          sourceId: 'datacite',
          sourceName: 'DataCite',
          originalUrl: a.url || (a.doi ? 'https://doi.org/' + a.doi : ''),
          citationCount: a.citationCount ?? null,
          fields: [field],
        });
      })
      .filter(Boolean);
  }

  function _parseDBLP(d, field) {
    const arr = Array.isArray(d?.result?.hits?.hit) ? d.result.hits.hit : [];
    return arr
      .map((it) => {
        const info = it?.info || {};
        const auth = info.authors?.author;
        const authors = Array.isArray(auth)
          ? auth.map((a) => a.text || a)
          : auth
            ? [auth.text || auth]
            : [];
        return normalizeScienceItem({
          id: it['@id'] ? 'dblp_' + it['@id'] : '',
          title: info.title || '',
          authors,
          year: info.year ? Number(info.year) : null,
          venue: info.venue || '',
          type: /conference/i.test(info.type || '') ? 'conference-paper' : 'journal-article',
          doi: info.doi || '',
          sourceId: 'dblp',
          sourceName: 'DBLP',
          originalUrl: info.ee || info.url || '',
          fields: [field],
        });
      })
      .filter(Boolean);
  }

  function _parseOpenLibrary(d, field) {
    const arr = Array.isArray(d?.docs) ? d.docs : [];
    return arr
      .map((it) =>
        normalizeScienceItem({
          id: it.key ? 'ol_' + it.key.replace(/\W+/g, '_') : '',
          title: it.title || '',
          authors: Array.isArray(it.author_name) ? it.author_name : [],
          year: it.first_publish_year ? Number(it.first_publish_year) : null,
          publisher: Array.isArray(it.publisher) ? it.publisher[0] : '',
          type: 'book',
          language: Array.isArray(it.language) ? it.language[0] : '',
          sourceId: 'open-library',
          sourceName: 'Open Library',
          originalUrl: it.key ? 'https://openlibrary.org' + it.key : '',
          openAccess: Boolean(it.ebook_access === 'public'),
          fields: [field],
        }),
      )
      .filter(Boolean);
  }

  function _parseDataverse(d, field) {
    const arr = Array.isArray(d?.data?.items) ? d.data.items : [];
    return arr
      .map((it) =>
        normalizeScienceItem({
          id: it.global_id ? 'dv_' + it.global_id : '',
          title: it.name || '',
          authors: Array.isArray(it.authors) ? it.authors : [],
          abstract: it.description || '',
          publishedAt: it.published_at || null,
          year: it.published_at ? Number(String(it.published_at).slice(0, 4)) : null,
          publisher: it.name_of_dataverse || 'Harvard Dataverse',
          type: 'dataset',
          doi: /^doi:/i.test(it.global_id || '') ? it.global_id.replace(/^doi:/i, '') : '',
          sourceId: 'harvard-dataverse',
          sourceName: 'Harvard Dataverse',
          originalUrl: it.url || '',
          openAccess: true,
          fields: [field],
        }),
      )
      .filter(Boolean);
  }

  function _parseORCID(d, field) {
    const arr = Array.isArray(d?.['expanded-result']) ? d['expanded-result'] : [];
    return arr
      .map((it) => {
        const name =
          [it['given-names'], it['family-names']].filter(Boolean).join(' ') || it['orcid-id'];
        return normalizeScienceItem({
          id: it['orcid-id'] ? 'orcid_' + it['orcid-id'] : '',
          title: name,
          authors: name ? [name] : [],
          institution: Array.isArray(it['institution-name'])
            ? it['institution-name'].join(', ')
            : '',
          type: 'researcher',
          sourceId: 'orcid',
          sourceName: 'ORCID',
          originalUrl: it['orcid-id'] ? 'https://orcid.org/' + it['orcid-id'] : '',
          fields: [field],
        });
      })
      .filter(Boolean);
  }

  function _parseROR(d, field) {
    const arr = Array.isArray(d?.items) ? d.items : [];
    return arr
      .map((it) => {
        const name =
          it.name ||
          (Array.isArray(it.names)
            ? it.names.find((n) => n.types?.includes('ror_display'))?.value || it.names[0]?.value
            : '');
        return normalizeScienceItem({
          id: it.id ? 'ror_' + it.id.split('/').pop() : '',
          title: name || '',
          institution: name || '',
          type: 'institution',
          sourceId: 'ror',
          sourceName: 'ROR',
          originalUrl: it.id || '',
          fields: [field],
        });
      })
      .filter(Boolean);
  }

  function _parseClinicalTrials(d, field) {
    const arr = Array.isArray(d?.studies) ? d.studies : [];
    return arr
      .map((st) => {
        const p = st?.protocolSection || {};
        const id = p.identificationModule?.nctId || '';
        return normalizeScienceItem({
          id: id ? 'ct_' + id : '',
          title: p.identificationModule?.briefTitle || p.identificationModule?.officialTitle || '',
          abstract: p.descriptionModule?.briefSummary || '',
          publishedAt: p.statusModule?.startDateStruct?.date || null,
          year: p.statusModule?.startDateStruct?.date
            ? Number(String(p.statusModule.startDateStruct.date).slice(0, 4))
            : null,
          institution: p.identificationModule?.organization?.fullName || '',
          type: 'clinical-trial',
          sourceId: 'clinicaltrials',
          sourceName: 'ClinicalTrials.gov',
          originalUrl: id ? 'https://clinicaltrials.gov/study/' + id : '',
          openAccess: true,
          fields: [field],
        });
      })
      .filter(Boolean);
  }

  function _parseNASAImages(d, field) {
    const arr = Array.isArray(d?.collection?.items) ? d.collection.items : [];
    return arr
      .slice(0, 10)
      .map((it) => {
        const m = it?.data?.[0] || {};
        const thumb = it?.links?.find((l) => l.render === 'image')?.href || '';
        return normalizeScienceItem({
          id: m.nasa_id ? 'nasa_' + m.nasa_id : '',
          title: m.title || '',
          abstract: m.description || '',
          publishedAt: m.date_created ? String(m.date_created).slice(0, 10) : null,
          year: m.date_created ? Number(String(m.date_created).slice(0, 4)) : null,
          institution: m.center || 'NASA',
          type: m.media_type || 'discovery',
          sourceId: 'nasa-images',
          sourceName: 'NASA Images',
          originalUrl: m.nasa_id
            ? 'https://images.nasa.gov/details/' + encodeURIComponent(m.nasa_id)
            : '',
          thumbnail: thumb,
          openAccess: true,
          fields: [field],
        });
      })
      .filter(Boolean);
  }

  function _parseInspireHEP(d, field) {
    const arr = Array.isArray(d?.hits?.hits) ? d.hits.hits : [];
    return arr
      .map((it) => {
        const m = it?.metadata || {};
        const doi = m.dois?.[0]?.value || '';
        return normalizeScienceItem({
          id: it.id ? 'ins_' + it.id : '',
          title: m.titles?.[0]?.title || '',
          authors: (m.authors || [])
            .slice(0, 8)
            .map((a) => a.full_name)
            .filter(Boolean),
          abstract: m.abstracts?.[0]?.value || '',
          publishedAt: m.earliest_date || null,
          year: m.earliest_date ? Number(String(m.earliest_date).slice(0, 4)) : null,
          venue: m.publication_info?.[0]?.journal_title || '',
          doi,
          type: 'journal-article',
          sourceId: 'inspire-hep',
          sourceName: 'INSPIRE-HEP',
          originalUrl: it.id
            ? 'https://inspirehep.net/literature/' + it.id
            : doi
              ? 'https://doi.org/' + doi
              : '',
          citationCount: m.citation_count ?? null,
          fields: [field],
        });
      })
      .filter(Boolean);
  }

  function _buildSourceCandidates(field, tool, query, fetchFn) {
    const encQ = encodeURIComponent(query);
    const makeJsonExec = (srcId, stage, url, parser, headers = {}) => ({
      id: srcId,
      service: 'research',
      stage,
      timeoutMs: 12000,
      execute: async (_req, signal) => {
        const r = await fetchFn(url, {
          credentials: 'omit',
          referrerPolicy: 'no-referrer',
          headers,
          signal,
        });
        if (r.status === 429)
          return {
            ok: false,
            status: 429,
            errorCode: 'RATE_LIMITED',
            error: 'Rate limited',
            retryAfter: r.headers?.get?.('retry-after'),
          };
        if (!r.ok) return { ok: false, status: r.status, error: 'HTTP ' + r.status };
        const txt = await r.text();
        let d;
        try {
          d = JSON.parse(txt);
        } catch {
          return {
            ok: false,
            status: 502,
            errorCode: 'INVALID_JSON',
            error: 'Invalid JSON from ' + srcId,
          };
        }
        const items = parser(d, field);
        if (!items.length)
          return {
            ok: false,
            status: 200,
            errorCode: 'EMPTY_RESPONSE',
            error: 'No verified results from ' + srcId,
          };
        return { ok: true, status: 200, data: items };
      },
    });

    if (tool === 'researcher') {
      return [
        makeJsonExec(
          'orcid',
          'direct-primary',
          `https://pub.orcid.org/v3.0/expanded-search/?q=${encQ}&rows=10`,
          _parseORCID,
          { Accept: 'application/json' },
        ),
        makeJsonExec(
          'crossref',
          'fallback',
          `https://api.crossref.org/works?query.author=${encQ}&rows=10`,
          _parseCrossref,
        ),
      ];
    }
    if (tool === 'institution') {
      return [
        makeJsonExec(
          'ror',
          'direct-primary',
          `https://api.ror.org/organizations?query=${encQ}`,
          _parseROR,
        ),
      ];
    }
    if (tool === 'book' || field === 'books') {
      return [
        makeJsonExec(
          'open-library',
          'direct-primary',
          `https://openlibrary.org/search.json?q=${encQ}&limit=10`,
          _parseOpenLibrary,
        ),
        makeJsonExec(
          'crossref',
          'fallback',
          `https://api.crossref.org/works?query=${encQ}&filter=type:book&rows=10`,
          _parseCrossref,
        ),
      ];
    }
    if (tool === 'dataset' || field === 'datasets') {
      return [
        makeJsonExec(
          'harvard-dataverse',
          'direct-primary',
          `https://dataverse.harvard.edu/api/search?q=${encQ}&type=dataset&per_page=10`,
          _parseDataverse,
        ),
        makeJsonExec(
          'zenodo',
          'direct-secondary',
          `https://zenodo.org/api/records?q=${encQ}&type=dataset&size=10`,
          _parseZenodo,
        ),
        makeJsonExec(
          'datacite',
          'fallback',
          `https://api.datacite.org/dois?query=${encQ}&page[size]=10`,
          _parseDataCite,
        ),
      ];
    }
    if (tool === 'openAccess' || field === 'openAccess') {
      return [
        makeJsonExec(
          'doaj',
          'direct-primary',
          `https://doaj.org/api/search/articles/${encQ}?pageSize=10`,
          _parseDOAJ,
        ),
        makeJsonExec(
          'europepmc',
          'direct-secondary',
          `https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodeURIComponent(query + ' OPEN_ACCESS:y')}&format=json&resultType=core&pageSize=10`,
          _parseEuropePMC,
        ),
        makeJsonExec(
          'zenodo',
          'fallback',
          `https://zenodo.org/api/records?q=${encQ}&size=10`,
          _parseZenodo,
        ),
      ];
    }
    if (field === 'physics') {
      return [
        makeJsonExec(
          'inspire-hep',
          'direct-primary',
          `https://inspirehep.net/api/literature?q=${encQ}&size=10`,
          _parseInspireHEP,
        ),
        makeJsonExec(
          'crossref',
          'direct-secondary',
          `https://api.crossref.org/works?query=${encQ}&rows=10`,
          _parseCrossref,
        ),
        makeJsonExec(
          'doaj',
          'fallback',
          `https://doaj.org/api/search/articles/${encQ}?pageSize=10`,
          _parseDOAJ,
        ),
      ];
    }
    if (field === 'medicine') {
      return [
        makeJsonExec(
          'europepmc',
          'direct-primary',
          `https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encQ}&format=json&resultType=core&pageSize=10`,
          _parseEuropePMC,
        ),
        makeJsonExec(
          'clinicaltrials',
          'direct-secondary',
          `https://clinicaltrials.gov/api/v2/studies?query.term=${encQ}&pageSize=10`,
          _parseClinicalTrials,
        ),
      ];
    }
    if (field === 'computing') {
      return [
        makeJsonExec(
          'dblp',
          'direct-primary',
          `https://dblp.org/search/publ/api?q=${encQ}&format=json&h=10`,
          _parseDBLP,
        ),
        makeJsonExec(
          'crossref',
          'direct-secondary',
          `https://api.crossref.org/works?query=${encQ}&rows=10`,
          _parseCrossref,
        ),
      ];
    }
    if (field === 'space') {
      return [
        makeJsonExec(
          'nasa-images',
          'direct-primary',
          `https://images-api.nasa.gov/search?q=${encQ}&media_type=image`,
          _parseNASAImages,
        ),
        makeJsonExec(
          'crossref',
          'fallback',
          `https://api.crossref.org/works?query=${encQ}&rows=10`,
          _parseCrossref,
        ),
      ];
    }
    if (field === 'researchers') {
      return [
        makeJsonExec(
          'orcid',
          'direct-primary',
          `https://pub.orcid.org/v3.0/expanded-search/?q=${encQ}&rows=10`,
          _parseORCID,
          { Accept: 'application/json' },
        ),
        makeJsonExec(
          'ror',
          'direct-secondary',
          `https://api.ror.org/organizations?query=${encQ}`,
          _parseROR,
        ),
      ];
    }
    // Default ordered academic pipeline (publishedResearch, chemistry, engineering, math, earth, life, recent)
    return [
      makeJsonExec(
        'crossref',
        'direct-primary',
        `https://api.crossref.org/works?query=${encQ}&rows=10`,
        _parseCrossref,
      ),
      makeJsonExec(
        'europepmc',
        'direct-secondary',
        `https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encQ}&format=json&resultType=core&pageSize=10`,
        _parseEuropePMC,
      ),
      makeJsonExec(
        'zenodo',
        'fallback',
        `https://zenodo.org/api/records?q=${encQ}&size=10`,
        _parseZenodo,
      ),
      makeJsonExec(
        'doaj',
        'fallback',
        `https://doaj.org/api/search/articles/${encQ}?pageSize=10`,
        _parseDOAJ,
      ),
    ];
  }

  async function search(opts = {}) {
    const query = String(opts.query || '').trim();
    const field = opts.field || 'publishedResearch';
    const tool = opts.tool || 'paper';
    const locale = opts.locale || (typeof lang !== 'undefined' ? lang : 'en');
    const fetchFn = typeof opts.fetchImpl === 'function' ? opts.fetchImpl : fetch;
    if (!query) return { ok: false, service: 'research', data: [], error: 'empty-query' };

    const sources = Array.isArray(opts.sources)
      ? opts.sources
      : _buildSourceCandidates(field, tool, query, fetchFn);
    const scope = `${field}:${tool}`;
    return CoreRequestRouter.request({
      service: 'research',
      query,
      locale,
      scope,
      resultType: tool,
      sourceScope: field,
      allowProxy: false,
      allowEmergency: false,
      sensitive: false,
      cache: opts.cache !== false,
      cancelPrevious: opts.cancelPrevious !== false,
      signal: opts.signal,
      maxAttemptsPerSource: 1,
      timeoutMs: opts.timeoutMs,
      now: opts.now,
      sources,
    });
  }

  /* ---------- Non-intrusive Query Spelling Suggestion (Section 17) ---------- */
  async function suggestCorrection(query, locale = 'en', opts = {}) {
    const q = String(query || '').trim();
    if (!q || q.length < 4 || /doi:|10\.\d{4}/i.test(q)) return null;
    if (typeof isSensitiveQuery === 'function' && isSensitiveQuery(q)) return null;
    // Never alter religious texts
    if (/سورة|آية|حديث|تفسير|فتوى|قرآن/.test(q)) return null;
    const fetchFn = typeof opts.fetchImpl === 'function' ? opts.fetchImpl : fetch;
    const isAr = String(locale).startsWith('ar') || /[\u0600-\u06ff]/.test(q);
    const lc = isAr ? 'ar' : 'en';
    const res = await CoreRequestRouter.request({
      service: 'research',
      query: 'corr:' + q,
      locale: lc,
      scope: 'correction:' + lc,
      allowProxy: false,
      allowEmergency: false,
      cache: true,
      cancelPrevious: false,
      signal: opts.signal,
      sources: [
        {
          id: 'wiki-suggestion',
          service: 'research',
          stage: 'direct-primary',
          timeoutMs: 5000,
          execute: async (_req, signal) => {
            const u = `https://${lc}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&srinfo=suggestion&srlimit=1&format=json&origin=*`;
            const r = await fetchFn(u, {
              credentials: 'omit',
              referrerPolicy: 'no-referrer',
              signal,
            });
            if (!r.ok) return { ok: false, status: r.status, error: 'Wiki corr HTTP ' + r.status };
            const d = await r.json().catch(() => null);
            const sug = stripHtml(d?.query?.searchinfo?.suggestion || '');
            if (!sug || sug.toLowerCase() === q.toLowerCase())
              return {
                ok: false,
                status: 200,
                errorCode: 'EMPTY_RESPONSE',
                error: 'No correction',
              };
            if (typeof isSensitiveQuery === 'function' && isSensitiveQuery(sug))
              return { ok: false, status: 200, errorCode: 'EMPTY_RESPONSE', error: 'Filtered' };
            return { ok: true, status: 200, data: { suggested: sug, source: 'Wikipedia' } };
          },
        },
        ...(!isAr
          ? [
              {
                id: 'datamuse-suggestion',
                service: 'research',
                stage: 'fallback',
                timeoutMs: 4500,
                execute: async (_req, signal) => {
                  if (q.includes(' '))
                    return {
                      ok: false,
                      status: 200,
                      errorCode: 'EMPTY_RESPONSE',
                      error: 'Single-term only',
                    };
                  const u = `https://api.datamuse.com/sug?s=${encodeURIComponent(q)}&max=1`;
                  const r = await fetchFn(u, {
                    credentials: 'omit',
                    referrerPolicy: 'no-referrer',
                    signal,
                  });
                  if (!r.ok)
                    return { ok: false, status: r.status, error: 'Datamuse HTTP ' + r.status };
                  const d = await r.json().catch(() => null);
                  const sug = String(d?.[0]?.word || '').trim();
                  if (!sug || sug.toLowerCase() === q.toLowerCase() || (d?.[0]?.score || 0) < 500) {
                    return {
                      ok: false,
                      status: 200,
                      errorCode: 'EMPTY_RESPONSE',
                      error: 'Low confidence',
                    };
                  }
                  if (typeof isSensitiveQuery === 'function' && isSensitiveQuery(sug))
                    return {
                      ok: false,
                      status: 200,
                      errorCode: 'EMPTY_RESPONSE',
                      error: 'Filtered',
                    };
                  return { ok: true, status: 200, data: { suggested: sug, source: 'Datamuse' } };
                },
              },
            ]
          : []),
      ],
    });
    return res.ok && res.data?.suggested ? res.data : null;
  }

  /* ---------- Dynamic Client Filtering (Section 8) ---------- */
  function applyFilters(items, f = {}) {
    const arr = Array.isArray(items) ? items : [];
    const low = (v) =>
      String(v || '')
        .trim()
        .toLowerCase();
    return arr.filter((it) => {
      if (f.year && String(it.year || '') !== String(f.year).trim()) return false;
      if (f.publisher && !low(it.publisher).includes(low(f.publisher))) return false;
      if (f.venue && !low(it.venue).includes(low(f.venue))) return false;
      if (f.author && !(it.authors || []).some((a) => low(a).includes(low(f.author)))) return false;
      if (f.institution && !low(it.institution).includes(low(f.institution))) return false;
      if (f.type && low(it.type) !== low(f.type)) return false;
      if (f.language && !low(it.language).startsWith(low(f.language))) return false;
      if (f.access) {
        if (f.access === 'open-access' && !it.openAccess && it.accessType !== 'open-access')
          return false;
        else if (f.access === 'full-text' && !it.fullTextUrl) return false;
        else if (f.access === 'legal-full-text' && !it.fullTextUrl) return false;
        else if (f.access === 'abstract-only' && (!it.abstract || it.fullTextUrl)) return false;
        else if (f.access === 'unknown' && it.accessType !== 'unknown') return false;
      }
      return true;
    });
  }

  /* ---------- UI State & Renderer (#v-research + #/research/paper) ---------- */
  const itemCache = new Map();
  let uiState = {
    view: 'home', // 'home' | 'paper'
    q: '',
    field: 'publishedResearch',
    tool: 'paper',
    filters: {
      year: '',
      publisher: '',
      venue: '',
      author: '',
      institution: '',
      type: '',
      language: '',
      access: '',
    },
    loading: false,
    statusMsg: '',
    items: [],
    correction: null,
    selectedId: '',
    ctl: null,
  };

  function cancel() {
    if (uiState.ctl) {
      uiState.ctl.abort();
      uiState.ctl = null;
    }
  }

  function accessLabel(code, tx) {
    const k = typeof lang !== 'undefined' && lang === 'ar' ? 'ar' : 'en';
    const found = CORE_SCIENCE_ACCESS_TYPES.find((a) => a.id === code);
    return found ? found[k] : tx.rsUnavailable || 'Unknown';
  }

  function renderCard(it, tx) {
    const absBlock = it.abstract
      ? `<p class="rs-abs" dir="auto">${E(it.abstract.length > 340 ? it.abstract.slice(0, 337) + '…' : it.abstract)}</p><p class="rs-note">${E(tx.rsAbsNote)}</p>`
      : `<p class="rs-note">${E(tx.rsNoAbs)}</p>`;
    const doiText = it.doi ? `DOI: ${it.doi}` : tx.rsNoDoi;
    const ftAction = it.fullTextUrl
      ? `<a class="rs-btn" href="${E(it.fullTextUrl)}" target="_blank" rel="noopener noreferrer">${E(tx.rsOpenFullText)} ↗</a>`
      : `<span class="rs-note">${E(tx.rsNoFullText)}</span>`;
    return `<article class="rs-card" data-rsid="${E(it.id)}">
      <h3 dir="auto">${E(it.title)}</h3>
      <div class="rs-meta">
        ${it.authors.length ? `<span dir="auto">${E(it.authors.slice(0, 4).join(', '))}</span>` : ''}
        ${it.year ? `<span dir="ltr">${E(String(it.year))}</span>` : ''}
        ${it.venue ? `<span dir="auto">${E(it.venue)}</span>` : ''}
        ${it.publisher ? `<span dir="auto">${E(it.publisher)}</span>` : ''}
        ${it.type ? `<span class="rs-badge">${E(it.type)}</span>` : ''}
        <span class="rs-badge">${E(accessLabel(it.accessType, tx))}</span>
        <span class="rs-badge" dir="ltr">${E(it.sourceName)}</span>
      </div>
      ${absBlock}
      <p class="rs-note" dir="ltr">${E(doiText)}</p>
      <div class="rs-actions">
        <a class="rs-btn pri" href="#/research/paper?id=${encodeURIComponent(it.id)}">${E(tx.rsDetails)}</a>
        <a class="rs-btn" href="${E(it.originalUrl)}" target="_blank" rel="noopener noreferrer">${E(tx.rsOpenSrc)} ↗</a>
        ${ftAction}
      </div>
    </article>`;
  }

  function renderPaperDetail(root, tx) {
    const it = itemCache.get(uiState.selectedId);
    const backHref =
      '#/research' +
      (uiState.q
        ? '?q=' +
          encodeURIComponent(uiState.q) +
          '&field=' +
          encodeURIComponent(uiState.field) +
          '&tool=' +
          encodeURIComponent(uiState.tool)
        : '');
    if (!it) {
      root.innerHTML = `<a class="back glass" href="${E(backHref)}"><span>←</span><span>${E(tx.back)}</span></a>
        <h1>${E(tx.rsTitle)}</h1>
        <p class="rs-status">${E(tx.rsNoVerified)}</p>`;
      return;
    }
    const na = tx.rsUnavailable;
    const lc = typeof lang !== 'undefined' && lang === 'ar' ? 'ar' : 'en';
    const missing = [];
    if (!it.authors.length) missing.push(tx.rsAuthor);
    if (!it.publishedAt && !it.year) missing.push(tx.rsPublished);
    if (!it.venue) missing.push(tx.rsVenue);
    if (!it.publisher) missing.push(tx.rsPublisher);
    if (!it.institution) missing.push(tx.rsInst);
    if (!it.doi) missing.push('DOI');
    if (!it.abstract) missing.push(lc === 'ar' ? 'الملخص' : 'Abstract');
    if (!it.fullTextUrl) missing.push(lc === 'ar' ? 'النص الكامل' : 'Full text');

    root.innerHTML = `<a class="back glass" href="${E(backHref)}"><span>←</span><span>${E(tx.back)}</span></a>
      <h1 dir="auto">${E(it.title)}</h1>
      <div class="rs-detail-grid">
        <div class="rs-kv"><small>${E(tx.rsAuthor)}</small><b dir="auto">${E(it.authors.length ? it.authors.join(', ') : na)}</b></div>
        <div class="rs-kv"><small>${E(tx.rsPublished)}</small><b dir="ltr">${E(it.publishedAt || (it.year ? String(it.year) : na))}</b></div>
        <div class="rs-kv"><small>${E(tx.rsVenue)}</small><b dir="auto">${E(it.venue || na)}</b></div>
        <div class="rs-kv"><small>${E(tx.rsPublisher)}</small><b dir="auto">${E(it.publisher || na)}</b></div>
        <div class="rs-kv"><small>${E(tx.rsInst)}</small><b dir="auto">${E(it.institution || na)}</b></div>
        <div class="rs-kv"><small>${E(tx.rsPubType)}</small><b>${E(it.type || na)}</b></div>
        <div class="rs-kv"><small>DOI</small><b dir="ltr">${E(it.doi || tx.rsNoDoi)}</b></div>
        <div class="rs-kv"><small>${E(tx.rsSource)}</small><b dir="ltr">${E(it.sourceName)}</b></div>
        <div class="rs-kv"><small>${E(tx.rsAccess)}</small><b>${E(accessLabel(it.accessType, tx))}</b></div>
        <div class="rs-kv"><small>${E(tx.rsCitations)}</small><b dir="ltr">${E(it.citationCount !== null ? String(it.citationCount) : na)}</b></div>
      </div>
      <section class="rs-sec">
        <h2>${E(tx.rsSummaryFromSrc)}</h2>
        ${it.abstract ? `<p class="rs-abs" dir="auto">${E(it.abstract)}</p><p class="rs-note">${E(tx.rsAbsNote)}</p>` : `<p class="rs-status">${E(tx.rsNoAbs)}</p>`}
      </section>
      <div class="rs-actions" style="margin-top:16px">
        <a class="rs-btn pri" href="${E(it.originalUrl)}" target="_blank" rel="noopener noreferrer">${E(tx.rsOpenSrc)} ↗</a>
        ${it.fullTextUrl ? `<a class="rs-btn" href="${E(it.fullTextUrl)}" target="_blank" rel="noopener noreferrer">${E(tx.rsOpenFullText)} ↗</a>` : `<span class="rs-note">${E(tx.rsNoFullText)}</span>`}
      </div>
      ${missing.length ? `<section class="rs-sec"><h2>${E(tx.rsMissingFields)}</h2><p class="rs-note">${E(missing.join(' · '))}</p></section>` : ''}`;
  }

  function render() {
    const root = $('#v-research');
    if (!root || root.hidden) return;
    const lc = typeof lang !== 'undefined' && lang === 'ar' ? 'ar' : 'en';
    const tx = (typeof T !== 'undefined' && (T[lc] || T.en)) || {};
    root.dir = lc === 'ar' ? 'rtl' : 'ltr';
    document.title = tx.rsTitle + ' · Core';

    if (uiState.view === 'paper') {
      renderPaperDetail(root, tx);
      return;
    }

    const filtered = applyFilters(uiState.items, uiState.filters);
    const hasYear = uiState.items.some((x) => x.year);
    const hasPub = uiState.items.some((x) => x.publisher);
    const hasVenue = uiState.items.some((x) => x.venue);
    const hasAuthor = uiState.items.some((x) => x.authors.length);
    const hasInst = uiState.items.some((x) => x.institution);
    const hasLang = uiState.items.some((x) => x.language);
    const showFilters = uiState.items.length > 0;

    root.innerHTML = `
      <a class="back glass" href="#/"><span>←</span><span>${E(tx.back)}</span></a>
      <h1>${E(tx.rsTitle)}</h1>
      <p class="lead">${E(tx.rsDesc)}</p>

      <form class="rs-search" id="rsForm" role="search" autocomplete="off">
        <input id="rsQ" type="search" dir="auto" value="${E(uiState.q)}" placeholder="${E(tx.rsPh)}" aria-label="${E(tx.rsSearch)}">
        <button type="submit" class="rs-btn pri">${E(tx.rsSearch)}</button>
        <button type="button" class="rs-btn" id="rsClear">${E(tx.rsClear)}</button>
      </form>

      ${
        uiState.correction
          ? `<div class="rs-corr" id="rsCorr" role="status">
        <span>${E(tx.rsDidYouMean)} <strong dir="auto">${E(uiState.correction.suggested)}</strong></span>
        <button type="button" class="rs-btn" id="rsAcceptCorr">${E(tx.rsSearchCorrected)}</button>
      </div>`
          : ''
      }

      <div class="rs-tools" role="group" aria-label="${E(tx.rsToolsH)}">
        ${CORE_SCIENCE_TOOLS.map((tl) => `<button type="button" class="rs-chip" data-rstool="${E(tl.id)}" aria-pressed="${uiState.tool === tl.id ? 'true' : 'false'}">${E(tl[lc])}</button>`).join('')}
      </div>

      ${
        showFilters
          ? `<form class="rs-filters" id="rsFilters" aria-label="${E(tx.rsFiltersH)}">
        ${hasYear ? `<label>${E(tx.rsYear)}<input name="year" type="text" dir="ltr" value="${E(uiState.filters.year)}"></label>` : ''}
        ${hasPub ? `<label>${E(tx.rsPublisher)}<input name="publisher" type="text" dir="auto" value="${E(uiState.filters.publisher)}"></label>` : ''}
        ${hasVenue ? `<label>${E(tx.rsVenue)}<input name="venue" type="text" dir="auto" value="${E(uiState.filters.venue)}"></label>` : ''}
        ${hasAuthor ? `<label>${E(tx.rsAuthor)}<input name="author" type="text" dir="auto" value="${E(uiState.filters.author)}"></label>` : ''}
        ${hasInst ? `<label>${E(tx.rsInst)}<input name="institution" type="text" dir="auto" value="${E(uiState.filters.institution)}"></label>` : ''}
        <label>${E(tx.rsPubType)}<select name="type"><option value="">—</option>${CORE_SCIENCE_PUB_TYPES.map((pt) => `<option value="${E(pt.id)}" ${uiState.filters.type === pt.id ? 'selected' : ''}>${E(pt[lc])}</option>`).join('')}</select></label>
        ${hasLang ? `<label>${E(tx.rsLang)}<input name="language" type="text" dir="ltr" value="${E(uiState.filters.language)}"></label>` : ''}
        <label>${E(tx.rsAccess)}<select name="access"><option value="">—</option>${CORE_SCIENCE_ACCESS_TYPES.map((ac) => `<option value="${E(ac.id)}" ${uiState.filters.access === ac.id ? 'selected' : ''}>${E(ac[lc])}</option>`).join('')}</select></label>
        <div class="rs-filter-actions">
          <button type="submit" class="rs-btn pri">${E(tx.rsApplyF)}</button>
          <button type="button" class="rs-btn" id="rsClearF">${E(tx.rsClearF)}</button>
        </div>
      </form>`
          : ''
      }

      ${uiState.loading ? `<p class="rs-status" role="status">${E(tx.rsLoading)}</p>` : ''}
      ${!uiState.loading && uiState.statusMsg ? `<p class="rs-status" role="status">${E(uiState.statusMsg)}</p>` : ''}
      ${!uiState.loading && filtered.length ? `<section class="rs-results" id="rsResults">${filtered.map((it) => renderCard(it, tx)).join('')}</section>` : ''}

      <div id="rs-related-images" hidden></div>
      <div id="rs-related-videos" hidden></div>
      <div id="rs-related-books" hidden></div>
      <div id="rs-related-datasets" hidden></div>
      <div id="rs-related-papers" hidden></div>

      <section class="rs-sec">
        <h2>${E(tx.rsFieldsH)}</h2>
        <div class="rs-fields">
          ${CORE_SCIENCE_FIELDS.map(
            (
              fd,
            ) => `<button type="button" class="rs-field" data-rsfield="${E(fd.id)}" aria-pressed="${uiState.field === fd.id ? 'true' : 'false'}">
            <b>${E(fd[lc])}</b>
            <span>${E(lc === 'ar' ? fd.descAr : fd.descEn)}</span>
          </button>`,
          ).join('')}
        </div>
      </section>

      <section class="rs-sec"><h2>${E(tx.rsSecRecent)}</h2><p class="rs-note">${E(tx.rsSecHint)}</p></section>
      <section class="rs-sec"><h2>${E(tx.rsSecOA)}</h2><p class="rs-note">${E(tx.rsSecHint)}</p></section>
      <section class="rs-sec"><h2>${E(tx.rsSecData)}</h2><p class="rs-note">${E(tx.rsSecHint)}</p></section>
      <section class="rs-sec"><h2>${E(tx.rsSecBooks)}</h2><p class="rs-note">${E(tx.rsSecHint)}</p></section>
      <section class="rs-sec"><h2>${E(tx.rsSecPeople)}</h2><p class="rs-note">${E(tx.rsSecHint)}</p></section>
    `;

    const form = $('#rsForm');
    if (form)
      form.onsubmit = (ev) => {
        ev.preventDefault();
        const qv = ($('#rsQ')?.value || '').trim();
        if (qv) void executeSearch(qv);
      };
    const clr = $('#rsClear');
    if (clr)
      clr.onclick = () => {
        cancel();
        uiState.q = '';
        uiState.items = [];
        uiState.correction = null;
        uiState.statusMsg = '';
        render();
      };
    const accCorr = $('#rsAcceptCorr');
    if (accCorr)
      accCorr.onclick = () => {
        if (uiState.correction?.suggested) {
          uiState.q = uiState.correction.suggested;
          uiState.correction = null;
          void executeSearch(uiState.q);
        }
      };
    root.querySelectorAll('[data-rstool]').forEach((b) => {
      b.onclick = () => {
        uiState.tool = b.dataset.rstool;
        if (uiState.q) void executeSearch(uiState.q);
        else render();
      };
    });
    root.querySelectorAll('[data-rsfield]').forEach((b) => {
      b.onclick = () => {
        uiState.field = b.dataset.rsfield;
        if (uiState.q) void executeSearch(uiState.q);
        else render();
      };
    });
    const ff = $('#rsFilters');
    if (ff)
      ff.onsubmit = (ev) => {
        ev.preventDefault();
        const fd = new FormData(ff);
        for (const k of Object.keys(uiState.filters))
          uiState.filters[k] = String(fd.get(k) || '').trim();
        render();
      };
    const cf = $('#rsClearF');
    if (cf)
      cf.onclick = () => {
        for (const k of Object.keys(uiState.filters)) uiState.filters[k] = '';
        render();
      };
  }

  async function executeSearch(query) {
    cancel();
    const lc = typeof lang !== 'undefined' && lang === 'ar' ? 'ar' : 'en';
    const tx = (typeof T !== 'undefined' && (T[lc] || T.en)) || {};
    uiState.q = query;
    uiState.loading = true;
    uiState.statusMsg = '';
    uiState.correction = null;
    uiState.ctl = new AbortController();
    const sig = uiState.ctl.signal;
    render();

    if (
      typeof CoreSearchHistory !== 'undefined' &&
      typeof isSensitiveQuery === 'function' &&
      !isSensitiveQuery(query)
    ) {
      CoreSearchHistory.add({ q: query, section: 'research', lang: lc });
    }

    const [res, corr] = await Promise.all([
      search({ query, field: uiState.field, tool: uiState.tool, locale: lc, signal: sig }),
      suggestCorrection(query, lc, { signal: sig }).catch(() => null),
    ]);
    if (sig.aborted) return;
    uiState.loading = false;
    uiState.correction = corr;
    if (res.ok && Array.isArray(res.data) && res.data.length) {
      uiState.items = res.data;
      for (const it of res.data) itemCache.set(it.id, it);
      uiState.statusMsg = '';
    } else {
      uiState.items = [];
      uiState.statusMsg =
        res.status === 429
          ? tx.rsRateLimited
          : res.errorCode === 'EMPTY_RESPONSE'
            ? tx.rsNoResults
            : tx.rsAllFailed;
    }
    render();
  }

  function open(params, sub) {
    if (sub === 'paper') {
      uiState.view = 'paper';
      uiState.selectedId = params.get('id') || '';
      render();
      return;
    }
    uiState.view = 'home';
    const q = (params.get('q') || '').trim();
    const f = params.get('field');
    const t = params.get('tool');
    if (f && CORE_SCIENCE_FIELDS.some((x) => x.id === f)) uiState.field = f;
    if (t && CORE_SCIENCE_TOOLS.some((x) => x.id === t)) uiState.tool = t;
    if (q) void executeSearch(q);
    else render();
  }

  function rerender() {
    const root = $('#v-research');
    if (root && !root.hidden) render();
  }

  /* ---------- All Page Preview Card (Section 16, matching Islam11.previewCard) ---------- */
  async function previewCard(box, query, sciMatch, signal) {
    if (!box) return;
    const lc = typeof lang !== 'undefined' && lang === 'ar' ? 'ar' : 'en';
    const tx = (typeof T !== 'undefined' && (T[lc] || T.en)) || {};
    const openUrl = `#/research?q=${encodeURIComponent(query)}&field=${encodeURIComponent(sciMatch?.field || 'publishedResearch')}`;
    box.hidden = false;
    box.dir = lc === 'ar' ? 'rtl' : 'ltr';
    box.innerHTML = `<section class="is-pv" aria-label="${E(tx.rsTitle)}">
      <div class="is-pvhead">
        <div><span class="im-kicker" dir="ltr">CORE RESEARCH &amp; SCIENCE</span><h2>${E(tx.rsTitle)}</h2></div>
        <a class="im-alllink" href="${E(openUrl)}">${E(tx.rsOpenSection)}</a>
      </div>
      <div class="is-pvbody" aria-busy="true"><p class="is-empty">${E(tx.rsLoading)}</p></div>
      <div class="is-pvfoot"><a class="im-alllink" href="${E(openUrl)}">${E(tx.rsOpenSection)}</a></div>
    </section>`;

    const res = await search({
      query,
      field: sciMatch?.field || 'publishedResearch',
      tool: 'paper',
      locale: lc,
      signal,
      cancelPrevious: false,
    });
    if (signal?.aborted) return;
    const body = box.querySelector('.is-pvbody');
    if (!body) return;
    body.setAttribute('aria-busy', 'false');
    if (!res.ok || !Array.isArray(res.data) || !res.data.length) {
      body.innerHTML = `<p class="is-empty">${E(tx.rsNoVerified)}</p>`;
      return;
    }
    const top = res.data[0];
    itemCache.set(top.id, top);
    const meta = [top.authors.slice(0, 3).join(', '), top.year, top.venue, top.sourceName]
      .filter(Boolean)
      .join(' · ');
    body.innerHTML = `<article class="rs-card">
      <h3 dir="auto">${E(top.title)}</h3>
      ${meta ? `<div class="rs-meta"><span>${E(meta)}</span></div>` : ''}
      ${top.abstract ? `<p class="rs-abs" dir="auto">${E(top.abstract.slice(0, 260))}${top.abstract.length > 260 ? '…' : ''}</p><p class="rs-note">${E(tx.rsAbsNote)}</p>` : `<p class="rs-note">${E(tx.rsNoAbs)}</p>`}
      <div class="rs-actions">
        <a class="rs-btn pri" href="#/research/paper?id=${encodeURIComponent(top.id)}">${E(tx.rsMore)}</a>
        <a class="rs-btn" href="${E(top.originalUrl)}" target="_blank" rel="noopener noreferrer">${E(tx.rsOpenSrc)} ↗</a>
        <a class="rs-btn" href="${E(openUrl)}">${E(tx.rsOpenSection)}</a>
      </div>
    </article>`;
  }

  return Object.freeze({
    version: '0.1.13',
    fields: CORE_SCIENCE_FIELDS,
    tools: CORE_SCIENCE_TOOLS,
    pubTypes: CORE_SCIENCE_PUB_TYPES,
    accessTypes: CORE_SCIENCE_ACCESS_TYPES,
    sources: CORE_SCIENCE_SOURCES,
    normalizeScienceItem,
    classifyScientificQuery,
    search,
    suggestCorrection,
    applyFilters,
    previewCard,
    open,
    cancel,
    rerender,
    getCachedItem: (id) => itemCache.get(id) || null,
  });
})();

if (typeof globalThis !== 'undefined') {
  globalThis.CORE_SCIENCE_FIELDS = CORE_SCIENCE_FIELDS;
  globalThis.CORE_SCIENCE_TOOLS = CORE_SCIENCE_TOOLS;
  globalThis.CORE_SCIENCE_SOURCES = CORE_SCIENCE_SOURCES;
  globalThis.Research11 = Research11;
}
/* ===== END CORE RESEARCH & SCIENCE FOUNDATION ===== */

/* Boot only after all feature modules (including CoreRequestStats and Research11) are initialized. */
