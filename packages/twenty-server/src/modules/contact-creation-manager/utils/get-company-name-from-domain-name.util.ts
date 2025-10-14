import { capitalize } from 'twenty-shared/utils';

// psl.parse() walks the whole Public Suffix List on every call and was the
// hottest frame when importing large mailboxes. We only need to strip the
// public suffix, and only a few two-part suffixes show up in practice.
const MULTI_PART_PUBLIC_SUFFIXES = ['co.uk', 'org.uk', 'com.au', 'co.nz'];

export const getCompanyNameFromDomainName = (domainName: string) => {
  const labels = domainName.toLowerCase().split('.');

  if (labels.length < 2) {
    return '';
  }

  const lastTwoLabels = labels.slice(-2).join('.');
  const companyLabelIndex = MULTI_PART_PUBLIC_SUFFIXES.includes(lastTwoLabels)
    ? labels.length - 3
    : labels.length - 2;

  const companyLabel = labels[companyLabelIndex];

  return companyLabel ? capitalize(companyLabel) : '';
};
