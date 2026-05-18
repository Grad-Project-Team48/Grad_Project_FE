export const PII_TYPE_LABEL = {
  name: '이름',
  phone: '전화번호',
  email: '이메일',
  ssn: '주민등록번호',
  address: '주소',
  card: '카드번호',
  account: '계좌번호',
  passport: '여권번호',
  driver: '운전면허번호',
  ip: 'IP 주소',
  other: '기타',
};

export const CONFIDENCE_COLORS = {
  high: '#22c55e',
  medium: '#f59e0b',
  low: '#ef4444',
};

export const getConfidenceColor = (grade) =>
  CONFIDENCE_COLORS[grade?.toLowerCase()] || '#1A61C4';

export const PII_TYPES = Object.entries(PII_TYPE_LABEL).map(
  ([value, label]) => ({ value, label }),
);

export const getPiiLabel = (piiType) => PII_TYPE_LABEL[piiType] || piiType;
