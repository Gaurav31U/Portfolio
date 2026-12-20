import {
  ACCESS_FILTER_OPTIONS,
  PROJECT_DOMAIN_FILTERS,
  getProjectById,
} from '../components/projectsData';

const VALID_DOMAINS = new Set(PROJECT_DOMAIN_FILTERS.map((f) => f.id));
const VALID_ACCESS = new Set(ACCESS_FILTER_OPTIONS.map((a) => a.id));

export const projectMatchesFilters = (project, domain, access) => {
  if (!project) return false;
  const domainMatch = domain === 'all' || project.category.includes(domain);
  const accessType = project.accessType || (project.link ? 'source' : 'case-only');
  const accessMatch = access === 'all' || accessType === access;
  return domainMatch && accessMatch;
};

export const parsePortfolioLocation = (search = typeof window !== 'undefined' ? window.location.search : '') => {
  const params = new URLSearchParams(search);
  const rawWork = params.get('work');
  const rawAccess = params.get('access');
  const rawCase = params.get('case');

  const work = rawWork && VALID_DOMAINS.has(rawWork) ? rawWork : 'all';
  const access = rawAccess && VALID_ACCESS.has(rawAccess) ? rawAccess : 'all';

  let caseId = null;
  let hadInvalidOrMismatchedCase = false;

  if (rawCase) {
    const found = getProjectById(rawCase);
    if (found && projectMatchesFilters(found, work, access)) {
      caseId = found.id;
    } else {
      hadInvalidOrMismatchedCase = true;
    }
  }

  return {
    work,
    access,
    caseId,
    hadInvalidOrMismatchedCase,
    hadInvalidWork: Boolean(rawWork && work === 'all' && rawWork !== 'all'),
    hadInvalidAccess: Boolean(rawAccess && access === 'all' && rawAccess !== 'all'),
  };
};

export const buildPortfolioUrl = ({
  work = 'all',
  access = 'all',
  caseId = null,
  hash = undefined,
} = {}) => {
  if (typeof window === 'undefined') return '';
  const url = new URL(window.location.href);
  const params = new URLSearchParams(url.search);

  if (work && work !== 'all' && VALID_DOMAINS.has(work)) {
    params.set('work', work);
  } else {
    params.delete('work');
  }

  if (access && access !== 'all' && VALID_ACCESS.has(access)) {
    params.set('access', access);
  } else {
    params.delete('access');
  }

  if (caseId && getProjectById(caseId)) {
    params.set('case', caseId);
  } else {
    params.delete('case');
  }

  const qs = params.toString();
  const nextHash = hash !== undefined ? hash : url.hash;
  return `${url.pathname}${qs ? `?${qs}` : ''}${nextHash || ''}`;
};

export const buildAbsolutePortfolioUrl = (opts) => {
  if (typeof window === 'undefined') return '';
  return `${window.location.origin}${buildPortfolioUrl(opts)}`;
};
