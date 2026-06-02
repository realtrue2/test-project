export const getVisiblePages = (currentPage: number, totalPages: number) => {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const start = Math.max(1, currentPage - 2);
  const end = Math.min(totalPages, currentPage + 2);
  const pages = new Set<number>([]);

  for (let page = start; page <= end; page += 1) {
    pages.add(page);
  }

  return Array.from(pages).sort((left, right) => left - right);
};

export const formatType = (types: string[]) => {
  if (types.includes('ColdWaterAreaMeter')) {
    return 'ХВС';
  }

  if (types.includes('HotWaterAreaMeter')) {
    return 'ГВС';
  }

  return;
};

export const formatDate = (value: string | null) => {
  if (!value) {
    return;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return;
  }

  return new Intl.DateTimeFormat('ru-RU').format(date);
};

export const formatIsAutomatic = (value: boolean | null) => {
  if (value === null) {
    return;
  }

  return value ? 'Да' : 'Нет';
};

export const formatInitialValue = (values: number[]) => {
  if (!values.length) {
    return;
  }

  return values.join(', ');
};
